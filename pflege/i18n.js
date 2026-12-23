/* PFLEGE — الترجمة: عربى / إنجليزى / ألمانى
   المحتوى الألمانى والدروس بيفضلوا زى ما هما. اللى بيتترجم هو واجهة البرنامج بس. */
'use strict';

var I18N = {
  /* التنقل */
  'الرئيسية':{en:'Home',de:'Start'},
  'الدروس':{en:'Lessons',de:'Lektionen'},
  'السفر':{en:'Travel',de:'Reise'},
  'الرسائل':{en:'Messages',de:'Nachrichten'},
  'أنا':{en:'Me',de:'Ich'},
  'الإعدادات':{en:'Settings',de:'Einstellungen'},
  'بياناتى':{en:'My details',de:'Meine Daten'},
  'الفلوس':{en:'Money',de:'Geld'},
  'مواقف الشغل':{en:'Work situations',de:'Arbeitssituationen'},

  /* الترحيب والتسجيل */
  'ألمانى للممرضين':{en:'German for Nurses',de:'Deutsch für Pflege'},
  'من التمريض فى مصر':{en:'From nursing in Egypt',de:'Von der Pflege in Ägypten'},
  'لشغل فى ألمانيا':{en:'to a job in Germany',de:'zur Arbeit in Deutschland'},
  'ابدأ':{en:'Start',de:'Los'},
  'سجّل وابدأ':{en:'Sign up and start',de:'Anmelden und starten'},
  'أول مرة بس — بعد كده البرنامج بيفتح على طول':{en:'First time only — after that the app opens straight away',de:'Nur beim ersten Mal — danach startet die App direkt'},
  'الاسم':{en:'Name',de:'Name'},
  'الموبايل':{en:'Mobile',de:'Handy'},
  'اسمك':{en:'Your name',de:'Dein Name'},

  /* الرئيسية */
  'الدرس الجاى':{en:'Next lesson',de:'Nächste Lektion'},
  'كمّل الدرس':{en:'Continue lesson',de:'Lektion fortsetzen'},
  'الطريق':{en:'Progress',de:'Fortschritt'},
  'المستوى الحالى':{en:'Current level',de:'Aktuelles Niveau'},
  'أوراق السفر':{en:'Travel papers',de:'Reisepapiere'},
  'موقف النهارده':{en:"Today's situation",de:'Situation von heute'},
  'من مواقف الشغل':{en:'From work situations',de:'Aus den Arbeitssituationen'},
  'اضغط تجاوب وتشوف الصح':{en:'Tap to answer and see the right one',de:'Tippen, antworten, Lösung sehen'},
  'افتح الفلوس':{en:'Open money',de:'Geld öffnen'},
  'تقديرى':{en:'Estimated',de:'Geschätzt'},
  'رسمى':{en:'Official',de:'Offiziell'},

  /* المستويات والدروس */
  'كل موقف بيحصل فى وردية حقيقية':{en:'Every situation happens on a real shift',de:'Jede Situation aus dem echten Dienst'},
  'بيتفتح لما تخلص 60% من اللى قبله':{en:'Opens when you finish 60% of the level before',de:'Öffnet bei 60% des vorherigen Niveaus'},
  'مش موجود':{en:'Not found',de:'Nicht gefunden'},
  'الدرس مش موجود':{en:'Lesson not found',de:'Lektion nicht gefunden'},
  'الجملة':{en:'Sentence',de:'Satz'},
  'الكلمات':{en:'Words',de:'Wörter'},
  'الاختبار':{en:'Quiz',de:'Test'},
  'جملة الدرس':{en:'Lesson sentence',de:'Lernsatz'},
  'كلمات الدرس':{en:'Lesson words',de:'Wörter der Lektion'},
  'نطق':{en:'Speak',de:'Hören'},
  'الكلمات والاختبار':{en:'Words and quiz',de:'Wörter und Test'},
  'يالا الاختبار':{en:"Let's take the quiz",de:'Zum Test'},
  'نتيجة الاختبار':{en:'Quiz result',de:'Testergebnis'},
  'الدرس اتسجل خلاص فى تقدمك':{en:'Saved to your progress',de:'Im Fortschritt gespeichert'},
  'السؤال اللى بعده':{en:'Next question',de:'Nächste Frage'},
  'خلّص الدرس':{en:'Finish lesson',de:'Lektion beenden'},
  'ارجع للدروس':{en:'Back to lessons',de:'Zurück zu den Lektionen'},
  'جرّب تانى':{en:'Try again',de:'Nochmal versuchen'},
  'تمام! خلّصت الدرس':{en:'Done! Lesson finished',de:'Fertig! Lektion abgeschlossen'},

  /* المواقف */
  'الموقف':{en:'Situation',de:'Situation'},
  'تقول إيه ليها؟':{en:'What do you say?',de:'Was sagst du?'},
  'اختار إجابة':{en:'Pick an answer',de:'Antwort wählen'},

  /* السفر */
  'السفر لألمانيا':{en:'Travel to Germany',de:'Reise nach Deutschland'},
  'خلّصت':{en:'Completed',de:'Erledigt'},
  'الأوراق':{en:'Papers',de:'Papiere'},
  'التصديق':{en:'Legalisation',de:'Beglaubigung'},
  'بعد الوصول':{en:'After arrival',de:'Nach der Ankunft'},
  'مصر مش فى لاهاى':{en:'Egypt is not in the Hague Convention',de:'Ägypten ist nicht in Den Haag'},
  'بتتطلب بعدين':{en:'Needed later',de:'Später nötig'},

  /* الفلوس */
  'الإجمالى التقديرى':{en:'Estimated total',de:'Geschätzte Summe'},
  'عدّل':{en:'Edit',de:'Ändern'},
  'مدخراتى للسفر':{en:'My travel savings',de:'Meine Ersparnisse'},
  'سعر اليورو':{en:'Euro rate',de:'Euro-Kurs'},
  'حدّث':{en:'Refresh',de:'Aktualisieren'},
  'المصاريف':{en:'Costs',de:'Kosten'},
  'بنود':{en:'items',de:'Posten'},
  'الحساب المقفول':{en:'Blocked account',de:'Sperrkonto'},
  'الطريقين':{en:'Two routes',de:'Zwei Wege'},
  'فرق كبير':{en:'A big difference',de:'Ein großer Unterschied'},
  'كل الأرقام تقديرى إلا اللى مكتوب عليها رسمى':{en:'All figures are estimates unless marked official',de:'Alle Zahlen geschätzt, außer als offiziell markiert'},

  /* الرسائل */
  'تحديثات البرنامج ورسايل من عزت':{en:'App updates and messages from Ezzat',de:'App-Updates und Nachrichten von Ezzat'},
  'من':{en:'From',de:'Von'},
  'نزّل التحديث':{en:'Download update',de:'Update laden'},

  /* أنا وبياناتى */
  'دوس على أى سطر تعدّله':{en:'Tap any line to edit it',de:'Zum Ändern antippen'},
  'ملفى المالى':{en:'My money file',de:'Meine Finanzen'},
  'ديون عليّا':{en:'My debts',de:'Meine Schulden'},
  'تكلفة السفر التقديرية':{en:'Estimated travel cost',de:'Geschätzte Reisekosten'},
  'مستواك':{en:'Your level',de:'Dein Niveau'},
  'الخطوة الجاية':{en:'Next step',de:'Nächster Schritt'},
  'الاسم بالكامل':{en:'Full name',de:'Vollständiger Name'},
  'المؤهل':{en:'Qualification',de:'Abschluss'},
  'سنة التخرج':{en:'Graduation year',de:'Abschlussjahr'},
  'المدينة':{en:'City',de:'Stadt'},
  'الولاية المستهدفة':{en:'Target state',de:'Ziel-Bundesland'},

  /* الإعدادات */
  'الأصوات':{en:'Sounds',de:'Töne'},
  'الصوت':{en:'Sound',de:'Ton'},
  'دوسة، اهتزاز، صح وغلط، وتشجيع':{en:'Tap, vibration, right and wrong, reward',de:'Tippen, Vibration, richtig, falsch, Belohnung'},
  'نطق الممرضة':{en:'German speech',de:'Deutsche Aussprache'},
  'صوت ألمانى من الموبايل':{en:'German voice from the phone',de:'Deutsche Stimme vom Handy'},
  'الإشعارات':{en:'Notifications',de:'Mitteilungen'},
  'تذكير الوردية والمراجعة':{en:'Shift and review reminders',de:'Erinnerungen für Dienst und Wiederholung'},
  'اللغة':{en:'Language',de:'Sprache'},
  'الألوان':{en:'Colours',de:'Farben'},
  'مفتوح':{en:'On',de:'An'},
  'مقفول':{en:'Off',de:'Aus'},
  'مفتوحة':{en:'On',de:'An'},
  'مقفولة':{en:'Off',de:'Aus'},
  'عربى':{en:'Arabic',de:'Arabisch'},
  'إنجليزى':{en:'English',de:'Englisch'},
  'ألمانى':{en:'German',de:'Deutsch'},
  'كحلى ودهبى':{en:'Navy & gold',de:'Marine & Gold'},
  'زمردى':{en:'Emerald',de:'Smaragd'},
  'بنفسجى':{en:'Violet',de:'Violett'},
  'فحمى دافى':{en:'Warm charcoal',de:'Warmes Anthrazit'},
  'النسخة':{en:'Version',de:'Version'},

  /* رسايل صغيرة */
  'عندك آخر نسخة':{en:'You have the latest version',de:'Du hast die neueste Version'},
  'مفيش تحديث دلوقتى':{en:'No update right now',de:'Gerade kein Update'},
  'التحميل فشل':{en:'Download failed',de:'Download fehlgeschlagen'},
  'الملف مش سليم':{en:'The file is not valid',de:'Die Datei ist ungültig'},
  'المانيفست مش سليم':{en:'The manifest is not valid',de:'Das Manifest ist ungültig'},
  'مش قادر أقرا الرد':{en:"Can't read the reply",de:'Antwort nicht lesbar'},
  'الـAPI رجّع رد غير متوقع':{en:'The API returned something unexpected',de:'Die API antwortete unerwartet'},
  'مفيش نت — آخر سعر محفوظ بتاريخه':{en:'No internet — showing the last saved rate with its date',de:'Kein Internet — letzter gespeicherter Kurs mit Datum'},
  'سعر مباشر من API':{en:'Live rate from the API',de:'Live-Kurs von der API'},
  'مدخراتك للسفر بالجنيه؟':{en:'Your travel savings in EGP?',de:'Deine Ersparnisse in EGP?'},
  'الديون بالجنيه؟':{en:'Your debts in EGP?',de:'Deine Schulden in EGP?'},
  'صوت الألمانى مش متثبت على الموبايل. ثبّته من إعدادات الموبايل ← اللغة والإدخال ← تحويل النص لكلام ← ألمانى':{en:'German voice is not installed. Install it in phone Settings → Language & input → Text-to-speech → German',de:'Deutsche Stimme fehlt. Handy-Einstellungen → Sprache & Eingabe → Text-in-Sprache → Deutsch'},
/* كمّل الناقص */
  'اللغة والألوان والصوت':{en:'Language, colours and sound',de:'Sprache, Farben und Ton'},
  'واجهة البرنامج':{en:'App interface',de:'App-Oberfläche'},
  'اختار اللى يريحك':{en:'Pick what suits you',de:'Wähle, was dir gefällt'},
  'زي ما تحب':{en:'As you like',de:'Wie du magst'},
  'الدروس نفسها بتفضل ألمانى بمعناها — اللى بيتغير لغة الواجهة بس':{en:'Lessons stay German with their meaning — only the interface changes',de:'Die Lektionen bleiben Deutsch mit Bedeutung — nur die Oberfläche wechselt'},
  'الحساب المقفول لوحده':{en:'Blocked account alone',de:'Sperrkonto allein'},
  'الحساب المقفول بيتغير كل سنة — راجعه فى يناير':{en:'The blocked amount changes every year — check it in January',de:'Der Sperrbetrag ändert sich jährlich — im Januar prüfen'},
  'النطق:':{en:'Pronunciation:',de:'Aussprache:'},
  'الحساب المقفول':{en:'Blocked account',de:'Sperrkonto'},
  'المؤهل':{en:'Qualification',de:'Abschluss'},
  'مش متحسب هنا':{en:'Not counted here',de:'Nicht enthalten'},
  'بيانات السفر والفلوس من ملف البحث':{en:'Travel and money figures from the research file',de:'Reise- und Geldangaben aus der Recherche'},
  'ألمانى للممرضين · مستوى':{en:'German for Nurses · level',de:'Deutsch für Pflege · Niveau'}
};

/* جُمل فيها أرقام — بتتترجم بالنمط */
var I18N_PATTERNS = [
  [/^(\d+)\s*من\s*(\d+)$/, '$1 of $2', '$1 von $2'],
  [/^(\d+)\s*من\s*(\d+)\s*دروس$/, '$1 of $2 lessons', '$1 von $2 Lektionen'],
  [/^(\d+)\s*من\s*(\d+)\s*خطوات$/, '$1 of $2 steps', '$1 von $2 Schritten'],
  [/^سؤال\s*(\d+)\s*من\s*(\d+)$/, 'Question $1 of $2', 'Frage $1 von $2'],
  [/^مستوى\s*([A-Z]\d)$/, 'Level $1', 'Niveau $1'],
  [/^افتح\s*([A-Z]\d)$/, 'Open $1', '$1 öffnen'],
  [/^الدرس\s*(\d+)\s*·\s*([A-Z]\d)$/, 'Lesson $1 · $2', 'Lektion $1 · $2'],
  [/^الدرس\s*(\d+)$/, 'Lesson $1', 'Lektion $1'],
  [/^موقف\s*(\d+)$/, 'Situation $1', 'Situation $1'],
  [/^(\d+)\s*درس$/, '$1 lessons', '$1 Lektionen'],
  [/^(\d+)\s*كلمة$/, '$1 words', '$1 Wörter'],
  [/^(\d+)\s*موقف$/, '$1 situations', '$1 Situationen'],
  [/^أهلاً\s*(.+)$/, 'Hello $1', 'Hallo $1'],
  [/^من\s*(.+)$/, 'From $1', 'Von $1'],
  [/^فاضل\s*(.+)$/, '$1 left', '$1 übrig'],
  [/^الحجم\s*(.+)\s*·\s*نزّله على واى فاى$/, 'Size $1 · download on Wi-Fi', 'Größe $1 · über WLAN laden'],
  [/^النسخة\s*(.+)$/, 'Version $1', 'Version $1'],
  [/^(\d+)\s*جديدة$/, '$1 new', '$1 neu'],
  [/^مفيش رسائل تانية\s*·\s*آخر تحديث\s*(.+)$/, 'No more messages · last update $1', 'Keine weiteren Nachrichten · letztes Update $1'],
  [/^الدرس\s*(\d+)\s*·\s*([A-Z]\d)\s*—\s*(.+)$/, 'Lesson $1 · $2 — $3', 'Lektion $1 · $2 — $3'],
  [/^امتحان\s*([A-Z]\d)$/, 'Exam $1', 'Prüfung $1'],
  [/^متزامن\s*·\s*(.+)$/, 'synced · $1', 'synchronisiert · $1'],
  [/^النهارده:\s*(.+)$/, 'Today: $1', 'Heute: $1'],
  [/^فاضل\s*(.+)\s*على\s*(.+)$/, '$1 left of $2', '$1 von $2 übrig']
];

function i18nLang(){ return (typeof S!=='undefined' && S && S.lang) ? S.lang : 'ar'; }

function t(s){
  var l = i18nLang();
  if(l === 'ar' || s == null) return s;
  var e = I18N[s];
  if(e && e[l]) return e[l];
  return s;
}

function trText(txt){
  var l = i18nLang();
  if(l === 'ar' || !txt) return txt;
  var raw = String(txt);
  var trimmed = raw.replace(/^\s+|\s+$/g, '');
  if(!trimmed) return raw;
  if(!/[\u0600-\u06FF]/.test(trimmed)) return raw;
  var e = I18N[trimmed];
  if(e && e[l]) return raw.replace(trimmed, e[l]);
  for(var i=0;i<I18N_PATTERNS.length;i++){
    var m = trimmed.match(I18N_PATTERNS[i][0]);
    if(m){
      var repl = I18N_PATTERNS[i][l === 'en' ? 1 : 2];
      var out = repl.replace(/\$(\d)/g, function(_, d){ return m[parseInt(d,10)] || ''; });
      return raw.replace(trimmed, out);
    }
  }
  return raw;
}

function applyI18n(root){
  if(!root || i18nLang() === 'ar') return;
  try{
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n, nodes = [];
    while((n = walker.nextNode())) nodes.push(n);
    for(var i=0;i<nodes.length;i++){
      var node = nodes[i];
      if(node.parentNode && node.parentNode.tagName === 'SCRIPT') continue;
      var v = trText(node.nodeValue);
      if(v !== node.nodeValue) node.nodeValue = v;
    }
    var ph = root.querySelectorAll('[placeholder]');
    for(var j=0;j<ph.length;j++){
      var p = ph[j].getAttribute('placeholder');
      var pv = trText(p);
      if(pv !== p) ph[j].setAttribute('placeholder', pv);
    }
  }catch(e){}
}

/* ===== إضافات النسخة ٢.٣ ===== */
(function(){
  var add = {
    'تحديد المستوى':{en:'Placement test',de:'Einstufungstest'},
    '١٢ سؤال بيحددوا تبدأ منين':{en:'12 questions decide where you start',de:'12 Fragen zeigen, wo du startest'},
    'مستواك':{en:'Your level',de:'Dein Niveau'},
    'هتبدأ من هنا':{en:'You start here',de:'Hier startest du'},
    'أعد الاختبار':{en:'Retake the test',de:'Test wiederholen'},
    'شوف نتيجتك':{en:'See your result',de:'Ergebnis ansehen'},
    'السؤال اللى بعده':{en:'Next question',de:'Nächste Frage'},
    'الخطة اليومية':{en:'Daily plan',de:'Tagesplan'},
    'حدد تخلص المستوى إمتى':{en:'Pick when you finish the level',de:'Wann willst du das Niveau schaffen?'},
    'هدفك':{en:'Your goal',de:'Dein Ziel'},
    'مهام النهارده':{en:"Today's tasks",de:'Aufgaben für heute'},
    'التاريخ':{en:'Date',de:'Datum'},
    'احفظ الخطة':{en:'Save the plan',de:'Plan speichern'},
    'شيل الخطة':{en:'Remove the plan',de:'Plan entfernen'},
    'خطة النهارده':{en:"Today's plan",de:'Plan für heute'},
    'حدد هدفك':{en:'Set your goal',de:'Ziel setzen'},
    'افتح الخطة':{en:'Open the plan',de:'Plan öffnen'},
    'امتحان المستوى':{en:'Level exam',de:'Niveauprüfung'},
    'نتيجة الامتحان':{en:'Exam result',de:'Prüfungsergebnis'},
    'نجحت':{en:'Passed',de:'Bestanden'},
    'لسه محتاج مراجعة':{en:'Needs another look',de:'Noch nicht bestanden'},
    'شارك النتيجة كصورة':{en:'Share the result as an image',de:'Ergebnis als Bild teilen'},
    'امتحان تانى':{en:'Another exam',de:'Noch eine Prüfung'},
    'ارجع للدروس':{en:'Back to lessons',de:'Zurück zu den Lektionen'},
    'سلّم الامتحان':{en:'Hand in the exam',de:'Prüfung abgeben'},
    'كلمة النهارده':{en:'Word of the day',de:'Wort des Tages'},
    'بتتغير كل يوم':{en:'Changes every day',de:'Ändert sich täglich'},
    'إحصائيات الأسبوع':{en:'Weekly stats',de:'Wochenstatistik'},
    'آخر ٧ أيام':{en:'Last 7 days',de:'Letzte 7 Tage'},
    'دقايق المذاكرة':{en:'Minutes studied',de:'Lernminuten'},
    'الدقة':{en:'Accuracy',de:'Trefferquote'},
    'لسه مفيش إجابات':{en:'No answers yet',de:'Noch keine Antworten'},
    'من كل إجاباتك':{en:'of all your answers',de:'aller deiner Antworten'},
    'جاوب أول سؤال عشان يبدأ الحساب':{en:'Answer your first question to start counting',de:'Beantworte die erste Frage, dann zählt es'},
    'إجابات صح':{en:'correct answers',de:'richtige Antworten'},
    'أكتر كلمات بتغلط فيها':{en:'Words you get wrong most',de:'Wörter mit den meisten Fehlern'},
    'الامتحانات':{en:'Exams',de:'Prüfungen'},
    'النتايج المحفوظة':{en:'Saved results',de:'Gespeicherte Ergebnisse'},
    'لسه مفيش كلمات غلط — كمّل دروس وامتحانات':{en:'No wrong words yet — keep going with lessons and exams',de:'Noch keine Fehlerwörter — mach weiter mit Lektionen und Prüfungen'},
    'لسه مفيش امتحان':{en:'No exam yet',de:'Noch keine Prüfung'},
    'التعلم':{en:'Learning',de:'Lernen'},
    'خطط ومستوى':{en:'Plans and level',de:'Pläne und Niveau'},
    'إحصائياتى':{en:'My stats',de:'Meine Statistik'},
    'امتحان':{en:'Exam',de:'Prüfung'},
    'الصورة اتنزلت':{en:'Image downloaded',de:'Bild gespeichert'},
    'الصورة جاهزة — اختار فين تبعتها':{en:'Image ready — choose where to send it',de:'Bild bereit — wähle das Ziel'},
    'مستوى':{en:'Level',de:'Niveau'},
    'صح':{en:'right',de:'richtig'},
    'غلط':{en:'wrong',de:'falsch'},
    'مرة':{en:'times',de:'Mal'}
  };
  var add2 = {
    'شارك نسخة الويب':{en:'Share the web version',de:'Web-Version teilen'},
    'انسخ لينك الويب':{en:'Copy the web link',de:'Web-Link kopieren'},
    'نسخة ويب من غير تحميل':{en:'Web version, no install',de:'Web-Version ohne Installation'},
    'لينك يفتح على أى موبايل من غير تحميل':{en:'A link that opens on any phone without installing',de:'Ein Link, der auf jedem Handy ohne Installation öffnet'},
    'لو المشاركة مش شغالة، انسخه والصقه فى واتساب':{en:'If sharing fails, copy it and paste it in WhatsApp',de:'Wenn Teilen nicht geht, kopieren und in WhatsApp einfügen'},
    'اللينك اتنسخ — ابعته لأى حد':{en:'Link copied — send it to anyone',de:'Link kopiert — schick ihn weiter'},
    'شارك التطبيق':{en:'Share the app',de:'App teilen'}
  };
  var add3 = {
    'تحديث المحتوى':{en:'Update content',de:'Inhalt aktualisieren'},
    'المحتوى':{en:'Content',de:'Inhalt'},
    'المحتوى المدمج':{en:'Built-in content',de:'Mitgelieferter Inhalt'},
    'جمل جاهزة':{en:'Ready phrases',de:'Fertige Sätze'},
    'كلمات وجمل وحوارات جديدة من غير تحديث التطبيق':{en:'New words, phrases and dialogues without updating the app',de:'Neue Wörter, Sätze und Dialoge ohne App-Update'},
    'ارجع للمحتوى المدمج':{en:'Back to built-in content',de:'Zurück zum mitgelieferten Inhalt'},
    'المحتوى محدّث':{en:'Content is up to date',de:'Inhalt ist aktuell'},
    'مفيش نت — المحتوى المحفوظ شغال':{en:'No internet — the saved content still works',de:'Kein Internet — gespeicherter Inhalt funktioniert'},
    'رجع للمحتوى المدمج':{en:'Back to built-in content',de:'Zurück zum mitgelieferten Inhalt'},
    'لو الحزمة عملت مشكلة':{en:'If a pack causes trouble',de:'Falls ein Paket Probleme macht'},
    'دوّر على جملة أو موقف':{en:'Search a phrase or situation',de:'Satz oder Situation suchen'},
    'العلامات الحيوية':{en:'Vital signs',de:'Vitalzeichen'},
    'الأدوية':{en:'Medication',de:'Medikamente'},
    'الوجع والجرح':{en:'Pain and wounds',de:'Schmerz und Wunde'},
    'النضافة':{en:'Hygiene',de:'Hygiene'},
    'الوردية والتبديل':{en:'Shift and handover',de:'Dienst und Übergabe'},
    'الأكل والشرب':{en:'Food and drink',de:'Essen und Trinken'},
    'الحركة والوقوع':{en:'Mobility and falls',de:'Mobilität und Stürze'},
    'الإخراج':{en:'Excretion',de:'Ausscheidung'},
    'التنفس':{en:'Breathing',de:'Atmung'},
    'الأوراق والإجراءات':{en:'Paperwork',de:'Verwaltung'}
  };
  var add4 = {
    'التذكيرات':{en:'Reminders',de:'Erinnerungen'},
    'الإشعارات مفعّلة':{en:'Notifications are on',de:'Benachrichtigungen an'},
    'الإشعارات مقفولة':{en:'Notifications are off',de:'Benachrichtigungen aus'},
    'اسمح بالإشعارات':{en:'Allow notifications',de:'Benachrichtigungen erlauben'},
    'تذكير المراجعة':{en:'Review reminder',de:'Wiederholung erinnern'},
    'سؤال اليوم':{en:'Question of the day',de:'Frage des Tages'},
    'تذكير الوردية':{en:'Shift reminder',de:'Schichterinnerung'},
    'شغّل الكل':{en:'Turn all on',de:'Alle einschalten'},
    'اقفل الكل':{en:'Turn all off',de:'Alle ausschalten'},
    'تشغيل':{en:'Turn on',de:'Einschalten'},
    'إيقاف':{en:'Turn off',de:'Ausschalten'},
    'مفعّل':{en:'On',de:'An'},
    'مقفول':{en:'Off',de:'Aus'},
    'الإشعارات مرفوضة من إعدادات الموبايل — لازم تسمح بيها الأول.':{en:'Notifications are blocked in the phone settings — allow them first.',de:'Benachrichtigungen sind in den Handy-Einstellungen blockiert — erst erlauben.'},
    'لسه مطلبتش إذن الإشعارات — دوس «اسمح بالإشعارات».':{en:'Permission not asked yet — tap "Allow notifications".',de:'Noch keine Erlaubnis — tippe auf "Benachrichtigungen erlauben".'},
    'التذكيرات بتوصل على الموبايل حتى لو البرنامج مقفول.':{en:'Reminders arrive even when the app is closed.',de:'Erinnerungen kommen auch, wenn die App geschlossen ist.'}
  };
  var add10 = {
    'كل حاجة فى القسم ده':{en:'Everything in this section',de:'Alles in diesem Bereich'},
    'أقسام':{en:'items',de:'Einträge'}
  };
  for(var k10 in add10){ I18N[k10] = add10[k10]; }
  var add9 = {
    'كويز ٥ دقايق':{en:'5-minute quiz',de:'5-Minuten-Quiz'},
    'كويز سريع':{en:'Quick quiz',de:'Schnelles Quiz'},
    'أسئلة من كل المستويات · الوقت ٥ دقايق':{en:'Questions from every level · 5 minutes',de:'Fragen aus allen Niveaus · 5 Minuten'},
    '١٢ سؤال من كل اللى خدته':{en:'12 questions from everything you have done',de:'12 Fragen aus allem, was du gemacht hast'},
    '٥ دقايق بس — والنتيجة فى الآخر':{en:'5 minutes only — result at the end',de:'Nur 5 Minuten — Ergebnis am Ende'},
    'ابدأ الكويز':{en:'Start the quiz',de:'Quiz starten'},
    'آخر نتيجة':{en:'Last result',de:'Letztes Ergebnis'},
    'أخطاء محفوظة':{en:'Saved mistakes',de:'Gespeicherte Fehler'},
    'هتراجعها بعدين':{en:'to review later',de:'später wiederholen'},
    'صح':{en:'correct',de:'richtig'},
    'الأخطاء':{en:'Mistakes',de:'Fehler'},
    'الصح':{en:'Correct',de:'Richtig'},
    'الوقت':{en:'Time',de:'Zeit'},
    'مفيش ولا غلطة — تمام':{en:'No mistakes at all — nice',de:'Kein einziger Fehler — super'},
    'كويز تانى':{en:'Another quiz',de:'Noch ein Quiz'},
    'ارجع للرئيسية':{en:'Back home',de:'Zur Startseite'}
  };
  for(var k9 in add9){ I18N[k9] = add9[k9]; }
  var add8 = {
    'خلصت':{en:'Finished',de:'Geschafft'},
    'من':{en:'of',de:'von'}
  };
  for(var k8 in add8){ I18N[k8] = add8[k8]; }
  var add7 = {
    'صورة الحساب':{en:'Profile picture',de:'Profilbild'},
    'من معرض الموبايل · بتتخزن على الجهاز بس':{en:'From your gallery · stays on this phone only',de:'Aus der Galerie · bleibt nur auf diesem Gerät'},
    'اختار صورة':{en:'Choose picture',de:'Bild wählen'},
    'غيّر':{en:'Change',de:'Ändern'}
  };
  for(var k7 in add7){ I18N[k7] = add7[k7]; }
  var add6 = {
    'مستواك':{en:'Your level',de:'Dein Niveau'},
    'السلسلة':{en:'Streak',de:'Serie'},
    'درس':{en:'lessons',de:'Lektionen'},
    'يوم':{en:'days',de:'Tage'},
    'شوف النهارده':{en:'Open today',de:'Heute öffnen'},
    'كلمة مستنية تراجعها':{en:'words waiting for review',de:'Wörter zur Wiederholung'},
    'ابدأ المراجعة':{en:'Start review',de:'Wiederholung starten'},
    'فاضل':{en:'left',de:'übrig'},
    'حدد هدفك واعرف كل يوم تذاكر كام':{en:'Set your goal and see how much to study daily',de:'Ziel setzen und sehen, wie viel täglich'},
    'الدرس':{en:'Lesson',de:'Lektion'}
  };
  for(var k6 in add6){ I18N[k6] = add6[k6]; }
  var add5 = {
    'النهارده':{en:'Today',de:'Heute'},
    'المراجعة':{en:'Review',de:'Wiederholung'},
    'إحصائياتى':{en:'My stats',de:'Meine Statistik'},
    'القاموس الطبى':{en:'Medical dictionary',de:'Medizinisches Wörterbuch'},
    'جمل جاهزة':{en:'Ready phrases',de:'Fertige Sätze'},
    'حوارات الوردية':{en:'Shift dialogues',de:'Schichtdialoge'},
    'اكتب بالألمانى':{en:'Write in German',de:'Auf Deutsch schreiben'},
    'وردياتى':{en:'My shifts',de:'Meine Schichten'},
    'شهاداتى':{en:'My certificates',de:'Meine Zertifikate'},
    'بحث':{en:'Search',de:'Suche'},
    'التعلّم':{en:'Learning',de:'Lernen'},
    'المحتوى':{en:'Content',de:'Inhalt'},
    'حاجاتى':{en:'Mine',de:'Meins'},
    'كلمة النهارده':{en:"Today's word",de:'Wort von heute'},
    'يوم ورا بعض':{en:'days in a row',de:'Tage in Folge'},
    'لسه النهارده':{en:'not yet today',de:'heute noch nicht'},
    'النهارده اتحسب ✓':{en:'counted today ✓',de:'heute gezählt ✓'},
    'حساب محلى':{en:'local account',de:'lokales Konto'},
    'غير متزامن':{en:'not synced',de:'nicht synchronisiert'},
    'جارى المزامنة…':{en:'syncing…',de:'wird synchronisiert…'},
    'متزامن':{en:'synced',de:'synchronisiert'},
    'امتحان':{en:'Exam',de:'Prüfung'},
    'مستوى':{en:'Level',de:'Niveau'},
    'حاجات صغيرة كل يوم':{en:'Small things every day',de:'Kleine Dinge jeden Tag'},
    'الدروس والمستويات':{en:'Lessons and levels',de:'Lektionen und Niveaus'},
    'حاجاتى':{en:'Mine',de:'Meins'},
    'السفر لألمانيا':{en:'Travel to Germany',de:'Reise nach Deutschland'},
    'من غير اسم لسه':{en:'No name yet',de:'Noch kein Name'}
  };
  for(var k5 in add5){ I18N[k5] = add5[k5]; }
  for(var k4 in add4){ I18N[k4] = add4[k4]; }
  for(var k3 in add3){ I18N[k3] = add3[k3]; }
  for(var k2 in add2){ I18N[k2] = add2[k2]; }
  for(var k in add){ I18N[k] = add[k]; }
})();
