// ---------- persistência ----------
let persiste = true;
try { localStorage.setItem('teste', '1'); localStorage.removeItem('teste'); } catch (e) { persiste = false; }

function carregar() {
  if (!persiste) return null;
  try {
    const obj = JSON.parse(localStorage.getItem(CHAVE));
    return obj && typeof obj.ultimo === 'number' ? obj : null;
  } catch (e) { return null; }
}
function salvar() {
  if (!persiste) return;
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {}
}
