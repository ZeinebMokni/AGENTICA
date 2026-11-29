// A small saved version history. Only the CHANGES are stored (in this browser), never the whole base.
// Going back creates a new version, so nothing is ever erased from the history.
function versioned(key) {
  let versions = [];
  try { versions = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
  if (!Array.isArray(versions)) versions = [];
  const copy = value => JSON.parse(JSON.stringify(value));
  const store = {
    saved: true,
    get number() { return versions.length; },
    get data() { return versions.length ? copy(versions[versions.length - 1].data) : {}; },
    list: () => versions.map((v, i) => ({ number: i + 1, when: v.when, what: v.what })).reverse(),
    commit(what, data) {
      versions.push({ when: new Date().toLocaleString('en-GB'), what, data: copy(data) });
      try { localStorage.setItem(key, JSON.stringify(versions)); store.saved = true; } catch (e) { store.saved = false; }
    },
    // number 0 is the original state, before any change
    restore(number) { store.commit(number ? `Back to version ${number}` : 'Back to the original state', number ? versions[number - 1].data : {}); },
  };
  return store;
}

function showHistory(store, title, onChange) {
  const box = h('div', { className: 'rows' });
  const back = number => { store.restore(number); draw(); onChange(); };
  function draw() {
    const rows = store.list().map((v, i) => indexed(h('div', { className: 'row fine' },
      h('span', { className: 'countdown', textContent: 'v' + v.number }),
      h('div', {}, h('b', { textContent: v.what }), h('small', { textContent: v.when })),
      i === 0 ? h('span', { className: 'status done', textContent: 'Current' })
        : h('button', { type: 'button', className: 'act', textContent: 'Restore this', onclick: () => back(v.number) })), i));
    const origin = h('button', { type: 'button', className: 'act', textContent: 'Restore the original state', onclick: () => back(0) });
    origin.disabled = !store.number;
    box.replaceChildren(...(rows.length ? rows : [h('p', { textContent: 'No changes yet.' })]), origin,
      h('p', { className: 'why', textContent: store.saved ? 'History saved in this browser only.' : 'Warning: saving failed in this browser.' }));
  }
  draw();
  openWindow('medium', title, 'Each change creates a version · you can go back', box);
}
