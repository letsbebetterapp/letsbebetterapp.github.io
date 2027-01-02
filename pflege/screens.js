/* شاشات: الدرس، المواقف، السفر، الفلوس، الرسائل، أنا، البيانات */

var lessonTab = 0;
function iso(t){ return '<span class="num">'+t+'</span>'; }
function money(n,c){ return iso(egp(n)+' '+c); }
var quizState = {};

/* ---------- فيديو الدرس ---------- */
/* كل حلقة مربوطة بدرسها بالـ id فى videos.js — زوّد حلقة جديدة هناك من غير ما تلمس باقى الكود. */
function lessonVideo(lv, L){
  try{
    var map = window.VIDEOS || {};
    var v = map[lv + '/' + L.n];
    if(!v) return null;
    if(typeof v === 'string') v = {file:v};
    if(!v.file) return null;
    return v;
  }catch(e){ return null; }
}
function lessonVideoCard(lv, L){
  var v = lessonVideo(lv, L);
  if(!v) return '';
  var ttl = v.title ? esc(v.title) : 'حلقة الدرس';
  var ar = v.ar ? esc(v.ar) : '';
  return '<div class="card vidcard">'+
    '<div class="sec" style="margin:0 0 8px"><h2>حلقة الدرس</h2><span>'+(v.sec ? (v.sec+' ثانية') : 'فيديو')+'</span></div>'+
    '<div class="de" style="font-size:13px;color:#FBF5E6;font-weight:700;line-height:1.5">'+ttl+'</div>'+
    (ar ? '<div class="small" style="margin-top:3px">'+ar+'</div>' : '')+
    '<video class="lvid" controls playsinline preload="metadata" src="'+esc(v.file)+'"></video>'+
    '<div class="note" style="margin-top:7px">ألمانى بطيء · الترجمة العربية على الشاشة</div>'+
  '</div>';
}
/* الحلقات بتتزوّد من غير ما نعيد بناء البرنامج: بنقرا videos.json وقت الفتح لو إحنا أونلاين.
   جوّه الأبلكيشن (file://) بنستخدم الملف المدمج videos.js بس. */
function syncVideos(){
  try{
    if(!(location.protocol === 'http:' || location.protocol === 'https:')) return;
    var x = new XMLHttpRequest();
    x.open('GET', 'videos.json?v=' + (new Date().getTime()), true);
    x.timeout = 8000;
    x.onreadystatechange = function(){
      if(x.readyState !== 4 || x.status !== 200) return;
      try{
        var o = JSON.parse(x.responseText);
        var list = (o && o.videos) ? o.videos : o;
        if(!list) return;
        var n = 0;
        for(var k in list){ if(list.hasOwnProperty(k)){ window.VIDEOS[k] = list[k]; n++; } }
        if(n && route.name === 'lesson') render();
      }catch(e){}
    };
    x.send();
  }catch(e){}
}

function viewLesson(lv, n){
  try{ if(typeof srsSeedLesson === 'function') srsSeedLesson(lv, n); }catch(e){}
  var L = lessonOf(lv, n);
  if(!L) return shell(header('الدرس مش موجود','','#/levels'),'levels');
  var h = header('الدرس '+L.n+' · '+lv, L.t_ar, '#/level/'+lv);
  h += '<div class="tabs">'+
    '<div class="tb'+(lessonTab===0?' on':'')+'" data-act="tab" data-i="0">الجملة</div>'+
    '<div class="tb'+(lessonTab===1?' on':'')+'" data-act="tab" data-i="1">الكلمات</div>'+
    '<div class="tb'+(lessonTab===2?' on':'')+'" data-act="tab" data-i="2">الاختبار</div>'+
  '</div>';

  if(lessonTab===0){
    h += lessonVideoCard(lv, L);
    h += '<div class="card gold">'+
      '<div class="label">جملة الدرس</div>'+
      '<div class="de" style="font-size:17px;color:#FBF5E6;font-weight:700;margin-top:8px;line-height:1.5">'+esc(L.s_de)+'</div>'+
      '<div style="font-size:12.5px;color:#C3CEDF;margin-top:8px;line-height:1.8">'+esc(L.s_ar)+'</div>'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;margin-top:12px">'+
        '<div class="chip">'+esc(L.pron)+'</div>'+
        '<div class="grow"></div>'+
        '<div class="btn tap" style="width:92px;height:38px;font-size:12px" data-act="say" data-t="'+esc(L.s_de)+'">'+I.sound+' نطق</div>'+
      '</div>'+
    '</div>';
    h += '<div class="sec"><h2>كلمات الدرس</h2><span>'+L.w.length+' كلمة</span></div>';
    for(var i=0;i<L.w.length;i++){
      var w=L.w[i];
      h += '<div class="card" style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;padding:10px 13px">'+
        '<div class="grow"><div class="de" style="font-size:13.5px;color:#F6EFDD;font-weight:600">'+esc(w.de)+'</div>'+
        '<div class="small" style="margin-top:2px">'+esc(w.ar)+' · '+esc(w.pr)+'</div></div>'+
        '<div class="tap" style="color:#C9AE73;padding:6px" data-act="say" data-t="'+esc(w.de)+'">'+I.sound+'</div>'+
      '</div>';
    }
    h += '<div style="margin-top:14px"><div class="btn tap" data-act="tab" data-i="1">الكلمات والاختبار ›</div></div>';
  }

  if(lessonTab===1){
    for(var j=0;j<L.w.length;j++){
      var v=L.w[j];
      h += '<div class="card" style="padding:12px 14px">'+
        '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
          '<div class="grow"><div class="de" style="font-size:15px;color:#FBF5E6;font-weight:700">'+esc(v.de)+'</div>'+
          '<div style="font-size:12px;color:#C3CEDF;margin-top:4px">'+esc(v.ar)+'</div>'+
          '<div class="small" style="margin-top:3px">النطق: '+esc(v.pr)+'</div></div>'+
          '<div class="tap" style="color:#C9AE73;padding:8px" data-act="say" data-t="'+esc(v.de)+'">'+I.sound+'</div>'+
        '</div></div>';
    }
    h += '<div style="margin-top:14px"><div class="btn tap" data-act="tab" data-i="2">يالا الاختبار ›</div></div>';
  }

  if(lessonTab===2){
    var key = lv+'-'+L.n;
    var st = quizState[key] || {i:0, sel:-1, ok:0, done:false};
    if(!st.done){
      var q = L.q[Math.min(st.i, L.q.length-1)];
      h += '<div class="card"><div class="small">سؤال '+(st.i+1)+' من '+L.q.length+'</div>'+
        '<div style="font-size:13px;color:#F4EDDD;margin-top:6px;line-height:1.8">'+esc(q.q)+'</div></div>';
      for(var k=0;k<q.o.length;k++){
        var cls='opt tap';
        if(st.sel===k) cls += (k===q.a?' ok':' no');
        else if(st.sel>=0 && k===q.a) cls += ' ok';
        h += '<div class="'+cls+'" data-act="ans" data-i="'+k+'" data-k="'+key+'">'+
          '<div class="n">'+(k+1)+'</div><div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(q.o[k])+'</div></div>';
      }
      if(st.sel>=0){
        h += '<div style="margin-top:12px"><div class="btn tap" data-act="nextq" data-k="'+key+'">'+
          (st.i+1<L.q.length?'السؤال اللى بعده':'خلّص الدرس')+'</div></div>';
      }
    } else {
      h += '<div class="card gold"><div class="label">نتيجة الاختبار</div>'+
        '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:6px">'+
        '<div class="big">'+st.ok+'</div><div style="color:#C9AE73;font-size:12px;margin-right:6px">من '+L.q.length+'</div></div>'+
        '<div class="small" style="margin-top:6px">الدرس اتسجل خلاص فى تقدمك</div>'+
        '<div class="bar" style="margin-top:10px"><i class="fill" data-w="'+Math.round(st.ok*100/Math.max(1,L.q.length))+'"></i></div></div>'+
        '<div style="margin-top:14px"><div class="btn tap" data-go="#/level/'+lv+'">ارجع للدروس</div></div>'+
        '<div style="margin-top:9px"><div class="btn ghost tap" data-act="retry" data-k="'+key+'">جرّب تانى</div></div>';
    }
  }
  return shell(h,'levels');
}

function viewSituations(){
  var h = header('مواقف الشغل', 'كل موقف بيحصل فى وردية حقيقية', '#/levels');
  var arr = window.DATA.sit.situations;
  for(var i=0;i<arr.length;i++){
    var s=arr[i];
    h += '<div class="card tap" data-go="#/situation/'+s.n+'">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="n" style="width:26px;height:26px;border-radius:9px;background:rgba(212,175,55,.18);color:#F3DA95;font-size:11px;text-align:center;line-height:26px;margin-left:10px">'+s.n+'</div>'+
        '<div class="grow"><div style="font-size:12.5px;color:#F4EDDD;font-weight:700">'+esc(s.t_ar)+'</div>'+
        '<div class="small de" style="margin-top:2px">'+esc(s.t_de)+'</div></div>'+
      '</div></div>';
  }
  return shell(h,'levels');
}

function viewSituation(n){
  var arr = window.DATA.sit.situations, s=null;
  for(var i=0;i<arr.length;i++){ if(String(arr[i].n)===String(n)) s=arr[i]; }
  if(!s) return shell(header('مش موجود','','#/situations'),'levels');
  var key='sit-'+s.n;
  var st = quizState[key] || {sel:-1};
  var h = header('موقف '+s.n, s.t_ar, '#/situations');
  h += lessonVideoCard('SIT', {n:s.n});
  h += '<div class="card gold"><div class="label">الموقف</div>'+
    '<div style="font-size:12.5px;color:#C3CEDF;margin-top:6px;line-height:1.9">'+esc(s.ctx)+'</div>'+
    '<div style="border-top:1px dashed rgba(212,175,55,.25);margin:10px 0 8px"></div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div class="de" style="font-size:15px;color:#FBF5E6;font-weight:700">'+esc(s.s_de)+'</div>'+
      '<div style="font-size:12px;color:#C3CEDF;margin-top:4px">'+esc(s.s_ar)+'</div></div>'+
      '<div class="btn tap speak" style="width:46px;height:46px;border-radius:50%" data-act="say" data-t="'+esc(s.s_de)+'">'+I.sound+'</div>'+
    '</div>'+
    '<div class="small" style="margin-top:8px">النطق: '+esc(s.pron)+'</div></div>';
  h += '<div class="sec"><h2>تقول إيه ليها؟</h2><span>اختار إجابة</span></div>';
  for(var k=0;k<s.opts.length;k++){
    var cls='opt tap';
    if(st.sel===k) cls += (k===s.a?' ok':' no');
    else if(st.sel>=0 && k===s.a) cls += ' ok';
    h += '<div class="'+cls+'" data-act="sans" data-i="'+k+'" data-k="'+key+'">'+
      '<div class="n">'+(k+1)+'</div><div class="grow">'+
      '<div class="de" style="font-size:12.5px;color:#F6EFDD">'+esc(s.opts[k].de)+'</div>'+
      '<div class="small" style="margin-top:2px">'+esc(s.opts[k].ar)+'</div></div></div>';
  }
  h += '<div class="card" style="margin-top:12px"><div class="small">• '+esc(s.hint)+'</div></div>';
  return shell(h,'levels');
}

function viewTravel(){
  var t = window.DATA.meta.travel;
  var done=0;
  for(var i=0;i<t.docs.length;i++){ if(S.travel[t.docs[i].n]) done++; }
  var h = header('السفر لألمانيا', t.intro);
  h += '<div class="card gold"><div class="label">خلّصت</div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:4px">'+
    '<div class="big">'+done+'</div><div style="color:#C9AE73;font-size:12px;margin-right:6px">من '+t.docs.length+'</div>'+
    '<div class="grow"></div><div class="small">فاضل '+(t.docs.length-done)+' خطوات</div></div>'+
    '<div class="bar" style="margin-top:10px"><i style="width:'+Math.round(done*100/t.docs.length)+'%"></i></div></div>';
  h += '<div class="sec"><h2>الأوراق</h2><span>'+done+' من '+t.docs.length+'</span></div>';
  var justTick = window.__justTick;
  window.__justTick = null;
  for(var j=0;j<t.docs.length;j++){
    var d=t.docs[j], on=!!S.travel[d.n];
    h += '<div class="card tap" data-act="tick" data-i="'+d.n+'" style="padding:11px 13px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:flex-start;align-items:flex-start">'+
        '<div class="tick'+(on?' on':'')+((justTick!=null && String(justTick)===String(d.n))?' just':'')+'">'+(on?I.check:'')+'</div>'+
        '<div class="grow"><div style="font-size:12.5px;color:'+(on?'#8FA0BC':'#F4EDDD')+';font-weight:'+(on?'400':'700')+'">'+esc(d.ar)+'</div>'+
        '<div class="small" style="margin-top:3px">'+esc(d.note)+'</div></div>'+
      '</div></div>';
  }
  h += '<div class="sec"><h2>التصديق</h2><span>مصر مش فى لاهاى</span></div>';
  for(var k=0;k<t.legal.length;k++){
    h += '<div class="card" style="padding:9px 13px"><div class="small" style="line-height:1.9">• '+esc(t.legal[k])+'</div></div>';
  }
  h += '<div class="sec"><h2>بعد الوصول</h2><span>بتتطلب بعدين</span></div>';
  for(var m=0;m<t.after.length;m++){
    h += '<div class="card" style="padding:9px 13px"><div class="small" style="line-height:1.9">• '+esc(t.after[m])+'</div></div>';
  }
  h += '<div class="card" style="margin-top:12px"><div class="small" style="line-height:1.9">'+esc(t.states)+'</div></div>';
  return shell(h,'travel');
}


/* ---------- شيت إدخال رقم — بديل prompt لأن الويب فيو مش بيعرضه ---------- */
function askNum(label, cur, cb){
  try{
    var old = document.getElementById('numSheet');
    if(old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'numSheet';
    d.className = 'sheet-ov';
    d.innerHTML = '<div class="sheet">'+
      '<div class="sheet-t">'+esc(label)+'</div>'+
      '<input class="inp" id="numIn" dir="ltr" inputmode="decimal" autocomplete="off" style="text-align:center;font-size:20px;margin-top:14px" value="'+esc(String(cur==null?'':cur))+'">'+
      '<div class="sheet-b">'+
        '<div class="btn ghost tap" id="numCancel">إلغاء</div>'+
        '<div class="btn tap" id="numOk">احفظ</div>'+
      '</div></div>';
    document.body.appendChild(d);
    var inp = document.getElementById('numIn');
    function close(){ if(d.parentNode) d.parentNode.removeChild(d); }
    function ok(){
      var v = parseFloat(String(inp.value||'').replace(/[^\d.]/g,''));
      close();
      if(!isNaN(v)) cb(v);
    }
    document.getElementById('numCancel').addEventListener('click', close, false);
    document.getElementById('numOk').addEventListener('click', ok, false);
    d.addEventListener('click', function(e){ if(e.target === d) close(); }, false);
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter') ok(); }, false);
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 80);
  }catch(e){}
}

function viewMoney(){
  var m = window.DATA.meta.money;
  var r = rateInfo();
  var h = header('الفلوس','كل الأرقام تقديرى إلا اللى مكتوب عليها رسمى');
  h += '<div class="card gold"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div class="label">الإجمالى التقديرى</div></div><div class="chip">تقديرى</div></div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:8px">'+
      '<div class="big" data-count="'+m.total_egp+'">'+egp(m.total_egp)+'</div><div style="font-size:13px;color:#F3DA95;margin-right:6px">ج.م</div>'+
      '<div class="grow"></div><div style="font-size:11px;color:#A9B6CC">≈ '+money(m.total_eur,'يورو')+'</div></div>'+
    '<div style="border-top:1px dashed rgba(212,175,55,.25);margin:10px 0 8px"></div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div class="small">مدخراتى للسفر</div>'+
      '<div style="font-size:13px;color:#E4CE96;font-weight:700;margin-top:2px"><span data-count="'+S.savings+'">'+egp(S.savings)+'</span> ج.م</div></div>'+
      '<div class="btn ghost tap" style="width:64px;height:30px;font-size:11px;-webkit-flex-shrink:0;flex-shrink:0" data-act="editnum" data-f="savings">عدّل</div></div>'+
    '<div class="bar" style="margin-top:9px"><i style="width:'+Math.min(100,Math.round(S.savings*100/Math.max(1,m.total_egp)))+'%"></i></div>'+
    '<div class="small" style="margin-top:6px">فاضل '+egp(Math.max(0,m.total_egp-S.savings))+' ج.م — الحساب المقفول لوحده '+Math.round(m.items[0].egp*100/Math.max(1,m.total_egp))+'% من المبلغ</div></div>';

  h += '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="label">سعر اليورو</div>'+
    '<div style="font-size:13px;color:#F4EDDD;margin-top:3px">'+iso('1 €')+' = '+iso(r.value)+' ج.م</div>'+
    '<div class="small" style="margin-top:3px">'+esc(r.source)+' · '+esc(r.date)+'</div></div>'+
    '<div class="btn ghost tap" style="width:80px;height:34px;font-size:11px" data-act="fx">حدّث</div></div>'+
    '<div class="small" style="margin-top:7px">لو النت قطع، بيفضل آخر سعر محفوظ بتاريخه</div></div>';

  h += '<div class="sec"><h2>المصاريف</h2><span>'+m.items.length+' بنود</span></div>';
  for(var i=0;i<m.items.length;i++){
    var it=m.items[i];
    h += '<div class="card" style="padding:11px 13px">'+
      '<div style="font-size:12.5px;color:#F4EDDD">'+esc(it.ar)+'</div>'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:5px">'+
      '<div class="small grow">'+esc(it.src)+(it.est?' · تقديرى':' · رسمى')+'</div>'+
      '<div class="amt"><span style="font-size:13px;color:#F3DA95;font-weight:700">'+money(it.egp,'ج.م')+'</span>'+
      (it.eur?'<span class="small"> · '+money(it.eur,'€')+'</span>':'')+'</div></div></div>';
  }

  h += '<div class="sec"><h2>الطريقين</h2><span>فرق كبير</span></div>';
  for(var j=0;j<m.routes.length;j++){
    var rt=m.routes[j];
    h += '<div class="card"><div style="font-size:12.5px;color:#F3DA95;font-weight:700">'+esc(rt.t)+'</div>'+
      '<div class="small" style="margin-top:4px;line-height:1.9">'+esc(rt.d)+'</div>'+
      '<div style="font-size:12px;color:#E4CE96;margin-top:6px">≈ '+money(rt.egp,'ج.م')+'</div></div>';
  }
  h += '<div class="card"><div class="label">مش متحسب هنا</div><div class="small" style="margin-top:5px;line-height:1.9">'+esc(m.open.join(' · '))+'</div></div>';
  h += '<div class="card"><div class="small" style="line-height:1.9">'+esc(m.funding)+'</div></div>';
  h += '<div class="center small" style="margin-top:14px">الحساب المقفول بيتغير كل سنة — راجعه فى يناير</div>';
  return shell(h,'me');
}

function viewMessages(){
  var ms = window.DATA.meta.messages;
  var h = header('الرسائل','تحديثات البرنامج ورسايل من عزت');
  /* كارت التحديث بيظهر بس لما يكون فيه حاجة جديدة فعلاً */
  var upd = (typeof pendingUpdate === 'function') ? pendingUpdate() : null;
  var appUpd = (typeof updInfo === 'function') ? updInfo() : null;
  if(appUpd){
    h += '<div class="card gold"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="chip">'+(appUpd.versionName ? esc(appUpd.versionName) : t('جديد'))+'</div><div class="grow"></div><div class="small">'+t('نسخة جديدة')+'</div></div>'+
      '<div style="font-size:14px;font-weight:700;color:#FBF5E6;margin-top:9px">'+t('نزّل التحديث من جوه البرنامج')+'</div>'+
      (appUpd.notes ? '<div class="small" style="margin-top:7px;line-height:1.8">'+esc(appUpd.notes)+'</div>' : '')+
      '<div style="margin-top:12px"><div class="btn tap" data-act="update">'+t('نزّل وثبّت')+'</div></div></div>';
  }
  if(upd){
    h += '<div class="card gold"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="chip">'+esc(upd.badge)+'</div><div class="grow"></div><div class="small">'+esc(upd.when)+'</div></div>'+
      '<div style="font-size:14px;font-weight:700;color:#FBF5E6;margin-top:9px">'+esc(upd.title)+'</div>'+
      '<div style="margin-top:9px;padding-top:9px;border-top:1px dashed rgba(212,175,55,.25)">';
    for(var uj=0;uj<upd.lines.length;uj++){ h += '<div class="small" style="line-height:2">＋ '+esc(upd.lines[uj])+'</div>'; }
    h += '</div><div style="margin-top:10px"><div class="btn tap" data-act="takeupdate">'+esc(upd.cta)+'</div></div></div>';
  }
  for(var i=0;i<ms.length;i++){
    var m=ms[i];
    if(m.type==='update'){
      continue;   /* الرسالة الثابتة القديمة — مبنعرضهاش خلاص */
    } else if(m.type==='msg'){
      h += '<div class="sec"><h2>من '+esc(m.from)+'</h2><span>'+esc(m.when)+'</span></div>'+
        '<div class="card" style="display:-webkit-flex;display:flex;gap:0"><div style="width:34px;height:34px;border-radius:12px;background:-webkit-linear-gradient(150deg,#F3DA95,#CFA648);background:linear-gradient(150deg,#F3DA95,#CFA648);text-align:center;line-height:34px;color:#0A1526;font-weight:700;margin-left:10px">ع</div>'+
        '<div class="grow"><div style="font-size:11.5px;color:#F4EDDD;font-weight:700">'+esc(m.from)+'</div>'+
        '<div style="font-size:11.5px;color:#C3CEDF;line-height:1.9;margin-top:3px">'+esc(m.body)+'</div></div></div>';
    } else {
      h += '<div class="card" style="padding:11px 13px"><div style="font-size:11.5px;color:#C3CEDF;font-weight:600">'+esc(m.title)+'</div>'+
        '<div class="small" style="margin-top:2px">'+esc(m.when)+'</div></div>';
    }
  }
  h += '<div class="center small" style="margin-top:16px">مفيش رسائل تانية · آخر تحديث '+esc(window.DATA.meta.app.version)+'</div>';
  return shell(h,'messages');
}

function viewMe(){
  var m = window.DATA.meta.money;
  var lv = currentLevel(), nl = nextLesson(lv);
  var h = '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;margin:6px 0 12px">'+
    '<div class="tap" data-act="avatar" style="margin-left:12px">'+avatarHtml(56)+'</div>'+
    '<div class="grow"><div style="font-size:15px;font-weight:700;color:#F8F2E3">'+esc(S.name || 'من غير اسم لسه')+'</div>'+
    (S.jobline ? '<div class="small" style="margin-top:2px">'+esc(S.jobline)+'</div>' : '')+'</div>'+
    '<div class="back tap" data-go="#/settings" style="margin-left:8px">⚙</div>'+
    '<div class="back tap" data-go="#/profile">‹</div></div>';
  h += '<div class="card tap" data-act="avatar" style="padding:12px 14px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="v">صورة الحساب</div><div class="k">من معرض الموبايل · بتتخزن على الجهاز بس</div></div>'+
    '<div style="color:#C9AE73;font-size:11.5px">'+(avatarData()?'غيّر':'اختار صورة')+'</div></div></div>';
  h += '<div class="card gold"><div class="label">مستواك</div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:4px">'+
    '<div class="big">'+lv+'</div><div class="num" style="color:#C9AE73;font-size:12px;margin-right:6px">'+doneCount(lv)+' / '+levelTotal(lv)+'</div>'+
    '<div class="grow"></div><div class="small">'+Math.round(totalDone()*100/Math.max(1,totalLessons()))+'%</div></div>'+
    '<div class="bar" style="margin-top:10px"><i style="width:'+Math.round(doneCount(lv)*100/Math.max(1,levelTotal(lv)))+'%"></i></div>'+
    '<div style="border-top:1px dashed rgba(212,175,55,.25);margin-top:10px;padding-top:9px">'+
      '<div class="small">الخطوة الجاية</div>'+
      '<div style="font-size:12.5px;color:#FBF5E6;font-weight:700;margin-top:3px">'+esc(lv)+' · الدرس '+nl.n+' — '+esc(nl.t_ar)+'</div>'+
      '<div style="margin-top:9px"><div class="btn tap" data-go="#/lesson/'+lv+'/'+nl.n+'">كمّل الدرس</div></div>'+
    '</div></div>';
  h += '<div class="sec"><h2>ملفى المالى</h2><span>لسه</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-act="editnum" data-f="savings"><div class="grow"><div class="v">مدخراتى للسفر</div><div class="k">دوس تكتب المبلغ</div></div><div style="font-size:12px;color:#E4CE96;font-weight:700">'+money(S.savings,'ج.م')+'</div></div>'+
      '<div class="row tap" data-act="editnum" data-f="debt"><div class="grow"><div class="v">ديون عليّا</div><div class="k">دوس تكتب المبلغ</div></div><div style="font-size:12px;color:#E4CE96;font-weight:700">'+money(S.debt,'ج.م')+'</div></div>'+
      '<div class="row"><div class="grow"><div class="v">تكلفة السفر التقديرية</div></div><div style="font-size:12px;color:#E4CE96;font-weight:700">'+money(m.total_egp,'ج.م')+'</div></div>'+
    '</div>';
  h += '<div class="sec"><h2>الإعدادات</h2><span>النسخة '+esc(window.DATA.meta.app.version)+'</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-go="#/settings"><div class="grow"><div class="v">الإعدادات</div>'+
        '<div class="k">'+esc(langName())+' · '+esc(themeName())+' · الأصوات '+(S.sounds?'مفتوحة':'مقفولة')+'</div></div>'+
        '<div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row"><div class="grow"><div class="v">الرسائل</div></div><div class="small">'+window.DATA.meta.messages.length+' جديدة</div></div>'+
    '</div>';
  h += '<div class="center small" style="margin-top:16px">بيانات السفر والفلوس من ملف البحث · ' +esc(window.DATA.meta.app.built)+'</div>';
  return shell(h,'me');
}

/* ---------- الإعدادات ---------- */
var THEMES = [
  {id:'navy', name:'كحلى ودهبى', c1:'#F3DA95', c2:'#0D2450'},
  {id:'emerald', name:'زمردى', c1:'#A8F0D2', c2:'#0B3A24'},
  {id:'violet', name:'بنفسجى', c1:'#D3BEFF', c2:'#241A4E'},
  {id:'charcoal', name:'فحمى دافى', c1:'#F0C98A', c2:'#2A2118'},
  {id:'graphite', name:'جرافيت', c1:'#DCD6C7', c2:'#23262B'}
];
var LANGS = [['ar','عربى'],['en','إنجليزى'],['de','ألمانى']];
function langName(){
  for(var i=0;i<LANGS.length;i++){ if(LANGS[i][0]===S.lang) return LANGS[i][1]; }
  return 'عربى';
}
function themeName(){
  for(var i=0;i<THEMES.length;i++){ if(THEMES[i].id===S.theme) return THEMES[i].name; }
  return THEMES[0].name;
}

function viewSettings(){
  var h = header('الإعدادات', 'اللغة والألوان والصوت', '#/me');
  h += '<div class="sec"><h2>اللغة</h2><span>واجهة البرنامج</span></div>'+
    '<div class="card"><div class="seg">';
  for(var i=0;i<LANGS.length;i++){
    h += '<div class="seg-i tap'+(S.lang===LANGS[i][0]?' on':'')+'" data-act="lang" data-l="'+LANGS[i][0]+'">'+LANGS[i][1]+'</div>';
  }
  h += '</div><div class="small" style="margin-top:9px">الدروس نفسها بتفضل ألمانى بمعناها — اللى بيتغير لغة الواجهة بس</div></div>';

  h += '<div class="sec"><h2>الألوان</h2><span>اختار اللى يريحك</span></div>'+
    '<div class="card"><div class="themes">';
  for(var j=0;j<THEMES.length;j++){
    var t = THEMES[j];
    h += '<div class="th tap'+(S.theme===t.id?' on':'')+'" data-act="theme" data-t="'+t.id+'">'+
      '<span class="sw" style="background:-webkit-linear-gradient(135deg,'+t.c1+','+t.c2+');background:linear-gradient(135deg,'+t.c1+','+t.c2+')"></span>'+
      '<span class="tn">'+t.name+'</span></div>';
  }
  h += '</div></div>';

  h += '<div class="sec"><h2>التعلم</h2><span>خطط ومستوى</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-go="#/placement"><div class="grow"><div class="v">اختبار تحديد المستوى</div>'+
        '<div class="k">'+(S.place?('مستواك: '+esc(S.place.lv)):'١٢ سؤال يحددوا تبدأ منين')+'</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/plan"><div class="grow"><div class="v">الخطة اليومية</div>'+
        '<div class="k">'+(S.plan?('تخلّص '+esc(S.plan.lv)+' قبل '+esc(S.plan.date)):'حدد تاريخ تخلص فيه المستوى')+'</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-act="examstart" data-lv="'+esc(currentLevel())+'"><div class="grow"><div class="v">امتحان المستوى</div>'+
        '<div class="k">امتحان مُصحّح لـ'+esc(currentLevel())+' — النجاح من 70%</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/stats"><div class="grow"><div class="v">إحصائيات الأسبوع</div>'+
        '<div class="k">دقايق المذاكرة والدقة وأكتر كلمات بتغلط فيها</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/dialogues"><div class="grow"><div class="v">حوارات الوردية</div>'+
        '<div class="k">اسمع الجملة وشوف معناها وجاوب</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/dict"><div class="grow"><div class="v">القاموس الطبى</div>'+
        '<div class="k">'+dictAll().length+' مصطلح بالألمانى والعربى</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/phrases"><div class="grow"><div class="v">جمل جاهزة</div>'+
        '<div class="k">'+activePhrases().length+' جملة تقولها فى الوردية</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/writing"><div class="grow"><div class="v">اكتب بالألمانى</div>'+
        '<div class="k">اكتب جملة والبرنامج يصححها ويقول السبب</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/shifts"><div class="grow"><div class="v">وردياتى</div>'+
        '<div class="k">الخطة بتتحسب على أيام شغلك</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-go="#/cert"><div class="grow"><div class="v">شهاداتى</div>'+
        '<div class="k">شهادة PDF لكل مستوى خلّصته</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
    '</div>';

  h += '<div class="sec"><h2>المحتوى</h2><span>'+(S.packMeta?('حزمة '+(S.packMeta.version||'')+(S.packMeta.updated?(' · '+esc(S.packMeta.updated)):'')):'المحتوى المدمج')+'</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-act="packrefresh"><div class="grow"><div class="v">تحديث المحتوى</div>'+
        '<div class="k">كلمات وجمل وحوارات جديدة من غير تحديث التطبيق</div></div>'+
        '<div class="small">'+((S.packBadge>0)?('+'+S.packBadge+' جديد'):'‹')+'</div></div>'+
      '<div class="row"><div class="grow"><div class="v">فى القاموس دلوقتى</div>'+
        '<div class="k">'+dictAll().length+' مصطلح · '+activePhrases().length+' جملة · '+activeDialogues().length+' حوار</div></div></div>'+
      (S.packMeta?'<div class="row tap" data-act="packclear"><div class="grow"><div class="v">ارجع للمحتوى المدمج</div>'+
        '<div class="k">لو الحزمة عملت مشكلة</div></div><div class="small">‹</div></div>':'')+
    '</div>';

  h += '<div class="sec"><h2>شارك التطبيق</h2><span>نسخة ويب من غير تحميل</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-act="shareweb"><div class="grow"><div class="v">شارك نسخة الويب</div>'+
        '<div class="k">لينك يفتح على أى موبايل من غير تحميل</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      '<div class="row tap" data-act="copyweb"><div class="grow"><div class="v">انسخ لينك الويب</div>'+
        '<div class="k">لو المشاركة مش شغالة، انسخه والصقه فى واتساب</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
    '</div>';

  h += '<div class="sec"><h2>الحساب والمزامنة</h2><span>'+esc(syncLabel())+'</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row"><div class="grow"><div class="v">الإيميل</div><div class="k">'+
        (S.email ? esc(S.email) : 'مفيش — تقدمك على الموبايل بس')+'</div></div></div>'+
      '<div class="row tap" data-act="syncnow"><div class="grow"><div class="v">زامن دلوقتى</div>'+
        '<div class="k">تقدمك بيروح لحسابك ويرجع منه على أى موبايل</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>'+
      ((S.cloud && S.cloud.uid) ? '<div class="row tap" data-act="signout"><div class="grow"><div class="v">تسجيل الخروج</div>'+
        '<div class="k">تقدمك على الموبايل بيفضل زى ما هو</div></div><div style="color:#C9AE73;font-size:16px">‹</div></div>' : '')+
      '<div class="row tap" data-act="notif"><div class="grow"><div class="v">إشعارات الموبايل</div>'+
        '<div class="k">تذكير سؤال اليوم</div></div><div class="small">'+((S.notifState && S.notifState.state === 'granted') ? 'مفعّلة' : 'مقفولة')+'</div></div>'+
      '<div class="row tap" data-act="notiftest"><div class="grow"><div class="v">جرّب إشعار</div>'+
        '<div class="k">بيوصل على طول لو الإشعارات مفعّلة</div></div><div class="small">›</div></div>'+
    '</div>';

  var nstate = (S.notifState && S.notifState.state) || 'unknown';
  var ngranted = notifGranted();
  h += '<div class="sec"><h2>التذكيرات</h2><span>'+(ngranted?'الإشعارات مفعّلة':'الإشعارات مقفولة')+'</span></div>'+
    '<div class="card">'+
      '<div class="small" style="line-height:1.9;color:'+(ngranted?'#8FE3C0':'#F0B4B4')+'">'+
        (ngranted ? 'التذكيرات بتوصل على الموبايل حتى لو البرنامج مقفول.'
                  : (nstate === 'denied' ? 'الإشعارات مرفوضة من إعدادات الموبايل — لازم تسمح بيها الأول.'
                                          : 'لسه مطلبتش إذن الإشعارات — دوس «اسمح بالإشعارات».'))+'</div>'+
      (ngranted?'':'<div style="margin-top:10px"><div class="btn ghost tap" data-act="notif" style="height:38px;font-size:12px">اسمح بالإشعارات</div></div>')+
      (function(){
        var ex = exactState(), bt = battState();
        var out = '';
        out += '<div style="border-top:1px dashed rgba(212,175,55,.22);margin-top:11px;padding-top:10px">'+
          '<div class="k">'+window.t('منبه دقيق — عشان التذكير يجى فى نفس الدقيقة')+'</div>'+
          '<div class="small" style="margin-top:4px;color:'+(ex==='granted'?'#8FE3C0':'#F0B4B4')+'">'+
            (ex==='granted' ? window.t('مفعّل') : window.t('مقفول — النظام بيسمح بمنبه تقريبى، التذكير ممكن يتأخر'))+'</div>'+
          (ex==='granted' ? '' : '<div style="margin-top:8px"><div class="btn ghost tap" data-act="exactask" style="height:34px;font-size:11.5px">'+window.t('اسمح بالمنبه الدقيق')+'</div></div>')+
        '</div>';
        out += '<div style="border-top:1px dashed rgba(212,175,55,.22);margin-top:10px;padding-top:10px">'+
          '<div class="k">'+window.t('تحسين البطارية')+'</div>'+
          '<div class="small" style="margin-top:4px;color:'+(bt==='granted'?'#8FE3C0':'#F3DA95')+'">'+
            (bt==='granted' ? window.t('البرنامج مستثنى — التذكيرات مش هتتأخر') : window.t('لسه مش مستثنى — ممكن النظام يأجل التذكير والبرنامج مقفول'))+'</div>'+
          (bt==='granted' ? '' : '<div style="margin-top:8px"><div class="btn ghost tap" data-act="battask" style="height:34px;font-size:11.5px">'+window.t('استثنى البرنامج')+'</div></div>')+
        '</div>';
        out += '<div style="border-top:1px dashed rgba(212,175,55,.22);margin-top:10px;padding-top:10px">'+
          '<div class="k">'+window.t('جرّب التذكير بنفسك')+'</div>'+
          '<div class="small" style="margin-top:4px">'+window.t('هيتشغل بعد دقيقتين — اقفل البرنامج واستنى')+'</div>'+
          '<div style="margin-top:8px"><div class="btn ghost tap" data-act="remtest" style="height:34px;font-size:11.5px">'+window.t('جرّب بعد دقيقتين')+'</div></div>'+
        '</div>';
        return out;
      })()+
    '</div>';
  var REM = [['review','تذكير المراجعة','فاضلك كام كلمة تراجعها'],
             ['daily','سؤال اليوم','سؤال واحد كل يوم'],
             ['shift','تذكير الوردية','قبل ورديتك بيوم']];
  h += '<div class="card" style="padding:4px 15px;margin-top:10px">';
  for(var ri=0; ri<REM.length; ri++){
    var rid = REM[ri][0], st = reminderStateText(rid), rv = reminderDef()[rid];
    h += '<div class="row"><div class="grow"><div class="v">'+esc(REM[ri][1])+'</div>'+
      '<div class="k" style="color:'+(st.on?'#8FE3C0':'#8FA0BC')+'">'+esc(st.text)+'</div>'+
      '<div class="small" style="margin-top:2px">'+esc(REM[ri][2])+'</div></div>'+
      '<div style="text-align:left">'+
        '<input class="inp" type="time" data-rem="'+rid+'" value="'+hhmm(rv.hour)+':'+hhmm(rv.minute)+'" style="height:32px;width:104px;font-size:12px;padding:0 8px">'+
        '<div class="tap" data-act="remtoggle" data-id="'+rid+'" style="margin-top:6px;font-size:11px;color:'+(st.on?'#F3DA95':'#8FA0BC')+'">'+(st.on?'إيقاف':'تشغيل')+'</div>'+
      '</div></div>';
  }
  h += '</div>';
  h += '<div style="display:-webkit-flex;display:flex;gap:10px;margin-top:10px">'+
    '<div class="btn ghost tap" style="height:38px;font-size:12px" data-act="remall">شغّل الكل</div>'+
    '<div class="btn ghost tap" style="height:38px;font-size:12px" data-act="remnone">اقفل الكل</div>'+
  '</div>';

  /* الإشعارات عن بعد — الحالة الحقيقية (بس لو النسخة فيها الجسر) */
  var pt = (window.Android && window.Android.pushState) ? pushText() : null;
  if(pt){
  h += '<div class="sec"><h2>الإشعارات عن بعد</h2><span>'+(pt.on?'جاهزة':'مش جاهزة')+'</span></div>';
  h += '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="v">'+window.t('رسايل من السيرفر')+'</div>'+
    '<div class="k" style="margin-top:3px">'+esc(pt.k)+'</div>'+
    ((pushInfo().token) ? '<div class="small" style="margin-top:5px;direction:ltr;text-align:right;color:#8FA0BC">'+esc(String(pushInfo().token).slice(0,22))+'…</div>' : '')+
    '</div>'+
    '<div class="btn ghost tap" style="width:74px;height:32px;font-size:11px;-webkit-flex-shrink:0;flex-shrink:0" data-act="pushstate">'+window.t('حدّث')+'</div></div>'+
    '<div class="small" style="margin-top:8px">'+window.t('التذكيرات المحلية مش متأثرة بده — شغالة لوحدها')+'</div></div>';
  }

  h += '<div class="sec"><h2>الصوت</h2><span>زي ما تحب</span></div>'+
    '<div class="card" style="padding:4px 15px">'+
      '<div class="row tap" data-act="sounds"><div class="grow"><div class="v">الأصوات</div><div class="k">دوسة، اهتزاز، صح وغلط، وتشجيع</div></div><div class="small">'+(S.sounds?'مفتوحة':'مقفولة')+'</div></div>'+
      '<div class="row tap" data-act="tts"><div class="grow"><div class="v">نطق الممرضة</div><div class="k">صوت ألمانى من الموبايل</div></div><div class="small">'+(S.tts?'مفتوح':'مقفول')+'</div></div>'+
      '<div class="row tap" data-act="notify"><div class="grow"><div class="v">الإشعارات</div><div class="k">تذكير الوردية والمراجعة</div></div><div class="small">'+(S.notify?'مفتوحة':'مقفولة')+'</div></div>'+
    '</div>';

  h += '<div class="center small" style="margin-top:16px">النسخة '+esc(window.DATA.meta.app.version)+'</div>';
  return shell(h,'me');
}

function viewProfile(){
  var h = header('بياناتى','دوس على أى سطر تعدّله', '#/me');
  h += '<div class="card" style="padding:4px 15px">'+
    field('الاسم بالكامل','name',S.name)+
    field('المؤهل','jobline',S.jobline || '')+
    field('سنة التخرج','grad',S.grad)+
    field('الموبايل','phone',S.phone)+
    field('المدينة','city',S.city)+
    field('الولاية المستهدفة','state',S.state)+
  '</div>';
  h += '<div style="margin-top:14px"><div class="btn tap" data-act="saveprofile">حفظ</div></div>';
  h += '<div class="card" style="margin-top:12px"><div class="small" style="line-height:1.9">مستوى الألمانى بيتحدد من الدروس اللى خلصتها: '+esc(currentLevel())+' · '+doneCount(currentLevel())+' من '+levelTotal(currentLevel())+'</div></div>';
  return shell(h,'me');
}
function field(label, key, val){
  var extra = (key==='phone') ? ' dir="ltr" style="height:34px;margin-top:4px;text-align:right"' : ' style="height:34px;margin-top:4px"';
  return '<div class="row"><div class="grow"><div class="k">'+esc(label)+'</div>'+
    '<input class="inp" data-field="'+key+'" value="'+esc(val)+'"'+extra+'></div></div>';
}

/* ---------- الرسم والتوجيه ---------- */
function render(){
  try{ clearToasts(); }catch(e){}
  if(route.name!=='quiz'){ try{ if(window.__quizTimer){ clearInterval(window.__quizTimer); window.__quizTimer = null; } }catch(e){} }
  if(!S.logged && route.name!=='login' && route.name!=='welcome'){ location.hash='#/login'; return; }
  var v='';
  if(route.name==='login') v=viewLogin();
  else if(route.name==='welcome') v=viewWelcome();
  else if(route.name==='home') v=viewHome();
  else if(route.name==='today') v=viewToday();
  else if(route.name==='quiz') v=viewQuiz();
  else if(route.name==='mistakes') v=viewMistakes();
  else if(route.name==='med') v=route.a ? viewMedGroup(route.a) : viewMed();
  else if(route.name==='grammar') v=route.a ? viewGrammarOne(route.a) : viewGrammar();
  else if(route.name==='listen') v=route.a ? viewListenOne(route.a) : viewListen();
  else if(route.name==='stories') v=viewStories();
  else if(route.name==='story') v=viewStoryOne(route.a);
  else if(route.name==='report') v=viewReport();
  else if(route.name==='say') v=viewSay();
  else if(route.name==='interview') v=route.a ? viewInterviewOne(route.a) : viewInterview();
  else if(route.name==='group') v=viewGroup(route.a);
  else if(route.name==='levels') v=viewLevels();
  else if(route.name==='level') v=viewLevel(route.a);
  else if(route.name==='lesson') v=viewLesson(route.a, route.b);
  else if(route.name==='situations') v=viewSituations();
  else if(route.name==='situation') v=viewSituation(route.a);
  else if(route.name==='travel') v=viewTravel();
  else if(route.name==='money') v=viewMoney();
  else if(route.name==='messages') v=viewMessages();
  else if(route.name==='me') v=viewMe();
  else if(route.name==='settings') v=viewSettings();
  else if(route.name==='review') v=viewReview();
  else if(route.name==='search') v=viewSearch();
  else if(route.name==='placement') v=viewPlacement();
  else if(route.name==='plan') v=viewPlan();
  else if(route.name==='exam') v=viewExam();
  else if(route.name==='stats') v=viewStats();
  else if(route.name==='dialogues') v=viewDialogues();
  else if(route.name==='dialogue') v=viewDialogue(route.a);
  else if(route.name==='dict') v=viewDict();
  else if(route.name==='shifts') v=viewShifts();
  else if(route.name==='writing') v=viewWriting();
  else if(route.name==='cert') v=viewCert();
  else if(route.name==='certview') v=viewCertView(route.a);
  else if(route.name==='phrases') v=viewPhrases();
  else if(route.name==='profile') v=viewProfile();
  else v=viewHome();
  var app=$('app');
  app.setAttribute('data-scr', route.name);
  app.setAttribute('data-theme', S.theme || 'navy');
  var dir = (S.lang === 'ar') ? 'rtl' : 'ltr';
  app.setAttribute('dir', dir);
  document.documentElement.setAttribute('dir', dir);
  document.documentElement.setAttribute('lang', S.lang || 'ar');
  app.innerHTML=v;
  var sc=app.querySelector('.scroll');
  if(sc) sc.scrollTop=0;
  var fills=app.querySelectorAll('.fill[data-w]');
  for(var fi=0;fi<fills.length;fi++){
    (function(el){
      var w=el.getAttribute('data-w');
      setTimeout(function(){ el.style.width=w+'%'; }, 80);
    })(fills[fi]);
  }
  applyI18n(app);
  animateCounts(app);
  if(route.name==='search'){
    var qi = document.getElementById('q');
    if(qi && !qi.__wired){
      qi.__wired = true;
      qi.addEventListener('input', function(){
        var r = document.getElementById('searchres');
        if(r) r.innerHTML = searchResultsHtml(qi.value);
      }, false);
    }
  }
}

/* لحظة فرح صغيرة آخر الدرس */
function celebrate(lv, n, ok, qty){
  try{
    var d=document.createElement('div');
    d.className='celeb';
    d.innerHTML='<div class="celeb-card">'+
      '<div class="celeb-ring">'+I.check+'</div>'+
      '<div class="celeb-t">تمام! خلّصت الدرس</div>'+
      '<div class="celeb-s">'+esc(lv)+' · الدرس '+esc(String(n))+(qty?(' — '+ok+' من '+qty):'')+'</div>'+
    '</div>';
    document.body.appendChild(d);
    setTimeout(function(){
      if(!d.parentNode) return;
      d.className='celeb out';
      setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 320);
    }, 1750);
  }catch(e){}
}

/* ---------- الأحداث ---------- */
function onClick(e){
  var t=e.target;
  while(t && t!==document.body && !t.getAttribute) t=t.parentNode;
  var node=null, n=e.target;
  while(n && n!==document.body){
    if(n.getAttribute && (n.getAttribute('data-go')||n.getAttribute('data-act'))){ node=n; break; }
    n=n.parentNode;
  }
  if(!node) return;
  if(node.className && String(node.className).indexOf('tap') >= 0) ripple(node, e);
  var g=node.getAttribute('data-go');
  if(g){ sfx('tap'); buzz('light'); go(g); return; }
  var act=node.getAttribute('data-act');
  if(act!=='ans' && act!=='sans' && act!=='say'){ sfx('tap'); buzz('light'); }
  if(window.extraAct && extraAct(act, node)) return;
  if(act==='drawer'){
    var dr = document.getElementById('drw'), ov = document.getElementById('drwOv');
    if(dr){ dr.classList.toggle('on'); }
    if(ov){ ov.classList.toggle('on'); }
    return;
  }
  if(act==='drawerclose'){
    var dr2 = document.getElementById('drw'), ov2 = document.getElementById('drwOv');
    if(dr2) dr2.classList.remove('on');
    if(ov2) ov2.classList.remove('on');
    return;
  }
  if(act==='avatar'){ pickAvatar(); return; }
  if(act==='pushstate'){ pushRefresh(); return; }
  if(act==='update'){ updInstall(); return; }
  if(act==='quizstart'){ quizStart(); return; }
  if(act==='miststart'){ quizStartMode('mist'); return; }
  if(act==='remtest'){
    try{
      if(window.Android && window.Android.testReminder){
        var r = String(window.Android.testReminder(120));
        toast(r === 'ok' ? 'هيوصل بعد دقيقتين — اقفل البرنامج دلوقتى' : 'مش قادر أجدول الاختبار');
      } else { toast('الاختبار على الموبايل بس'); }
    }catch(e){}
    return;
  }
  if(act==='exactask'){ askExact(); return; }
  if(act==='battask'){ askBattery(); return; }
  if(act==='micask'){ try{ if(window.Android && window.Android.askMic) window.Android.askMic(); }catch(e){} return; }
  if(act==='micstart'){ window.__recId = node.getAttribute('data-id'); micStart(); return; }
  if(act==='micstop'){ micStop(); return; }
  if(act==='micplay'){ micPlay(); return; }
  if(act==='sayok'){
    var sid2 = node.getAttribute('data-id'), sv = node.getAttribute('data-v') === '1';
    if(!S.say) S.say = {};
    S.say[sid2] = {ok: sv, at: nowMs()};
    if(sv){ try{ sfx('correct'); }catch(e){} }
    save(); render();
    return;
  }
  if(act==='reptmpl'){
    var rf = node.getAttribute('data-f'), rt = node.getAttribute('data-t') || '';
    var D = reportData();
    D[rf] = (D[rf] ? (D[rf].replace(/\s+$/, '') + ' ') : '') + rt;
    save(); render();
    return;
  }
  if(act==='reportcheck'){ reportCheck(); return; }
  if(act==='reportshare'){
    var txt = reportText();
    if(!txt){ toast('اكتب حاجة الأول'); return; }
    try{
      if(window.Android && window.Android.copyText){ window.Android.copyText(txt); toast('اتنسخ'); return; }
    }catch(e){}
    try{ navigator.clipboard.writeText(txt); toast('اتنسخ'); }catch(e){ toast('مش قادر أنسخ هنا'); }
    return;
  }
  if(act==='intsay'){
    var iid = node.getAttribute('data-id');
    if(!S.interview) S.interview = {};
    S.interview[iid] = {at: nowMs()};
    save(); render();
    return;
  }
  if(act==='listenans'){
    var lid = node.getAttribute('data-id'), li = parseInt(node.getAttribute('data-i'), 10);
    var LL = window.LISTEN || [], lit = null;
    for(var q3=0;q3<LL.length;q3++){ if(LL[q3].id === lid) lit = LL[q3]; }
    if(lit){
      if(!S.listen) S.listen = {};
      S.listen[lid] = {sel: li, ok: li === lit.q.a, at: nowMs()};
      if(li === lit.q.a){ try{ sfx('correct'); }catch(e){} } else { try{ sfx('wrong'); }catch(e){} }
      save(); render();
    }
    return;
  }
  if(act==='listentext'){ window.__listenText = !window.__listenText; render(); return; }
  if(act==='storyans'){
    var sid = node.getAttribute('data-id'), qi = parseInt(node.getAttribute('data-q'), 10), oi = parseInt(node.getAttribute('data-i'), 10);
    if(!S.story) S.story = {};
    if(!S.story[sid]) S.story[sid] = {};
    S.story[sid][qi] = oi;
    try{ sfx('tap'); }catch(e){}
    save(); render();
    return;
  }
  if(act==='meddone'){
    var mk = node.getAttribute('data-k') || '';
    if(!S.med) S.med = {};
    S.med[mk] = !S.med[mk];
    save(); render();
    return;
  }
  if(act==='gramans'){
    var gid = node.getAttribute('data-g');
    var gi = parseInt(node.getAttribute('data-i'), 10);
    var GG = window.GRAMMAR || [], gg = null;
    for(var q1=0;q1<GG.length;q1++){ if(GG[q1].id === gid) gg = GG[q1]; }
    if(gg){
      if(!S.gram) S.gram = {};
      S.gram[gid] = {ok: gi === gg.q.a, at: nowMs()};
      if(gi === gg.q.a){ try{ sfx('correct'); }catch(e){} } else { try{ sfx('wrong'); }catch(e){} }
      save(); render();
    }
    return;
  }
  if(act==='mistdel'){
    var mi = parseInt(node.getAttribute('data-i'), 10);
    var ml = mistList();
    if(ml[mi]) mistRemove(ml[mi].q);
    render();
    return;
  }
  if(act==='quizans'){ quizAnswer(parseInt(node.getAttribute('data-i'),10)); return; }
  if(act==='authmode'){ window.__authMode = node.getAttribute('data-m') || 'signup'; render(); return; }
  if(act==='showpass'){
    var pw = $('inPass');
    if(pw){ pw.type = (pw.type === 'password') ? 'text' : 'password'; }
    return;
  }
  if(act==='forgot'){
    var fem = $('inEmail');
    var femail = fem ? String(fem.value).replace(/^\s+|\s+$/g,'') : '';
    var fbox = $('autherr');
    var fsay = function(msg, ok){
      if(fbox){ fbox.textContent = msg; fbox.style.display='block'; fbox.style.color = ok ? '#8FE3C0' : '#F0A8A8'; }
      else { toast(msg); }
    };
    if(!femail){ fsay('اكتب إيميلك فى الخانة الأول، وبعدها دوس تانى'); return; }
    fsay('بنجهّز اللينك…', true);
    cloudReset(femail, function(err){
      if(err){ fsay(err); return; }
      S.email = femail; save();
      fsay('بعتنالك لينك إعادة التعيين على ' + femail + ' — افتح الإيميل، دوس اللينك، واكتب باسورد جديد. بعدها ارجع هنا ودوس «دخول».', true);
    });
    return;
  }
  if(act==='login'){
    var nm=$('inName'), ph=$('inPhone'), em=$('inEmail'), pw2=$('inPass');
    if(nm && nm.value) S.name=nm.value;
    if(ph && ph.value) S.phone=ph.value;
    var email = em ? String(em.value).replace(/^\s+|\s+$/g,'') : '';
    var pass = pw2 ? String(pw2.value) : '';
    S.email = email;
    var enter = function(){ S.logged = true; save(); go('#/home'); };
    if(!email || !pass){ enter(); return; }
    if(!cloudConfigured()){
      S.cloud = {status:'local'};
      save(); enter();
      toast('السيرفر لسه مش متظبط — بياناتك محفوظة على الموبايل');
      return;
    }
    var fn = (window.__authMode === 'signin') ? cloudSignIn : cloudSignUp;
    fn(email, pass, function(err, o){
      if(!err && o){
        S.cloud = {uid:o.localId, idToken:o.idToken, refreshToken:o.refreshToken, email:email,
                   expiresAt: nowMs() + (parseInt(o.expiresIn || '3600', 10) - 60) * 1000,
                   status:'syncing', lastSync:null};
        save(); enter();
        syncNow(function(){});
        return;
      }
      if(err && err.indexOf('مفيش نت') >= 0){
        S.cloud = S.cloud || {};
        S.cloud.status = 'offline';
        save(); enter();
        toast('مفيش نت — سجّلت على الموبايل، وهنزامن أول ما النت يرجع');
        return;
      }
      var box = $('autherr');
      if(box){ box.textContent = err || 'حصلت مشكلة'; box.style.display = 'block'; }
      else toast(err || 'حصلت مشكلة');
    });
    return;
  }
  if(act==='start'){
    if(S.logged){ go('#/home'); }
    else { go('#/login'); }
    return;
  }
  if(act==='tab'){ lessonTab=parseInt(node.getAttribute('data-i'),10); render(); return; }
  if(act==='say'){ speak(node.getAttribute('data-t')); return; }
  if(act==='ans'){
    var k=node.getAttribute('data-k'), i=parseInt(node.getAttribute('data-i'),10);
    var st=quizState[k]||{i:0,sel:-1,ok:0,done:false};
    if(st.sel>=0) return;
    st.sel=i;
    var parts=k.split('-'), L=lessonOf(parts[0], parts[1]);
    var right = (L && L.q[st.i] && i===L.q[st.i].a);
    if(right){ st.ok++; sfx('correct'); buzz('light'); }
    else {
      sfx('wrong'); buzz('heavy');
      if(L && L.q[st.i]) addFlash(parts[0], parts[1], st.i, L.q[st.i]);
    }
    noteAnswer(right);
    bumpStreak();
    quizState[k]=st; render(); return;
  }
  if(act==='sans'){
    var k2=node.getAttribute('data-k'), i2=parseInt(node.getAttribute('data-i'),10);
    var arrS=window.DATA.sit.situations, sNum=String(k2).replace('sit-',''), sObj=null;
    for(var z=0;z<arrS.length;z++){ if(String(arrS[z].n)===sNum) sObj=arrS[z]; }
    if(sObj && i2===sObj.a){ sfx('correct'); buzz('light'); }
    else { sfx('wrong'); buzz('heavy'); }
    noteAnswer(!!(sObj && i2===sObj.a));
    quizState[k2]={sel:i2}; render(); return;
  }
  if(act==='nextq'){
    var k3=node.getAttribute('data-k');
    var st3=quizState[k3]||{i:0,sel:-1,ok:0,done:false};
    var p=k3.split('-');
    var L3=lessonOf(p[0],p[1]);
    if(L3 && st3.i+1<L3.q.length){ st3.i++; st3.sel=-1; quizState[k3]=st3; }
    else {
      st3.done=true; quizState[k3]=st3;
      markDone(p[0], parseInt(p[1],10));
      touch('progress'); bumpStreak();
      sfx('done'); buzz('light');
      celebrate(p[0], p[1], st3.ok, (L3 && L3.q) ? L3.q.length : 0);
    }
    render(); return;
  }
  if(act==='retry'){ quizState[node.getAttribute('data-k')]={i:0,sel:-1,ok:0,done:false}; render(); return; }
  if(act==='tick'){
    var n2=node.getAttribute('data-i');
    S.travel[n2]=!S.travel[n2];
    if(S.travel[n2]){ sfx('unlock'); buzz('light'); window.__justTick = n2; }
    touch('progress');
    save(); render(); return;
  }
  if(act==='editnum'){
    var f=node.getAttribute('data-f');
    var lbl=(f==='debt')?'الديون بالجنيه؟':'مدخراتك للسفر بالجنيه؟';
    var cur=(f==='debt')?S.debt:S.savings;
    askNum(lbl, cur, function(nn){ S[f]=nn; touch('money'); save(); render(); });
    return;
  }
  if(act==='savings'){
    askNum('مدخراتك للسفر بالجنيه؟', S.savings, function(num){ S.savings=num; touch('money'); save(); render(); });
    return;
  }
  if(act==='fx'){ refreshRate(true); return; }
  if(act==='sync'){ syncContent(true); return; }
  if(act==='sounds'){ S.sounds=!S.sounds; save(); if(S.sounds){ sfx('tap'); buzz('light'); } render(); return; }
  if(act==='dailyans'){
    var di = parseInt(node.getAttribute('data-i'), 10);
    var dq = todayQuestion();
    if(dq && !dailyState()){
      var ok = (di === dq.q.a);
      if(!S.daily) S.daily = {};
      S.daily[dayKey()] = {ok:ok, at:nowMs()};
      if(ok){ sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
      bumpStreak(); touch('daily');
      render();
    }
    return;
  }
  if(act==='lang'){ S.lang=node.getAttribute('data-l')||'ar'; save(); render(); return; }
  if(act==='theme'){ S.theme=node.getAttribute('data-t')||'navy'; save(); render(); return; }
  if(act==='tts'){ S.tts=!S.tts; save(); render(); return; }
  if(act==='notify'){ S.notify=!S.notify; save(); render(); return; }
  if(act==='saveprofile'){
    var fs=document.querySelectorAll('[data-field]');
    for(var q=0;q<fs.length;q++){ S[fs[q].getAttribute('data-field')]=fs[q].value; }
    save(); go('#/me'); return;
  }
}

/* ---------- لمسة الحياة ---------- */
function ripple(el, ev){
  try{
    if(!el || !el.appendChild) return;
    var rect = el.getBoundingClientRect();
    var r = document.createElement('span');
    r.className = 'ripple';
    var x = (ev && ev.clientX) ? (ev.clientX - rect.left) : (rect.width/2);
    var y = (ev && ev.clientY) ? (ev.clientY - rect.top) : (rect.height/2);
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    el.appendChild(r);
    setTimeout(function(){ if(r.parentNode) r.parentNode.removeChild(r); }, 520);
  }catch(e){}
}

function animateCounts(root){
  try{
    var els = root.querySelectorAll('[data-count]');
    for(var i=0;i<els.length;i++){
      (function(el){
        var target = parseFloat(el.getAttribute('data-count')) || 0;
        var final = el.textContent;            /* الرقم الصح مكتوب من الأول */
        if(!(target > 0)) return;
        try{ if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
        var dur = 700, start = null;
        try{
          function step(ts){
            if(!start) start = ts;
            var p = Math.min(1, (ts - start) / dur);
            var e = 1 - Math.pow(1 - p, 3);
            var v = Math.round(target * e);
            el.textContent = v.toLocaleString('en-US');
            if(p < 1) requestAnimationFrame(step);
            else el.textContent = final;
          }
          el.textContent = '0';
          requestAnimationFrame(step);
        }catch(err){ el.textContent = final; }
        /* ضمان: لو الحركة ما اشتغلتش، الرقم الحقيقى بيرجع مكانه */
        setTimeout(function(){ el.textContent = final; }, dur + 200);
      })(els[i]);
    }
  }catch(e){}
}

/* ---------- الشبكة ---------- */
/* كل طلب HTTP بيروح للجافا (مفيش CORS)، وفى المتصفح بيرجع لـXHR */
function netRequest(method, url, body, headers, cb){
  method = String(method || 'GET');
  if(window.Android && window.Android.httpRequest){
    var id = 'n' + (++__netSeq);
    __netCb[id] = function(err, code, text){ cb(err, code, text); };
    try{ window.Android.httpRequest(method, String(url), body == null ? '' : String(body), JSON.stringify(headers || {}), id); }
    catch(e){ delete __netCb[id]; cb('err'); return; }
    setTimeout(function(){ if(__netCb[id]){ delete __netCb[id]; cb('timeout'); } }, 20000);
    return;
  }
  try{
    var x = new XMLHttpRequest();
    var fired = false;
    var once = function(a,b,c){ if(fired) return; fired = true; cb(a,b,c); };
    x.open(method, url, true);
    x.timeout = 15000;
    if(headers){ for(var k in headers){ try{ x.setRequestHeader(k, headers[k]); }catch(e){} } }
    x.onreadystatechange = function(){
      if(x.readyState !== 4) return;
      if(x.status === 0){ once('net'); return; }
      once(null, x.status, x.responseText);
    };
    x.ontimeout = function(){ once('timeout'); };
    x.onerror = function(){ once('net'); };
    x.send(body ? body : null);
  }catch(e){ once('err'); }
}

/* جوّه الأبلكيشن الأندرويد بنسأل الجافا تجيب الطلب (مفيش CORS ولا مشاكل file://)،
   ولو مش موجود (متصفح) بنستخدم XHR عادى. */
var __netCb={}, __netSeq=0;
window.__netResult=function(id, code, body){
  var f=__netCb[id];
  if(!f) return;
  delete __netCb[id];
  if(code===0 || body===null || body===''){ f('net', code, body); return; }
  f(null, code, body);
};
function xhr(url, cb){
  if(window.Android && window.Android.httpGet){
    var id='n'+(++__netSeq);
    __netCb[id]=function(err, code, body){
      if(err){ cb(err); return; }
      if(code===200){ cb(null, body); return; }
      cb('status '+code);
    };
    try{ window.Android.httpGet(String(url), id); }
    catch(e){ delete __netCb[id]; cb('err'); return; }
    setTimeout(function(){ if(__netCb[id]){ delete __netCb[id]; cb('timeout'); } }, 16000);
    return;
  }
  try{
    var x=new XMLHttpRequest();
    x.open('GET', url, true);
    x.timeout=8000;
    x.onreadystatechange=function(){ if(x.readyState===4){ if(x.status===200){ cb(null, x.responseText); } else { cb('status '+x.status); } } };
    x.ontimeout=function(){ cb('timeout'); };
    x.onerror=function(){ cb('net'); };
    x.send();
  }catch(e){ cb('err'); }
}
function refreshRate(showMsg){
  var api=window.DATA.meta.rate.api;
  xhr(api, function(err, txt){
    if(err){ if(showMsg) toast('مفيش نت — آخر سعر محفوظ بتاريخه'); return; }
    try{
      var o=JSON.parse(txt);
      if(o && o.rates && o.rates.EGP){
        var d=new Date();
        S.rate={pair:'EUR/EGP', value:Math.round(o.rates.EGP*100)/100, date:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()), source:'سعر مباشر من API'};
        save();
        if(route.name==='money') render();
        if(showMsg) toast('السعر اتحدّث: '+S.rate.value+' ج.م');
      } else if(showMsg) toast('الـAPI رجّع رد غير متوقع');
    }catch(e){ if(showMsg) toast('مش قادر أقرا الرد'); }
  });
}
function pad(n){ return n<10?'0'+n:''+n; }

function syncContent(showMsg){
  var base=window.DATA.meta.app.home;
  xhr(base+'content/manifest.json', function(err, txt){
    if(err){ if(showMsg) toast('مفيش تحديث دلوقتى'); return; }
    try{
      var man=JSON.parse(txt);
      if(man && man.version && man.version!==window.DATA.meta.app.version){
        S.updateAvail = {version: man.version, lines: man.lines || [], size: man.size || ''};
        save();
        xhr(base+'content/all.json', function(e2, t2){
          if(e2){ if(showMsg) toast('التحميل فشل'); return; }
          try{
            var pack=JSON.parse(t2);
            if(pack && pack.levels){ window.DATA.levels=pack.levels; if(pack.sit) window.DATA.sit=pack.sit; if(pack.meta) window.DATA.meta=pack.meta; S.contentVersion=man.version; S.updateAvail=null; save(); render(); toast('اتحدّث لنسخة '+man.version); }
          }catch(e){ if(showMsg) toast('الملف مش سليم'); }
        });
      } else { S.updateAvail=null; save(); if(showMsg) toast('عندك آخر نسخة'); }
    }catch(e){ if(showMsg) toast('المانيفست مش سليم'); }
  });
}
function clearToasts(){
  var old = document.querySelectorAll('.toastbar');
  for(var i=0;i<old.length;i++){ if(old[i].parentNode) old[i].parentNode.removeChild(old[i]); }
}
function toast(msg){
  clearToasts();
  var d=document.createElement('div');
  d.className='toastbar';
  d.innerHTML=esc(msg);
  d.style.cssText='position:fixed;left:14px;right:14px;bottom:76px;background:rgba(10,21,38,.96);border:1px solid rgba(212,175,55,.4);color:#F3DA95;font-size:12px;padding:10px 14px;border-radius:12px;text-align:center;z-index:99';
  document.body.appendChild(d);
  setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 2600);
}

/* ---------- التشغيل ---------- */
function init(){
  S = load();
  preloadSfx();
  if(location.search.indexOf('demo')>=0){
    S.logged=true;
    if(!S.done.A1) S.done.A1=[1,2,3,4,5,6,7,8,9,10,11,12];
    if(!S.done.A2) S.done.A2=[1];
    S.travel[1]=true; S.travel[2]=true; S.travel[3]=true;
  }
  route = parseHash();
  window.addEventListener('hashchange', function(){ route=parseHash(); lessonTab=(route.name==='lesson')?lessonTab:0; render(); });
  document.addEventListener('click', onClick, false);
  document.addEventListener('input', function(e){
    try{
      var t2 = e.target;
      if(t2 && t2.getAttribute && t2.getAttribute('data-rep')){
        var D = reportData();
        D[t2.getAttribute('data-rep')] = t2.value;
        save();
      }
    }catch(err){}
  }, false);
  render();
  /* حالة الإشعارات الحقيقية من الموبايل + إعادة جدولة التذكيرات */
  try{
    if(window.Android && window.Android.notificationsState){
      var ns = String(window.Android.notificationsState());
      if(ns) S.notifState = {state: ns};
      save();
    }
  }catch(e){}
  try{ if(typeof syncReminders === 'function') syncReminders(); }catch(e){}
  if(S.logged){ refreshRate(false); syncContent(false); try{ syncVideos(); }catch(e){} try{ fetchPack(false); }catch(e){} try{ updCheck(function(u){ if(u) render(); }); }catch(e){} }
}
if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }
