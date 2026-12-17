/* ══ Lógica pura: se prueba en Node sin navegador. Los avisos son datos {sev, k, a}; el texto se redacta al pintar. ══ */
const tokens = s => Math.ceil(String(s || '').length / 4);   // estimación: ~4 caracteres por token
const RX_CUANDO = /(cuando|úsal|usa esta|\bwhen\b|\buse (it|this)\b|quando|use esta)/i;
const RX_NO = /(no la uses|no lo uses|no uses|no sirve|\bnot for\b|do not use|don't use|não (a |o )?use|não serve)/i;
const AMBIGUOS = new Set(['user', 'usuario', 'id', 'data', 'datos', 'dados', 'q', 'x', 'text', 'texto', 'fecha', 'date', 'name', 'nombre', 'nome', 'value', 'valor', 'param', 'tipo', 'type']);
const VACIAS = new Set(('para por con los las una uno del que esta este como cuando uses usa usala persona the and for with use when not this that com uma dos das não quando esta ferramenta pessoa').split(' ').map(norm));
/* una línea por parámetro: «nombre: descripción»; con * al final del nombre es obligatorio */
function lee_params(tx) { return String(tx || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'), n = (i < 0 ? l : l.slice(0, i)).trim(); return {n: n.replace(/\*$/, ''), req: /\*$/.test(n), d: i < 0 ? '' : l.slice(i + 1).trim()}; }); }
const palabras = s => new Set(norm(s).split(' ').filter(w => w.length >= 4 && !VACIAS.has(w)));
function solape(a, b) { const A = palabras(a), B = palabras(b); if (A.size < 2 || B.size < 2) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.min(A.size, B.size); }
const sinNeg = d => String(d).split(/(?<=[.;])\s+/).filter(f => !RX_NO.test(f)).join(' ');   // la frase «no la uses para…» nombra a propósito lo de la otra herramienta
function lintHerr(h, todas = []) {
  const o = [], add = (sev, k, ...a) => o.push({sev, k, a});
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(h.name)) add('error', 'n.formato');
  else if (!/[_-]/.test(h.name)) add('aviso', 'n.generico', h.name);
  if (todas.some(x => x.id !== h.id && x.name && x.name === h.name)) add('error', 'n.repetido');
  const nw = wc(h.desc);
  if (!nw) add('error', 'd.vacia'); else {
    if (nw < 12) add('aviso', 'd.corta', nw);
    if (!RX_CUANDO.test(h.desc)) add('aviso', 'd.cuando');
    if (!RX_NO.test(h.desc)) add('idea', 'd.no');
  }
  const ps = lee_params(h.params), amb = ps.filter(p => AMBIGUOS.has(p.n.toLowerCase())).map(p => p.n), sin = ps.filter(p => !p.d).map(p => p.n);
  if (amb.length) add('aviso', 'p.ambiguo', amb.join(', '));
  if (sin.length) add('aviso', 'p.sindesc', sin.join(', '));
  const ruido = [...new Set(String(h.resp || '').match(/uuid|mime_type|etag|checksum|hash|_url_\d+|thumbnail/gi) || [])];
  if (ruido.length) add('aviso', 'r.ruido', ruido.join(', '));
  if (tokens(h.resp) > 25000) add('error', 'r.larga', tokens(h.resp)); else if (tokens(h.resp) > 2000) add('aviso', 'r.larga', tokens(h.resp));
  for (const x of todas) if (x.id !== h.id && solape(sinNeg(h.desc), sinNeg(x.desc)) >= .5) add('aviso', 'd.solape', x.name || '?');
  return o;
}
const tkHerr = h => tokens(h.name + h.desc + JSON.stringify(lee_params(h.params)));
function lintGlob(hs) { const tot = hs.reduce((n, h) => n + tkHerr(h), 0), o = []; if (hs.length >= 10 || tot > 10000) o.push({sev: 'idea', k: 'g.buscar', a: [hs.length, tot]}); return {tot, avisos: o}; }
const ficheros = s => String(s.files || '').split('\n').map(x => x.trim()).filter(Boolean);
function lintSkill(s) {
  const o = [], add = (sev, k, ...a) => o.push({sev, k, a});
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.name) || s.name.length > 64) add('error', 'sn.formato');
  if (/claude|anthropic/i.test(s.name)) add('error', 'sn.reserva');
  const nw = wc(s.desc);
  if (!nw) add('error', 'd.vacia'); else { if (s.desc.length > 1024) add('error', 'sd.larga', s.desc.length); if (/[<>]/.test(s.desc)) add('error', 'sd.xml'); if (nw < 12) add('aviso', 'd.corta', nw); if (!RX_CUANDO.test(s.desc)) add('aviso', 'd.cuando'); if (!RX_NO.test(s.desc)) add('idea', 'd.no'); }
  const nl = s.body.split('\n').length; if (!s.body.trim()) add('error', 'sb.vacia'); if (nl > 500) add('aviso', 'sb.larga', nl);
  if (/sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}/.test(s.body)) add('error', 'sb.clave');
  if (/https?:\/\//.test(s.body)) add('aviso', 'sb.url');
  for (const f of ficheros(s)) if (!s.body.includes(f)) add('aviso', 'sf.huerfano', f);
  return o;
}
const yamlStr = s => JSON.stringify(String(s).replace(/\s*\n\s*/g, ' ').trim());
const skillMd = s => `---\nname: ${s.name}\ndescription: ${yamlStr(s.desc)}\n---\n\n${s.body.trim()}\n`;
const herrJson = hs => hs.map(h => { const ps = lee_params(h.params); return {name: h.name, description: h.desc, input_schema: {type: 'object', properties: Object.fromEntries(ps.map(p => [p.n, {type: 'string', ...(p.d ? {description: p.d} : {})}])), required: ps.filter(p => p.req).map(p => p.n)}}; });
function deJson(j) {
  const l = Array.isArray(j) ? j : j && Array.isArray(j.tools) ? j.tools : null; if (!l) return null;
  return l.map(x => x.function || x).filter(x => x && x.name).map(x => { const e = x.input_schema || x.inputSchema || x.parameters || {}, r = e.required || []; return {id: uid('h'), name: String(x.name), desc: String(x.description || ''), params: Object.entries(e.properties || {}).map(([n, v]) => `${n}${r.includes(n) ? '*' : ''}${v && v.description ? ': ' + String(v.description).replace(/\n/g, ' ') : ''}`).join('\n'), resp: ''}; });
}
/* lo que ve el modelo: solo nombres, descripciones y parámetros (nivel 1), como al arrancar un agente */
const catalogo = (hs, sk) => hs.map(h => `- ${h.name}: ${h.desc}${lee_params(h.params).length ? ` [${lee_params(h.params).map(p => p.n).join(', ')}]` : ''}`).concat(sk.name ? [`- ${sk.name}: ${sk.desc}`] : []).join('\n');
/* traduce el nombre que dio el modelo al id estable; un nombre que no existe cuenta como fallo */
function idDe(nombre, hs, sk) { const n = String(nombre || '').trim(); if (/^(ninguna|none|nenhuma)$/i.test(n)) return 'ninguna'; const h = hs.find(x => x.name === n); return h ? h.id : sk.name && n === sk.name ? 'skill' : 'inventada'; }
function puntua(casos, res) { const g = {ajuste: [0, 0], reserva: [0, 0]}; for (const c of casos) { const r = res[c.id]; if (!r) continue; const k = c.reserva ? 'reserva' : 'ajuste'; g[k][1]++; if (r === c.esp) g[k][0]++; } return g; }
/* ¿la descripción nueva copia una petición de prueba? (5 palabras seguidas) */
function copiaCaso(desc, casos) { const d = ' ' + norm(desc) + ' '; return casos.some(c => { const w = norm(c.txt).split(' '); for (let i = 0; i + 5 <= w.length; i++) if (d.includes(' ' + w.slice(i, i + 5).join(' ') + ' ')) return true; return false; }); }
const firma = (hs, sk) => JSON.stringify([hs.map(h => [h.id, h.name, h.desc, h.params]), sk.name, sk.desc]);
