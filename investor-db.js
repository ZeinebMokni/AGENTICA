// investor-db.js — the signed-in investor's projects come from the database and are saved back to it.
(async () => {
  if (!DB_TOKEN) return;
  let data;
  try { data = await dbCall('/investor/state'); } catch (e) { return; }      // server off or session ended: browser only
  state = { current: null, creating: false, step: 'tracking', projects: data.projects.map(p => blank(p)), read: state.read };
  let timer = null;
  const push = () => {
    clearTimeout(timer);
    timer = null;
    dbCall('/investor/state', 'PUT', { projects: state.projects }).catch(() => console.warn('Not saved in the database.'));
  };
  document.addEventListener('investor-save', () => { clearTimeout(timer); timer = setTimeout(push, 600); });
  window.addEventListener('pagehide', () => { if (timer) push(); });
  document.getElementById('reset').hidden = true;                            // example data must not replace real projects
  draw();
})();
