const STEPS = ['Inicio', 'Herramientas', 'Habilidad', 'Prueba', 'Mejora'];
const NAV = [['Empezar', 'Prueba con el ejemplo: no necesita clave.'], ['Siguiente: habilidad', 'Corrige los avisos que te convenzan; no todos hay que seguirlos.'], ['Siguiente: prueba', 'La descripción es lo que más pesa.'], ['Siguiente: mejora', 'Incluye peticiones en las que no deba usar nada.'], ['Volver al inicio', 'Descarga la habilidad en ZIP y las herramientas en JSON.']];
const RENDER = {0: pintaInicio, 1: pintaHerr, 2: pintaSkill, 3: pintaPrueba, 4: pintaMejora};
const GLOS = [
  ['¿Qué hace?', 'Te ayuda a escribir las herramientas y la habilidad de un agente, y mide si un modelo elige bien con solo leer las descripciones.'],
  ['Qué mide y qué no', 'Mide la elección, no la ejecución: aquí ninguna herramienta se conecta ni se ejecuta. Un buen resultado con pocos casos es un indicio, no una garantía.'],
  ['Ajuste y reserva', 'Los casos de ajuste sirven para mejorar. Los de reserva no se enseñan a la IA que propone mejoras: si fallan ahí, la descripción solo servía para tus ejemplos.'],
  ['Tres niveles de una habilidad', 'El agente tiene siempre presentes el nombre y la descripción; abre las instrucciones cuando la petición encaja y los ficheros solo si los necesita.'],
  ['Habilidades de terceros', 'Una habilidad es texto que el agente obedece. Instala solo las de fuentes de confianza y lee antes sus ficheros, sus programas y las direcciones de internet que mencione.'],
  ['Tokens', 'Son una estimación: un token por cada cuatro caracteres. Cada proveedor cuenta a su manera.'],
  ['Tu clave de IA', 'Funciona con OpenAI, Google Gemini o Anthropic Claude. La clave se guarda solo en este navegador.']
];
const vacio = () => ({herr: [], sk: {name: '', desc: '', body: '', files: ''}, casos: [], vers: [], props: [], esEjemplo: false});
let S = vacio(), ENVIO_OK = false, busy = false;
const MSG = {
  'n.formato': 'El nombre solo admite letras sin tilde, números, guion y guion bajo (máximo 64).', 'n.generico': '«{0}» no dice sobre qué actúa. Prueba con servicio_acción_objeto.', 'n.repetido': 'Hay otra herramienta con el mismo nombre.',
  'd.vacia': 'Falta la descripción: es lo que el agente lee para decidir.', 'd.corta': 'Descripción muy corta ({0} palabras).', 'd.cuando': 'No dice cuándo usarla.', 'd.no': 'Podrías añadir cuándo no usarla.', 'd.solape': 'Se parece demasiado a «{0}»: diferéncialas o únelas.',
  'p.ambiguo': 'Parámetros ambiguos: {0}. Mejor algo como id_proyecto o fecha_limite.', 'p.sindesc': 'Parámetros sin explicar: {0}.', 'r.ruido': 'La respuesta trae datos que no ayudan a decidir: {0}.', 'r.larga': 'Respuesta muy larga (unos {0} tokens): filtra, pagina o resume.',
  'g.buscar': 'Con {0} herramientas y unos {1} tokens, conviene que el agente las busque cuando las necesite en vez de cargarlas todas.',
  'sn.formato': 'El nombre de la habilidad va en minúsculas, con números y guiones (máximo 64).', 'sn.reserva': 'El nombre no puede contener «claude» ni «anthropic».', 'sd.larga': 'La descripción tiene {0} caracteres: el máximo es 1024.', 'sd.xml': 'La descripción no puede llevar los signos < ni >.',
  'sb.vacia': 'Faltan las instrucciones.', 'sb.larga': 'Son {0} líneas: pasa parte a ficheros de apoyo.', 'sb.clave': 'Parece que hay una clave de API en las instrucciones. Quítala.', 'sb.url': 'Enlaza a internet: comprueba que esas direcciones son de confianza.', 'sf.huerfano': 'Las instrucciones no mencionan «{0}»: el agente no sabrá que existe.'
};
const SEV = {error: ['error', 'Corregir'], aviso: ['aviso', 'Revisar'], idea: ['', 'Idea']};
const pintaLint = l => l.length ? `<ul class="ha-lint">${l.map(x => `<li><span class="fa-chip ${SEV[x.sev][0]}">${esc(t(SEV[x.sev][1]))}</span> ${esc(t(MSG[x.k], ...x.a))}</li>`).join('')}</ul>` : `<p class="ha-ok">✓ ${esc(t('Sin avisos.'))}</p>`;
/* ── ejemplo ── */
const ejV1 = e => ({herr: e.H1.map(([id, name, desc, params, resp]) => ({id, name, desc, params, resp})), sk: {name: e.SK1[0], desc: e.SK1[1], body: e.CU, files: 'referencias/plantilla.md'}});
const ejV2 = e => { const v = ejV1(e); v.herr.forEach(h => { [h.name, h.desc] = e.H2[h.id]; }); [v.sk.name, v.sk.desc] = e.SK2; return v; };
const resDe = (casos, l) => Object.fromEntries(casos.map((c, i) => [c.id, l[i]]));
function cargaEjemplo() {
  const e = EJ[LANG] || EJ.es, v = ejV1(e);
  const casos = e.CASOS.map((txt, i) => ({id: 'c' + (i + 1), txt, esp: EJ_ESP[i], reserva: i >= 5}));
  S = {...vacio(), ...v, casos, esEjemplo: true, vers: [{n: 1, f: firma(v.herr, v.sk), res: resDe(casos, EJ_V1), g: puntua(casos, resDe(casos, EJ_V1)), nombres: nombres(v.herr, v.sk), demo: true}]};
  S.props = [...v.herr.map(h => ({id: h.id, name: e.H2[h.id][0], desc: e.H2[h.id][1]})), {id: 'skill', name: e.SK2[0], desc: e.SK2[1]}];
}
window.addEventListener('langchange', () => { if (S.esEjemplo) { cargaEjemplo(); guarda(); } });
const nombres = (hs, sk) => Object.fromEntries(hs.map(h => [h.id, h.name]).concat([['skill', sk.name]]));
const toca = () => guarda();
/* ── 0 ── */
function pintaInicio() { $('inicioProj').innerHTML = S.herr.length ? `${esc(t('Tienes un diseño guardado en este navegador.'))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Continuar'))}</button>` : ''; }
$('btnStart').onclick = () => { if (S.esEjemplo) S = vacio(); go(1); };
$('btnEjemplo').onclick = () => { cargaEjemplo(); guarda(); go(1); toast(t('Ejemplo ficticio, sin usar la IA')); };
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
/* ── 1 ── */
function pintaGlob() { const g = lintGlob(S.herr); $('globHerr').innerHTML = S.herr.length ? `<p class="ha-glob">${esc(t('{0} herramientas · unos {1} tokens que el agente lee siempre', S.herr.length, nf(g.tot)))}</p>${g.avisos.length ? `<div class="aviso">${g.avisos.map(x => esc(t(MSG[x.k], x.a[0], nf(x.a[1])))).join('<br>')}</div>` : ''}` : `<p class="empty">${esc(t('Aún no hay herramientas. Añade la primera o importa un JSON.'))}</p>`; }
const pintaLints = () => { S.herr.forEach(h => { const d = $('l-' + h.id); if (d) d.innerHTML = pintaLint(lintHerr(h, S.herr)); }); pintaGlob(); };
function pintaHerr() {
  const c = (h, k, lab, ph, rows) => `<div class="field"><label for="${k}-${h.id}">${esc(t(lab))}</label>${rows ? `<textarea id="${k}-${h.id}" data-h="${h.id}" data-k="${k}" rows="${rows}" placeholder="${esc(t(ph))}">${esc(h[k])}</textarea>` : `<input type="text" id="${k}-${h.id}" data-h="${h.id}" data-k="${k}" value="${esc(h[k])}" placeholder="${esc(ph)}" autocomplete="off">`}</div>`;
  $('listaHerr').innerHTML = S.herr.map(h => `<div class="card ha-h"><div class="ha-dos"><div>${c(h, 'name', 'Nombre', 'biblio_buscar_articulos')}${c(h, 'desc', 'Descripción', 'Qué hace, cuándo usarla y cuándo no.', 4)}<details><summary>${esc(t('Parámetros y respuesta'))}</summary>${c(h, 'params', 'Parámetros, uno por línea (* si es obligatorio)', 'tema*: tema de la búsqueda', 3)}${c(h, 'resp', 'Ejemplo de respuesta', 'Pega aquí lo que devuelve la herramienta', 3)}</details></div><div><b class="ha-rev">${esc(t('Lo que revisa el código'))}</b><div id="l-${h.id}"></div><button class="btn btn-ghost btn-sm" type="button" data-del="${h.id}">${esc(t('Quitar'))}</button></div></div></div>`).join('');
  pintaLints();
}
$('listaHerr').addEventListener('input', e => { const h = S.herr.find(x => x.id === e.target.dataset.h); if (!h) return; h[e.target.dataset.k] = e.target.value; S.esEjemplo = false; toca(); pintaLints(); });
$('listaHerr').addEventListener('click', e => { const id = e.target.dataset.del; if (!id) return; S.herr = S.herr.filter(h => h.id !== id); S.casos.forEach(c => { if (c.esp === id) c.esp = 'ninguna'; }); S.props = S.props.filter(p => p.id !== id); S.esEjemplo = false; toca(); pintaHerr(); });
$('btnAddH').onclick = () => { const h = {id: uid('h'), name: '', desc: '', params: '', resp: ''}; S.herr.push(h); S.esEjemplo = false; toca(); pintaHerr(); $('name-' + h.id).focus(); };
$('btnLimpia').onclick = () => { S = vacio(); toca(); pintaHerr(); };
$('inJson').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let l = null; try { l = deJson(JSON.parse(await f.text())); } catch {} if (!l || !l.length) return toast(t('Ese fichero no contiene una lista de herramientas.'), 7000); S.herr.push(...l); S.esEjemplo = false; await guardaYa(); pintaHerr(); toast(t('{0} herramientas importadas', l.length)); };
/* ── 2 ── */
const CSK = {skN: 'name', skD: 'desc', skB: 'body', skF: 'files'};
function pintaSkill() { for (const [i, k] of Object.entries(CSK)) $(i).value = S.sk[k]; pintaNiv(); }
function pintaNiv() {
  const f = ficheros(S.sk), n = [[t('Siempre presente'), t('nombre y descripción'), tokens(S.sk.name + S.sk.desc)], [t('Si la petición encaja'), t('instrucciones'), tokens(S.sk.body)], [t('Solo si hace falta'), f.length === 1 ? t('1 fichero') : t('{0} ficheros', f.length), null]], mx = Math.max(1, n[0][2], n[1][2]);
  $('niveles').innerHTML = `<h3>${esc(t('Cuánto contexto ocupa'))}</h3>${n.map((x, i) => `<div class="ha-niv"><span><b>${i + 1}. ${esc(x[0])}</b> ${esc(x[1])}</span><span class="ha-bar">${x[2] === null ? '' : `<i style="width:${Math.max(2, x[2] / mx * 100)}%"></i>`}</span><em>${x[2] === null ? esc(t('al abrirlos')) : '≈ ' + nf(x[2])}</em></div>`).join('')}`;
  $('lintSk').innerHTML = `<h3>${esc(t('Lo que revisa el código'))}</h3>` + pintaLint(lintSkill(S.sk));
}
Object.entries(CSK).forEach(([i, k]) => $(i).addEventListener('input', e => { S.sk[k] = e.target.value; S.esEjemplo = false; toca(); pintaNiv(); }));
/* ── aviso previo ── */
let envioRes = null;
function pideEnvio(tx, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales.', nf(tx.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = tx.slice(0, 3000); $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);
async function conIA(btn, est, fn) { if (busy) return; busy = true; $(btn).disabled = true; try { await fn(m => { $(est).innerHTML = '<span class="spin"></span> ' + esc(m); }); $(est).textContent = ''; } catch (e) { $(est).textContent = e.message; toast(e.message, 8000); } finally { busy = false; $(btn).disabled = false; } }
const pregunta = (sys, user, max = 2500) => llmJSON([{role: 'system', content: sys}, {role: 'user', content: user}], {max});
$('btnProc').onclick = async () => {
  const p = $('proc').value; if (wc(p) < 25) return toast(t('Cuenta tu procedimiento con al menos 25 palabras')); if (!pideClave()) return;
  const {t: tx, n} = scrub(p); if (!(await pideEnvio(tx, n))) return;
  conIA('btnProc', 'estProc', async di => { di(t('Escribiendo la habilidad…'));
    const r = await pregunta('Redactas habilidades (SKILL.md) para agentes. Respondes SOLO con JSON válido.', `Convierte este procedimiento en una habilidad. Devuelve {"name":"minusculas-con-guiones","description":"qué hace; cuándo usarla; cuándo no usarla","body":"instrucciones en Markdown con pasos numerados"}\nUsa solo lo que dice el procedimiento. Donde falte un dato escribe [FALTA]. No añadas herramientas, cifras ni enlaces.\n${INSTR_IDIOMA()}\n\nPROCEDIMIENTO:\n${tx}`);
    S.sk = {...S.sk, name: String(r.name || ''), desc: String(r.description || ''), body: String(r.body || '')}; S.esEjemplo = false; await guardaYa(); pintaSkill();
    const nu = numerosNuevos(S.sk.body, tx); if (nu.length) toast(t('Cifras que no están en tu procedimiento: {0}.', nu.join(', ')), 9000); });
};
/* ── 3 ── */
const nomDe = (id, N) => id === 'ninguna' ? t('ninguna') : id === 'inventada' ? t('un nombre que no existe') : N[id] || '?';
function pintaPrueba() {
  const N = nombres(S.herr, S.sk), ids = [...S.herr.map(h => h.id), ...(S.sk.name ? ['skill'] : []), 'ninguna'];
  $('tCasos').innerHTML = `<thead><tr><th>${esc(t('Petición'))}</th><th>${esc(t('Debería usar'))}</th><th>${esc(t('Reserva'))}</th><th></th></tr></thead><tbody>${S.casos.map(c => `<tr><td><input type="text" class="ha-in" data-c="${c.id}" data-k="txt" value="${esc(c.txt)}" aria-label="${esc(t('Petición'))}"></td><td><select class="ha-in" data-c="${c.id}" data-k="esp" aria-label="${esc(t('Debería usar'))}">${ids.map(i => `<option value="${i}"${i === c.esp ? ' selected' : ''}>${esc(nomDe(i, N))}</option>`).join('')}</select></td><td data-l="${esc(t('Reserva'))}"><input type="checkbox" data-c="${c.id}" data-k="reserva"${c.reserva ? ' checked' : ''} aria-label="${esc(t('Reserva'))}"></td><td><button class="btn btn-ghost btn-sm" type="button" data-dc="${c.id}" aria-label="${esc(t('Quitar'))}">×</button></td></tr>`).join('')}</tbody>`;
  const v = S.vers.at(-1); $('resPrueba').innerHTML = v ? pintaRes(v) : '';
}
$('tCasos').addEventListener('change', e => { const c = S.casos.find(x => x.id === e.target.dataset.c); if (!c) return; const k = e.target.dataset.k; c[k] = k === 'reserva' ? e.target.checked : e.target.value; S.esEjemplo = false; toca(); });
$('tCasos').addEventListener('click', e => { const id = e.target.dataset.dc; if (!id) return; S.casos = S.casos.filter(c => c.id !== id); S.esEjemplo = false; toca(); pintaPrueba(); });
$('btnAddC').onclick = () => { S.casos.push({id: uid('c'), txt: '', esp: 'ninguna', reserva: S.casos.length % 3 === 2}); S.esEjemplo = false; toca(); pintaPrueba(); $$('#tCasos input[type=text]').at(-1).focus(); };
const frac = ([a, b]) => b ? `${a}/${b}` : '–';
function pintaRes(v) {
  const viejo = v.f !== firma(S.herr, S.sk);
  return `<div class="card"><h3>${esc(t('Versión {0}', v.n))} ${v.demo ? `<span class="fa-chip">${esc(t('ejemplo ficticio'))}</span>` : ''}</h3>${viejo ? `<div class="aviso">${esc(t('Has cambiado el diseño desde esta prueba: vuelve a probar.'))}</div>` : ''}<div class="ha-marc"><div><b>${frac(v.g.ajuste)}</b><span>${esc(t('aciertos en ajuste'))}</span></div><div><b>${frac(v.g.reserva)}</b><span>${esc(t('aciertos en reserva'))}</span></div></div><ul class="ha-res">${S.casos.filter(c => v.res[c.id]).map(c => { const ok = v.res[c.id] === c.esp; return `<li class="${ok ? 'si' : 'no'}"><b>${ok ? '✓' : '✗'}</b><span>${esc(c.txt)}${ok ? '' : `<small>${esc(t('Eligió {0}; debería ser {1}.', nomDe(v.res[c.id], v.nombres), nomDe(c.esp, v.nombres)))}</small>`}</span></li>`; }).join('')}</ul></div>`;
}
const guardaVer = (res, demo = false) => { S.vers.push({n: (S.vers.at(-1)?.n || 0) + 1, f: firma(S.herr, S.sk), res, g: puntua(S.casos, res), nombres: nombres(S.herr, S.sk), demo}); };
$('btnProbar').onclick = async () => {
  const casos = S.casos.filter(c => c.txt.trim());
  if (!S.herr.length && !S.sk.name) return toast(t('Define antes alguna herramienta o la habilidad')); if (casos.length < 3) return toast(t('Escribe al menos 3 casos'));
  if (S.esEjemplo) { const e = EJ[LANG] || EJ.es, v2 = ejV2(e), v1 = ejV1(e), f = firma(S.herr, S.sk), l = f === firma(v2.herr, v2.sk) ? EJ_V2 : f === firma(v1.herr, v1.sk) ? EJ_V1 : null; if (l) { guardaVer(resDe(S.casos, l), true); await guardaYa(); pintaPrueba(); return toast(t('Resultado precalculado del ejemplo, sin usar la IA')); } }
  if (!pideClave()) return;
  const cat = scrub(catalogo(S.herr, S.sk)), pets = casos.map(c => scrub(c.txt));
  if (!(await pideEnvio(cat.t + '\n\n' + pets.map(p => p.t).join('\n'), cat.n + pets.reduce((n, p) => n + p.n, 0)))) return;
  conIA('btnProbar', 'estProbar', async di => { const res = {};
    for (let i = 0; i < casos.length; i++) { di(t('Caso {0} de {1}…', i + 1, casos.length));
      const r = await pregunta('Eres un agente. Decides qué herramienta o habilidad usar leyendo solo su nombre y su descripción. Respondes SOLO con JSON válido.', `DISPONIBLES:\n${cat.t}\n\nPETICIÓN:\n${pets[i].t}\n\nDevuelve {"eleccion":"nombre exacto de la lista, o ninguna"}. Elige ninguna si puedes responder sin ellas o si no hay una adecuada.`, 600);
      res[casos[i].id] = idDe(r.eleccion, S.herr, S.sk); }
    guardaVer(res); await guardaYa(); pintaPrueba(); });
};
/* ── 4 ── */
function pintaMejora() {
  const act = id => id === 'skill' ? S.sk : S.herr.find(h => h.id === id);
  $('props').innerHTML = S.props.length ? S.props.map((p, i) => { const a = act(p.id); if (!a) return ''; const cp = copiaCaso(p.desc, S.casos); return `<div class="ha-prop"><div class="ha-dos"><div><small>${esc(t('Ahora'))}</small><b>${esc(a.name)}</b><p>${esc(a.desc)}</p></div><div class="nu"><small>${esc(t('Propuesta'))}</small><b>${esc(p.name)}</b><p>${esc(p.desc)}</p></div></div>${cp ? `<div class="aviso">${esc(t('Copia una de tus peticiones de prueba: acertaría el examen sin mejorar de verdad.'))}</div>` : ''}<div class="actions"><button class="btn btn-primary btn-sm" type="button" data-ok="${i}">${esc(t('Aceptar'))}</button><button class="btn btn-ghost btn-sm" type="button" data-no="${i}">${esc(t('Descartar'))}</button></div></div>`; }).join('') : `<p class="empty">${esc(t('No hay propuestas pendientes.'))}</p>`;
  $('versiones').innerHTML = S.vers.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(t('Versión'))}</th><th>${esc(t('Ajuste'))}</th><th>${esc(t('Reserva'))}</th></tr></thead><tbody>${S.vers.map(v => `<tr><td>${v.n}${v.demo ? ' · ' + esc(t('ejemplo ficticio')) : ''}</td><td>${frac(v.g.ajuste)}</td><td>${frac(v.g.reserva)}</td></tr>`).join('')}</tbody></table></div><p class="help">${esc(t('Con tan pocos casos, uno arriba o abajo no demuestra nada: fíjate en qué falla, no solo en el total.'))}</p>` : `<p class="empty">${esc(t('Aún no has probado ningún diseño.'))}</p>`;
}
$('props').addEventListener('click', e => { const d = e.target.dataset, i = d.ok ?? d.no; if (i === undefined) return; const p = S.props[+i]; if (d.ok !== undefined) { const a = p.id === 'skill' ? S.sk : S.herr.find(h => h.id === p.id); a.name = p.name; a.desc = p.desc; } S.props.splice(+i, 1); toca(); pintaMejora(); if (!S.props.length) toast(t('Vuelve a la prueba para comprobar los cambios')); });
$('btnMejora').onclick = async () => {
  const v = S.vers.at(-1); if (!v) return toast(t('Prueba antes el diseño'));
  const mal = S.casos.filter(c => !c.reserva && v.res[c.id] && v.res[c.id] !== c.esp); if (!mal.length) return toast(t('No hay fallos de ajuste que corregir. Los de reserva no se enseñan a la IA.'), 7000);
  if (!pideClave()) return; const N = nombres(S.herr, S.sk);
  const {t: tx, n} = scrub(`${catalogo(S.herr, S.sk)}\n\nFALLOS:\n${mal.map(c => `- «${c.txt}»: eligió ${v.res[c.id] === 'ninguna' ? 'ninguna' : N[v.res[c.id]] || '?'}; debía ser ${c.esp === 'ninguna' ? 'ninguna' : N[c.esp]}`).join('\n')}`);
  if (!(await pideEnvio(tx, n))) return;
  conIA('btnMejora', 'estMejora', async di => { di(t('Buscando la causa de los fallos…'));
    const r = await pregunta('Mejoras nombres y descripciones de herramientas para agentes. Respondes SOLO con JSON válido.', `DISPONIBLES:\n${tx}\n\nPropón cambios solo donde expliquen los fallos. Devuelve {"cambios":[{"actual":"nombre exacto actual","nombre":"nombre nuevo o el mismo","descripcion":"qué hace; cuándo usarla; cuándo no"}]}\nNo copies las peticiones ni inventes capacidades nuevas.\n${INSTR_IDIOMA()}`);
    S.props = (r.cambios || []).map(c => ({id: idDe(c.actual, S.herr, S.sk), name: String(c.nombre || c.actual || ''), desc: String(c.descripcion || '')})).filter(p => p.desc && /^[a-zA-Z0-9_-]{1,64}$/.test(p.name) && !['ninguna', 'inventada'].includes(p.id));
    await guardaYa(); pintaMejora(); if (!S.props.length) toast(t('La IA no propuso ningún cambio válido.')); });
};
$('btnZip').onclick = async () => { const er = lintSkill(S.sk).filter(x => x.sev === 'error'); if (er.length) return toast(t(MSG[er[0].k], ...er[0].a), 7000); const f = {[`${S.sk.name}/SKILL.md`]: skillMd(S.sk)}; ficheros(S.sk).forEach(x => { if (!x.includes('..') && !x.startsWith('/')) f[`${S.sk.name}/${x}`] = t('Pendiente: escribe aquí el contenido.') + '\n'; }); dl(S.sk.name + '.zip', await zipDe(f)); };
$('btnJson').onclick = () => S.herr.length ? dl('herramientas.json', JSON.stringify(herrJson(S.herr), null, 2), 'application/json') : toast(t('Aún no hay herramientas'));
$('btnWord').onclick = async () => {
  const av = l => l.length ? l.map(x => `- ${t(SEV[x.sev][1])}: ${t(MSG[x.k], ...x.a)}`).join('\n') : `- ${t('Sin avisos.')}`, c = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
  const m = `## ${t('Herramientas')}\n${S.herr.map(h => `### ${h.name}\n${h.desc}\n${av(lintHerr(h, S.herr))}`).join('\n')}\n## ${t('Habilidad')}\n### ${S.sk.name}\n${S.sk.desc}\n${av(lintSkill(S.sk))}\n## ${t('Versiones probadas')}\n| ${t('Versión')} | ${t('Ajuste')} | ${t('Reserva')} |\n${S.vers.map(v => `| ${v.n}${v.demo ? ' · ' + t('ejemplo ficticio') : ''} | ${frac(v.g.ajuste)} | ${frac(v.g.reserva)} |`).join('\n')}\n## ${t('Casos de la última prueba')}\n| ${t('Petición')} | ${t('Debería usar')} | ${t('Eligió')} |\n${(v => v ? S.casos.filter(x => v.res[x.id]).map(x => `| ${c(x.txt)} | ${nomDe(x.esp, v.nombres)} | ${nomDe(v.res[x.id], v.nombres)} |`).join('\n') : '')(S.vers.at(-1))}`;
  dl('informe_habilia.docx', await wordDeMarkdown(m, {titulo: APP_NAME, subtitulo: new Date().toLocaleDateString(locale()), pie: t('La prueba mide si el modelo elige bien, no si la herramienta funciona.')}));
};
(async () => { const p = await cargaEstado(); if (p) S = {...vacio(), ...p}; iniciaUI(); if (S.esEjemplo && !S.vers.length) cargaEjemplo(); go(0); })();
