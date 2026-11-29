// The 8 languages of the specification. Draft translations: dialects, German and Turkish must be checked by speakers.
const LANG_NAMES = { tn: 'تونسي', fr: 'Français', en: 'English', ar: 'العربية', dz: 'جزائري', ly: 'ليبي', de: 'Deutsch', tr: 'Türkçe' };
const VOICE_CODES = { tn: 'ar-TN', fr: 'fr-FR', en: 'en-US', ar: 'ar-SA', dz: 'ar-DZ', ly: 'ar-LY', de: 'de-DE', tr: 'tr-TR' };
const isRtl = code => ['ar', 'tn', 'dz', 'ly'].includes(code);

// Reads an answer. A dialect without its own voice is read in Arabic, and the visitor is told (BF8).
function sayIn(code, text, onEnd, tell) {
  const speech = new SpeechSynthesisUtterance(text.slice(0, 600));
  const arabicText = /[؀-ۿ]/.test(text);
  let voice = arabicText === isRtl(code) ? VOICE_CODES[code] : arabicText ? 'ar-SA' : 'fr-FR';
  const voices = speechSynthesis.getVoices();
  if (['tn', 'dz', 'ly'].includes(code) && !voices.some(v => v.lang.replace('_', '-') === voice)) {
    voice = 'ar-SA';
    tell?.(SHARED[code].fallback);
  }
  speech.lang = voice;
  speech.onend = speech.onerror = () => onEnd?.();
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}

// questions Dalila could not answer, anonymised, for the AFI agent (BF12, BF24)
const scrubText = text => text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s.-]{6,}\d/g, '[number]');
function keepUnanswered(question, code) {
  try {
    const list = JSON.parse(localStorage.getItem('dalila-unanswered')) || [];
    list.push({ question: scrubText(question), lang: code, date: new Date().toISOString().slice(0, 10) });
    localStorage.setItem('dalila-unanswered', JSON.stringify(list.slice(-100)));
  } catch (e) {}
}

const SERVICE_NAMES = {
  fr: ['Acquisition d’un lot', 'Vente aux enchères', 'Attestation de situation foncière', 'Attestation d’insertion d’hypothèque', 'Attestation de mainlevée', 'Acte de précision ou contrat final', 'Autorisation de vente (leasing)', 'Copie conforme'],
  en: ['Buying a lot', 'Auction sale', 'Land status certificate', 'Mortgage registration certificate', 'Release certificate', 'Final deed', 'Sale authorisation (leasing)', 'Certified copy'],
  ar: ['اقتناء مقسم', 'البيع بالمزاد', 'شهادة في الوضعية العقارية', 'شهادة في إدراج رهن', 'شهادة رفع اليد', 'عقد تدقيق أو عقد نهائي', 'رخصة بيع (إيجار مالي)', 'نسخة مطابقة للأصل'],
  de: ['Kauf eines Grundstücks', 'Versteigerung', 'Bescheinigung zum Grundstücksstatus', 'Bescheinigung zur Hypothekeneintragung', 'Löschungsbewilligung', 'Endgültiger Vertrag', 'Verkaufsgenehmigung (Leasing)', 'Beglaubigte Kopie'],
  tr: ['Arsa satın alma', 'Açık artırma', 'Arsa durum belgesi', 'İpotek tescil belgesi', 'İpotek kaldırma belgesi', 'Nihai sözleşme', 'Satış izni (leasing)', 'Onaylı suret'],
};
const SHARED = {
  fr: { useful: '👍 Utile', useless: '👎 Pas utile', comment: 'Commentaire (facultatif)', thanks: 'Merci pour votre avis.', send: 'Envoyer', listen: '▶ Écouter', which: 'Quel service cherchez-vous ?', hello: 'Bonjour, je suis Dalila.', write: 'Écrivez à Dalila…', fallback: 'Pas de voix pour ce dialecte : lecture en arabe.' },
  en: { useful: '👍 Useful', useless: '👎 Not useful', comment: 'Comment (optional)', thanks: 'Thank you for your opinion.', send: 'Send', listen: '▶ Listen', which: 'Which service do you need?', hello: 'Hello, I am Dalila.', write: 'Write to Dalila…', fallback: 'No voice for this dialect: reading in Arabic.' },
  ar: { useful: '👍 مفيد', useless: '👎 غير مفيد', comment: 'تعليق (اختياري)', thanks: 'شكرا على رأيك.', send: 'إرسال', listen: '▶ استمع', which: 'ما هي الخدمة التي تبحث عنها؟', hello: 'مرحبا، أنا دليلة.', write: 'اكتب لدليلة…', fallback: 'لا يوجد صوت لهذه اللهجة: القراءة بالعربية.' },
  tn: { useful: '👍 نفعني', useless: '👎 ما نفعنيش', comment: 'تعليق (إذا تحب)', thanks: 'يعيشك على رايك.', send: 'ابعث', listen: '▶ اسمع', which: 'شنية الخدمة اللي تلوج عليها؟', hello: 'عسلامة، أنا دليلة.', write: 'أكتب لدليلة…', fallback: 'ما فماش صوت للهجة هاذي: باش نقرا بالعربية.' },
  dz: { useful: '👍 نفعني', useless: '👎 ما نفعنيش', comment: 'تعليق (إذا حبيت)', thanks: 'صحيت على رايك.', send: 'ابعث', listen: '▶ اسمع', which: 'واش من خدمة راك تحوس عليها؟', hello: 'واش راك، أنا دليلة.', write: 'اكتب لدليلة…', fallback: 'ماكانش صوت لهاد اللهجة: راح نقرا بالعربية.' },
  ly: { useful: '👍 فادني', useless: '👎 ما فادنيش', comment: 'تعليق (لو تبي)', thanks: 'بارك الله فيك على رايك.', send: 'ارسل', listen: '▶ اسمع', which: 'شن الخدمة اللي تبي؟', hello: 'شن حالك، أنا دليلة.', write: 'اكتب لدليلة…', fallback: 'مافيش صوت للهجة هذي: بنقرا بالعربي.' },
  de: { useful: '👍 Hilfreich', useless: '👎 Nicht hilfreich', comment: 'Kommentar (freiwillig)', thanks: 'Danke für Ihre Meinung.', send: 'Senden', listen: '▶ Anhören', which: 'Welchen Dienst brauchen Sie?', hello: 'Hallo, ich bin Dalila.', write: 'Schreiben Sie an Dalila…', fallback: 'Keine Stimme für diesen Dialekt: Vorlesen auf Arabisch.' },
  tr: { useful: '👍 Faydalı', useless: '👎 Faydalı değil', comment: 'Yorum (isteğe bağlı)', thanks: 'Görüşünüz için teşekkürler.', send: 'Gönder', listen: '▶ Dinle', which: 'Hangi hizmete ihtiyacınız var?', hello: 'Merhaba, ben Dalila.', write: 'Dalila’ya yazın…', fallback: 'Bu lehçe için ses yok: Arapça okunuyor.' },
};
['tn', 'dz', 'ly'].forEach(code => SERVICE_NAMES[code] = SERVICE_NAMES.ar);
Object.entries(SHARED).forEach(([code, words]) => words.services = SERVICE_NAMES[code]);
