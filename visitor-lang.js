// The five other languages of the visitor page (drafts to be checked by speakers). Loaded after dalila-lang.js.
const MORE_TEXTS = {
  tn: { title: 'دليلة، من غير حساب', subtitle: 'فضاء الزائر', account: 'اعمل حساب', tabs: ['اسأل', 'لوج على مقسم', 'دراسة المشروع', 'خدمات الوكالة'],
    locked: '🔒 كي تعمل حساب باعث: تتبع مطالبك، تكمل مشروعك وتحضر مطلب الشراء.', hello: 'عسلامة، أنا دليلة. اسألني بالكتيبة ولا بالصوت.',
    consentTitle: 'نستعملو الميكرو؟', consent: 'المتصفح ينجم يبعث صوتك للشركة اللي تعرف على الكلام. الموقع ما يخبيش التسجيل. ما تقول حتى معلومة شخصية.', agree: 'موافق', cancel: 'بطل',
    noVoice: 'المتصفح هذا ما يفهمش الصوت. استعمل Chrome ولا Edge، ولا أكتب.', micError: 'الميكرو ما يخدمش. تنجم تكتب.', heard: 'اللي فهمتو: ',
    source: 'المصدر: قاعدة معارف الوكالة', unknown: 'ما عنديش المعلومة هاذي. كلم الوكالة: ', open: 'حل', quick: ['لوج على مقسم', 'خدمة من خدمات الوكالة', 'حضر دراستي'], original: 'الجواب هذا بلغتو الأصلية.',
    region: 'الولاية', any: 'موش مهم', area: 'المساحة اللي تحبها (م²)', budget: 'ميزانية الأرض بالدينار (إذا تحب)', nearPort: 'قريب من ميناء', search: 'لوج',
    none: 'ما لقيناش مقسم. كلم الوكالة: ', other: 'برا الولاية اللي طلبتها', lot: 'مقسم', perm: 'د/م²', total: 'الجملة', toConfirm: 'السوم يلزم يتأكد', port: 'الميناء', dev: 'منطقة تنمية جهوية', map: 'شوف خريطة المناطق',
    warning: 'التوفر والسوم يلزم يتأكدو عند الوكالة. هذا موش حجز.', studyTitle: 'دراسة المشروع', question: 'السؤال', next: 'التالي', back: 'اللي قبل', done: 'دراستي', pdf: '⬇ سجل PDF', restart: 'عاود من الأول',
    studyNote: 'أسئلة من فريقنا، يلزم الوكالة تصادق عليها. أجوبتك ما تتسجلش.', lots: 'مقاسم تنجم تواتيك', nextSteps: 'الخطوات الجاية: صرح بالمشروع عند وكالة النهوض بالصناعة، ومبعد قدم المطلب للوكالة العقارية الصناعية.',
    fee: 'المعلوم', varies: 'حسب الحالة', official: 'صفحة الخدمات الرسمية ↗', sheetNote: 'الشروط والوثائق والمعاليم كيف ما هي في قاعدة الوكالة (بالفرنسية).', close: 'سكر' },
  de: { title: 'Dalila, ohne Konto', subtitle: 'Besucherbereich', account: 'Konto erstellen', tabs: ['Frage stellen', 'Grundstück suchen', 'Projektstudie', 'AFI-Dienste'],
    locked: '🔒 Mit einem Investorenkonto: Anträge verfolgen, Projekt fortsetzen und einen Erwerbsantrag vorbereiten.', hello: 'Hallo, ich bin Dalila. Fragen Sie schriftlich oder mündlich.',
    consentTitle: 'Mikrofon verwenden?', consent: 'Die Spracherkennung des Browsers kann Ihre Stimme an den Anbieter senden. Diese Seite speichert keine Aufnahme. Sagen Sie nichts Persönliches.', agree: 'Einverstanden', cancel: 'Abbrechen',
    noVoice: 'Dieser Browser erkennt keine Sprache. Nutzen Sie Chrome oder Edge, oder schreiben Sie.', micError: 'Mikrofon nicht verfügbar. Sie können schreiben.', heard: 'Erkannter Text: ',
    source: 'Quelle: Wissensbasis der AFI', unknown: 'Diese Information habe ich nicht. Kontakt AFI: ', open: 'Öffnen', quick: ['Grundstück suchen', 'Ein AFI-Dienst', 'Meine Studie'], original: 'Diese Antwort ist in der Originalsprache.',
    region: 'Gouvernorat', any: 'Egal', area: 'Benötigte Fläche (m²)', budget: 'Grundstücksbudget in DT (freiwillig)', nearPort: 'In Hafennähe', search: 'Suchen',
    none: 'Kein passendes Grundstück. Kontakt AFI: ', other: 'Außerhalb des gewünschten Gouvernorats', lot: 'Los', perm: 'DT/m²', total: 'gesamt', toConfirm: 'Preis zu bestätigen', port: 'Hafen', dev: 'Regionales Entwicklungsgebiet', map: 'Zonenkarte ansehen',
    warning: 'Verfügbarkeit und Preis müssen von der AFI bestätigt werden. Dies ist keine Reservierung.', studyTitle: 'Projektstudie', question: 'Frage', next: 'Weiter', back: 'Zurück', done: 'Meine Studie', pdf: '⬇ Als PDF speichern', restart: 'Neu beginnen',
    studyNote: 'Fragen von unserem Team, von der AFI zu bestätigen. Ihre Antworten werden nicht gespeichert.', lots: 'Passende Grundstücke', nextSteps: 'Nächste Schritte: Projekt bei der APII anmelden, dann Antrag bei der AFI einreichen.',
    fee: 'Gebühr', varies: 'je nach Fall', official: 'Offizielle Dienstseite ↗', sheetNote: 'Bedingungen, Unterlagen und Gebühren wie in der Wissensbasis der AFI (auf Französisch).', close: 'Schließen' },
  tr: { title: 'Dalila, hesapsız', subtitle: 'Ziyaretçi alanı', account: 'Hesap oluştur', tabs: ['Soru sor', 'Arsa bul', 'Proje etüdü', 'AFI hizmetleri'],
    locked: '🔒 Yatırımcı hesabıyla: başvurularınızı izleyin, projenize devam edin ve satın alma talebi hazırlayın.', hello: 'Merhaba, ben Dalila. Sorunuzu yazın veya söyleyin.',
    consentTitle: 'Mikrofon kullanılsın mı?', consent: 'Tarayıcının ses tanıma hizmeti sesinizi sağlayıcısına gönderebilir. Bu site kayıt tutmaz. Kişisel bir şey söylemeyin.', agree: 'Kabul ediyorum', cancel: 'İptal',
    noVoice: 'Bu tarayıcı konuşmayı tanımıyor. Chrome veya Edge kullanın ya da yazın.', micError: 'Mikrofon kullanılamıyor. Yazabilirsiniz.', heard: 'Tanınan metin: ',
    source: 'Kaynak: AFI bilgi tabanı', unknown: 'Bu bilgi bende yok. AFI ile iletişime geçin: ', open: 'Aç', quick: ['Arsa bul', 'Bir AFI hizmeti', 'Etüdümü hazırla'], original: 'Bu yanıt kendi özgün dilindedir.',
    region: 'İl', any: 'Fark etmez', area: 'Gerekli alan (m²)', budget: 'Arsa bütçesi DT (isteğe bağlı)', nearPort: 'Limana yakın', search: 'Ara',
    none: 'Uygun arsa yok. AFI ile iletişime geçin: ', other: 'İstenen ilin dışında', lot: 'parsel', perm: 'DT/m²', total: 'toplam', toConfirm: 'fiyat teyit edilmeli', port: 'Liman', dev: 'Bölgesel kalkınma alanı', map: 'Bölge haritasını gör',
    warning: 'Uygunluk ve fiyat AFI ile teyit edilmelidir. Bu bir rezervasyon değildir.', studyTitle: 'Proje etüdü', question: 'Soru', next: 'İleri', back: 'Geri', done: 'Etüdüm', pdf: '⬇ PDF olarak kaydet', restart: 'Yeniden başla',
    studyNote: 'Sorular ekibimizce önerildi, AFI onayı gerekir. Yanıtlarınız kaydedilmez.', lots: 'Size uygun olabilecek arsalar', nextSteps: 'Sonraki adımlar: projeyi APII’ye bildirin, sonra AFI’ye başvurun.',
    fee: 'Ücret', varies: 'duruma göre', official: 'Resmi hizmet sayfası ↗', sheetNote: 'Koşullar, belgeler ve ücretler AFI bilgi tabanındaki gibidir (Fransızca).', close: 'Kapat' },
};
MORE_TEXTS.dz = { ...MORE_TEXTS.tn, title: 'دليلة، بلا حساب', account: 'دير حساب', hello: 'واش راك، أنا دليلة. سقسيني بالكتابة ولا بالصوت.', unknown: 'ما عنديش هاد المعلومة. عيط للوكالة: ', search: 'حوس', quick: ['حوس على قطعة', 'خدمة من خدمات الوكالة', 'وجد دراستي'] };
MORE_TEXTS.ly = { ...MORE_TEXTS.tn, title: 'دليلة، بلا حساب', account: 'دير حساب', hello: 'شن حالك، أنا دليلة. اسألني بالكتابة ولا بالصوت.', unknown: 'ما عنديش المعلومة هذي. اتصل بالوكالة: ', search: 'دور', quick: ['دور على مقسم', 'خدمة من خدمات الوكالة', 'جهز دراستي'] };
['tn', 'dz', 'ly', 'de', 'tr'].forEach(code => Object.assign(MORE_TEXTS[code], SHARED[code], { hello: MORE_TEXTS[code].hello }));

const MORE_QUESTIONS = {
  tn: ['شنية خدمة المشروع متاعك؟', 'في أنا ولاية؟', 'قداش المساحة متاع الأرض بالمتر المربع؟', 'قداش من موطن شغل تتوقع؟', 'قداش الاستثمار الجملي بالدينار؟', 'قداش عندك من أموال ذاتية؟', 'للسوق التونسية ولا للتصدير؟', 'شنوة الشبكات اللي تستحقها (ضو، ماء، غاز، ألياف)؟', 'نشاطك يعمل فضلات ولا إزعاج؟', 'وقتاش تحب تبدا؟'],
  de: ['Was ist die Tätigkeit Ihres Projekts?', 'In welchem Gouvernorat?', 'Wie viel Grundstücksfläche in m²?', 'Wie viele Arbeitsplätze planen Sie?', 'Wie hoch ist die Gesamtinvestition in DT?', 'Wie viel Eigenkapital in DT?', 'Lokaler Markt oder Export?', 'Welche Anschlüsse brauchen Sie (Strom, Wasser, Gas, Glasfaser)?', 'Verursacht Ihre Tätigkeit Abwässer oder Belästigungen?', 'Wann möchten Sie beginnen?'],
  tr: ['Projenizin faaliyeti nedir?', 'Hangi ilde?', 'Kaç m² arsa?', 'Kaç kişilik istihdam planlıyorsunuz?', 'Toplam yatırım kaç DT?', 'Öz kaynak kaç DT?', 'İç pazar mı ihracat mı?', 'Hangi altyapılar gerekli (elektrik, su, gaz, fiber)?', 'Faaliyetiniz atık veya rahatsızlık üretiyor mu?', 'Ne zaman başlamak istiyorsunuz?'],
};
MORE_QUESTIONS.dz = MORE_QUESTIONS.ly = MORE_QUESTIONS.tn;

const MORE_WORDS = {
  tn: { label: 'مساعدة تجريبية', start: '🎤 احكي معايا', stop: '⏹ وقف', listening: 'نسمع فيك… احكي.', speaking: 'دليلة تجاوب…', silent: 'ما سمعت شي، وقفت.', soundOn: 'سكت صوت دليلة', soundOff: 'شعل صوت دليلة', send: 'ابعث', write: 'أكتب لدليلة…',
    moods: { idle: 'دليلة هوني', listening: 'دليلة تسمع…', thinking: 'دليلة تخمم…', talking: 'دليلة تجاوب', wave: 'عسلامة!', happy: 'يعيشك!' } },
  de: { label: 'Demo-Assistentin', start: '🎤 Sprachchat starten', stop: '⏹ Stopp', listening: 'Ich höre zu… sprechen Sie.', speaking: 'Dalila antwortet…', silent: 'Ich habe nichts gehört.', soundOn: 'Stimme ausschalten', soundOff: 'Stimme einschalten', send: 'Senden', write: 'Schreiben Sie an Dalila…',
    moods: { idle: 'Dalila ist da', listening: 'Dalila hört zu…', thinking: 'Dalila überlegt…', talking: 'Dalila antwortet', wave: 'Hallo!', happy: 'Danke!' } },
  tr: { label: 'Demo asistan', start: '🎤 Sesli sohbet', stop: '⏹ Durdur', listening: 'Dinliyorum… konuşun.', speaking: 'Dalila yanıtlıyor…', silent: 'Bir şey duymadım.', soundOn: 'Sesi kapat', soundOff: 'Sesi aç', send: 'Gönder', write: 'Dalila’ya yazın…',
    moods: { idle: 'Dalila burada', listening: 'Dalila dinliyor…', thinking: 'Dalila düşünüyor…', talking: 'Dalila yanıtlıyor', wave: 'Merhaba!', happy: 'Teşekkürler!' } },
};
MORE_WORDS.dz = MORE_WORDS.ly = MORE_WORDS.tn;

// labels added for the project guide and the map links
const GUIDE = {
  fr: { onMap: 'Voir sur la carte', orgs: 'Organismes à contacter', steps: 'Démarches', incentives: 'Incitations', incentive: 'Zones de développement régional : des aides peuvent exister, à confirmer auprès de l’APII.' },
  en: { onMap: 'Show on the map', orgs: 'Organisations to contact', steps: 'Procedures', incentives: 'Incentives', incentive: 'Regional development zones: aid may exist, to be confirmed with APII.' },
  ar: { onMap: 'عرض على الخريطة', orgs: 'الهياكل المعنية', steps: 'الإجراءات', incentives: 'الحوافز', incentive: 'مناطق التنمية الجهوية: قد توجد منح، يجب التأكد لدى وكالة النهوض بالصناعة.' },
  tn: { onMap: 'شوفها على الخريطة', orgs: 'شكون تكلم', steps: 'الإجراءات', incentives: 'الامتيازات', incentive: 'مناطق التنمية الجهوية: ينجم يكون فما منح، يلزم تتأكد عند وكالة النهوض بالصناعة.' },
  de: { onMap: 'Auf der Karte zeigen', orgs: 'Zuständige Stellen', steps: 'Verfahren', incentives: 'Förderungen', incentive: 'Regionale Entwicklungsgebiete: Förderungen sind möglich, bei der APII zu bestätigen.' },
  tr: { onMap: 'Haritada göster', orgs: 'Başvurulacak kurumlar', steps: 'İşlemler', incentives: 'Teşvikler', incentive: 'Bölgesel kalkınma alanları: destek olabilir, APII ile teyit edin.' },
};
GUIDE.dz = GUIDE.ly = GUIDE.tn;
