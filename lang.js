// Welcome page texts in three languages. The Arabic should be proofread by a native speaker before the demo.
const TEXTS = {
  ar: {
    agency: 'الوكالة العقارية الصناعية', title: 'جد الأرض المناسبة لمشروعك القادم', intro: 'ترافقك دليلة من اختيار المقسم إلى إيداع مطلبك.',
    visitor: 'المتابعة دون حساب', signupMain: 'أنا مستثمر: إنشاء حساب', create: 'إنشاء حساب مستثمر', login: 'تسجيل الدخول', close: 'إغلاق',
    email: 'البريد الإلكتروني', password: 'كلمة العبور', enter: 'دخول', loginWarning: 'حسابات تجريبية. لا تستعمل كلمة عبور حقيقية.',
    signupTitle: 'تسجيل المستثمر', signupHint: 'خاص بالمستثمرين. حسابات الأعوان والمسؤول تنشئها الوكالة.', fullName: 'الاسم الكامل',
    passwordNew: 'كلمة العبور (8 أحرف على الأقل)', confirm: 'تأكيد كلمة العبور', createMine: 'إنشاء حسابي',
    signupWarning: 'حسابات تجريبية. لا تستعمل كلمة عبور حقيقية.',
    mismatch: 'كلمتا العبور غير متطابقتين.', agencyOnly: 'التسجيل خاص بالمستثمرين: حسابات الوكالة موجودة مسبقا.',
    hello: 'مرحبا، أنا دليلة', question: 'ما هو مشروعك؟', skip: 'تخطي ⏭', replay: '↻ إعادة',
    olive: 'زيت الزيتون', textile: 'النسيج', fishing: 'الصيد البحري', mechanics: 'الميكانيك', food: 'الصناعات الغذائية', electronics: 'الكهرباء والإلكترونيك', materials: 'مواد البناء', wood: 'الخشب والأثاث', other: 'آخر', otherHint: 'اكتب نشاطك', ok: 'موافق',
    building: 'ورشتك بصدد التشكل…', ready: 'هذا مصنعك المستقبلي!', land: 'اطلع على الأراضي ←', another: 'مشروع آخر',
    settings: 'إعدادات المشهد', auto: 'تلقائي', dawn: 'فجر', day: 'نهار', dusk: 'مساء', night: 'ليل', pause: '❚❚ إيقاف', play: '▶ تشغيل',
    free: 'متوفر', held: 'محجوز', sold: 'مباع', example: 'المقاسم: مثال',
  },
  fr: {
    agency: 'Agence Foncière Industrielle', title: 'Trouvez le terrain de votre futur projet', intro: 'Dalila vous accompagne du choix du lot jusqu’au dépôt de votre demande.',
    visitor: 'Continuer sans compte', signupMain: 'Je suis investisseur : m’inscrire', create: 'Créer un compte investisseur', login: 'Se connecter', close: 'Fermer',
    email: 'Adresse e-mail', password: 'Mot de passe', enter: 'Entrer', loginWarning: 'Démonstration : comptes de test. N’utilisez pas un vrai mot de passe.',
    signupTitle: 'Inscription investisseur', signupHint: 'Réservée aux investisseurs. Les comptes agent et administrateur sont créés par l’AFI.', fullName: 'Nom complet',
    passwordNew: 'Mot de passe (8 caractères minimum)', confirm: 'Confirmer le mot de passe', createMine: 'Créer mon compte',
    signupWarning: 'Démonstration : comptes de test. N’utilisez pas un vrai mot de passe.',
    mismatch: 'Les deux mots de passe sont différents.', agencyOnly: 'L’inscription est réservée aux investisseurs : les comptes AFI existent déjà.',
    hello: 'Bonjour, je suis Dalila', question: 'Quel est votre projet ?', skip: 'Passer ⏭', replay: '↻ Revoir',
    olive: 'Huile d’olive', textile: 'Textile', fishing: 'Pêche', mechanics: 'Mécanique', food: 'Agroalimentaire', electronics: 'Électronique', materials: 'Matériaux de construction', wood: 'Bois et meubles', other: 'Autre', otherHint: 'Écrivez votre activité', ok: 'Valider',
    building: 'Votre atelier prend forme…', ready: 'Voici votre future usine !', land: 'Voir les terrains →', another: 'Autre projet',
    settings: 'Réglages du décor', auto: 'Auto', dawn: 'Aube', day: 'Jour', dusk: 'Soir', night: 'Nuit', pause: '❚❚ Pause', play: '▶ Animer',
    free: 'Disponible', held: 'Réservé', sold: 'Vendu', example: 'Lots : exemple',
  },
  en: {
    agency: 'Industrial Land Agency', title: 'Find the land for your future project', intro: 'Dalila guides you from choosing a lot to filing your application.',
    visitor: 'Continue without an account', signupMain: 'I am an investor: sign up', create: 'Create an investor account', login: 'Log in', close: 'Close',
    email: 'Email address', password: 'Password', enter: 'Enter', loginWarning: 'Demonstration: test accounts. Do not use a real password.',
    signupTitle: 'Investor sign up', signupHint: 'For investors only. Agent and administrator accounts are created by AFI.', fullName: 'Full name',
    passwordNew: 'Password (at least 8 characters)', confirm: 'Confirm password', createMine: 'Create my account',
    signupWarning: 'Demonstration: test accounts. Do not use a real password.',
    mismatch: 'The two passwords do not match.', agencyOnly: 'Sign up is for investors only: AFI accounts already exist.',
    hello: 'Hello, I am Dalila', question: 'What is your project?', skip: 'Skip ⏭', replay: '↻ Replay',
    olive: 'Olive oil', textile: 'Textile', fishing: 'Fishing', mechanics: 'Mechanics', food: 'Food industry', electronics: 'Electronics', materials: 'Building materials', wood: 'Wood and furniture', other: 'Other', otherHint: 'Type your activity', ok: 'OK',
    building: 'Your workshop is taking shape…', ready: 'Here is your future factory!', land: 'See available land →', another: 'Another project',
    settings: 'Scene settings', auto: 'Auto', dawn: 'Dawn', day: 'Day', dusk: 'Evening', night: 'Night', pause: '❚❚ Pause', play: '▶ Play',
    free: 'Available', held: 'Reserved', sold: 'Sold', example: 'Lots: example',
  },
};

let language = 'en';
try { language = localStorage.getItem('dalila-lang') || 'en'; } catch (e) {}
if (!TEXTS[language]) language = 'en';
const t = key => TEXTS[language][key];
