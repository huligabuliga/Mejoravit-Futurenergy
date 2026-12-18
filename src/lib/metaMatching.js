// Manual advanced matching for the Meta Pixel. The pixel is started in index.html
// with no visitor data; once the visitor has typed theirs, starting it again with
// that data lets Meta match every later event (the Lead that GTM fires on
// lead_success included) to a person. The pixel hashes the values itself.
const META_PIXEL_ID = '1061597322015178';

const plain = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

// Same shape futurform and futurenergy.mx send: only the keys that have a value.
export function metaMatchData(form) {
  const out = {};
  const em = String(form?.correo ?? '').trim().toLowerCase();
  if (em.includes('@')) out.em = em;
  let ph = String(form?.telefono ?? '').replace(/\D/g, '');
  if (ph.length === 10) ph = '52' + ph; // Mexican local number
  if (ph.length >= 11) out.ph = ph;
  const fn = plain(form?.nombre);
  if (fn) out.fn = fn;
  const ln = plain(form?.apellido);
  if (ln) out.ln = ln;
  const ct = plain(form?.ciudad).replace(/[^a-z]/g, '');
  if (ct) out.ct = ct;
  // "Otro estado" is an option of the form, not a state.
  const st = plain(form?.estado).replace(/[^a-z]/g, '');
  if (st && st !== 'otroestado') out.st = st;
  if (Object.keys(out).length) out.country = 'mx';
  return out;
}

// Never throws: tracking must not be able to stop a lead from being sent.
export function setMetaAdvancedMatching(form) {
  try {
    if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
    const data = metaMatchData(form);
    if (Object.keys(data).length) window.fbq('init', META_PIXEL_ID, data);
  } catch {
    /* an ad blocker or a broken pixel is not the visitor's problem */
  }
}
