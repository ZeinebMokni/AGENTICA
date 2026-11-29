// Interface words: [English, French, Arabic, Tunisian (also used for Algerian and Libyan), German, Turkish].
// "#" stands for a number. Drafts: the dialects, German and Turkish must be checked by speakers.
const AFI_ROWS = `
Log out|Se déconnecter|تسجيل الخروج|اخرج|Abmelden|Çıkış
Log in|Se connecter|تسجيل الدخول|ادخل|Anmelden|Giriş yap
Back|Retour|رجوع|ارجع|Zurück|Geri
Close|Fermer|إغلاق|سكر|Schließen|Kapat
Save|Enregistrer|حفظ|سجل|Speichern|Kaydet
Save changes|Enregistrer les changements|حفظ التغييرات|سجل التبديلات|Änderungen speichern|Değişiklikleri kaydet
Discard|Annuler les changements|تجاهل|بطل|Verwerfen|Vazgeç
Cancel|Annuler|إلغاء|بطل|Abbrechen|İptal
Edit|Modifier|تعديل|بدل|Bearbeiten|Düzenle
Add|Ajouter|إضافة|زيد|Hinzufügen|Ekle
Remove|Retirer|حذف|نحي|Entfernen|Kaldır
Delete|Supprimer|مسح|فسخ|Löschen|Sil
Search|Rechercher|بحث|لوج|Suchen|Ara
Send|Envoyer|إرسال|ابعث|Senden|Gönder
Enter|Entrer|دخول|ادخل|Eingabe|Giriş
Email address|Adresse e-mail|البريد الإلكتروني|الإيميل|E-Mail-Adresse|E-posta adresi
Password|Mot de passe|كلمة العبور|كلمة السر|Passwort|Parola
Full name|Nom complet|الاسم الكامل|الاسم الكامل|Vollständiger Name|Ad soyad
Open|Ouvrir|فتح|حل|Öffnen|Aç
Disable|Désactiver|تعطيل|طفي|Deaktivieren|Devre dışı
Enable|Activer|تفعيل|شعل|Aktivieren|Etkinleştir
Restore|Restaurer|استرجاع|رجع|Wiederherstellen|Geri yükle
Retry|Relancer|إعادة المحاولة|عاود|Erneut|Yeniden
History|Historique|السجل|التاريخ|Verlauf|Geçmiş
Overview|Vue d’ensemble|نظرة عامة|نظرة عامة|Übersicht|Genel bakış
Clients|Clients|الحرفاء|الحرفاء|Kunden|Müşteriler
Conversations|Conversations|المحادثات|المحادثات|Gespräche|Konuşmalar
Investor needs|Besoins des investisseurs|حاجيات المستثمرين|حاجيات المستثمرين|Bedarf der Investoren|Yatırımcı ihtiyaçları
Knowledge|Connaissances|المعارف|المعلومات|Wissen|Bilgi tabanı
Ontology|Ontologie|الأنطولوجيا|الأنطولوجيا|Ontologie|Ontoloji
Learning|Apprentissage|التعلم|التعلم|Lernen|Öğrenme
Sources|Sources|المصادر|المصادر|Quellen|Kaynaklar
AFI services|Services de l’AFI|خدمات الوكالة|خدمات الوكالة|AFI-Dienste|AFI hizmetleri
Metrics|Mesures|المؤشرات|المقاييس|Kennzahlen|Ölçümler
Public procurement|Marchés publics|الصفقات العمومية|الصفقات العمومية|Öffentliche Aufträge|Kamu ihaleleri
Need help?|Besoin d’aide ?|تحتاج مساعدة؟|تستحق إعانة؟|Hilfe nötig?|Yardım mı lazım?
A short guide explains each screen.|Un petit guide explique chaque écran.|دليل قصير يشرح كل شاشة.|دليل صغير يفسر كل صفحة.|Eine kurze Anleitung erklärt jede Seite.|Kısa bir kılavuz her ekranı açıklar.
Hide Dalila|Masquer Dalila|إخفاء دليلة|خبي دليلة|Dalila ausblenden|Dalila’yı gizle
Show Dalila|Afficher Dalila|إظهار دليلة|ورّي دليلة|Dalila anzeigen|Dalila’yı göster
Unmet demand|Demande non satisfaite|الطلب غير الملبى|الطلب اللي ما تلباش|Ungedeckte Nachfrage|Karşılanmayan talep
System administrator|Administrateur système|مدير النظام|مدير النظام|Systemadministrator|Sistem yöneticisi
Dalila · System administrator|Dalila · Administrateur système|دليلة · مدير النظام|دليلة · مدير النظام|Dalila · Systemadministrator|Dalila · Sistem yöneticisi
Dalila · Administration|Dalila · Administration|دليلة · الإدارة|دليلة · الإدارة|Dalila · Verwaltung|Dalila · Yönetim
LLM engines|Moteurs d’IA|محركات الذكاء الاصطناعي|محركات الذكاء الاصطناعي|KI-Engines|Yapay zekâ motorları
Speech (STT / TTS)|Voix (STT / TTS)|الصوت|الصوت|Sprache (STT / TTS)|Ses (STT / TTS)
Languages|Langues|اللغات|اللغات|Sprachen|Diller
Users and rights|Utilisateurs et droits|المستخدمون والصلاحيات|المستعملين والحقوق|Benutzer und Rechte|Kullanıcılar ve yetkiler
Main LLM engine|Moteur d’IA principal|المحرك الرئيسي|المحرك الرئيسي|Haupt-KI-Engine|Ana yapay zekâ motoru
Tunisian voice|Voix tunisienne|الصوت التونسي|الصوت التونسي|Tunesische Stimme|Tunus sesi
Languages enabled|Langues activées|اللغات المفعلة|اللغات المشعولة|Aktive Sprachen|Etkin diller
Active users|Utilisateurs actifs|المستخدمون النشطون|المستعملين الناشطين|Aktive Benutzer|Etkin kullanıcılar
Choose the engines that understand and write|Choisir les moteurs qui comprennent et rédigent|اختر المحركات التي تفهم وتكتب|اختار المحركات اللي تفهم وتكتب|Engines zum Verstehen und Schreiben wählen|Anlayan ve yazan motorları seçin
Engines that listen and speak|Moteurs d’écoute et de parole|محركات الاستماع والنطق|محركات السمع والحكي|Engines zum Hören und Sprechen|Dinleyen ve konuşan motorlar
Languages Dalila understands and answers in|Langues comprises par Dalila|اللغات التي تفهمها دليلة|اللغات اللي تفهمهم دليلة|Sprachen, die Dalila versteht|Dalila’nın anladığı diller
Who can do what|Qui peut faire quoi|من يمكنه فعل ماذا|شكون ينجم يعمل شنوة|Wer darf was|Kim ne yapabilir
Engines, in order of use|Moteurs, par ordre d’utilisation|المحركات حسب ترتيب الاستعمال|المحركات بالترتيب|Engines in Nutzungsreihenfolge|Kullanım sırasına göre motorlar
If an engine fails|Si un moteur tombe en panne|إذا تعطل محرك|كان محرك طاح|Wenn eine Engine ausfällt|Bir motor arızalanırsa
API keys|Clés d’API|مفاتيح الواجهة|مفاتيح API|API-Schlüssel|API anahtarları
Engine per language|Moteur par langue|المحرك لكل لغة|محرك لكل لغة|Engine je Sprache|Dil başına motor
Privacy|Confidentialité|الخصوصية|الخصوصية|Datenschutz|Gizlilik
Accounts|Comptes|الحسابات|الحسابات|Konten|Hesaplar
Rights by role|Droits par rôle|الصلاحيات حسب الدور|الحقوق حسب الدور|Rechte je Rolle|Role göre yetkiler
Visitor|Visiteur|الزائر|الزائر|Besucher|Ziyaretçi
Promoter|Promoteur|الباعث|الباعث|Projektträger|Yatırımcı
AFI agent|Agent AFI|عون الوكالة|عون الوكالة|AFI-Mitarbeiter|AFI görevlisi
Administrator|Administrateur|المدير|المدير|Administrator|Yönetici
User|Utilisateur|المستخدم|المستعمل|Benutzer|Kullanıcı
Role|Rôle|الدور|الدور|Rolle|Rol
Active|Actif|نشط|ناشط|Aktiv|Etkin
Language|Langue|اللغة|اللغة|Sprache|Dil
Talk to Dalila|Parler à Dalila|التحدث مع دليلة|احكي مع دليلة|Mit Dalila sprechen|Dalila ile konuş
Investor space|Espace investisseur|فضاء المستثمر|فضاء المستثمر|Investorenbereich|Yatırımcı alanı
Demonstration · example data|Démonstration · données d’exemple|عرض تجريبي · بيانات مثال|تجربة · معطيات مثال|Demo · Beispieldaten|Demo · örnek veriler
Reset demo|Réinitialiser la démo|إعادة العرض|عاود التجربة|Demo zurücksetzen|Demoyu sıfırla
My projects|Mes projets|مشاريعي|مشاريعي|Meine Projekte|Projelerim
New project|Nouveau projet|مشروع جديد|مشروع جديد|Neues Projekt|Yeni proje
Which project are you working on?|Sur quel projet travaillez-vous ?|على أي مشروع تعمل؟|على أنا مشروع تخدم؟|An welchem Projekt arbeiten Sie?|Hangi proje üzerinde çalışıyorsunuz?
Choose a project in “My projects” and Dalila adapts everything to it.|Choisissez un projet dans « Mes projets » et Dalila s’adapte.|اختر مشروعا من «مشاريعي» وستتأقلم دليلة معه.|اختار مشروع من «مشاريعي» ودليلة تتأقلم معاه.|Wählen Sie ein Projekt, Dalila passt sich an.|Bir proje seçin, Dalila ona uyum sağlar.
Start a new project|Démarrer un nouveau projet|بدء مشروع جديد|ابدا مشروع جديد|Neues Projekt starten|Yeni proje başlat
Start this project|Démarrer ce projet|ابدأ هذا المشروع|ابدا المشروع هذا|Projekt starten|Bu projeyi başlat
Project name|Nom du projet|اسم المشروع|اسم المشروع|Projektname|Proje adı
Activity|Activité|النشاط|النشاط|Tätigkeit|Faaliyet
Area needed (m²)|Superficie souhaitée (m²)|المساحة المطلوبة (م²)|المساحة اللي تستحقها (م²)|Benötigte Fläche (m²)|Gerekli alan (m²)
Preferred region|Région préférée|الجهة المفضلة|الجهة اللي تحبها|Bevorzugte Region|Tercih edilen bölge
Land budget (DT)|Budget terrain (DT)|ميزانية الأرض (د)|ميزانية الأرض (د)|Grundstücksbudget (DT)|Arsa bütçesi (DT)
optional|facultatif|اختياري|إذا تحب|freiwillig|isteğe bağlı
Any region|Toutes les régions|كل الجهات|أي جهة|Alle Regionen|Tüm bölgeler
Tracking|Suivi|المتابعة|المتابعة|Verfolgung|Takip
Favourites|Favoris|المفضلة|المفضلين|Favoriten|Favoriler
Acquisition request|Demande d’acquisition|مطلب اقتناء|مطلب الشراء|Erwerbsantrag|Satın alma talebi
My advantages|Mes avantages|امتيازاتي|امتيازاتي|Meine Vorteile|Avantajlarım
Notifications|Notifications|الإشعارات|الإشعارات|Benachrichtigungen|Bildirimler
Find a lot|Chercher un lot|البحث عن مقسم|لوج على مقسم|Grundstück suchen|Arsa bul
Project study|Étude de projet|دراسة المشروع|دراسة المشروع|Projektstudie|Proje etüdü
Help and news|Aide et actualités|المساعدة والأخبار|إعانة وأخبار|Hilfe und Neues|Yardım ve haberler
Scripted demo assistant|Assistante de démonstration|مساعدة تجريبية|مساعدة تجريبية|Demo-Assistentin|Demo asistan
Start voice chat|Discussion vocale|محادثة صوتية|احكي بالصوت|Sprachchat starten|Sesli sohbet
Dalila - AFI Welcome|Dalila - Accueil AFI|دليلة - استقبال الوكالة|دليلة - مرحبا بيك|Dalila - Willkommen|Dalila - Karşılama
Continue without an account|Continuer sans compte|المتابعة دون حساب|كمل من غير حساب|Ohne Konto fortfahren|Hesapsız devam et
Investor sign up|Inscription investisseur|تسجيل المستثمر|تسجيل المستثمر|Als Investor registrieren|Yatırımcı kaydı
Demonstration: test accounts. Do not use a real password.|Démonstration : comptes de test. N’utilisez pas un vrai mot de passe.|حسابات تجريبية. لا تستعمل كلمة عبور حقيقية.|حسابات تجربة. ما تستعملش كلمة سر حقيقية.|Demo: Testkonten. Kein echtes Passwort verwenden.|Demo: test hesapları. Gerçek parola kullanmayın.
Procurement|Marchés publics|الصفقات العمومية|الصفقات العمومية|Vergabe|İhale
Dashboard|Tableau de bord|لوحة القيادة|لوحة القيادة|Dashboard|Gösterge paneli
Tenders|Consultations|الاستشارات|الاستشارات|Ausschreibungen|İhaleler
Alerts|Alertes|التنبيهات|التنبيهات|Warnungen|Uyarılar
Penalties|Pénalités|غرامات التأخير|خطايا التأخير|Vertragsstrafen|Cezalar
Access rights|Droits d’accès|حقوق النفاذ|حقوق الدخول|Zugriffsrechte|Erişim hakları
Contracts|Marchés|الصفقات|الصفقات|Verträge|Sözleşmeler
Article 50 threshold|Seuil art. 50|سقف الفصل 50|سقف الفصل 50|Schwelle Art. 50|Md. 50 eşiği
AFI agent space|← Espace Agent AFI|→ فضاء أعوان الوكالة|فضاء أعوان الوكالة|AFI-Bereich|AFI alanı
Connected to the database|Connecté à la base|متصل بقاعدة البيانات|مربوط بقاعدة المعطيات|Mit der Datenbank verbunden|Veritabanına bağlı
Hello Agent AFI (test)|Bonjour Agent AFI (test)|مرحبا عون الوكالة|عسلامة عون الوكالة|Hallo AFI-Mitarbeiter (Test)|Merhaba AFI görevlisi (test)
As of #|Situation au #|الوضعية يوم #|الوضعية يوم #|Stand #|# itibarıyla
Print / PDF|Imprimer / PDF|طباعة|اطبع|Drucken / PDF|Yazdır / PDF
Deadlines|Échéances|الآجال|الآجال|Fristen|Süreler
Amounts (DT)|Montants (DT)|المبالغ (د)|المبالغ (د)|Beträge (DT)|Tutarlar (DT)
overdue|dépassées|متجاوزة|فاتو|überfällig|gecikmiş
due soon|proches|قريبة|قربو|bald fällig|yaklaşan
estimated|estimés|تقديرية|تقديرية|geschätzt|tahmini
signed excl. VAT|signés HT|ممضاة|ممضية|vergeben netto|imzalanan
Progress of procedures|Avancement des procédures|تقدم الإجراءات|وين وصلت الإجراءات|Stand der Verfahren|İşlemlerin ilerlemesi
Most urgent points|Points les plus urgents|النقاط الأكثر استعجالا|أكثر حاجات مستعجلة|Dringendste Punkte|En acil konular
Contracts in execution|Marchés en cours d’exécution|الصفقات في طور الإنجاز|الصفقات اللي تتخدم|Verträge in Ausführung|Yürütülen sözleşmeler
Annual plan: planned and actual|Plan annuel : prévu et réel|المخطط السنوي: المبرمج والفعلي|المخطط السنوي|Jahresplan: Soll und Ist|Yıllık plan: planlanan ve gerçek
Why?|Pourquoi ?|لماذا؟|علاش؟|Warum?|Neden?
# days late|# j de retard|تأخير # يوم|# يوم تأخير|# Tage Verzug|# gün gecikme
# days left|# j restants|بقي # يوم|بقي # يوم|noch # Tage|# gün kaldı
Planned|Programmée|مبرمجة|مبرمجة|Geplant|Planlandı
Published|Publiée|منشورة|منشورة|Veröffentlicht|Yayımlandı
Bids opened|Offres ouvertes|فتحت العروض|تحلو العروض|Angebote geöffnet|Teklifler açıldı
Under evaluation|En évaluation|في التقييم|في التقييم|In Bewertung|Değerlendirmede
Awarded|Attribuée|مسندة|تعطات|Vergeben|İhale edildi
Unsuccessful|Infructueuse|غير مثمرة|ما نجحتش|Erfolglos|Sonuçsuz
Not programmed|Non programmée|غير مبرمجة|موش مبرمجة|Nicht eingeplant|Programlanmadı
# Planned|# Programmée|# مبرمجة|# مبرمجة|# geplant|# planlı
# Published|# Publiée|# منشورة|# منشورة|# veröffentlicht|# yayımlı
# Bids opened|# Offres ouvertes|# فتحت العروض|# تحلو|# geöffnet|# açılan
# Under evaluation|# En évaluation|# في التقييم|# في التقييم|# in Bewertung|# değerlendirmede
# Awarded|# Attribuée|# مسندة|# تعطات|# vergeben|# ihale edilen
# Unsuccessful|# Infructueuse|# غير مثمرة|# ما نجحتش|# erfolglos|# sonuçsuz
# Not programmed|# Non programmée|# غير مبرمجة|# موش مبرمجة|# nicht geplant|# programsız
Reference|Référence|المرجع|المرجع|Referenz|Referans
Object|Objet|الموضوع|الموضوع|Gegenstand|Konu
Nature|Nature|النوع|النوع|Art|Tür
Estimate (DT)|Estimation (DT)|الكلفة التقديرية (د)|السوم التقديري (د)|Schätzwert (DT)|Tahmini bedel (DT)
Planned date (annual plan)|Date prévue (plan annuel)|التاريخ المبرمج|التاريخ المبرمج|Geplantes Datum|Planlanan tarih
Bid opening|Ouverture des offres|فتح العروض|فتح العروض|Angebotsöffnung|Teklif açılışı
Status|Statut|الحالة|الحالة|Status|Durum
File|Dossier|الملف|الملف|Akte|Dosya
Holder|Titulaire|صاحب الصفقة|صاحب الصفقة|Auftragnehmer|Yüklenici
Amount excl. VAT|Montant HT|المبلغ دون الأداء|المبلغ من غير الأداء|Nettobetrag|KDV’siz tutar
Planned end|Fin prévue|نهاية الأجل|وقتاش يوفى|Geplantes Ende|Planlanan bitiş
Situation|Situation|الوضعية|الوضعية|Lage|Durum
Works|Travaux|الأشغال|الأشغال|Bauleistungen|İşler
Time|Délai|المدة|المدة|Zeit|Süre
Planned date|Prévu|المبرمج|المبرمج|Soll|Plan
Actual|Publié|النشر|تنشرت|Ist|Gerçek
Gap (days)|Écart (jours)|الفارق (أيام)|الفرق (أيام)|Abweichung (Tage)|Fark (gün)
not yet|pas encore|لم ينشر|مازال|noch nicht|henüz değil
All types|Toutes les natures|كل الأنواع|الأنواع الكل|Alle Arten|Tüm türler
All statuses|Tous les statuts|كل الحالات|الحالات الكل|Alle Status|Tüm durumlar
+ New tender|+ Nouvelle consultation|+ استشارة جديدة|+ استشارة جديدة|+ Neue Ausschreibung|+ Yeni ihale
Search a reference or subject|Rechercher une référence ou un objet|ابحث بالمرجع أو الموضوع|لوج بالمرجع ولا الموضوع|Referenz oder Betreff suchen|Referans veya konu ara
All types of delay|Tous les types|كل الأنواع|الأنواع الكل|Alle Fristarten|Tüm süre türleri
Calculation rules (editable)|Règles de calcul (modifiables)|قواعد الاحتساب|قواعد الحساب|Berechnungsregeln|Hesaplama kuralları
Late penalty calculation|Calcul des pénalités de retard|احتساب غرامات التأخير|حساب خطايا التأخير|Berechnung der Verzugsstrafe|Gecikme cezası hesabı
Calculate|Calculer|احسب|احسب|Berechnen|Hesapla
Contract|Marché|الصفقة|الصفقة|Vertrag|Sözleşme
Days late|Jours de retard|أيام التأخير|أيام التأخير|Verzugstage|Gecikme günü
Check|Vérifier|تثبت|ثبت|Prüfen|Kontrol et
Simplified procedure (article 50)|Procédure simplifiée (article 50)|الإجراءات المبسطة (الفصل 50)|الإجراءات المبسطة (الفصل 50)|Vereinfachtes Verfahren (Art. 50)|Basit usul (md. 50)
+ New contract|+ Nouveau marché|+ صفقة جديدة|+ صفقة جديدة|+ Neuer Vertrag|+ Yeni sözleşme
Read only|Lecture seule|اطلاع فقط|قراية أكهو|Nur lesen|Salt okuma
Date|Date|التاريخ|التاريخ|Datum|Tarih
Person|Personne|المستعمل|المستعمل|Person|Kişi
Operation|Opération|العملية|العملية|Vorgang|İşlem
Account|Compte|الحساب|الحساب|Konto|Hesap
Profile|Profil|الصفة|الصفة|Profil|Profil
Hide the guide|Masquer le guide|إخفاء الدليل|خبي الدليل|Guide ausblenden|Rehberi gizle
Skip|Passer|تجاوز|فوت|Überspringen|Geç
Replay|Rejouer|أعد|عاود|Erneut abspielen|Tekrar oynat
Ask a question|Poser une question|اطرح سؤالا|اسأل|Frage stellen|Soru sor
Create an investor account|Créer un compte investisseur|إنشاء حساب مستثمر|اعمل حساب مستثمر|Investorenkonto erstellen|Yatırımcı hesabı oluştur
Industrial Land Agency|Agence Foncière Industrielle|الوكالة العقارية الصناعية|الوكالة العقارية الصناعية|Agentur für Industrieflächen|Sanayi Arazi Ajansı
Find the land for your future project|Trouvez le terrain de votre futur projet|اعثر على أرض مشروعك القادم|لقى الأرض متاع مشروعك الجاي|Finden Sie das Grundstück für Ihr Projekt|Gelecek projenizin arsasını bulun
Dalila guides you from choosing a lot to filing your application.|Dalila vous guide du choix du lot au dépôt de votre demande.|ترافقك دليلة من اختيار المقسم إلى إيداع المطلب.|دليلة تعاونك من اختيار المقسم لتقديم المطلب.|Dalila begleitet Sie von der Grundstückswahl bis zum Antrag.|Dalila arsa seçiminden başvuruya kadar size rehberlik eder.
I am an investor: sign up|Je suis investisseur : m’inscrire|أنا مستثمر: تسجيل|أنا مستثمر: نسجل|Ich bin Investor: registrieren|Yatırımcıyım: kaydol
Hello, I am Dalila|Bonjour, je suis Dalila|مرحبا، أنا دليلة|عسلامة، أنا دليلة|Hallo, ich bin Dalila|Merhaba, ben Dalila
Let’s start your project|Commençons votre projet|لنبدأ مشروعك|هيا نبداو مشروعك|Starten wir Ihr Projekt|Projenize başlayalım
Step # of #|Étape # sur #|المرحلة # من #|المرحلة # من #|Schritt # von #|Adım # / #
What would you like to make?|Que souhaitez-vous produire ?|ماذا تريد أن تنتج؟|شنوة تحب تصنع؟|Was möchten Sie herstellen?|Ne üretmek istersiniz?
Olive oil|Huile d’olive|زيت الزيتون|زيت الزيتونة|Olivenöl|Zeytinyağı
Food industry|Agroalimentaire|الصناعات الغذائية|الماكلة|Lebensmittel|Gıda sanayi
Textile|Textile|النسيج|النسيج|Textil|Tekstil
Fishing|Pêche|الصيد البحري|الحوت|Fischerei|Balıkçılık
Mechanics|Mécanique|الميكانيك|الميكانيك|Mechanik|Makine
Electronics|Électronique|الإلكترونيك|الإلكترونيك|Elektronik|Elektronik
Building materials|Matériaux de construction|مواد البناء|مواد البني|Baustoffe|Yapı malzemeleri
Wood and furniture|Bois et ameublement|الخشب والأثاث|الخشب والموبيليا|Holz und Möbel|Ahşap ve mobilya
Other|Autre|أخرى|حاجة أخرى|Andere|Diğer
Nothing is sent to AFI. You confirm every request yourself.|Rien n’est envoyé à l’AFI. Vous confirmez chaque demande vous-même.|لا شيء يرسل إلى الوكالة. أنت تؤكد كل مطلب.|حتى شي ما يمشي للوكالة. إنت تأكد كل مطلب.|Nichts wird an die AFI gesendet. Sie bestätigen jeden Antrag selbst.|AFI’ye hiçbir şey gönderilmez. Her talebi siz onaylarsınız.
`.trim().split('\n').map(line => line.split('|'));
