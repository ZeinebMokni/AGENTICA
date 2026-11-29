// Three extra sections of the investor space: AFI services, My advantages, Notifications.
// Uses the helpers of investor.js and SERVICES (AFI's own texts) from services-data.js.

// ---------- AFI services ----------
function services() {
  const open = service => dialog(service.name, h('p', { textContent: `Fee: ${service.fee}` }),
    ...service.sheets.map(sheet => {
      const box = h('details', { className: 'sheet-box' }, h('summary', { textContent: sheet.title }), h('p', { className: 'official', textContent: sheet.text, dir: 'auto' }));
      box.open = service.sheets.length === 1;
      return box;
    }),
    h('a', { className: 'solid', href: 'https://www.afi.nat.tn/fr/nos-services/', target: '_blank', rel: 'noopener', textContent: 'Official AFI services page ↗' }));
  return [panel('AFI services', h('p', { className: 'sub', textContent: 'Steps, documents and fees, copied from AFI’s knowledge base in its original language.' }),
    h('div', { className: 'lots' }, ...SERVICES.map(service => h('button', { type: 'button', className: 'service', onclick: () => open(service) },
      h('span', { className: 'chip good', textContent: service.fee }), h('b', { textContent: service.name }), h('small', { textContent: service.need })))))];
}

// ---------- My advantages ----------
// regional development flag as found in AFI's zone data; null = not found there, so it must be checked
const REGIONAL = { enfidha: null, soliman: null, kondar: null, utique: false, sbikha: true };

function advantages(p) {
  const id = p.lot || p.favourites[0]?.[0];
  const lot = LOTS[id];
  const flag = lot ? REGIONAL[id] : null;
  const zone = !lot ? ['Choose or save a lot to check its zone.', 'wait']
    : flag === true ? [`${lot.name} is marked as a regional development zone. APII aid may then be deducted from the land price.`, 'good']
      : flag === false ? [`${lot.name} is not marked as a regional development zone in the data.`, 'wait']
        : [`The status of ${lot.name} could not be found in the data. Please ask AFI.`, 'wait'];
  const amount = h('input', { type: 'number', min: 0, value: p.investment, placeholder: 'Total investment in DT' });
  const result = h('p', { className: 'big' });
  const compute = () => {
    p.investment = amount.value;
    save();
    result.textContent = amount.value > 0 ? `Own funds needed: at least ${number(Math.ceil(amount.value * 0.3))} DT` : 'Enter your investment to see the minimum.';
  };
  amount.oninput = compute;
  compute();
  const activity = p.activity.toLowerCase();
  const contacts = [['APII', 'Declare your project; investment advantages for industry', 'https://www.tunisieindustrie.nat.tn'],
    ['TIA', 'Tunisia Investment Authority', 'https://www.tia.gov.tn'],
    ...(/olive|food|fishing/.test(activity) ? [['APIA', 'If your project is an agricultural or fishing investment', 'https://www.apia.com.tn']] : [])];
  return [
    panel('My advantages', h('p', { className: 'warn', textContent: 'Possible advantages only, to be confirmed by the official body. No amount or eligibility is promised.' }),
      h('p', { className: 'notice ' + zone[1], textContent: zone[0] })),
    h('div', { className: 'cols' },
      panel('Investment premiums: own funds', h('p', { className: 'sub', textContent: 'The financing plan needs at least 30 % own funds (APII note, decree 2024-182, as recorded in AFI’s knowledge base).' }),
        h('label', { className: 'fields' }, amount), result),
      panel('Who to contact', ...contacts.map(([name, what, url]) => h('p', {}, h('a', { href: url, target: '_blank', rel: 'noopener', textContent: `${name} ↗` }), ` · ${what}`)))),
  ];
}

// ---------- Notifications (examples built from the investor's own projects) ----------
function allNotices() {
  return state.projects.flatMap(p => {
    const missing = DOCUMENTS.length - p.docs.length;
    const list = [];
    if (missing && p.stage === 0) list.push({ id: `${p.id}-docs-${missing}`, icon: '📁', text: `${missing} document(s) still missing`, step: 'tracking' });
    if (p.stage > 0) list.push({ id: `${p.id}-stage-${p.stage}`, icon: '🧭', text: `Now at the ${STAGES[p.stage]} step. ${NEXT_ACTION[p.stage]}`, step: 'tracking' });
    if (p.favourites.length) list.push({ id: `${p.id}-fav`, icon: '♥', text: `Example alert: check the availability of ${LOTS[p.favourites[0][0]].name}`, step: 'favourites' });
    if (p.requests.length) list.push({ id: `${p.id}-req-${p.requests[0].ref}`, icon: '📨', text: `Request ${p.requests[0].ref} recorded (demonstration)`, step: 'tracking' });
    return list.map(notice => ({ ...notice, project: p }));
  });
}
const unread = () => allNotices().filter(n => !(state.read || []).includes(n.id));
const markRead = ids => { state.read = [...new Set([...(state.read || []), ...ids])]; };

function notifications() {
  const list = allNotices();
  const items = list.map((n, i) => {
    const fresh = !(state.read || []).includes(n.id);
    const entry = h('button', { type: 'button', className: 'notice-row' + (fresh ? ' fresh' : ''), onclick: () => { markRead([n.id]); state.current = n.project.id; go(n.step); } },
      h('i', { textContent: n.icon }), h('span', {}, h('b', { textContent: n.project.name }), h('small', { textContent: n.text })), fresh ? h('em', { textContent: 'New' }) : null);
    entry.style.animationDelay = `${i * .08}s`;
    return entry;
  });
  return [panel('Notifications', h('p', { className: 'sub', textContent: 'Examples created from your projects. Nothing is received from AFI.' }),
    ...(items.length ? [button('Mark all as read', () => { markRead(list.map(n => n.id)); update(); }, 'ghost small'), ...items] : [h('p', { textContent: 'Nothing new.' })]))];
}

Object.assign(VIEWS, { services, advantages, notifications });
