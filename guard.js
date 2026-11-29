// DEMONSTRATION access control: the welcome page records the role chosen at log in.
// It only hides pages in this browser. A real server must check the account and role on every request.
(() => {
  const need = document.currentScript.dataset.role;
  let role = '';
  try { role = sessionStorage.getItem('dalila-role') || ''; } catch (e) {}
  if (role !== need) location.replace('accueil.html');
})();
