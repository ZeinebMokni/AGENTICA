// Conversations: visitors' opinions (use case 8) and dialect questions badly understood (BF12).
// Real entries come from this browser only; the rows marked "example" are invented.
const stored = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } };
const EXAMPLE_UNCLEAR = [
  { question: 'n7eb nbadel el 9at3a mte3i', lang: 'tn', date: 'example' },
  { question: 'قداش ياخو وقت باش يوصلني الضو', lang: 'tn', date: 'example' },
  { question: 'wra9 el crédit mte3 el banka', lang: 'tn', date: 'example' }];

const showConversations = () => screen('medium', 'Conversations', 'Opinions and questions Dalila did not understand · anonymised', () => {
  const opinions = stored('dalila-feedback').reverse();
  const arabizi = /[a-z][3579]|[3579][a-z]/i;
  const unclear = [...stored('dalila-unanswered').reverse(), ...EXAMPLE_UNCLEAR];
  const dialect = unclear.filter(u => ['tn', 'dz', 'ly'].includes(u.lang) || arabizi.test(u.question));
  const others = unclear.filter(u => !dialect.includes(u));
  const rows = list => table(['Date', 'Language', 'Question'], list.map(u => [u.date, u.lang, h('span', { dir: 'auto', textContent: u.question })]));
  return [
    h('h3', { textContent: `Opinions (${opinions.filter(o => !o.useful).length} negative of ${opinions.length})` }),
    opinions.length ? table(['Date', 'Opinion', 'Question', 'Comment'], [...opinions].sort((a, b) => a.useful - b.useful)
      .map(o => [o.date, tag(o.useful ? 'Useful' : 'Not useful', o.useful ? 'done' : 'wait'), h('span', { dir: 'auto', textContent: o.question }), o.comment || '—']))
      : note('No opinion received in this browser yet.'),
    h('h3', { textContent: `Dialect questions badly understood (${dialect.length})` }), rows(dialect),
    h('h3', { textContent: `Other unanswered questions (${others.length})` }), others.length ? rows(others) : note('None in this browser yet.')];
});
connect(navItem('Conversations'), showConversations);
