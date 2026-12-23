/* PFLEGE — تقرير المريض ومقابلة الشغل (أوفلاين) */
window.REPORT_FIELDS = [
  {id:'datum', t:'التاريخ والوردية', hint:'مثال: 23.12.2026, Frühschicht', tmpl:['23.12.2026, Frühschicht','23.12.2026, Spätschicht','23.12.2026, Nachtschicht']},
  {id:'situation', t:'الموقف', hint:'مين المريض وفين وإيه حالته', tmpl:['Patient in Zimmer 12, wach und orientiert.','Patientin nach der OP, stabil.','Bewohner beim Frühstück, appetitlos.']},
  {id:'beobachtung', t:'الملاحظة', hint:'إيه اللى شفته بالأرقام', tmpl:['Blutdruck 130/80, Puls 76, Temperatur 36,8 °C.','Wunde trocken, Verband sauber.','Klagt über Schmerzen im Rücken, Stärke 6 von 10.']},
  {id:'massnahme', t:'الإجراء', hint:'عملت إيه', tmpl:['Schmerzmedikation nach Anordnung gegeben.','Lagerung durchgeführt, Patient beruhigt.','Arzt informiert, Blutabnahme vorbereitet.']},
  {id:'ergebnis', t:'النتيجة', hint:'إيه اللى حصل بعد كده', tmpl:['Schmerzen deutlich besser, Patient schläft.','Werte stabil, Kontrolle in zwei Stunden.','Weitere Beobachtung vereinbart.']}
];

window.INTERVIEW = [
  {id:'i1', q:'Erzählen Sie etwas über sich.', ar:'احكيلى عن نفسك.', model:'Ich bin examinierter Krankenpfleger aus Ägypten und arbeite seit drei Jahren im Krankenhaus. Ich habe Erfahrung in der Inneren Medizin und in der Notaufnahme. Deutsch lerne ich jeden Tag, ich bin bei Niveau B1.',
   keys:['Krankenpfleger','Erfahrung','Deutsch'], tip:'اسمك + شغلك + خبرتك + مستوى الألمانى. ٤ جمل كفاية.'},
  {id:'i2', q:'Warum möchten Sie in Deutschland arbeiten?', ar:'ليه عايز تشتغل فى ألمانيا؟', model:'In Deutschland gibt es gute Arbeitsbedingungen und klare Regeln in der Pflege. Ich möchte mit moderner Ausrüstung arbeiten und meine Kenntnisse erweitern. Außerdem ist die Bezahlung fair.',
   keys:['Arbeitsbedingungen','Kenntnisse','fair'], tip:'متقولش «عشان الفلوس» بس — اتكلم عن الشغل والتعلم.'},
  {id:'i3', q:'Warum haben Sie den Beruf gewählt?', ar:'ليه اخترت مهنة التمريض؟', model:'Ich arbeite gern mit Menschen. In meiner Familie war jemand lange krank, damals habe ich gesehen, wie wichtig gute Pflege ist. Seitdem wollte ich helfen.',
   keys:['Menschen','helfen','Pflege'], tip:'حكاية قصيرة من حياتك أقوى من كلام عام.'},
  {id:'i4', q:'Wie gehen Sie mit Stress um?', ar:'بتتعامل مع الضغط إزاى؟', model:'Ich arbeite ruhig und Schritt für Schritt. Ich priorisiere die Aufgaben und frage das Team, wenn ich Hilfe brauche. Nach der Schicht mache ich Sport, das hilft mir.',
   keys:['ruhig','Team','priorisiere'], tip:'ادّى مثال: «فى وردية كان عندنا حالتين طوارئ فى نفس الوقت…».'},
  {id:'i5', q:'Was sind Ihre Stärken und Schwächen?', ar:'إيه نقاط قوتك وضعفك؟', model:'Meine Stärke ist, dass ich genau dokumentiere und ruhig bleibe. Meine Schwäche ist, dass ich manchmal zu viel allein machen will. Daran arbeite ich und frage früher um Hilfe.',
   keys:['Stärke','Schwäche','Hilfe'], tip:'الضعف لازم يكون حقيقى ومعه حل.'},
  {id:'i6', q:'Können Sie im Schichtdienst arbeiten?', ar:'تقدر تشتغل ورديات؟', model:'Ja, ich habe schon im Schichtdienst gearbeitet, auch nachts. Ich kann mich gut anpassen und schlafe am Tag, wenn ich Nachtschicht habe.',
   keys:['Schichtdienst','nachts','anpassen'], tip:'إجابة واضحة: أيوه، وعندى خبرة فعلية.'},
  {id:'i7', q:'Wie ist Ihr Deutschniveau?', ar:'مستوى ألمانيتك إيه؟', model:'Ich bin auf Niveau B1. Ich verstehe die Patienten im Alltag gut. Bei Fachbegriffen frage ich manchmal nach. Ich lerne weiter und mache im Januar die B2-Prüfung.',
   keys:['B1','verstehe','lerne'], tip:'كن صادق ومحدد، وقول إنك بتكمل تعلم.'},
  {id:'i8', q:'Haben Sie Fragen an uns?', ar:'عندك أسئلة لينا؟', model:'Ja. Wie ist die Einarbeitung auf der Station? Gibt es Unterstützung bei der Anerkennung meines Abschlusses? Und wie ist der Dienstplan normalerweise?',
   keys:['Einarbeitung','Anerkennung','Dienstplan'], tip:'اسأل سؤالين على الأقل — بيبين إنك جادى.'}
];
