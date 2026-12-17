// ---------- persistência ----------
let persiste = true;
try { localStorage.setItem('teste', '1'); localStorage.removeItem('teste'); } catch (e) { persiste = false; }

const CHAVE_ANTIGA = 'bichinho.v1';

function carregar() {
  if (!persiste) return null;
  try {
    let bruto = localStorage.getItem(CHAVE);
    if (bruto === null) {
      // migra o salvamento da versão anterior (antes da renomeação para JeMPuff)
      bruto = localStorage.getItem(CHAVE_ANTIGA);
      if (bruto !== null) {
        localStorage.setItem(CHAVE, bruto);
        localStorage.removeItem(CHAVE_ANTIGA);
      }
    }
    const obj = JSON.parse(bruto);
    return obj && typeof obj.ultimo === 'number' ? obj : null;
  } catch (e) { return null; }
}
function salvar() {
  if (!persiste) return;
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {}
}
