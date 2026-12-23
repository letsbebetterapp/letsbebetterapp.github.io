/* ألمانى للممرضين — محتوى إضافى: حوارات، قاموس طبى، تمارين كتابة */
'use strict';

window.DIALOGUES = [
  {
    id:'uebergabe', t_ar:'التبديل الصبح', t_de:'Die Übergabe', icon:'shift',
    lines:[
      {de:'Guten Morgen, ich übernehme die Station.', ar:'صباح الخير، أنا هستلم الوردية.'},
      {de:'Zimmer drei hat seit gestern Fieber.', ar:'أوضة تلاتة عندها حرارة من امبارح.'},
      {de:'Wie hoch ist die Temperatur?', ar:'الحرارة كام؟'},
      {de:'Achtunddreißig Komma fünf Grad.', ar:'٣٨.٥ درجة.'},
      {de:'Hat er Schmerzmittel bekommen?', ar:'خد مسكن؟'},
      {de:'Ja, um sechs Uhr morgens.', ar:'أيوه، الساعة ٦ الصبح.'}
    ],
    q:{q:'إيه اللى عند مريض أوضة تلاتة؟', o:['حرارة','كحة','مغص'], a:0}
  },
  {
    id:'schmerz', t_ar:'المريض عنده وجع', t_de:'Der Patient hat Schmerzen', icon:'pain',
    lines:[
      {de:'Guten Tag, wie geht es Ihnen?', ar:'نهارك سعيد، إنت عامل إيه؟'},
      {de:'Ich habe starke Schmerzen im Bauch.', ar:'عندى وجع شديد فى بطنى.'},
      {de:'Auf einer Skala von eins bis zehn — wie stark?', ar:'من ١ لـ١٠ — قد إيه؟'},
      {de:'Acht.', ar:'تمانية.'},
      {de:'Ich gebe Ihnen ein Schmerzmittel.', ar:'أنا هديك مسكن.'},
      {de:'Danke, das hilft mir.', ar:'شكراً، ده بيساعدنى.'}
    ],
    q:{q:'المريض حط وجعه كام من ١٠؟', o:['ستة','تمانية','عشرة'], a:1}
  },
  {
    id:'medikament', t_ar:'الدوا', t_de:'Die Medikamente', icon:'med',
    lines:[
      {de:'Hier ist Ihre Tablette.', ar:'اتفضل الحباية بتاعتك.'},
      {de:'Wofür ist die Tablette?', ar:'الحباية دى بتاعة إيه؟'},
      {de:'Gegen den Blutdruck.', ar:'لضغط الدم.'},
      {de:'Muss ich sie mit Wasser nehmen?', ar:'لازم آخدها بماية؟'},
      {de:'Ja, bitte mit einem Glas Wasser.', ar:'أيوه، بكوباية ماية.'},
      {de:'Und nach dem Essen?', ar:'وبعد الأكل؟'},
      {de:'Nein, vor dem Essen.', ar:'لأ، قبل الأكل.'}
    ],
    q:{q:'الحباية بتتاخد إمتى؟', o:['قبل الأكل','بعد الأكل','بالليل'], a:0}
  },
  {
    id:'aufnahme', t_ar:'استقبال مريض جديد', t_de:'Die Aufnahme', icon:'admit',
    lines:[
      {de:'Guten Tag, sind Sie Herr Omar?', ar:'نهارك سعيد، حضرتك مستر عمر؟'},
      {de:'Ja, ich bin neu hier.', ar:'أيوه، أنا جديد هنا.'},
      {de:'Wie heißen Sie mit Nachnamen?', ar:'اسم العيلة إيه؟'},
      {de:'Omar.', ar:'عمر.'},
      {de:'Haben Sie Allergien?', ar:'عندك حساسية من حاجة؟'},
      {de:'Nur gegen Penicillin.', ar:'بس من البنسلين.'}
    ],
    q:{q:'المريض عنده حساسية من إيه؟', o:['البنسلين','الأسبرين','اللبن'], a:0}
  },
  {
    id:'hygiene', t_ar:'النضافة قبل الشاش', t_de:'Hygiene vor dem Verband', icon:'hygiene',
    lines:[
      {de:'Ich wechsle jetzt den Verband.', ar:'أنا هغير الشاش دلوقتى.'},
      {de:'Soll ich mich anders hinlegen?', ar:'أغير وضع نومى؟'},
      {de:'Nein, bleiben Sie so liegen.', ar:'لأ، خليك نايم كده.'},
      {de:'Desinfizieren Sie zuerst die Hände?', ar:'بتطهّر إيديك الأول؟'},
      {de:'Ja, immer vor und nach dem Kontakt.', ar:'أيوه، دايماً قبل وبعد اللمس.'},
      {de:'Die Wunde sieht besser aus.', ar:'الجُرح شكله بقى أحسن.'}
    ],
    q:{q:'لازم تطهّر إيديك إمتى؟', o:['قبل وبعد اللمس','بس بعد','بس قبل'], a:0}
  },
  {
    id:'entlassung', t_ar:'الخروج من المستشفى', t_de:'Die Entlassung', icon:'out',
    lines:[
      {de:'Sie können morgen nach Hause.', ar:'تقدر تروح البيت بكرة.'},
      {de:'Was muss ich zu Hause beachten?', ar:'أعمل إيه فى البيت؟'},
      {de:'Nehmen Sie die Tabletten jeden Tag.', ar:'خد الحبايات كل يوم.'},
      {de:'Und die Wunde?', ar:'والجرح؟'},
      {de:'Der Verband bleibt drei Tage drauf.', ar:'الشاش يفضل ٣ أيام.'},
      {de:'Kommen Sie zur Kontrolle am Montag.', ar:'تعالى للمتابعة يوم الاتنين.'}
    ],
    q:{q:'الشاش يفضل كام يوم؟', o:['يوم','تلات أيام','أسبوع'], a:1}
  }
];

/* القاموس الطبى: تصنيفات وفيها مصطلحات، كل اسم معاه أداته */
window.DICT = [
  {id:'vital', t_ar:'العلامات الحيوية', t_de:'Vitalzeichen', terms:[
    {de:'der Blutdruck', ar:'ضغط الدم', pr:'دير بلوتدروك'},
    {de:'die Temperatur', ar:'درجة الحرارة', pr:'دى تمبراتور'},
    {de:'der Puls', ar:'النبض', pr:'دير بولس'},
    {de:'die Atmung', ar:'التنفس', pr:'دى أتمونج'},
    {de:'die Sauerstoffsättigung', ar:'نسبة الأكسجين فى الدم', pr:'دى زاورشتوفزيتيجونج'},
    {de:'das Fieber', ar:'الحرارة', pr:'داس فيبر'},
    {de:'der Blutzucker', ar:'سكر الدم', pr:'دير بلوتسوكر'}
  ]},
  {id:'med', t_ar:'الأدوية', t_de:'Medikamente', terms:[
    {de:'die Tablette', ar:'الحباية', pr:'دى تابليته'},
    {de:'die Spritze', ar:'الحقنة', pr:'دى شبرتسه'},
    {de:'die Infusion', ar:'المحلول الوريدى', pr:'دى إنفوزيون'},
    {de:'das Schmerzmittel', ar:'المسكن', pr:'داس شميرتسميتل'},
    {de:'die Salbe', ar:'المرهم', pr:'دى زالبه'},
    {de:'die Tropfen', ar:'القطرة', pr:'دى تروبفن'},
    {de:'das Antibiotikum', ar:'المضاد الحيوى', pr:'داس أنتيبيوتيكوم'},
    {de:'die Dosis', ar:'الجرعة', pr:'دى دوزيس'}
  ]},
  {id:'pain', t_ar:'الوجع والجرح', t_de:'Schmerz und Wunde', terms:[
    {de:'der Schmerz', ar:'الوجع', pr:'دير شميرتس'},
    {de:'die Schmerzskala', ar:'مقياس الوجع', pr:'دى شميرتسكالا'},
    {de:'die Wunde', ar:'الجرح', pr:'دى فونده'},
    {de:'der Verband', ar:'الشاش', pr:'دير فيرباند'},
    {de:'die Schwellung', ar:'الورم', pr:'دى شفيلونج'},
    {de:'der Druckverband', ar:'الشاش الضاغط', pr:'دير دروكفيرباند'}
  ]},
  {id:'hygiene', t_ar:'النضافة', t_de:'Hygiene', terms:[
    {de:'die Handschuhe', ar:'الجوانتى', pr:'دى هاندشوه'},
    {de:'die Desinfektion', ar:'التطهير', pr:'دى ديزينفكسيون'},
    {de:'das Händewaschen', ar:'غسيل الإيدين', pr:'داس هيندهفاشن'},
    {de:'die Mundpflege', ar:'تنضيف الفم', pr:'دى موندبفليجه'},
    {de:'die Körperpflege', ar:'تنضيف الجسم', pr:'دى كيربربفليجه'},
    {de:'der Bettbezug', ar:'غطا السرير', pr:'دير بيتبتسوج'}
  ]},
  {id:'handover', t_ar:'الوردية والتبديل', t_de:'Übergabe und Dienst', terms:[
    {de:'die Übergabe', ar:'تبديل الوردية', pr:'دى أوبيرجابه'},
    {de:'der Patient', ar:'المريض', pr:'دير باتسيانت'},
    {de:'die Patientin', ar:'المريضة', pr:'دى باتسيانتين'},
    {de:'die Station', ar:'القسم', pr:'دى شتاتسيون'},
    {de:'das Zimmer', ar:'الأوضة', pr:'داس تسيمر'},
    {de:'der Notfall', ar:'الحالة الطارئة', pr:'دير نوتفال'},
    {de:'der Dienst', ar:'الوردية', pr:'دير دينست'},
    {de:'die Schicht', ar:'الشفت', pr:'دى شيشت'},
    {de:'der Arzt', ar:'الدكتور', pr:'دير أرستست'},
    {de:'die Ärztin', ar:'الدكتورة', pr:'دى إرستين'},
    {de:'die Pflegekraft', ar:'الممرض/ة', pr:'دى بفليجهكرافت'}
  ]},
  {id:'food', t_ar:'الأكل والشرب', t_de:'Ernährung', terms:[
    {de:'das Essen', ar:'الأكل', pr:'داس إسن'},
    {de:'das Trinken', ar:'الشرب', pr:'داس ترينكن'},
    {de:'die Kost', ar:'نظام الأكل', pr:'دى كوست'},
    {de:'die Schluckstörung', ar:'صعوبة البلع', pr:'دى شلوكشتيرونج'},
    {de:'die Magensonde', ar:'أنبوبة المعدة', pr:'دى ماجنزونده'}
  ]},
  {id:'mobility', t_ar:'الحركة والوقوع', t_de:'Mobilität', terms:[
    {de:'das Bett', ar:'السرير', pr:'داس بيت'},
    {de:'der Rollstuhl', ar:'الكرسى المتحرك', pr:'دير رولشتول'},
    {de:'die Mobilisation', ar:'تحريك المريض', pr:'دى موبيليزاتسيون'},
    {de:'der Sturz', ar:'الوقوع', pr:'دير شتورتس'},
    {de:'die Lagerung', ar:'تغيير وضع النوم', pr:'دى لاجيرونج'}
  ]},
  {id:'output', t_ar:'الإخراج', t_de:'Ausscheidung', terms:[
    {de:'die Ausscheidung', ar:'الإخراج', pr:'دى أوسشايدونج'},
    {de:'der Katheter', ar:'القسطرة', pr:'دير كاتيتر'},
    {de:'der Urin', ar:'البول', pr:'دير أورين'},
    {de:'der Stuhlgang', ar:'التبرز', pr:'دير شتولجانج'},
    {de:'die Inkontinenz', ar:'سلس البول', pr:'دى إنكونتيننتس'}
  ]},
  {id:'breath', t_ar:'التنفس', t_de:'Atmung', terms:[
    {de:'die Atemnot', ar:'ضيق النفس', pr:'دى أتمنوت'},
    {de:'der Husten', ar:'الكحة', pr:'دير هوستن'},
    {de:'das Sputum', ar:'البلغم', pr:'داس شبوتم'},
    {de:'die Absaugung', ar:'شفط الإفرازات', pr:'دى أبزاوجونج'},
    {de:'der Sauerstoff', ar:'الأكسجين', pr:'دير زاورشتوف'}
  ]},
  {id:'admin', t_ar:'الأوراق والإجراءات', t_de:'Verwaltung', terms:[
    {de:'die Aufnahme', ar:'الدخول للمستشفى', pr:'دى أوفناهه'},
    {de:'die Entlassung', ar:'الخروج من المستشفى', pr:'دى إنتلاسونج'},
    {de:'die Angehörigen', ar:'أهل المريض', pr:'دى أنجيهوريجن'},
    {de:'das Einverständnis', ar:'الموافقة', pr:'داس إينفيرشتنتنيس'},
    {de:'die Visite', ar:'مرور الدكتور', pr:'دى فيزيته'},
    {de:'der Befund', ar:'نتيجة الفحص', pr:'دير بفوند'},
    {de:'die Untersuchung', ar:'الفحص', pr:'دى أونترزوشونج'}
  ]}
];

/* تمارين الكتابة: كل تمرين له سؤال ومفتاح إجابات مقترحة */
window.WRITING = [
  {id:'w1', ask:'اكتب بالألمانى: «صباح الخير، أنا ممرض جديد هنا.»',
   hint:'Guten Morgen, ich bin neu hier.',
   follow:'Und wie heißen Sie?'},
  {id:'w2', ask:'اكتب بالألمانى: «المريض عنده حرارة ٣٨ درجة.»',
   hint:'Der Patient hat Fieber. Die Temperatur ist achtunddreißig Grad.',
   follow:'Seit wann hat er Fieber?'},
  {id:'w3', ask:'اكتب بالألمانى: «أنا هديك مسكن قبل الأكل.»',
   hint:'Ich gebe Ihnen ein Schmerzmittel vor dem Essen.',
   follow:'Wann bekommt er die Tablette?'},
  {id:'w4', ask:'اكتب بالألمانى: «لازم تغسل إيديك قبل ما تلمس المريض.»',
   hint:'Sie müssen die Hände waschen, bevor Sie den Patienten berühren.',
   follow:'Warum ist das wichtig?'},
  {id:'w5', ask:'اكتب بالألمانى: «الجرح بيبقى أحسن، والشاش بيتغير كل يوم.»',
   hint:'Die Wunde sieht besser aus und der Verband wird jeden Tag gewechselt.',
   follow:'Wer wechselt den Verband?'},
  {id:'w6', ask:'اكتب بالألمانى: «هو عنده وجع شديد فى البطن من امبارح.»',
   hint:'Er hat seit gestern starke Schmerzen im Bauch.',
   follow:'Was geben Sie ihm?'}
];
