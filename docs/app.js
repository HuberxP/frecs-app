// GENERADO por herramientas/construir.py: no editar a mano.
// =====================================================================
// Frecs! · Dashboard (JS)
// Núcleo: estado, llamadas al servidor, cola sin conexión, ingreso, navegación
// =====================================================================
// verificador y opm: solo Stock, Información de producto, Por módulo y los reportes de módulos (VERIF_VISTAS)
// opm: el que surte PK (T2), T1 o KA; igual al verificador, con el switch de canal encendido
const ROLES = { verificador: 1, opm: 1, lector: 1, validador: 2, administrador: 3 };
const NAV = [
  { g: "", items: [
    { id: "inicio", ic: "🏠", t: "Inicio" } ] },
  { g: "Reporte de módulos", items: [
    { id: "repvacio", ic: "⬜", t: "Reportar vacío" },
    { id: "repconflicto", ic: "⚠️", t: "Reportar conflicto" },
    { id: "repgen", ic: "📣", t: "Reportes generados" } ] },
  { g: "Turnos", cls: "turnos", items: [
    { id: "tareas", ic: "✅", t: "Tareas", web: true },
    { id: "conciliacion", ic: "⚖️", t: "Conciliación" },
    { id: "validacion", ic: "📝", t: "Validaciones" },
    { id: "entrega", ic: "📋", t: "Entrega de turno" },
    { id: "actualizacion", ic: "🕒", t: "Actualización de bodega" },
    { id: "preconciliacion", ic: "📌", t: "Pre-conciliación" } ] },
  { g: "Historial", cls: "turnos", items: [
    { id: "hval", ic: "🗂️", t: "Historial de validaciones" },
    { id: "hent", ic: "🗂️", t: "Historial de entregas" },
    { id: "hconc", ic: "🗂️", t: "Historial de conciliaciones" },
    { id: "entradas", ic: "🚛", t: "Entradas de producto", web: true } ] },
  { g: "Tarjetas", items: [
    { id: "tarjetas", ic: "🟥", t: "Tarjetas rojas", web: true },
    { id: "rotulos", ic: "🏷️", t: "Rótulos bodega", web: true },
    { id: "rotentrada", ic: "📥", t: "Rótulos para T1", web: true },
    { id: "rotular", ic: "🗂️", t: "Marcación bodegas", rol: "validador" },
    { id: "verifcodigo", ic: "🔎", t: "Consultar verificador", web: true, perm: "verCod" } ] },
  { g: "Operación", items: [
    { id: "canalfecha", ic: "🧭", t: "¿Por qué canal sale?", web: true },
    { id: "actualizar", ic: "✍️", t: "Actualizar módulos", rol: "validador" },
    { id: "stock", ic: "📡", t: "Stock por SKU" },
    { id: "pocosvig", ic: "🔔", t: "Alerta de pocos (vigilados)" },
    { id: "producto", ic: "🔍", t: "Información de producto" },
    { id: "enconsumo", ic: "🚚", t: "Módulos en consumo" },
    { id: "modulo", ic: "📍", t: "Por módulo" },
    { id: "pk", ic: "🛒", t: "Picking / Preventa" },
    { id: "ka", ic: "🏬", t: "KA (grandes superficies)" },
    { id: "carpa", ic: "⛺", t: "Carpa (M1–M15)" },
    { id: "barriles", ic: "🛢️", t: "Barriles" },
    { id: "fecha", ic: "📅", t: "Fecha exacta" } ] },
  { g: "Calidad y auditoría", items: [
    { id: "vencidos", ic: "🛑", t: "Vencidos" },
    { id: "fechas", ic: "⏳", t: "Fechas cortas" },
    { id: "bloqueados", ic: "❌", t: "Bloqueados" },
    { id: "candados", ic: "🔒", t: "Candados" },
    { id: "prioridades", ic: "🚨", t: "Prioridades" },
    { id: "tpc", ic: "🏷️", t: "Tapacódigos" },
    { id: "auditoria", ic: "🧾", t: "Auditoría bodega", web: true },
    { id: "malubicados", ic: "⚠️", t: "Mal ubicados" },
    { id: "infiltrados", ic: "👻", t: "Infiltrados" } ] },
  { g: "Gestión", items: [
    { id: "rotacion", ic: "🐢", t: "Seguimiento de rotación", web: true, rol: "validador" },
    { id: "pocos", ic: "🧯", t: "Pocos (bajo el mínimo)" },
    { id: "limbo", ic: "🌫️", t: "Limbo (sin SKU)" } ] },
  { g: "Slotting", items: [
    { id: "envasado", ic: "🧮", t: "Fecha de envasado" } ] },
  { g: "Reportes", items: [
    { id: "reportes", ic: "📄", t: "PDFs" } ] },
  { g: "Administración", rol: "administrador", items: [
    { id: "usuarios", ic: "👥", t: "Usuarios y PIN" },
    { id: "verificadores", ic: "🪪", t: "Verificadores (códigos)", web: true },
    { id: "skus", ic: "🗃️", t: "Productos (hoja Sku)" },
    { id: "canales", ic: "🚦", t: "Canales (días mínimos)" },
    { id: "capacidad", ic: "🧱", t: "Capacidad de bodega" },
    { id: "tpclista", ic: "🏷️", t: "Tapacódigos (lista)" },
    { id: "vistasrol", ic: "🔐", t: "Secciones por rol" } ] }
];
const TITULOS = {}; NAV.forEach(g => g.items.forEach(i => TITULOS[i.id] = Object.assign({ rol: g.rol }, i)));

const S = { tk: "", usuario: null, inv: null, ocup: {}, cat: null, sync: null, vista: "inicio", params: {}, turno: null, val: null, ent: null, conc: null, grupoTg: false, instructivo: false, cargandoInv: null, online: navigator.onLine, sinCon: false };

// ---------- utilidades ----------
const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
const h = s => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fm = n => { if (n === null || n === undefined || n === "") return "0"; const v = Math.round(Number(n) * 10) / 10; if (!isFinite(v)) return "0"; const p = String(Math.abs(v)).split("."); return (v < 0 ? "-" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p[1] ? "," + p[1] : ""); };
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const tV = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : 8.64e15; };
const cmpMod = (a, b) => String(a.m).localeCompare(String(b.m), undefined, { numeric: true, sensitivity: "base" });
const cmpSku = (a, b) => String(a.s || a.sku).localeCompare(String(b.s || b.sku), undefined, { numeric: true });
const prio = (a, b) => (b.prio ? 1 : 0) - (a.prio ? 1 : 0);
const fechaCorta = s => { const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s || ""); return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : (s || ""); };
const soloHora = s => { const m = /[ T](\d{2}):(\d{2})/.exec(s || ""); return m ? `${m[1]}:${m[2]}` : ""; };
const fechaDMY = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : (s || ""); };
const ahoraLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const ahoraTxt = () => ahoraLocal().replace("T", " ") + ":00";
const skuTxt = (s, p) => `<span class="sku">${h(s)}</span> · <span class="pnom">${h(p)}</span>`;
// Módulo como etiqueta (borde azul neón, letras negras) en toda la página
const modChip = m => `<span class="mod-chip">${h(m)}</span>`;
// Ícono de borrar (rojo en toda la página)
const ICO_DEL = `<svg class="ico-del" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>`;
// Cantidades con nombre completo: "Estibas: 3 | Cajas: 120 | Unidades: 0"
// Estibas y cajas; si no hay estibas (picking, sueltos), cajas y unidades
const qty = (e, c, u, emp) => (Number(e) || 0) > 0
  ? `<span class="qty">Estibas: <b>${fm(e)}</b><span class="sep">|</span>${h(emp || "Cajas")}: <b>${fm(c)}</b></span>`
  : `<span class="qty">${h(emp || "Cajas")}: <b>${fm(c)}</b><span class="sep">|</span>Unidades: <b>${fm(u)}</b></span>`;
const puede = rol => !!S.usuario && (ROLES[S.usuario.rol] || 0) >= (ROLES[rol] || 1);
const puedeSincronizar = () => !!S.usuario && ["verificador", "validador", "administrador"].includes(S.usuario.rol);
// Verificador: solo estas pantallas
const VERIF_VISTAS = new Set(["stock", "pocosvig", "producto", "modulo", "enconsumo", "repvacio", "repconflicto", "repgen", "tareas", "tarjetas", "rotulos", "rotentrada", "entradas"]);
const ROLES_VERIF = new Set(["verificador", "opm"]);
// El rol «validador» se muestra como «Rotador» (por dentro sigue siendo validador)
const ROL_NOMBRE = { validador: "rotador" };
const rolTxt = r => ROL_NOMBRE[r] || r;
const conRotador = t => String(t === undefined || t === null ? "" : t).replace(/\bvalidadores\b/g, "rotadores").replace(/\bValidadores\b/g, "Rotadores").replace(/\bvalidador\b/g, "rotador").replace(/\bValidador\b/g, "Rotador");
const esVerif = () => !!S.usuario && ROLES_VERIF.has(S.usuario.rol);
// Reportes de módulos (vacío / conflicto) que llegan con los datos; pendientes = contador del menú
const repPend = () => (S.rep || []).filter(r => r.estado === "PENDIENTE");
function repDe(m) { const k = String(m || "").toUpperCase(), p = repPend(); return { v: p.find(r => r.tipo === "VACIO" && r.m === k), c: p.find(r => r.tipo === "CONFLICTO" && r.m === k) }; }
const repVacio = m => !!repDe(m).v;
function guardarRep(lista) { S.rep = Array.isArray(lista) ? lista : []; ls.setJ("rep", S.rep); if (S.usuario) pintarNav(); }
// ¿Qué pantallas ve cada rol? Por defecto lo de siempre; el administrador cambia lo que quiera en «Secciones por rol».
// Solo se puede dar lo que el rol alcanza (lo que el servidor le deja hacer); al administrador nunca se le quitan Usuarios ni Secciones por rol.
const ROL_LISTA = ["verificador", "opm", "lector", "validador", "administrador"];
const SIEMPRE_ADMIN = new Set(["usuarios", "vistasrol"]);
function itemNav(id) { for (const g of NAV) { const i = g.items.find(x => x.id === id); if (i) return [g, i]; } return [null, null]; }
function rolAlcanza(id, rol) { const [g, i] = itemNav(id); if (!i) return true; const r = i.rol || g.rol; return !r || (ROLES[rol] || 0) >= (ROLES[r] || 1); }
// El OPM además ve los reempaques, los tapacódigos y las prioridades de consumo
const OPM_VISTAS = new Set(["prioridades", "tpc", "reempaque"]);
const vistaDefecto = (id, rol) => ROLES_VERIF.has(rol) ? (VERIF_VISTAS.has(id) || (rol === "opm" && OPM_VISTAS.has(id))) : rolAlcanza(id, rol);
const VISTAS_QUITADAS = new Set(["final", "consumo", "consumolista", "grupo", "retornables", "reempaque", "merma", "mezclados", "resumen", "organizar", "huecos", "vacios", "consolidar", "acomodar"]);
// Modo «Equipo T1»: este computador o tablet queda solo para «Rótulos para T1», sin importar qué usuario esté
// abierto (la marca vive en el equipo). La pone un administrador; para quitarla se pide nombre y PIN de un administrador.
const esEquipoT1 = () => !!ls.getJ("equipoT1", null);
// Rótulos bodega abierto por un rato (8 minutos) con el PIN de un rotador o un administrador
const EQT1_MIN = 8;
const bodegaAbierta = () => { const x = ls.getJ("equipoT1Abre", null); return !!(x && x.hasta > Date.now()); };
function vistaPermitida(id, rol, cfg) {
  rol = rol || (S.usuario && S.usuario.rol); if (!rol) return false;
  // Equipo T1: tiene lo mismo que los usuarios de T1 (rol verificador), pero nunca Rótulos bodega (salvo los 8 minutos con PIN)
  if (esEquipoT1()) { if (id === "rotulos") return bodegaAbierta(); rol = "verificador"; }
  // Las secciones que viven solo en Supabase (p. ej. Tareas) no salen en la versión de Apps Script
  // Secciones que se quitaron del menú (entrega final, consumo, merma…): ya no se abren aunque quede un enlace viejo
  if (VISTAS_QUITADAS.has(id)) return false;
  { const [, it] = itemNav(id); if (it && it.web && !window.FRECS_WEB) return false;
    // Secciones por permiso de la persona (no por rol): p. ej. consultar códigos de verificador
    if (it && it.perm) return !esEquipoT1() && !!S[it.perm]; }
  if (rol === "administrador" && SIEMPRE_ADMIN.has(id)) return true;
  if (!rolAlcanza(id, rol)) return false;
  const o = (cfg || S.vistasRol || {})[rol];
  return o && typeof o[id] === "boolean" ? o[id] : vistaDefecto(id, rol);
}
const primeraVista = () => esEquipoT1() ? "rotentrada" : vistaPermitida("inicio") ? "inicio" : ROLES_VERIF.has(S.usuario && S.usuario.rol) && vistaPermitida("stock") ? "stock" : ((NAV.flatMap(g => g.items).find(i => vistaPermitida(i.id)) || { id: "inicio" }).id);
// Sugerencias de cantidades del WMS en validación: cada persona decide (apagadas por defecto)
const verWms = () => !!(S.usuario && S.usuario.prefs && S.usuario.prefs.wmsSug === true);
// Switch de canal (cada persona el suyo, queda guardado hasta que lo cambie): T1, T2 (PK) o KA.
// Encendido, las consultas muestran solo lo que cumple los días mínimos de ese canal (hoja Sku / Canales).
const CANALES = { T1: "T1", T2: "T2 · PK", KA: "KA" };
const canalAct = () => { const c = S.usuario && S.usuario.prefs && S.usuario.prefs.canal; return CANALES[c] ? c : ""; };
// ¿Esa ubicación sirve para el canal? Disponible y con los días mínimos del canal
// PNC cuarentena: bloqueado en el WMS, pero T1 es el único canal que sí lo puede despachar
const esCuar = i => !!i && /^PNC\s*CUARENTENA/i.test(String(i.est || "").trim());
const dispEn = (i, c) => !!i && (i.disp || (c === "T1" && esCuar(i)));
const cumpleCanal = (i, c) => { c = c || canalAct(); return !!(i && dispEn(i, c) && i[c]); };
// En T2 (PK) primero lo que dice «reempaque» en la observación del WMS (prioridad reempaque)
const reempPrimero = (a, b) => (b.reemp ? 1 : 0) - (a.reemp ? 1 : 0);
function pintarCanal() {
  const b = $("#canalChip"); if (!b) return;
  const c = canalAct();
  b.classList.toggle("on", !!c); b.classList.toggle("hidden", !S.usuario);
  b.innerHTML = c ? `🚦 <b>${h(CANALES[c])}</b>` : `🚦 <span class="txt">Canal</span>`;
  b.title = c ? `Canal ${CANALES[c]} encendido: las consultas muestran solo lo que cumple sus días mínimos` : "Escoger un canal (T1, T2 / PK o KA)";
}
async function ponerCanal(c) {
  const antes = canalAct();
  if (antes === c) return;
  S.usuario.prefs = Object.assign({}, S.usuario.prefs, { canal: c || null }); ls.setJ("usuario", S.usuario); pintarCanal(); repintar();
  try { S.usuario.prefs = await api("webPref", "canal", c || null); ls.setJ("usuario", S.usuario); toast(c ? `Canal ${CANALES[c]} encendido` : "Canal apagado: se ve todo", "ok", 2500); }
  catch (e) { S.usuario.prefs = Object.assign({}, S.usuario.prefs, { canal: antes || null }); ls.setJ("usuario", S.usuario); pintarCanal(); repintar(); toast(e.message, "bad", 5000); }
}
function modalCanal() {
  const c = canalAct();
  const m = abrirModal(`<h3>🚦 Canal</h3><p class="small muted" style="margin-top:0">Encendido, Stock, Búsqueda grupal y Por módulo muestran solo el producto que cumple los días mínimos de ese canal (los de la hoja Sku y Canales). Si un producto no cumple, te dice dónde está. Queda guardado hasta que lo cambies.</p>
    <div class="canal-ops">${[["", "Apagado", "Se ve todo"], ["T1", "T1", "Tradicional"], ["T2", "T2 · PK", "Picking / preventa · primero lo de prioridad reempaque"], ["KA", "KA", "Grandes superficies"]].map(([k, t, d]) => `<button type="button" class="canal-op ${c === k ? "on" : ""}" data-c="${k}"><b>${t}</b><span>${d}</span></button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`);
  m.onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; cerrarModal(true); ponerCanal(b.dataset.c); };
}
// Aviso arriba de las consultas cuando el canal está encendido
const canalBanner = extra => { const c = canalAct(); return c ? `<div class="canal-ban"><span>🚦 Canal <b>${h(CANALES[c])}</b> encendido · solo lo que cumple sus días mínimos${extra ? ` · ${extra}` : ""}${c === "T2" ? " · primero lo de prioridad reempaque" : ""}</span><button type="button" class="btn sm" data-canal-off>Apagar</button></div>` : ""; };
document.addEventListener("click", e => { if (e.target.closest("[data-canal-off]")) ponerCanal(""); });
const ls = {
  get(k, d) { try { const v = localStorage.getItem("frecs_" + k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("frecs_" + k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem("frecs_" + k); } catch (e) {} },
  getJ(k, d) { try { const v = localStorage.getItem("frecs_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  setJ(k, v) { try { localStorage.setItem("frecs_" + k, JSON.stringify(v)); } catch (e) {} }
};

// ---------- llamadas al servidor ----------
const PUBLICAS = ["webPublico", "webSetup", "webLogin"];
function esErrorRed(e) { const m = String(e && e.message || e); return !navigator.onLine || /network|networkerror|failed to fetch|timeout|tiempo de espera|conexi[oó]n|0x|unable to connect|no se pudo conectar/i.test(m); }
let pendientes = 0;
function cargando(d) { pendientes = Math.max(0, pendientes + d); const b = document.getElementById("busyBar"); if (b) b.classList.toggle("on", pendientes > 0); }
const API_LIMITE_MS = 60000;
function api(fn, ...args) {
  cargando(1);
  return new Promise((res0, rej0) => {
    let listo = false;
    const fin = () => { if (listo) return false; listo = true; clearTimeout(reloj); cargando(-1); return true; };
    const res = v => res0(v), rej = e => rej0(e);
    const reloj = setTimeout(() => { if (fin()) { const er = new Error("El servidor no respondió a tiempo. Puede que sí se haya guardado: revisa antes de repetir."); er.tarde = true; rej(er); } }, API_LIMITE_MS);
    const run = google.script.run
      .withSuccessHandler(txt => {
        if (!fin()) return;
        marcarOnline(true);
        let r;
        try { r = typeof txt === "string" ? JSON.parse(txt) : txt; } catch (e) { return rej(new Error("Respuesta inválida del servidor")); }
        if (!r) return rej(new Error("Sin respuesta del servidor"));
        if (r.ok) return res(r.data);
        if (r.sesion) { mostrarLogin(r.error); const er = new Error(r.error); er.sesion = true; return rej(er); }
        rej(new Error(conRotador(r.error || "Error desconocido")));
      })
      .withFailureHandler(e => {
        if (!fin()) return;
        const er = new Error((e && e.message) ? e.message : String(e));
        if (esErrorRed(er)) { er.red = true; marcarOnline(false); }
        rej(er);
      });
    if (PUBLICAS.includes(fn)) run[fn](...args); else run[fn](S.tk, ...args);
  });
}

function marcarOnline(on) {
  if (S.sinCon === !on) return;
  S.sinCon = !on;
  $("#offBar").classList.toggle("hidden", on);
  if (on) procesarCola();
}
window.addEventListener("online", () => { marcarOnline(true); procesarCola(); });
window.addEventListener("offline", () => marcarOnline(false));

// ---------- cola de cambios sin conexión ----------
// Se guardan en este equipo y se suben en orden cuando vuelve la conexión.
// Si al subir el servidor los rechaza (p. ej. ya no alcanza el saldo), quedan en "errores".
function cola() { return ls.getJ("cola", []); }
function colaErr() { return ls.getJ("colaErr", []); }
function pintarCola() {
  const c = cola(), e = colaErr(), chip = $("#colaChip");
  if (!c.length && !e.length) { chip.classList.add("hidden"); return; }
  chip.classList.remove("hidden");
  chip.classList.toggle("err", !!e.length);
  chip.textContent = e.length ? `⚠️ ${e.length} sin subir` : `⏳ ${c.length} por subir`;
}
function encolar(fn, args, desc) {
  const c = cola();
  c.push({ id: Date.now() + "" + Math.random().toString(36).slice(2, 6), fn: fn, args: args, desc: desc, ts: ahoraTxt(), quien: S.usuario ? S.usuario.nombre : "" });
  ls.setJ("cola", c);
  pintarCola();
  toast("Sin conexión: el cambio quedó guardado en este equipo y se sube al volver la conexión.", "warn", 6000);
}
let colaCorriendo = false;
async function procesarCola() {
  if (colaCorriendo || !S.tk) return;
  let c = cola();
  if (!c.length) { pintarCola(); return; }
  colaCorriendo = true;
  let subidos = 0;
  try {
    while (c.length) {
      const it = c[0];
      try { await api(it.fn, ...it.args); subidos++; }
      catch (e) {
        if (e.red) break;
        if (e.sesion) break;
        const er = colaErr(); er.push(Object.assign({}, it, { error: e.message })); ls.setJ("colaErr", er);
      }
      c = cola(); c.shift(); ls.setJ("cola", c);
    }
  } finally { colaCorriendo = false; pintarCola(); }
  if (subidos) { toast(`${subidos} cambio(s) guardados sin conexión se subieron.`, "ok"); refrescarVistaTurno(); try { window.dispatchEvent(new Event("frecs:cola-subida")); } catch (e) {} }
  if (colaErr().length) toast("Algunos cambios hechos sin conexión no se pudieron subir. Toca el aviso ⚠️ arriba para verlos.", "bad", 8000);
}
setInterval(() => { if (navigator.onLine) procesarCola(); }, 30000);
$("#colaChip").onclick = () => {
  const c = cola(), e = colaErr();
  const card = abrirModal(`<h3>Cambios hechos sin conexión</h3>
    ${c.length ? `<p class="muted small">Por subir (${c.length}):</p><div class="mini-list">${c.map(x => `<div class="mini">${h(fechaCorta(x.ts))} · ${h(x.desc)}</div>`).join("")}</div>` : ""}
    ${e.length ? `<p class="small" style="color:var(--bad);margin-top:14px">No se pudieron subir (${e.length}):</p><div class="mini-list">${e.map(x => `<div class="mini v-rojo">${h(fechaCorta(x.ts))} · ${h(x.desc)}<br><b>${h(x.error)}</b></div>`).join("")}</div>` : ""}
    <div class="modal-actions">${e.length ? `<button class="btn" id="ceB">Borrar la lista de errores</button>` : ""}${c.length ? `<button class="btn primary" id="ceR">Reintentar ahora</button>` : ""}<button class="btn" data-x>Cerrar</button></div>`);
  const b = $("#ceB", card); if (b) b.onclick = () => { ls.setJ("colaErr", []); pintarCola(); cerrarModal(true); };
  const r = $("#ceR", card); if (r) r.onclick = () => { cerrarModal(true); procesarCola(); };
};

// Escritura que se puede encolar si no hay conexión
async function escribir(fn, args, desc, encolable) {
  try { return await api(fn, ...args); }
  catch (e) {
    if (e.red && encolable) { encolar(fn, args, desc); const x = new Error("encolado"); x.encolado = true; throw x; }
    throw e;
  }
}

// Guardado optimista: la pantalla muestra el cambio al instante (S.enviando) y el
// servidor confirma por detrás. Sin conexión queda en la cola; si el servidor lo
// rechaza, se quita y se avisa.
S.enviando = [];
async function enviarOptimista(fn, args, desc, alTerminar) {
  const it = { id: Date.now() + Math.random(), fn: fn, args: args, desc: desc, ts: ahoraTxt(), quien: S.usuario ? S.usuario.nombre : "" };
  S.enviando.push(it);
  let r = null;
  try { r = await api(fn, ...args); }
  catch (e) {
    if (e.red) encolar(fn, args, desc);
    else if (e.tarde) toast(`${desc || "Cambio"}: ${e.message}`, "warn", 9000);
    else toast("No se guardó: " + e.message, "bad", 7000);
  }
  S.enviando = S.enviando.filter(x => x !== it);
  if (alTerminar) alTerminar(r);
  return r;
}
// Cambios aún no confirmados (en camino o en la cola) de una función
const noConfirmados = fn => cola().concat(S.enviando).filter(x => x.fn === fn);

// Momento del último toque/tecla: el refresco automático no repinta si alguien está usando la pantalla
let ultimaInteraccion = 0;
["pointerdown", "keydown", "wheel", "touchstart"].forEach(ev => window.addEventListener(ev, () => { ultimaInteraccion = Date.now(); }, { passive: true, capture: true }));
const usandoPantalla = () => Date.now() - ultimaInteraccion < 15000;

// ---------- nunca cambiar la pantalla bajo el dedo ----------
// Antes, cuando llegaban datos nuevos del servidor la sección se volvía a dibujar sola.
// Si en ese instante alguien tocaba, el toque caía en otro botón (p. ej. el 🗑 de otra fila).
// Ahora: si la persona ya tocó la sección, no se redibuja; sale un aviso "Hay cambios · Ver".
// Sin letrero: si la persona está usando la pantalla, se espera a que la suelte (15 s sin tocar, sin
// ventana abierta y sin escribir) y entonces se repinta sola.
const puedeRepintar = () => !modalAbierto() && !usandoPantalla() && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
function refrescarVista(pintar) {
  if (!modalAbierto() && ultimaInteraccion <= S.vistaDesde) { const y = window.scrollY; pintar(); if (window.scrollY !== y) window.scrollTo(0, y); return; }
  S.pendRepintar = pintar;
}
setInterval(() => { if (S.pendRepintar && !document.hidden && puedeRepintar()) aplicarPendiente(); }, 3000);
function quitarChip() { S.pendRepintar = null; const c = document.getElementById("nuevoChip"); if (c) c.classList.add("hidden"); }
function aplicarPendiente() {
  $("#nuevoChip").classList.add("hidden");
  const f = S.pendRepintar; S.pendRepintar = null;
  if (f) { const y = window.scrollY; f(); window.scrollTo(0, y); }
}
const mismo = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } };

// Ningún error queda en silencio (antes la página parecía "pegada")
window.addEventListener("error", e => { console.error(e.error || e.message); });
window.addEventListener("unhandledrejection", e => { const m = e.reason && e.reason.message; if (m && m !== "encolado") toast("Algo falló: " + m, "bad", 6000); });

// ---------- avisos, modal ----------
function toast(msg, tipo, ms, extraHtml) {
  const t = document.createElement("div");
  t.className = "toast " + (tipo || "");
  t.innerHTML = `<span>${h(msg)}</span>${extraHtml || ""}`;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), ms || 4200);
}
const loader = txt => `<div class="loader"><div class="spin"></div>${h(txt || "Cargando…")}</div>`;
const vacio = (txt, ic) => `<div class="empty"><div class="big">${ic || "✅"}</div><div>${h(txt)}</div></div>`;
const errBox = e => `<div class="err">⚠️ ${h(e && e.message ? e.message : e)}</div>`;
// La explicación de cada sección queda detrás del botón «?» (se despliega al tocarlo)
// El botón «?» muestra / oculta todas las explicaciones de la pantalla (lo que lleva la clase «ayuda»);
// si la pantalla no tiene ninguna, el botón no se ve (CSS :has)
function cab(titulo, sub, tools) {
  return `<div class="vh"><div><h1>${titulo} <button class="ayuda-btn" data-ayuda title="Ver la explicación" aria-label="Ver la explicación">?</button></h1>${sub ? `<div class="sub ayuda">${sub}</div>` : ""}</div>${tools ? `<div class="tools">${tools}</div>` : ""}</div>`;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-ayuda]"); if (!b) return; const v = b.closest("#view") || $("#view"); v.classList.toggle("ver-ayuda"); b.classList.toggle("on", v.classList.contains("ver-ayuda")); });
// La rueda del ratón no cambia los cuadros de números (se suelta el cuadro y la página baja normal)
document.addEventListener("wheel", e => { const x = e.target; if (x && x.tagName === "INPUT" && x.type === "number" && document.activeElement === x) x.blur(); }, { passive: true });
// Tarjetas desplegables: se abren y cierran al tocar su cabecera; se recuerda cuáles están abiertas
S.abiertos = {};
const abierto = (grupo, clave) => !!(S.abiertos[grupo] && S.abiertos[grupo][clave]);
document.addEventListener("click", e => {
  const c = e.target.closest("[data-plegar]"); if (!c) return;
  if (e.target.closest("button:not([data-plegar]), a, input, select, textarea, label")) return;
  const card = c.closest(".plegable"); if (!card) return;
  const [g, k] = c.dataset.plegar.split("|");
  S.abiertos[g] = S.abiertos[g] || {};
  const abrir = !card.classList.contains("abierto");
  const y0 = c.getBoundingClientRect().top;
  // Acordeón: al abrir una se cierran las demás del mismo grupo («Abrir todas» sigue abriéndolas todas)
  if (abrir) {
    S.abiertos[g] = {};
    $$(`.plegable.abierto`).forEach(o => {
      if (o === card) return;
      const oc = o.querySelector("[data-plegar]");
      if (!oc || oc.closest(".plegable") !== o || oc.dataset.plegar.split("|")[0] !== g) return;
      o.classList.remove("abierto"); oc.setAttribute("aria-expanded", "false");
    });
  }
  S.abiertos[g][k] = abrir;
  card.classList.toggle("abierto", abrir);
  c.setAttribute("aria-expanded", abrir ? "true" : "false");
  // Que la tarjeta tocada no se mueva de su sitio en la pantalla aunque se cierren otras arriba
  const dy = c.getBoundingClientRect().top - y0;
  if (Math.abs(dy) > 1) window.scrollBy(0, dy);
});
const LEYENDA = `<div class="leyenda"><span class="v-venc">Vencido</span><span class="v-rojo">0–29 días</span><span class="v-amar">30–45 días</span><span class="v-vcla">46–90 días</span><span class="v-vosc">&gt; 90 días</span></div>`;

// Con el teclado del celular abierto, la ventana sube y se ajusta para que Guardar y Cancelar sigan a la vista
if (window.visualViewport) {
  const vv = window.visualViewport;
  const aj = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty("--kb", kb + "px");
    document.documentElement.style.setProperty("--vvh", Math.round(vv.height) + "px");
  };
  vv.addEventListener("resize", aj); vv.addEventListener("scroll", aj); aj();
}
document.addEventListener("focusin", e => {
  const t = e.target;
  if (t && t.closest && t.closest(".modal-card") && /INPUT|TEXTAREA|SELECT/.test(t.tagName) && t.type !== "checkbox" && window.innerWidth < 700)
    setTimeout(() => { try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) {} }, 280);
});

// Modo de colores: oscuro (el de siempre) o claro neutro. Se recuerda en este equipo.
function ponerTema(t) {
  const claro = t === "claro";
  document.documentElement.dataset.tema = claro ? "claro" : "oscuro";
  const b = document.getElementById("temaBtn"); if (b) { b.textContent = claro ? "🌙" : "☀️"; b.title = claro ? "Cambiar a colores oscuros" : "Cambiar a colores claros"; }
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = claro ? "#ffffff" : "#04070f";
}
try { ponerTema(localStorage.getItem("frecs_tema") || "oscuro"); } catch (e) { ponerTema("oscuro"); }
document.addEventListener("click", e => {
  if (!e.target.closest("#temaBtn, [data-tema-tog]")) return;
  e.preventDefault();
  const t = document.documentElement.dataset.tema === "claro" ? "oscuro" : "claro";
  ponerTema(t); try { localStorage.setItem("frecs_tema", t); } catch (x) {}
});

// Tarjetas en cuadrícula (unas al lado de otras) o en lista (una debajo de otra, como en el celular). Se recuerda en este equipo.
// Por defecto en lista (PC y tablet); solo queda en cuadrícula si la persona la escoge («cuadricula»).
function ponerVista(v) {
  const lista = v === "lista";
  if (lista) document.documentElement.dataset.vista = "lista"; else delete document.documentElement.dataset.vista;
  const b = document.getElementById("vistaBtn");
  if (b) { b.textContent = lista ? "▦" : "▤"; b.title = lista ? "Ver las tarjetas una al lado de otra" : "Ver las tarjetas en lista"; b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", lista); }
  $$("[data-vista-tog] .txt").forEach(t => { t.textContent = lista ? "Ver tarjetas una al lado de otra" : "Ver tarjetas en lista"; });
}
try { ponerVista(localStorage.getItem("frecs_vista2") === "cuadricula" ? "" : "lista"); } catch (e) { ponerVista("lista"); }
document.addEventListener("click", e => {
  if (!e.target.closest("#vistaBtn, [data-vista-tog]")) return;
  e.preventDefault();
  const v = document.documentElement.dataset.vista === "lista" ? "" : "lista";
  ponerVista(v); try { localStorage.setItem("frecs_vista2", v || "cuadricula"); } catch (x) {}
});

let modalBusy = false, modalOnClose = null;
let modalDesde = 0;
function abrirModal(html, opts) {
  opts = opts || {};
  modalBusy = false;
  modalDesde = Date.now();
  const card = $("#modalCard");
  card.className = "modal-card" + (opts.wide ? " wide" : "") + (opts.clase ? " " + opts.clase : "");
  card.innerHTML = html;
  $("#modal").classList.remove("hidden");
  document.documentElement.classList.add("con-modal");
  card.scrollTop = 0;
  modalOnClose = opts.onClose || null;
  const f = card.querySelector("[autofocus]") || card.querySelector("input:not([type=checkbox]):not([type=hidden]), textarea");
  if (f && window.innerWidth > 699) setTimeout(() => f.focus(), 30);
  card.querySelectorAll("[data-x]").forEach(b => b.onclick = () => cerrarModal());
  return card;
}
function cerrarModal(forzar) {
  if (modalBusy && !forzar) return;
  modalBusy = false;
  $("#modal").classList.add("hidden");
  document.documentElement.classList.remove("con-modal");
  $("#modalCard").innerHTML = "";
  const cb = modalOnClose; modalOnClose = null;
  if (cb) cb();
}
const modalAbierto = () => !$("#modal").classList.contains("hidden");
// Un toque que llega justo después de abrir la ventana es el mismo toque repetido: se ignora
// (solo en los botones de confirmar: los demás campos de la ventana responden de inmediato)
$("#modal").addEventListener("click", e => { if (Date.now() - modalDesde < 450 && e.target.closest(".modal-actions .btn:not([data-x])")) { e.stopPropagation(); e.preventDefault(); } }, true);
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") cerrarModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && modalAbierto()) cerrarModal(); });
function ocupado(btn, on, txt) {
  modalBusy = on;
  if (!btn) return;
  if (on) { btn.dataset.txt = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin" style="width:16px;height:16px;border-width:2px"></span> ${h(txt || "Guardando…")}`; }
  else { btn.disabled = false; if (btn.dataset.txt) btn.innerHTML = btn.dataset.txt; }
}
function confirmar(titulo, texto, okTxt, peligro) {
  return new Promise(res => {
    const c = abrirModal(`<h3>${h(titulo)}</h3><p class="muted">${texto}</p>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn ${peligro ? "danger" : "primary"}" id="cfOk">${h(okTxt || "Aceptar")}</button></div>`, { onClose: () => res(false) });
    $("#cfOk", c).onclick = () => { modalOnClose = null; cerrarModal(true); res(true); };
  });
}

// ---------- autocompletar productos (hoja Sku: Producto, Contexto y SKU) ----------
// Muestra la lista mientras se escribe; se puede escoger antes de terminar.
function similitud(a, b) {
  const bi = s => { s = " " + norm(s) + " "; const r = []; for (let k = 0; k < s.length - 1; k++) r.push(s.substr(k, 2)); return r; };
  const A = bi(a), B = bi(b); if (!A.length || !B.length) return 0;
  const m = new Map(); B.forEach(x => m.set(x, (m.get(x) || 0) + 1));
  let c = 0; A.forEach(x => { const n = m.get(x); if (n) { c++; m.set(x, n - 1); } });
  return 2 * c / (A.length + B.length);
}
// ¿Dos palabras difieren en una sola letra (cambiada, sobrante, faltante o dos al revés)? "mile" ≈ "miel"
function casiIgual(a, b) {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
// Coincidencia de búsqueda: 2 = todas las palabras están tal cual · 1 = alguna con un error de digitación · 0 = no
function coincide(texto, toks) {
  let nivel = 2, pal = null;
  for (const k of toks) {
    if (texto.includes(k)) continue;
    if (k.length < 4 || /^\d+$/.test(k)) return 0; // los números (SKU, 330) deben ir exactos
    pal = pal || texto.split(/[^a-z0-9]+/).filter(x => x);
    if (!pal.some(w => casiIgual(k, w) || (w.length > k.length && casiIgual(k, w.slice(0, k.length))))) return 0;
    nivel = 1;
  }
  return nivel;
}
function buscarCat(q, max, filtro) {
  const cat = filtro ? (S.cat || []).filter(filtro) : (S.cat || []);
  const toks = norm(q).split(/\s+/).filter(x => x);
  if (!toks.length) return [];
  const exactos = [], parecidos = [];
  cat.forEach(c => { const n = coincide(norm(`${c.sku} ${c.prod} ${c.ctx}`), toks); if (n === 2) exactos.push(c); else if (n === 1) parecidos.push(Object.assign({ aprox: true }, c)); });
  let res = exactos.concat(parecidos);
  if (/^\d+$/.test(q.trim())) res.sort((a, b) => (a.sku.startsWith(q.trim()) ? 0 : 1) - (b.sku.startsWith(q.trim()) ? 0 : 1));
  if (!res.length && q.trim().length >= 3) {
    res = cat.map(c => ({ c: c, s: Math.max(similitud(q, c.prod), similitud(q, c.ctx)) })).filter(x => x.s > 0.35).sort((a, b) => b.s - a.s).map(x => Object.assign({ aprox: true }, x.c));
  }
  return res.slice(0, max || 12);
}
// En el celular el teclado tapa la lista de sugerencias: al empezar a escribir se sube el cuadro
function subirAlEscribir(input) {
  if (window.innerWidth > 1023) return;
  const r = input.getBoundingClientRect();
  if (r.top < window.innerHeight * 0.35) return;
  const modal = input.closest(".modal-card");
  if (modal) { modal.scrollTop += r.top - modal.getBoundingClientRect().top - 12; return; }
  window.scrollTo({ top: window.scrollY + r.top - 90, behavior: "smooth" });
}
function autoSku(input, onPick, opts) {
  opts = opts || {};
  const box = document.createElement("div");
  box.className = "ac-list hidden";
  input.parentNode.appendChild(box);
  input.setAttribute("autocomplete", "off");
  let items = [], sel = -1;
  const pintar = () => {
    const q = input.value.trim();
    const filtro = typeof opts.filtro === "function" ? opts.filtro() : null;   // (puede cambiar: p. ej. al pasar a TPC)
    // Con filtro (lista corta) sale toda la lista al tocar el cuadro vacío
    items = q ? buscarCat(q, opts.max || 12, filtro) : (filtro ? (S.cat || []).filter(filtro).sort((a, b) => a.prod.localeCompare(b.prod, "es", { numeric: true })).slice(0, 40) : []);
    sel = -1;
    if (!items.length) { box.classList.add("hidden"); return; }
    box.innerHTML = items.map((c, k) => `<div class="ac-item" data-k="${k}">${skuTxt(c.sku, c.prod)}<div class="sub">${h(c.pres || "")}${c.aprox ? " · parecido" : ""}</div></div>`).join("");
    box.classList.remove("hidden");
  };
  // Al escoger de la lista se esconde el teclado del celular
  const elegir = k => { const c = items[k]; if (!c) return; box.classList.add("hidden"); if (opts.limpiar) input.value = ""; else input.value = opts.soloSku ? c.sku : `${c.sku} · ${c.prod}`; input.blur(); onPick(c); };
  input.addEventListener("input", pintar);
  input.addEventListener("input", () => subirAlEscribir(input), { once: true });
  input.addEventListener("focus", () => { if (input.value.trim() || (typeof opts.filtro === "function" && opts.filtro())) pintar(); });
  input.addEventListener("keydown", e => {
    if (box.classList.contains("hidden")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); }
    else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); e.stopPropagation(); elegir(sel); return; }
    else if (e.key === "Escape") { box.classList.add("hidden"); return; }
    else return;
    $$(".ac-item", box).forEach((x, k) => x.classList.toggle("on", k === sel));
  });
  box.addEventListener("mousedown", e => { const it = e.target.closest("[data-k]"); if (it) { e.preventDefault(); elegir(+it.dataset.k); } });
  input.addEventListener("blur", () => setTimeout(() => box.classList.add("hidden"), 150));
  return { cerrar: () => box.classList.add("hidden"), pintar: pintar };
}
// Tapacódigos: solo los productos de la lista (Administración → Tapacódigos); lista vacía = todos
const tpcFiltro = () => (S.tpcLista || []).length ? (c => S.tpcLista.includes(c.sku)) : null;
// Cuadro de búsqueda con el botón pequeño al final (a la derecha). La ✕ del cuadro limpia también el resultado.
const barraBusqueda = (id, ph, val, btn, etiqueta) => `<div class="buscador">${etiqueta ? `<span class="bq-l">${h(etiqueta)}</span>` : ""}<div class="bq-fila"><input type="search" id="${id}" placeholder="${h(ph || "SKU o nombre del producto…")}" value="${h(val || "")}" autocomplete="off">${btn ? `<button class="btn sm primary bq-btn" id="${id}B" type="button" title="${h(btn)}"><span class="ic">🔎</span><span class="txt">${h(btn)}</span></button>` : ""}</div></div>`;
// Al vaciar el cuadro (✕ o borrando) se avisa para dejar la página en blanco
function alLimpiar(input, fn) {
  const f = () => { if (!input.value.trim()) fn(); };
  input.addEventListener("search", f); input.addEventListener("input", f);
}
const campoAuto = (id, ph, val) => `<label class="field"><span>Producto (nombre o SKU)</span><input type="search" id="${id}" placeholder="${h(ph || "Escribe el nombre o el SKU…")}" value="${h(val || "")}"></label>`;

// ---------- ingreso con nombre + PIN ----------
function mostrarLogin(msg) {
  S.tk = ""; ls.del("tk"); S.verCod = false; ls.del("verCod");
  $("#login").classList.remove("hidden");
  const body = $("#loginBody");
  body.innerHTML = loader("Conectando…");
  api("webPublico").then(p => {
    if (p.setup) {
      body.innerHTML = `<p class="muted small" style="text-align:center">Primera vez: crea la cuenta de <b>administrador</b>. Luego podrás agregar a los demás desde Administración.</p>
        <label class="field"><span>Tu nombre</span><input type="text" id="lgN" maxlength="40" autocomplete="name"></label>
        <label class="field" style="margin-top:10px"><span>PIN (4 a 8 números)</span><input type="password" inputmode="numeric" class="pin" id="lgP" maxlength="8"></label>
        <label class="field" style="margin-top:10px"><span>Repite el PIN</span><input type="password" inputmode="numeric" class="pin" id="lgP2" maxlength="8"></label>
        <div id="lgE"></div><button class="btn primary" id="lgB">Crear administrador</button>`;
      $("#lgB").onclick = async () => {
        const n = $("#lgN").value.trim(), p1 = $("#lgP").value.trim(), p2 = $("#lgP2").value.trim();
        if (p1 !== p2) { $("#lgE").innerHTML = errBox("Los PIN no coinciden."); return; }
        try { const r = await api("webSetup", n, p1); entrar(r); } catch (e) { $("#lgE").innerHTML = errBox(e); }
      };
    } else {
      const ult = ls.get("ultNombre", "");
      body.innerHTML = `${msg ? `<div class="note warn">${h(msg)}</div>` : ""}
        <label class="field"><span>Nombre</span><input type="text" id="lgN" value="${h(ult)}" placeholder="Escribe tu nombre" autocomplete="off" autocapitalize="words" spellcheck="false"></label>
        <div class="lg-sug hidden" id="lgS" role="listbox"></div>
        <label class="field" style="margin-top:10px"><span>PIN</span><input type="password" inputmode="numeric" class="pin" id="lgP" maxlength="8" autocomplete="current-password"></label>
        <div id="lgE" style="margin-top:10px"></div><button class="btn primary" id="lgB">Entrar</button>`;
      // Nombres sugeridos mientras se escribe, separados por rol
      const us = (p.usuarios && p.usuarios.length ? p.usuarios : p.nombres.map(n => ({ n: n, r: "" })));
      const ROL_T = { administrador: "Administradores", validador: "Rotadores", lector: "Lectores", verificador: "Verificadores", opm: "OPM", "": "Usuarios" };
      const exacto = v => us.find(u => norm(u.n).trim() === norm(v).trim());
      const pintarSug = () => {
        const q = norm($("#lgN").value).trim(), box = $("#lgS");
        const f = us.filter(u => !q || norm(u.n).split(/\s+/).some(w => w.startsWith(q)) || norm(u.n).includes(q));
        if (!f.length || (f.length === 1 && exacto($("#lgN").value))) { box.classList.add("hidden"); return; }
        const grupos = [];
        f.forEach(u => { let g = grupos.find(x => x.r === u.r); if (!g) grupos.push(g = { r: u.r, l: [] }); g.l.push(u); });
        box.innerHTML = grupos.map(g => `<div class="lg-g"><div class="lg-gt">${h(ROL_T[g.r] || g.r)} <span>${g.l.length}</span></div>${g.l.map(u => `<button type="button" class="lg-op" data-n="${h(u.n)}">${h(u.n)}</button>`).join("")}</div>`).join("");
        box.classList.remove("hidden");
      };
      const lgN = $("#lgN");
      lgN.oninput = pintarSug; lgN.onfocus = pintarSug;
      lgN.onkeydown = e => {
        if (e.key !== "Enter") return;
        const ops = $$("#lgS .lg-op"); if (ops.length) { e.preventDefault(); ops[0].click(); }
      };
      // pointerdown: elegir antes de que el campo pierda el foco
      $("#lgS").addEventListener("pointerdown", e => { const b = e.target.closest(".lg-op"); if (!b) return; e.preventDefault(); lgN.value = b.dataset.n; $("#lgS").classList.add("hidden"); $("#lgP").focus(); });
      $("#lgS").addEventListener("click", e => { const b = e.target.closest(".lg-op"); if (!b) return; lgN.value = b.dataset.n; $("#lgS").classList.add("hidden"); $("#lgP").focus(); });
      lgN.onblur = () => setTimeout(() => $("#lgS").classList.add("hidden"), 150);
      const ir2 = async () => {
        const u = exacto($("#lgN").value), n = u ? u.n : "", p1 = $("#lgP").value.trim();
        if (!$("#lgN").value.trim() || !p1) { $("#lgE").innerHTML = errBox("Escribe tu nombre y tu PIN."); return; }
        if (!u) { $("#lgE").innerHTML = errBox("Ese nombre no está registrado: escoge uno de la lista."); pintarSug(); return; }
        const b = $("#lgB"); b.disabled = true;
        try { const r = await api("webLogin", n, p1); ls.set("ultNombre", n); entrar(r); } catch (e) { $("#lgE").innerHTML = errBox(e); b.disabled = false; $("#lgP").value = ""; }
      };
      $("#lgB").onclick = ir2; $("#lgP").onkeydown = e => { if (e.key === "Enter") ir2(); };
      if (ult) setTimeout(() => $("#lgP").focus(), 50);
    }
  }).catch(e => { body.innerHTML = errBox(e.red ? "Sin conexión. Intenta cuando vuelva la conexión." : e) + `<button class="btn" onclick="mostrarLogin()">Reintentar</button>`; });
}
function entrar(r) {
  S.tk = r.token; ls.set("tk", r.token);
  $("#login").classList.add("hidden");
  arrancar();
}
// ---------- Confirmar con el PIN general (antes de cancelar un turno o una conciliación) ----------
const PIN_CANCELAR = "0000";
function pedirPin(titulo, texto, boton) {
  return new Promise(res => {
    let listo = false;
    const c = abrirModal(`<h3>${titulo}</h3><div class="small">${texto}</div>
      <label class="field" style="margin-top:12px"><span>PIN para confirmar</span><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" id="ppP" autocomplete="off"></label>
      <div class="err hidden" id="ppE" style="margin-top:10px"></div>
      <div class="modal-actions"><button class="btn" data-x>Volver</button><button class="btn danger" id="ppOk" disabled>${h(boton || "Confirmar")}</button></div>`, { onClose: () => { if (!listo) res(false); } });
    const i = $("#ppP", c), b = $("#ppOk", c);
    i.oninput = () => { i.value = i.value.replace(/\D/g, ""); b.disabled = i.value.length < 4; };
    i.onkeydown = e => { if (e.key === "Enter" && !b.disabled) b.click(); };
    b.onclick = async () => {
      ocupado(b, true, "Revisando…");
      // PIN general para cancelar (no depende de la sesión ni de la conexión)
      if (i.value === PIN_CANCELAR) { listo = true; ocupado(b, false); cerrarModal(true); res(true); }
      else { ocupado(b, false); $("#ppE", c).textContent = "PIN incorrecto."; $("#ppE", c).classList.remove("hidden"); i.value = ""; b.disabled = true; i.focus(); }
    };
    setTimeout(() => i.focus(), 60);
  });
}
// ---------- Cajas o estibas en los cuadros de cantidad ----------
// Desplegable pequeño al lado de la etiqueta. Con «Estibas», lo escrito se convierte a cajas con «Cant x Estibas» de Sku.
// def = "est": arranca en estibas (Bodega). Sin «Cant x Estibas» siempre en cajas.
// actual = la unidad con que se muestra ahora (si lo guardado no son estibas completas, cajas)
const unBtn = (cpe, def, actual) => { const conEst = Number(cpe) > 0, d = def === "est" && conEst ? "est" : "cj", est = (actual || d) === "est" && conEst;
  return `<span class="un-sel ${est ? "est" : ""}" data-unt="${est ? "est" : "cj"}" data-def="${d}" data-cpe="${cpe || 0}"><button type="button" class="un-b" title="${cpe ? `Cajas o estibas (1 estiba = ${cpe} cajas)` : "Sin «Cant x Estibas» en Sku: solo cajas"}"><span class="un-t">${est ? "Estibas" : "Cajas"}</span><span class="un-f" aria-hidden="true">▾</span></button><span class="un-l hidden" role="listbox"><button type="button" data-u="cj" class="${est ? "" : "on"}">Cajas</button><button type="button" data-u="est" class="${est ? "on" : ""}" ${cpe ? "" : "disabled"}>Estibas${cpe ? ` <small>(${cpe} cj)</small>` : ""}</button></span></span>`; };
// Cómo mostrar una cantidad guardada (en cajas) en un cuadro que arranca en estibas:
// si son estibas completas se muestran en estibas; si no, el cuadro pasa a cajas para no perder nada.
function cantIni(cajas, cpe, def) {
  const vacio = cajas === "" || cajas === null || cajas === undefined;
  if (def !== "est" || !(Number(cpe) > 0)) return { def: "cj", v: vacio ? "" : cajas };
  if (vacio) return { def: "est", v: "" };
  return Number(cajas) % Number(cpe) === 0 ? { def: "est", v: Number(cajas) / Number(cpe) } : { def: "cj", v: cajas };
}
// Pone la unidad del cuadro (sin tocar su unidad por defecto)
function unPoner(cont, unidad) { const u = cont && cont.querySelector(".un-sel"); if (!u) return; const est = unidad === "est" && Number(u.dataset.cpe) > 0; u.dataset.unt = est ? "est" : "cj"; $(".un-t", u).textContent = est ? "Estibas" : "Cajas"; $$("[data-u]", u).forEach(x => x.classList.toggle("on", x.dataset.u === (est ? "est" : "cj"))); u.classList.toggle("est", est); const eq = cont.querySelector(".un-eq"); if (eq) eq.remove(); }
// Muestra en el cuadro una cantidad guardada en cajas (en estibas si el cuadro arranca en estibas y son completas)
function mostrarCant(input, cajas) { const cont = unCont(input), u = cont && cont.querySelector(".un-sel"); const r = cantIni(cajas, u ? u.dataset.cpe : 0, u ? u.dataset.def : "cj"); if (u) unPoner(cont, r.def); input.value = r.v; }
const unCont = el => el.closest("label, .field, .cz-in") || el.parentNode;
// Cajas que representa lo escrito en un cuadro (vacío = "")
function cajasDe(input) {
  const t = String(input.value || "").replace(/\D/g, ""); if (t === "") return "";
  const u = unCont(input).querySelector(".un-sel");
  return u && u.dataset.unt === "est" ? Number(t) * (Number(u.dataset.cpe) || 0) : Number(t);
}
// Vuelve a «Cajas» (después de guardar lo escrito en estibas)
// Vuelve a la unidad por defecto del cuadro (cajas; o estibas en Bodega)
function unReset(cont) { const u = cont && cont.querySelector(".un-sel"); if (!u) return; unPoner(cont, u.dataset.def || "cj"); }
document.addEventListener("click", e => {
  const abiertos = $$(".un-sel .un-l:not(.hidden)");
  const u = e.target.closest(".un-sel");
  abiertos.forEach(l => { if (!u || l.parentNode !== u) l.classList.add("hidden"); });
  if (!u) return;
  e.preventDefault(); e.stopPropagation();
  const o = e.target.closest("[data-u]");
  if (o) {
    if (o.disabled) return;
    u.dataset.unt = o.dataset.u; $(".un-t", u).textContent = o.dataset.u === "est" ? "Estibas" : "Cajas"; u.classList.toggle("est", o.dataset.u === "est");
    $$("[data-u]", u).forEach(x => x.classList.toggle("on", x === o)); $(".un-l", u).classList.add("hidden");
    const i = unCont(u).querySelector("input");
    if (i) { i.placeholder = o.dataset.u === "est" ? "estibas" : (i.dataset.ph || "—"); i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); }
    return;
  }
  if (!Number(u.dataset.cpe)) { toast("Este producto no tiene «Cant x Estibas» en la hoja Sku: escribe en cajas.", "warn", 4000); return; }
  $(".un-l", u).classList.toggle("hidden");
}, true);
// Debajo del cuadro: «= 480 cj» cuando se escribe en estibas
document.addEventListener("input", e => {
  const i = e.target; if (!(i instanceof HTMLInputElement)) return;
  const cont = unCont(i); const u = cont && cont.querySelector(".un-sel"); if (!u) return;
  let p = cont.querySelector(".un-eq"); const v = cajasDe(i);
  if (u.dataset.unt === "est" && v !== "") { if (!p) { p = document.createElement("small"); p.className = "un-eq"; cont.appendChild(p); } p.textContent = `= ${fm(v)} cj`; }
  else if (p) p.remove();
});
function pintarUsuario() {
  $("#userChip").textContent = "👤 " + (S.usuario ? S.usuario.nombre : "…"); pintarCanal();
  // Sincronizar con el WMS: verificador, rotador o administrador
  $("#syncBtn").classList.toggle("hidden", !puedeSincronizar());
  if (typeof pintarRecordatorio === "function") pintarRecordatorio();
}
$("#canalChip").onclick = () => { if (S.usuario) modalCanal(); };
document.addEventListener("click", e => { if (!e.target.closest("[data-usuario]")) return; e.preventDefault(); if (typeof menuAbierto === "function" && menuAbierto()) abrirMenu(false); $("#userChip").click(); });
$("#userChip").onclick = () => {
  if (!S.usuario) return;
  const u = S.usuario;
  const c = abrirModal(`<h3>👤 ${h(u.nombre)}</h3>
    <div class="ficha"><span>Rol</span><b>${h(rolTxt(u.rol))}</b>${u.correo ? `<span>Correo</span><b>${h(u.correo)}</b>` : `<span>Correo</span><b class="muted">No disponible (cuenta Gmail)</b>`}</div>
    ${S.sync ? `<div class="ficha sync-f"><span>🔄 Última sincronización con el WMS</span><b>${h(S.sync.bot)}</b><span>📦 Último movimiento en el WMS</span><b>${h(S.sync.wms)}</b></div>` : ""}
    ${u.rol === "administrador" ? `<div id="pfSA"></div>` : ""}
    <div id="pfPN"></div>
    <label class="sw-fila"><span><b>🔊 Leer en voz alta</b><br><span class="small muted">Al consultar un producto o un módulo dice cuál es el módulo de consumo o de cuál debería salir</span></span><span class="sw"><input type="checkbox" id="pfV" ${typeof vozOn === "function" && vozOn() ? "checked" : ""} ${typeof vozDisponible === "function" && !vozDisponible() ? "disabled" : ""}><i></i></span></label>
    <label class="sw-fila"><span><b>🔔 Avisos por voz</b><br><span class="small muted">En Stock por SKU, solo retornable y PET: avisa si su módulo de consumo tiene observación o una fecha larga tapando la corta (aunque la lectura en voz alta esté apagada)</span></span><span class="sw"><input type="checkbox" id="pfVA" ${typeof vozAvisoOn === "function" && vozAvisoOn() ? "checked" : ""} ${typeof vozDisponible === "function" && !vozDisponible() ? "disabled" : ""}><i></i></span></label>
    ${esVerif() ? "" : `<label class="sw-fila"><span><b>Sugerencias del WMS</b><br><span class="small muted">En validaciones: cuántas cajas tiene el WMS y el aviso cuando tiene menos</span></span><span class="sw"><input type="checkbox" id="pfW" ${verWms() ? "checked" : ""}><i></i></span></label>`}
    <details class="card" style="margin-top:14px"><summary>Cambiar mi PIN</summary>
      <label class="field"><span>PIN actual</span><input type="password" inputmode="numeric" id="cpA" maxlength="8"></label>
      <label class="field"><span>PIN nuevo (4 a 8 números)</span><input type="password" inputmode="numeric" id="cpN" maxlength="8"></label>
      <button class="btn" id="cpB" style="margin-top:10px">Guardar PIN</button></details>
    <div class="modal-actions"><button class="btn danger" id="lgOut">Cerrar sesión</button><button class="btn" data-x>Cerrar</button></div>`);
  if ($("#pfSA", c)) pintarSyncAuto($("#pfSA", c));
  if (typeof pintarPush === "function") pintarPush($("#pfPN", c));
  const sv = $("#pfV", c);
  if (sv) sv.onchange = async () => {
    const v = sv.checked; sv.disabled = true;
    if (v) hablar("Lectura en voz alta activada.", "", true);   // (con el toque el navegador deja hablar)
    try { S.usuario.prefs = await api("webPref", "voz", v); ls.setJ("usuario", S.usuario); toast(v ? "🔊 Leerá en voz alta el módulo de consumo" : "Lectura en voz alta apagada", "ok", 3000); }
    catch (e) { sv.checked = !v; toast(e.message, "bad", 5000); }
    sv.disabled = false;
  };
  const sa = $("#pfVA", c);
  if (sa) sa.onchange = async () => {
    const v = sa.checked; sa.disabled = true;
    if (v) hablar("Avisos por voz activados.", "", true);
    try { S.usuario.prefs = await api("webPref", "vozAvisos", v); ls.setJ("usuario", S.usuario); toast(v ? "🔔 Avisará por voz las observaciones y fechas tapadas" : "Avisos por voz apagados", "ok", 3000); }
    catch (e) { sa.checked = !v; toast(e.message, "bad", 5000); }
    sa.disabled = false;
  };
  const sw = $("#pfW", c);
  if (sw) sw.onchange = async () => {
    const v = sw.checked; sw.disabled = true;
    try { S.usuario.prefs = await api("webPref", "wmsSug", v); ls.setJ("usuario", S.usuario); toast(v ? "Verás las sugerencias del WMS" : "Sugerencias del WMS ocultas", "ok", 2500); if (S.vista === "validacion") repintar(); }
    catch (e) { sw.checked = !v; toast(e.message, "bad", 5000); }
    sw.disabled = false;
  };
  $("#cpB", c).onclick = async () => { try { await api("webCambiarPin", $("#cpA", c).value.trim(), $("#cpN", c).value.trim()); toast("PIN actualizado", "ok"); cerrarModal(true); } catch (e) { toast(e.message, "bad", 6000); } };
  $("#lgOut", c).onclick = async () => { try { await api("webLogout"); } catch (e) {} cerrarModal(true); S.usuario = null; pintarCanal(); mostrarLogin(); };
};

// Sincronización automática con el WMS (solo el administrador): Automático / Manual
// Supabase revisa los cambios cada 2 a 4 minutos y trae todo cada 2 a 3 horas; la manual sigue funcionando igual.
const horaSA = iso => { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; const hoy = new Date(), man = new Date(Date.now() + 864e5);
  const dia = d.toDateString() === hoy.toDateString() ? "hoy" : d.toDateString() === man.toDateString() ? "mañana" : d.toLocaleDateString("es-CO", { day: "2-digit", month: "2-digit" });
  return `${dia} ${d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", hour12: false })}`; };
function pintarSyncAuto(box) {
  const e = S.syncAuto || {};
  box.innerHTML = `<label class="sw-fila sa-fila"><span><b>🔄 Sincronizar con el WMS: ${e.on ? "Automático" : "Manual"}</b><br><span class="small muted">${e.on
      ? `Revisa los cambios cada 2 a 4 minutos y trae todo el inventario cada 2 a 3 horas, a una hora distinta cada vez.${e.prox ? ` Próxima completa: <b>${h(horaSA(e.prox))}</b>.` : ""}`
      : "Solo cuando alguien toca ⟳ Sincronizar o usa /sincronizar."}</span>
    ${e.on && e.dult ? `<br><span class="small ${e.dok ? "muted" : "sa-mal"}">Últimos cambios: ${h(horaSA(e.dult))} · ${e.dok ? "✅" : "❌"} ${h(e.dmsg || "")}</span>` : ""}
    ${e.ult ? `<br><span class="small ${e.ok ? "muted" : "sa-mal"}">Última completa: ${h(horaSA(e.ult))} · ${e.ok ? "✅" : "❌"} ${h(e.msg || "")}</span>` : ""}</span>
    <span class="sw"><input type="checkbox" id="pfSAc" ${e.on ? "checked" : ""}><i></i></span></label>`;
  const ch = $("#pfSAc", box);
  ch.onchange = async () => {
    const v = ch.checked; ch.disabled = true;
    try { S.syncAuto = await api("webSyncAuto", v); toast(v ? `Sincronización automática prendida${S.syncAuto.prox ? ` · próxima ${horaSA(S.syncAuto.prox)}` : ""}` : "Sincronización manual", "ok", 4000); }
    catch (er) { ch.checked = !v; toast(er.message, "bad", 7000); }
    if (box.isConnected) pintarSyncAuto(box);
  };
}

// ---------- navegación ----------
function pintarNav() {
  if (typeof pintarFabAj === "function") setTimeout(pintarFabAj, 0);
  // Un ítem puede tener su propio rol (más bajo que el de su grupo): el grupo sale si alguno de sus ítems se puede ver.
  // El verificador solo ve sus secciones (VERIF_VISTAS).
  const ver = (g, i) => vistaPermitida(i.id);
  // Secciones desplegables: la de la pantalla actual siempre abierta; las demás como las dejó la persona
  const ab = ls.getJ("navAb", {}), nPend = repPend().length, nPocos = typeof pocosAlerta === "function" ? pocosAlerta().length : 0;
  const cnt = (n, t) => n ? `<span class="nav-n" title="${t || "Reportes pendientes"}">${n}</span>` : "";
  const nTar = typeof tareasPend === "function" ? tareasPend().length : 0;
  const nEnt = S.entAlertas || 0;
  const cntDe = id => id === "repgen" ? cnt(nPend) : id === "tareas" ? cnt(nTar, "Tareas pendientes") : id === "entradas" ? cnt(nEnt, "Entradas con alerta de vencimiento (menos de 90 días) sin revisar") : (id === "pocos" || id === "pocosvig") ? cnt(nPocos, "Productos vigilados en un solo módulo, o agotados") : "";
  const link = i => `<a href="#" data-v="${i.id}" class="${S.vista === i.id ? "on" : ""}"><span class="ic">${i.ic}</span><span class="nav-t">${h(i.t)}</span>${cntDe(i.id)}</a>`;
  const grupo = (g, items) => {
    const abierto = esVerif() || items.some(i => i.id === S.vista) || ab[g.g] === true;
    return `<div class="nav-g ${g.cls || ""} ${abierto ? "abierto" : ""}"><button type="button" class="nav-gt" data-navg="${h(g.g)}" aria-expanded="${abierto}"><span>${h(g.g)}</span>${items.some(i => i.id === "repgen") ? cnt(nPend) : items.some(i => i.id === "pocos") ? cnt(nPocos, "Productos vigilados en un solo módulo, o agotados") : ""}<span class="nav-fl" aria-hidden="true">▾</span></button><div class="nav-gi">${items.map(link).join("")}</div></div>`;
  };
  // El usuario va de primero en el menú (arriba ocupaba espacio y descuadraba la barra)
  const usu = S.usuario ? `<a href="#" class="nav-user" data-usuario><span class="ic">👤</span><span class="nav-t"><b>${h(S.usuario.nombre)}</b> <span class="small muted">· ${h(rolTxt(S.usuario.rol))}</span></span></a>` : "";
  $("#nav").innerHTML = usu + NAV.map(g => [g, g.items.filter(i => ver(g, i))]).filter(([g, it]) => it.length).map(([g, it]) => g.g ? grupo(g, it) : it.map(link).join("")).join("") +
    grupo({ g: "Pantalla" }, []).replace(`<div class="nav-gi"></div>`, `<div class="nav-gi"><a href="#" data-tema-tog><span class="ic">🎨</span>Cambiar colores (oscuro / claro)</a><a href="#" data-vista-tog class="solo-escritorio"><span class="ic">▤</span><span class="txt">${document.documentElement.dataset.vista === "lista" ? "Ver tarjetas una al lado de otra" : "Ver tarjetas en lista"}</span></a>${esEquipoT1() ? `<a href="#" data-eqt1="off"><span class="ic">🔓</span>Desmarcar equipo (volver a lo normal)</a>` : S.usuario && S.usuario.rol === "administrador" ? `<a href="#" data-eqt1="on"><span class="ic">🔒</span>Marcar este equipo como Equipo T1</a>` : ""}</div>`);
  pintarBarraAbajo();
  $$("#bottombar button").forEach(b => b.classList.toggle("on", b.dataset.v === S.vista));
  pintarEquipoT1();
}
function pintarEquipoT1() {
  const on = esEquipoT1();
  document.documentElement.classList.toggle("equipo-t1", on);
  let b = $("#eqT1Bar");
  if (!b) { b = document.createElement("div"); b.id = "eqT1Bar"; b.className = "eqt1-bar"; const v = $("#view"); v.parentNode.insertBefore(b, v); }
  const eq = on ? ls.getJ("equipoT1", {}) : {}, ab = on && bodegaAbierta() ? ls.getJ("equipoT1Abre", {}) : null;
  b.classList.toggle("eqt1-ab", !!ab);
  b.innerHTML = !on ? "" : ab
    ? `<span>🔓 <b>RÓTULOS BODEGA ABIERTO</b> por ${h(ab.por)} · se cierra solo en <b id="eqT1Rel"></b></span><span class="eqt1-acc"><button type="button" data-eqt1="bodega">Ir a Rótulos bodega</button><button type="button" data-eqt1="cerrar">Cerrar ya</button></span>`
    : `<span>🔒 <b>EQUIPO T1</b> · en este equipo no se usa Rótulos bodega (solo lo de los usuarios de T1)${eq.equipo ? ` (${h(eq.equipo)})` : ""}</span><span class="eqt1-acc"><button type="button" data-eqt1="abrir">🔓 Abrir Rótulos bodega (${EQT1_MIN} min)</button><button type="button" data-eqt1="off">Desmarcar equipo</button></span>`;
  b.classList.toggle("hidden", !on);
  relojEquipoT1();
}
// Cuenta regresiva de Rótulos bodega abierto; al terminar, el equipo vuelve solo a Rótulos para T1
function relojEquipoT1() {
  clearInterval(S.eqT1Reloj);
  if (!esEquipoT1() || !ls.getJ("equipoT1Abre", null)) return;
  const tic = () => {
    const x = ls.getJ("equipoT1Abre", null), r = x ? x.hasta - Date.now() : 0;
    if (r <= 0) {
      clearInterval(S.eqT1Reloj); ls.del("equipoT1Abre");
      toast("Se cerró Rótulos bodega: el equipo volvió a Rótulos para T1", "", 4000);
      if (S.vista !== "rotentrada") ir("rotentrada"); else pintarNav();
      return;
    }
    const e = $("#eqT1Rel"); if (e) e.textContent = `${Math.floor(r / 60000)}:${String(Math.floor(r / 1000) % 60).padStart(2, "0")}`;
  };
  tic(); S.eqT1Reloj = setInterval(tic, 1000);
}
async function activarEquipoT1() {
  const c = abrirModal(`<h3>🔒 Marcar como Equipo T1</h3>
    <p>En <b>este</b> computador o tablet se verán solo las secciones de los usuarios de T1 (Rótulos para T1, Stock, búsqueda por SKU, Entradas de producto…) y <b>nunca Rótulos bodega</b>, sin importar qué usuario quede abierto (también un rotador o un administrador).</p>
    <p class="small muted">Se queda guardado en este equipo (también sin internet y aunque cierren sesión). Para quitarlo se pide el nombre y el PIN de un administrador.</p>
    <label class="field"><span>Nombre del equipo (opcional)</span><input type="text" id="eqN" maxlength="60" placeholder="Ej: Tablet T1 portería"></label>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="eqOk">Marcar este equipo</button></div>`);
  $("#eqOk", c).onclick = async () => {
    const b = $("#eqOk", c), equipo = $("#eqN", c).value.trim(); ocupado(b, true);
    try {
      const r = await api("webEquipoT1", "activar", equipo, "", "");
      if (!r || !r.ok) { ocupado(b, false); toast((r && r.error) || "No se pudo.", "bad", 6000); return; }
      ls.setJ("equipoT1", { equipo, por: r.admin, en: new Date().toISOString() });
      ocupado(b, false); cerrarModal(true); toast("Listo: este equipo quedó como Equipo T1", "ok", 3500); ir("rotentrada");
    } catch (e) { ocupado(b, false); toast(e.red || e.tarde ? "Se necesita internet para marcar el equipo." : e.message, "bad", 6000); }
  };
}
function quitarEquipoT1() { pinEquipoT1("quitar"); }
function pinEquipoT1(accion) {
  const eq = ls.getJ("equipoT1", {}), abre = accion === "abrir";
  const pinPie = `
    <label class="field"><span>PIN</span><input type="password" id="eqP" inputmode="numeric" maxlength="8" autocomplete="off"></label>
    <div class="note bad small hidden" id="eqE"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="eqOk">${abre ? `Abrir ${EQT1_MIN} minutos` : "Desmarcar equipo"}</button></div>`;
  const c = abrirModal(abre ? `<h3>🔓 Abrir Rótulos bodega (${EQT1_MIN} minutos)</h3>
    <p class="small muted">Para reimprimir un rótulo de una entrada de T1 no hace falta: usa <b>🔁 REIMPRIMIR</b> en Rótulos para T1. Esto es para otros rótulos de bodega. Un <b>rotador o un administrador</b> escribe su nombre y su PIN; a los ${EQT1_MIN} minutos el equipo vuelve solo a Rótulos para T1.</p>
    <label class="field"><span>Rotador o administrador</span><input type="text" id="eqA" maxlength="60" autocomplete="off" placeholder="Nombre"></label>${pinPie}`
    : `<h3>🔓 Desmarcar equipo (volver a lo normal)</h3>
    <p class="small muted">Este equipo vuelve a mostrar todas las secciones, como antes. Un <b>administrador</b> escribe su nombre y su PIN.${eq.por ? ` Lo marcó ${h(eq.por)}.` : ""}</p>
    <label class="field"><span>Administrador</span><input type="text" id="eqA" maxlength="60" autocomplete="off" placeholder="Nombre"></label>${pinPie}`);
  setTimeout(() => $("#eqA", c).focus(), 60);
  const ok = async () => {
    const b = $("#eqOk", c), n = $("#eqA", c).value.trim(), pin = $("#eqP", c).value.trim(), er = $("#eqE", c);
    if (!n || !pin) { er.textContent = "Escribe el nombre y el PIN."; er.classList.remove("hidden"); return; }
    ocupado(b, true);
    try {
      const r = await api("webEquipoT1", accion, eq.equipo || "", n, pin);
      ocupado(b, false);
      if (!r || !r.ok) { er.textContent = (r && r.error) || "No se pudo."; er.classList.remove("hidden"); $("#eqP", c).value = ""; $("#eqP", c).focus(); return; }
      cerrarModal(true);
      if (abre) { ls.setJ("equipoT1Abre", { hasta: Date.now() + EQT1_MIN * 60000, por: r.admin }); toast(`Rótulos bodega abierto ${EQT1_MIN} minutos (${r.admin})`, "ok", 3500); ir("rotulos"); }
      else { ls.del("equipoT1"); ls.del("equipoT1Abre"); toast(`Equipo desmarcado: vuelve a lo normal (${r.admin})`, "ok", 3500); ir(primeraVista()); }
    } catch (e) { ocupado(b, false); er.textContent = e.red || e.tarde ? "Se necesita internet para esto." : e.message; er.classList.remove("hidden"); }
  };
  $("#eqOk", c).onclick = ok; $("#eqP", c).addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-eqt1]"); if (!b) return; e.preventDefault();
  if (typeof menuAbierto === "function" && menuAbierto()) abrirMenu(false);
  const a = b.dataset.eqt1;
  if (a === "on") activarEquipoT1();
  else if (a === "abrir") pinEquipoT1("abrir");
  else if (a === "bodega") ir("rotulos");
  else if (a === "cerrar") { ls.del("equipoT1Abre"); toast("Rótulos bodega cerrado", "", 2500); ir("rotentrada"); }
  else quitarEquipoT1();
});
const BARRA_ABAJO = [["inicio", "🏠", "Inicio"], ["validacion", "📝", "Validación"], ["entrega", "📋", "Entrega"], ["stock", "📡", "Stock"]];
const BARRA_VERIF = [["repvacio", "⬜", "Vacío"], ["repconflicto", "⚠️", "Conflicto"], ["repgen", "📣", "Reportes"], ["stock", "📡", "Stock"]];
const BARRA_OPM = [["stock", "📡", "Stock"], ["producto", "🔍", "Producto"], ["modulo", "📍", "Módulo"], ["repvacio", "⬜", "Vacío"]];
function pintarBarraAbajo() {
  const b = $("#bottombar"); if (!b) return;
  const items = (S.usuario && S.usuario.rol === "opm" ? BARRA_OPM : esVerif() ? BARRA_VERIF : BARRA_ABAJO).filter(x => vistaPermitida(x[0])), firma = items.map(x => x[0]).join(",");
  if (b.dataset.f === firma) return;
  b.dataset.f = firma;
  b.style.gridTemplateColumns = `repeat(${Math.max(items.length, 1)}, 1fr)`;
  b.innerHTML = items.map(([v, ic, t]) => `<button data-v="${v}"><span class="ic">${ic}</span>${t}</button>`).join("");
}
let menuDesde = 0;
const menuAbierto = () => $("#nav").classList.contains("open");
function abrirMenu(on) { $("#nav").classList.toggle("open", on); $("#scrim").classList.toggle("on", on); if (on) menuDesde = Date.now(); }
$("#menuBtn").onclick = e => { e.stopPropagation(); abrirMenu(!menuAbierto()); };
$("#scrim").onclick = () => abrirMenu(false);
// En el celular, el mismo toque que abre el menú no puede escoger una sección
$("#nav").addEventListener("click", e => {
  const g = e.target.closest("[data-navg]");
  if (g) {
    const box = g.parentElement, abrir = !box.classList.contains("abierto");
    box.classList.toggle("abierto", abrir); g.setAttribute("aria-expanded", abrir);
    const ab = ls.getJ("navAb", {}); ab[g.dataset.navg] = abrir; ls.setJ("navAb", ab);
    return;
  }
  const a = e.target.closest("a[data-v]"); if (!a) return; e.preventDefault(); if (window.innerWidth < 1024 && Date.now() - menuDesde < 400) return; ir(a.dataset.v); });
$("#bottombar").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ir(b.dataset.v); });
$("#backBtn").onclick = () => atras();
$("#refBtn").onclick = e => refrescarTodo(e.currentTarget);
$("#nuevoChip").onclick = () => aplicarPendiente();

// Atrás: cierra la ventana abierta → cierra el menú → vuelve a la sección anterior → Inicio.
// En Inicio no sale de la página.
S.pila = [];
function atras() {
  if (modalAbierto()) { cerrarModal(); return; }
  if (menuAbierto()) { abrirMenu(false); return; }
  const prev = S.pila.pop();
  if (prev) ir(prev.vista, prev.params, true);
  else if (S.vista !== primeraVista()) ir(primeraVista(), {}, true);
}
// Botón atrás del celular: se deja una entrada "de reserva" en el historial del navegador;
// al pulsar atrás el navegador la consume, la página hace atras() y la vuelve a poner con el
// siguiente toque (Chrome no deja ponerla sin un toque de por medio).
const HIST_GS = window.google && google.script && google.script.history;
let atrasArmado = false;
function armarAtras() {
  if (atrasArmado) return;
  try { if (HIST_GS) HIST_GS.push({ f: Date.now() }, {}, ""); else history.pushState({ f: Date.now() }, ""); atrasArmado = true; } catch (e) {}
}
function alAtrasCelular() { atrasArmado = false; atras(); }
try { if (HIST_GS) HIST_GS.setChangeHandler(alAtrasCelular); else window.addEventListener("popstate", alAtrasCelular); } catch (e) {}
["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, armarAtras, { capture: true }));

let renderId = 0;
function ir(vista, params, esAtras) {
  if (!VISTAS[vista] || VISTAS_QUITADAS.has(vista)) vista = "inicio";
  if (TITULOS[vista] && !vistaPermitida(vista)) vista = primeraVista();
  if (!esAtras && S.vista && (S.vista !== vista || !mismo(S.params, params || {}))) { S.pila.push({ vista: S.vista, params: S.params }); if (S.pila.length > 30) S.pila.shift(); }
  if (vista === "inicio" && !esAtras) S.pila = [];
  S.vista = vista; S.params = params || {};
  if (typeof revisarCambios === "function") setTimeout(() => revisarCambios(), 300);
  S.vistaDesde = Date.now(); S.pendRepintar = null; $("#nuevoChip").classList.add("hidden");
  $("#backBtn").classList.toggle("hidden", vista === "inicio" && !S.pila.length);
  ls.set("vista", vista);
  pintarNav(); abrirMenu(false);
  window.scrollTo(0, 0);
  const el = $("#view");
  el.onclick = el.oninput = el.onchange = el.onkeydown = null;
  el.classList.remove("ver-ayuda");
  const id = ++renderId;
  el.innerHTML = loader();
  Promise.resolve(VISTAS[vista](el, S.params, () => id === renderId)).catch(e => { if (id === renderId) el.innerHTML = errBox(e.red ? "Sin conexión: esta sección necesita conexión." : e); });
}
function repintar() { const y = window.scrollY; ir(S.vista, S.params); setTimeout(() => window.scrollTo(0, y), 60); }

// ---------- fechas: se escriben a mano (dd/mm/aaaa) y el calendario se abre solo con el ícono ----------
// El campo original (type=date o datetime-local) queda escondido y sigue teniendo el valor en formato ISO,
// así el resto del código no cambia.
function mejorarFechas(raiz) {
  $$('input[type="date"]:not([data-fm]), input[type="datetime-local"]:not([data-fm])', raiz).forEach(inp => {
    inp.dataset.fm = "1";
    const conHora = inp.type === "datetime-local";
    const txt = document.createElement("input");
    txt.type = "text"; txt.inputMode = "numeric"; txt.autocomplete = "off"; txt.className = "fecha-txt";
    txt.placeholder = conHora ? "dd/mm/aaaa hh:mm" : "dd/mm/aaaa";
    const aTxt = v => { const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v || ""); return m ? `${m[3]}/${m[2]}/${m[1]}${conHora && m[4] ? ` ${m[4]}:${m[5]}` : ""}` : ""; };
    const aIso = t => {
      const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(t.trim()); if (!m) return null;
      const y = m[3].length === 2 ? "20" + m[3] : m[3], mo = m[2].padStart(2, "0"), d = m[1].padStart(2, "0");
      const f = new Date(+y, +mo - 1, +d); if (f.getMonth() !== +mo - 1 || f.getDate() !== +d) return null;
      if (!conHora) return `${y}-${mo}-${d}`;
      const hh = (m[4] || "00").padStart(2, "0"), mi = m[5] || "00"; if (+hh > 23 || +mi > 59) return null;
      return `${y}-${mo}-${d}T${hh}:${mi}`;
    };
    txt.value = aTxt(inp.value);
    const caja = document.createElement("span"); caja.className = "fecha-caja";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "fecha-ico"; btn.textContent = "📅"; btn.title = "Abrir calendario"; btn.setAttribute("aria-label", "Abrir calendario");
    inp.parentNode.insertBefore(caja, inp); caja.appendChild(txt); caja.appendChild(btn); caja.appendChild(inp);
    inp.classList.add("fecha-oculta"); inp.tabIndex = -1;
    const avisar = () => { inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); };
    // Escribir: las barras se ponen solas
    txt.addEventListener("input", e => {
      if (e.inputType && e.inputType.indexOf("delete") === 0) return;
      let d = txt.value.replace(/[^\d]/g, "").slice(0, conHora ? 12 : 8), o = "";
      for (let k = 0; k < d.length; k++) { if (k === 2 || k === 4) o += "/"; if (conHora && k === 8) o += " "; if (conHora && k === 10) o += ":"; o += d[k]; }
      txt.value = o;
      const iso = aIso(o); if (iso) { inp.value = iso; avisar(); }
      txt.classList.toggle("mal", o.length >= 10 && !iso);
    });
    txt.addEventListener("blur", () => { const v = txt.value.trim(); if (!v) { if (inp.value) { inp.value = ""; avisar(); } txt.classList.remove("mal"); return; } const iso = aIso(v); if (iso) { txt.value = aTxt(iso); txt.classList.remove("mal"); } else txt.classList.add("mal"); });
    txt.addEventListener("keydown", e => { if (e.key === "Enter") { const iso = aIso(txt.value); if (iso) { inp.value = iso; avisar(); } } });
    btn.addEventListener("click", () => { try { inp.showPicker(); } catch (e) { inp.focus(); inp.click(); } });
    inp.addEventListener("change", () => { const t = aTxt(inp.value); if (t && document.activeElement !== txt) txt.value = t; });
  });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) mejorarFechas(n.matches && n.matches("input") ? n.parentNode : n); }))).observe(document.body, { childList: true, subtree: true });

// ---------- ↻ refrescar: vuelve a traer datos y reglas (no hay «deslizar para recargar») ----------
async function refrescarTodo(btn) {
  if (btn.disabled) return;
  btn.disabled = true; btn.classList.add("girando");
  try { S.val = null; S.ent = null; S.conc = null; await arrancar(true, true); }
  catch (e) { toast(e.red ? "Sin conexión: no se pudo actualizar." : e.message, "bad", 5000); }
  finally { btn.disabled = false; btn.classList.remove("girando"); }
}

// ---------- Actualización sola: si alguien cambió algo, se ve sin tocar ↻ ----------
// Cada 20 s (con la página a la vista), al cambiar de sección y al volver a la página se pregunta una
// marca liviana a Supabase. Si cambió (sincronización, ajuste o bloqueo sin WMS, marca de consumo, reporte
// de módulo, módulo de Pony), se trae el inventario de nuevo y la sección se repinta; si la persona está
// usando la pantalla no se le cambia bajo el dedo: sale «Hay cambios · Ver». (Turnos ya se refrescan solos.)
let marcaCambios = null, revisandoCambios = false, ultRevision = 0;
const VISTAS_TURNO = new Set(["validacion", "entrega", "conciliacion", "preconciliacion"]);
async function tomarMarcaCambios() { try { marcaCambios = await api("webCambios"); } catch (e) {} }
async function revisarCambios(forzar) {
  if (revisandoCambios || document.hidden || !S.usuario || S.sinCon || !navigator.onLine) return;
  if (!forzar && Date.now() - ultRevision < 8000) return;
  revisandoCambios = true; ultRevision = Date.now();
  try {
    const m = await api("webCambios");
    if (marcaCambios === null) { marcaCambios = m; return; }
    if (m === marcaCambios) return;
    marcaCambios = m;
    await cargarInv(true);
    await Promise.all([
      api("webReportes").then(r => { if (r && Array.isArray(r.lista)) guardarRep(r.lista); }).catch(() => null),
      typeof guardarMarcas === "function" ? api("webMarcas").then(guardarMarcas).catch(() => null) : null]);
    if (S.usuario) pintarNav();
    if (!VISTAS_TURNO.has(S.vista)) refrescarVista(() => repintar());
  } catch (e) {} finally { revisandoCambios = false; }
}
setInterval(() => revisarCambios(), 20000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) revisarCambios(true); });

// ---------- datos base (con copia en el equipo para trabajar sin conexión) ----------
function pintarSync() {
  const s = S.sync;
  $("#syncChip").innerHTML = s ? `Base: <b>${h(s.bot)}</b><br>Últ. mov. WMS: <b>${h(s.wms)}</b>` : "";
}
function guardarInv(d) {
  S.inv = d.filas; S.invDia = diaHoy(); S.ocup = d.ocupacion || {}; S.sync = d.sync; pintarSync(); pintarRecordatorio();
  if (Array.isArray(d.fotos)) S.fotos = d.fotos;
  if (Array.isArray(d.ajustes)) { S.ajustes = d.ajustes; ls.setJ("ajustes", S.ajustes); }
  if (Array.isArray(d.bloqueos)) { S.bloqueos = d.bloqueos; ls.setJ("bloqueos", S.bloqueos); }
  if (Array.isArray(d.revisiones)) { S.revisiones = d.revisiones; ls.setJ("revisiones", S.revisiones); }
  ls.setJ("inv", { filas: d.filas, ocupacion: d.ocupacion, sync: d.sync, fotos: S.fotos || [], guardado: ahoraTxt() });
  // Lo que se acaba de traer es lo último: la marca de cambios se toma de nuevo (no se recarga dos veces)
  if (S.usuario) tomarMarcaCambios();
}
// Fotos del WMS (la que tomaron al marcar la prioridad), por producto y módulo: la más nueva
function fotoDe(sku, m) { const f = (S.fotos || []).find(x => x[0] === String(sku) && x[1] === String(m)); return f && f[2] && f[2].length ? f[2] : null; }
const botonFoto = (sku, m) => fotoDe(sku, m) ? `<button type="button" class="foto-btn" data-foto="${h(sku)}|${h(m)}" title="Ver la foto del WMS" aria-label="Ver la foto de ${h(sku)} en ${h(m)}">📷</button>` : "";
function verFoto(sku, m) {
  const urls = fotoDe(sku, m); if (!urls) return;
  const i = (S.inv || []).find(x => x.s === sku && x.m === m);
  const c = abrirModal(`<div class="foto-modal"><h3>📷 ${skuTxt(sku, i ? i.p : "")}</h3><p class="small muted" style="margin-top:0">Módulo ${modChip(m)}${i ? ` · vence <b>${h(i.vf)}</b>` : ""} · foto del WMS</p>
    <div class="foto-g">${urls.map((u, k) => `<a href="${h(u)}" target="_blank" rel="noopener noreferrer"><img src="${h(u)}" alt="Foto ${k + 1} de ${h(sku)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('a').classList.add('foto-mal')"></a>`).join("")}</div>
    <p class="small muted">Toca la foto para verla en grande.</p><div class="modal-actions"><button class="btn primary" data-x>Cerrar</button></div></div>`, { wide: true });
  return c;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-foto]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const [s, m] = b.dataset.foto.split("|"); verFoto(s, m); }, true);
const diaHoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
async function cargarInv(forzar) {
  // Los días para vencer se cuentan con la fecha del momento de la consulta: si cambió el día, se recalcula
  if (S.inv && S.invDia && S.invDia !== diaHoy()) forzar = true;
  if (S.inv && !forzar) return S.inv;
  if (S.cargandoInv && !forzar) return S.cargandoInv;
  S.cargandoInv = api("webInventario").then(d => { guardarInv(d); S.cargandoInv = null; return S.inv; })
    .catch(e => {
      S.cargandoInv = null;
      const c = ls.getJ("inv", null);
      if (e.red && c) { S.inv = c.filas; S.ocup = c.ocupacion || {}; S.sync = c.sync; S.fotos = c.fotos || []; pintarSync(); toast(`Sin conexión: inventario guardado del ${fechaCorta(c.guardado)}`, "warn", 5000); return S.inv; }
      throw e;
    });
  return S.cargandoInv;
}
async function cargarCat(forzar) {
  if (S.cat && !forzar) return S.cat;
  try { S.cat = await api("webCatalogo"); ls.setJ("cat", S.cat); }
  catch (e) { const c = ls.getJ("cat", null); if (c) S.cat = c; else throw e; }
  return S.cat;
}

$("#syncBtn").onclick = async () => {
  if (typeof avisarAntesDeSincronizar === "function" && !(await avisarAntesDeSincronizar())) return;
  const b = $("#syncBtn"); b.disabled = true; const t = b.innerHTML; b.innerHTML = `<span class="spin" style="width:16px;height:16px;border-width:2px"></span>`;
  const antes = { filas: (S.inv || []).filter(i => i.fis).length, mods: new Set((S.inv || []).filter(i => i.fis).map(i => i.m)).size, mano: (S.ajustes || []).length + (S.bloqueos || []).length };
  try {
    const r = await api("webSincronizar");
    guardarInv(r.inv); repintar(); avisoSync(r, antes);
  } catch (e) {
    if (/forzar/.test(e.message) && puede("validador") && await confirmar("Bajada grande de inventario", h(e.message) + "<br><br>¿La bajada es real y quieres reemplazar la base de todas formas?", "Sí, reemplazar")) {
      try { const r = await api("webSincronizar", true); guardarInv(r.inv); repintar(); avisoSync(r, antes); } catch (e2) { avisoSync(null, antes, e2); }
    } else avisoSync(null, antes, e);
  } finally { b.disabled = false; b.innerHTML = t; pintarRecordatorio(); }
};

// Quedan pocos: uno por línea; si son muchos, los primeros y un botón para ver el listado completo
function pocosSyncHtml(pocos) {
  const li = x => `<li><span class="sku">${h(x.sku)}</span> ${h(x.prod)} · <b>${x.agotado ? "agotado" : `${x.mods.length === 1 ? x.mods[0].m : x.mods.length + " módulos"} · ${fm(x.tot.e)} est.`}</b></li>`;
  const MAX = 5;
  return `<div class="note warn sync-pocos" style="margin-top:12px">🔔 <b>Quedan pocos</b> (${pocos.length})
    <ul class="sp-l">${pocos.slice(0, MAX).map(li).join("")}</ul>
    ${pocos.length > MAX ? `<details class="sp-mas"><summary class="btn sm">📋 Ver listado completo (${pocos.length})</summary><ul class="sp-l">${pocos.slice(MAX).map(li).join("")}</ul></details>` : ""}</div>`;
}
// Resultado de la sincronización en una ventana (con Aceptar), con datos para saber si se puede confiar
function avisoSync(r, antes, err) {
  if (err) {
    const c = abrirModal(`<div class="sync-res mal"><div class="sync-ic">❌</div><h3>No se pudo actualizar</h3>
      <p>${h(err.message || String(err))}</p><p class="small muted">La información que ves sigue siendo la de la sincronización anterior${S.sync && S.sync.bot ? ` (${h(S.sync.bot)})` : ""}. No confíes en ella para lo que haya cambiado desde entonces.</p>
      <div class="modal-actions"><button class="btn primary" data-x>Aceptar</button></div></div>`);
    return c;
  }
  const filas = (S.inv || []).filter(i => i.fis).length, mods = new Set((S.inv || []).filter(i => i.fis).map(i => i.m)).size;
  const dif = antes && antes.filas ? (filas - antes.filas) / antes.filas : 0;
  const alerta = antes && antes.filas && dif < -0.15 ? `Trajo <b>${Math.round(-dif * 100)} % menos</b> ubicaciones que la vez anterior (${fm(antes.filas)} → ${fm(filas)}). Puede que el WMS respondiera a medias: revisa antes de confiar.` : "";
  const mov = S.sync && S.sync.wms ? S.sync.wms : "N/A";
  const movViejo = /🔴/.test(mov);
  // Productos vigilados en un solo módulo, o agotados (alerta de pocos)
  const pocos = typeof pocosAlerta === "function" ? pocosAlerta() : [];
  S.reapl = null;
  if (S.usuario) pintarNav();
  abrirModal(`<div class="sync-res ${alerta ? "rev" : "ok"}"><div class="sync-ic">${alerta ? "⚠️" : "✅"}</div><h3>${alerta ? "Se actualizó, pero revisa" : "Base actualizada"}</h3>
    <div class="ficha"><span>Ubicaciones con producto</span><b>${fm(filas)}${antes && antes.filas ? ` <span class="small muted">(antes ${fm(antes.filas)})</span>` : ""}</b>
      <span>Módulos con producto</span><b>${fm(mods)}${antes && antes.mods ? ` <span class="small muted">(antes ${fm(antes.mods)})</span>` : ""}</b>
      <span>Último movimiento en el WMS</span><b>${h(mov)}</b></div>
    ${alerta ? `<div class="note warn" style="margin-top:12px">${alerta}</div>` : ""}
    ${movViejo ? `<div class="note warn" style="margin-top:12px">El último movimiento del WMS tiene más de 24 h: puede que nadie haya actualizado o que el WMS no esté al día.</div>` : ""}
    ${r && r.fotos && r.fotos.conFoto ? `<div class="note" style="margin-top:12px">📷 ${r.fotos.conFoto} foto${r.fotos.conFoto > 1 ? "s" : ""} nueva${r.fotos.conFoto > 1 ? "s" : ""} de productos con prioridad.</div>` : ""}
    ${pocos.length ? pocosSyncHtml(pocos) : ""}
    ${antes && antes.mano && puede("validador") ? `<div class="note" style="margin-top:12px">✍️ Lo anotado a mano (${antes.mano}) quedó guardado. Si el WMS todavía no lo tiene, vuelve a aplicarlo.</div>` : ""}
    <div class="modal-actions">${antes && antes.mano && puede("validador") ? `<button class="btn" data-reaplicar>♻️ Volver a aplicar</button>` : ""}<button class="btn primary" data-x>Aceptar</button></div></div>`);
}
// Recordatorio: si la última sincronización tiene más de 3 horas, una franja arriba para sincronizar
const SYNC_RECORDAR_MIN = 180;
function pintarRecordatorio() {
  // Sin franja: un punto rojo que parpadea en «Sincronizar» (el tiempo sale al pasar el dedo / mouse)
  const old = $("#syncRec"); if (old) old.remove();
  const sb = $("#syncBtn"); if (!sb) return;
  const ts = S.sync && S.sync.ts, min = ts ? Math.floor((Date.now() - ts) / 60000) : null;
  const atras = !!S.usuario && (min === null || min >= SYNC_RECORDAR_MIN);
  sb.classList.toggle("atrasada", atras);
  sb.title = atras ? (min === null ? "Todavía no se ha sincronizado" : `La última sincronización fue hace ${Math.floor(min / 60)} h ${min % 60} min`) : "Traer inventario del WMS";
}
setInterval(pintarRecordatorio, 60000);

// ---------- PDFs ----------
// Íconos de los botones de PDF, WhatsApp y Telegram (WhatsApp y Telegram: las imágenes que mandó el usuario, en 64 px)
const ICO = {
  pdf: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 2.5h7.5l4.5 4.5v13a1.5 1.5 0 0 1-1.5 1.5h-10.5a1.5 1.5 0 0 1-1.5-1.5v-16a1.5 1.5 0 0 1 1.5-1.5z" fill="#fff" stroke="#d32f2f" stroke-width="1.5"/><path d="M14 2.5v4.5h4.5" fill="none" stroke="#d32f2f" stroke-width="1.5"/><rect x="2.5" y="11.5" width="15" height="7" rx="1.6" fill="#d32f2f"/><text x="10" y="17" text-anchor="middle" font-size="5.4" font-weight="700" fill="#fff" font-family="Arial,Helvetica,sans-serif">PDF</text></svg>`,
  wa: `<img class="ico" src="data:image/webp;base64,UklGRmoIAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSD0BAAABkLJtm7JF9zPzRdwzP8ndfwNNKrQPsjtEyHS2um9y900z7/Pc6zJP3yMiJgA/jUBj/9a192oFfrl7OtcD1PDbEW1LD1ny8/VeiPxKAkYfk1aplWGVkp8WgPAzCaiT2ViyZfK8CeEHiThgVpZuiVeaJACIWGOix8SLWhREDDHRZ+I2IqT1pakTJs4hYpmZXlXfdUnDI1M3zFzBAJV+zZ637FnliMqxm1RPlR19omvlHfNFfqZ3c/cfgF+82R2aJ+PHY6s8KW+OUz1Vttvy3MyRsh+rzH7UHjVI93tVN5lLiJhn8qL2ojUgYpfJSeIQIiTWLphcJNYRAQRpumSy4jRzH1EAIKDxjMxWlGWyjiD4aQAWPpFaWRmmlZGPRhAEvxRB7/ozlvxgsQ0Rv10DumdO7n62AvX91Y2+BiDipwBWUDggBgcAADAhAJ0BKkAAQAA+MRSJQyIhIRQMBaggAwS2AFqQoKrfGz5h+Hf5AfKLS/6jt9xkvTv3+/H/bz73fVN+Yv7H7gH6u/6T7M+4n5gP1u/xv+M98r0AegB/K/9F1gH65ewB+yvpWftr8Hn7X/tV7O3/avOn8J0OXlv2tzjf2Y/EflRyP+9HxV9UX+I3mMAH1T/y35X8xHek/Z3jU6AH5Z89n/T8tHzN/2/cG/lX9Q/2f91/cf9//qA9jP7c+yJ+sxlPJuY9yUaH/kT7tT+szSV0jv/QVF0pWx873qSElB4fL1t6IucL9gD8hXL86M37nwpV8d1iqW4v+o/UgVJwLyULqZ1hvJxwpS2oc1jlzSTgqbTuNdgA/v/qGjp1LLwdNyM8zIcnIdn+uO4RvHkuTt/NbehRaeKnn3bIou+OVYlpcs/l55YnTLoy9nUAnUPCOHpEBB6ZsN5BxNPHicy005wA5GGPxs+TC59dZbU/QHIXEcvPjrPsxZ1QoFrH2+oKodrgHwr9P3D66QH+H/6rnvQ42wWHf4DaB2ln2olg7mIguKS786jXOVHk2rdiaY7Hu8BobzXS2wDfIRjSmj4CFaad7erUbMKW4QpB9FwQEiO03L4m2eXrP3IHoUpSE79H/nvOpHUwaPiRLLtNWPWdquc4F/SanwfG7c5M024SWOuO4lCiXyPFhiyajkDaIPMbmqIMvyyk73zEBctUsIKW3/8A9P73p6JHsW41AeTqekRUly6jCCUeaKwsfQEhv+ZKDJNsMZzyN8rdaYQeBzf5bDUwx4mECkA+ePil3H69Xz8FEM9ugz7gNXPS7OAoHTJj4woo8TZ0Z2IQ8cUTks34WPhvyqy308+6u4RodXXdwY+T9+djPSZ79evwYFI15ls2H/2fvnzs04Vs6gCjuzq1iw7aC7PJdm8EpHjEsrexR9ATEZ/PXgDuhPVU7aIi0cnERY0dHz39TWMJ0hBd3Pw9AKvFB91CnZc3vsceXFWOn2rwc2Az/cI3YTCRP9GyBUDhpyrv7SOplNND6x5OUJbzXMjIJTN351U27VsgvQFPkS27tmjKGytdT/E7zywQk0/9hfxdXx4Q6HZq+1JQz/2P0aLvqR9hcYxcxe7lS2tnkYhW/+k5SHNZn2UXrn5Z9SuzGR8rEz+SqyTV2h9L+4EVzQqZ+qVxaTiLkhmcamFIDg7+YacWK4TXN3ihS4iFvoKoP/0SMZV2XKqTzN8omh+LyJrVUPJt/7GOi4tgA/5pogMDiUFE6X9gT6MnZiTTcP5XCUksZIocWJHtmxyrfTI8qf0tDOpk9vi/rb+/QnHPr+KRbaLeFMHwaJRbz1uMH56eTMNU+fMZhEL/pvfhdBex1YfFrOONKU//dLsbgHj/BebljXZW5dvj4TSWU9moo1nwxDNOW0+mhXcrAOA9yi7Z2wgyzBbfeDuPy8zojH+nA9Ji9fxqJ22761bdnn1qkckZs5A5jspvopkWFkmtQZ0/5Vu9OIi8celYjC4pBm/59plMrFzxmVHPT36crZ2qYwf2A/asD0fzPvNtFvn1/vGwvcach/pffJIB1HZfFgDIdp+d/66FRyxaepIESHgpTTzPNClm1ZwHQLIJTv362mrtP0lPq6wPb7S28w0VFs3J00Fc/T0Nxhrb2x6r4jPiS8M8A9OMGOJnkN86eUk1uU3s5wYt8JerYY51GQem9jEb/Ruq4PyLZi1Xf6Xr+23OX87leP/iViEb+/EGglil+uYWviitXKQghcmGv1FQD08PpKtjoYizp2FzEljoe/c/EQJf/9b7o75oWGLpJWS9bD3NBLoaN8Xiu7vUsmbIaXvw1Hm1wLf//P8la7p71UX6ZAkTJrJOTepRfKdY54hgo+x6dINffzE2D0ekNpqOXz/WWKDWC+gZSPUjX388WxnzZE+2HqyVtgi4EkzVD8TJsagXGjvEaTV7pZsEBek22CqT5txxZfA1QEL5KaqpXHe33hQ+iKOxC6+QKgpx8Q+HZqIcb+JsodX9yZapcIQ6cZFNSU4V7/BWW/5uOVxQC98brXeL1d0wWfqlRzjNBYEG3zeJR3C6n8mf6NodvLtv0jWtKqCHwjONXqklrv75BXMZlA6ifbJfVszPlTWCcoEaz5Vfch/NfGnT02oSxp0QWaiaGKil21F7zG1afCqb+mEGceo1Ma2QzF+Z9h/J8BFF4ST3YaSY6Znao4zmmWaD4ABfSe15+jVx2O+mSoDx8ZE1u5TskCjCBEDraPB5LdQgs6ggFZT/9JotWJs/nQhYr/LulTiFV7eMr5b+k+kLMaFu6zm1A/q57fGsV9Rvnzj6i0ziN2G2APSpJjgpWAz4EE2FpHGu13ySpfZy0A6PfvE0uL9+LNk/6X7vUZFA3xq88s3qo44s5glftOoAAAA=" alt="" aria-hidden="true">`,
  tg: `<img class="ico" src="data:image/webp;base64,UklGRoYEAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSA8BAAABgFtbe9vmk341XMXUDo6jGOokT4LjIbJbcgDlAKp1nEQJwKec/trnRAQbt20kSXNtt2X0BWwUAFVj3/KOK8bFxrE71pFrZU/WpFs/u6sgqQ0mPKuTjkkge/bdJ8ngfTiT3geSn3c7q4IHchEiz2oMC7KOyta7weCpoA/rJRBcRh+pYvS8gpSSPwYqGfiXlGC4oJoLGpRd9Hr4WMjFjKrOUsOgSeC9pdfE8/FJm49c+yNvadN32hTquP/fFOpzS0ebVq5N9qY9Nz5ZbazR/jCp+twuyt3gRL9b9LtJcE3FbruG6HZjAwJAUFft1q11q9vNgCAx3XN3+6CWHAh/IDX2KWuO3KmOinb+Zk0V2N4AAFZQOCBQAwAA0BQAnQEqQABAAD4xGIpDoiGhEgUkIAMEtgBkpL6/Xfxu1knkH4b/sZ/jOrB3C7Z8cicjqw/F/cZ2gPE2/m32idwDzAfpt+u/YQ9AD+bf1HrFPQA/aP0x/Yj/bf9nvgE/Ur/qNIFaDoc2oLGT6Aebv6d9gj9W+rd6Ff7VJedRY+Z6pKzWeJt1p3/+0vZn/6QagPLSdj1/7qQpmXGcINdy2V3M+IROKL3QR9PhJd0aAAD9Z8L3iGMd66lXg/MtVKptHbxbkHd4pJ37/FZ619PMN2sVF+ClPIIP+lTeX5EsHp3qC2i8jDGLytSCdU2p/FYgvQFnu3F8coX2Mm0zH2+P2dmcP0nuIAyYMNnvmElQ8lW2SbhehLQl6KTGEAhOqeea9y/g1bT6SeYGpgi1ya+r7uPB0K7LROJLL01RqIZu6Eko9/xbate/RzT2l1VZC1o8KV1FpYS/HDd+b1X9KUYjkRTLXJugWmcKZf+Y7stmeXce0GMiYo5F//tD0xxKpfMUn1txe6xCNIPKQxDkjmYFtmN/K+KeJ7xH4ext9Ihh6jZSaP4fR4Fy5ij+//f4U/08Rly6YVRrEGNbUlN/me/dYXdRIQUf4DWR+Ze4erhyLWswA6hvavHTSW/kZol4fq/PyGgWddhOGtTG+GTTZd37/m8caoRP8YJ4ipA/7USVHlgSYrafo70AGEna9HrkoeqphDFvObVy15z02DWNrjeiWMQUz69lto9V6CgPco2dF0sRxiv+UnglueI6Ujyxj10D9H4lik3Ag326e6ZWG0MbpTNPskkG8Ntdq9w3yW8ex1Lb/I8WTf0oCWvruWwW9XPHaOIsgSA13XoTZdwbagrXPwuV40iVBxcMDhiWvbjlie4/OLR++p3ixF9S9l0GEvQy6WdySnsvr37vFLW8AvE8x4vl0dSGnKe+2GNMxIfvMaZK0MLtfBzgTeEMKR+zCs4Dw36UBK71PyjXFMlyDHT6WrDJ6ipBVbLpEnQ+sUmezVMeteDmqZ4DTHINL3YQXU5SG1zDE9KG7Cx3z3QMgIXRL8a/wyzoL5nhp/4oBj29fvriKqQAjBIhNauT4ceHbGowHAczQyROgcbKNG2eSpb6HkDnQS6D4hTKF0qrJsyNQAA=" alt="" aria-hidden="true">`
};
// La validación sale en resumen (inicial, validado y disponible) o completa («Ver todo»: cada zona y cada destino)
const idPdf = (tipo, id) => tipo === "VALIDACION" && ls.get("valTodo", "") === "1" ? (id || "") + "|todo" : (id || "");
async function descargarPDF(tipo, id, btn) {
  if (btn) btn.disabled = true;
  toast("Generando PDF…", "", 2500);
  try { const r = await api("webPDF", tipo, idPdf(tipo, id)); bajarB64(r.nombre, r.b64); }
  catch (e) { toast(e.message, "bad", 6000); }
  finally { if (btn) btn.disabled = false; }
}
// Descargar como foto (JPG): una por cada hoja del PDF
async function descargarFoto(tipo, id, btn) {
  if (btn) btn.disabled = true;
  toast("Generando foto…", "", 2500);
  try {
    const r = await api("webPDFFotos", tipo, idPdf(tipo, id)), base = r.nombre.replace(/\.pdf$/i, "");
    r.fotos.forEach((u, k) => setTimeout(() => {
      const a = document.createElement("a"); a.href = u; a.download = `${base}${r.fotos.length > 1 ? "_" + (k + 1) : ""}.jpg`;
      document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000);
    }, k * 500));
    toast(r.fotos.length > 1 ? `${r.fotos.length} fotos listas (una por hoja)` : "Foto lista", "ok", 5000);
  } catch (e) { toast(e.message, "bad", 6000); }
  finally { if (btn) btn.disabled = false; }
}
// ---------- 👁 Ver el informe tal como sale en el PDF (sin convertirlo) ----------
async function verInforme(tipo, id) {
  const todoV = tipo === "VALIDACION", riesgoV = tipo === "INFORME";
  const c = abrirModal(`<div class="vi-top"><b id="viT">Informe</b>${todoV ? `<label class="toggle vi-todo"><input type="checkbox" id="viTodo" ${ls.get("valTodo", "") === "1" ? "checked" : ""}> Ver todo</label>` : ""}${riesgoV ? `<label class="toggle vi-todo" title="Solo vencidos y hasta 45 días"><input type="checkbox" id="viRies" ${id === "riesgo" ? "checked" : ""}> Solo en riesgo (≤ 45 d)</label>` : ""}<span class="vi-z"><button class="btn sm icon" data-z="-1" aria-label="Alejar">−</button><button class="btn sm icon" data-z="1" aria-label="Acercar">＋</button></span></div>
    <div class="vi-marco" id="viM">${loader("Armando el informe…")}</div>
    <div class="modal-actions"><button class="btn" data-x>Cerrar</button><button class="btn sm" data-pdf="${h(tipo)}" data-id="${h(id)}"><span class="ic">${ICO.pdf}</span> PDF</button><button class="btn sm btn-wa" data-wa="${h(tipo)}" data-id="${h(id)}"><span class="ic">${ICO.wa}</span> WhatsApp</button></div>`, { wide: true, clase: "visor" });
  // «Ver todo» (validación): muestra lo contado en cada zona y lo validado a cada destino; el PDF y WhatsApp salen igual
  if (todoV) $("#viTodo", c).onchange = e => { ls.set("valTodo", e.target.checked ? "1" : ""); cargar(); };
  // Informe de prioridad: solo lo más en riesgo (vencidos y hasta 45 días); el PDF y WhatsApp de aquí salen igual
  if (riesgoV) $("#viRies", c).onchange = e => { id = e.target.checked ? "riesgo" : ""; $$(".modal-actions [data-id]", c).forEach(b => { b.dataset.id = id; }); cargar(); };
  let r;
  const M = $("#viM", c);
  let zoom = 1, ancho = 740;
  const ajustar = () => {
    const ifr = $("iframe", M), hoja = $(".vi-hoja", M), caja = $(".vi-caja", M);
    const d = ifr && ifr.contentDocument; if (!d || !d.body) return;
    d.body.style.margin = "0"; d.body.style.background = "#fff";
    const alto = Math.ceil(d.documentElement.scrollHeight);
    ifr.style.height = alto + "px";
    const base = Math.min(1, (M.clientWidth - 16) / (ancho + 40));
    const esc = base * zoom;
    hoja.style.transform = `scale(${esc})`;
    caja.style.width = Math.ceil((ancho + 40) * esc) + "px";
    caja.style.height = Math.ceil((alto + 40) * esc) + "px";
  };
  c.addEventListener("click", e => { const z = e.target.closest("[data-z]"); if (!z) return; zoom = Math.max(0.5, Math.min(3, zoom * (z.dataset.z === "1" ? 1.25 : 0.8))); ajustar(); });
  const cargar = async () => {
    M.innerHTML = loader("Armando el informe…");
    try { r = await api("webPDFHtml", tipo, idPdf(tipo, id)); } catch (e) { M.innerHTML = errBox(e); return; }
    if (!document.body.contains(c)) return;
    $("#viT", c).textContent = r.nombre.replace(/\.pdf$/i, "").replace(/_/g, " ");
    const horizontal = /size:\s*(letter\s+)?landscape/i.test(r.html);
    ancho = horizontal ? 980 : 740;   // lo mismo que usa el PDF (hoja carta menos márgenes)
    M.innerHTML = `<div class="vi-caja"><div class="vi-hoja" style="width:${ancho + 40}px"><iframe title="Informe" sandbox="allow-same-origin" style="width:${ancho}px"></iframe></div></div>`;
    const ifr = $("iframe", M);
    ifr.onload = () => { ajustar(); setTimeout(ajustar, 200); };
    ifr.srcdoc = r.html;
  };
  cargar();
}

// ---------- 📸 Foto de TPC (entrega de turno): una imagen con la fecha y la hora, lista para mandar al grupo ----------
async function fotoTpc(en) {
  const n = ((en && en.secciones && en.secciones.TPC) || []).length;
  if (!n && !(await confirmar("Foto de TPC", "La sección TPC está vacía. ¿Sacar la foto igual?", "Sacar foto"))) return;
  const c = abrirModal(`<h3>📸 Foto de TPC</h3><p class="muted small">Sale con la fecha y la hora de ahora. Toca «Compartir» y escoge el grupo (WhatsApp, Telegram…).</p>
    <div class="ft-prev" id="ftP">${loader("Armando la foto…")}</div>
    <div class="modal-actions"><button class="btn" data-x>Cerrar</button><button class="btn sm" id="ftB" disabled>⬇ Descargar</button><button class="btn primary" id="ftC" disabled>📤 Compartir</button></div>`, { wide: true });
  let archivo = null;
  try {
    const r = await api("webPDFFoto", "ENTREGA_TPC", S.entTurno || (en && en.turno && en.turno.id) || "");
    if (!document.body.contains(c)) return;
    archivo = b64aArchivo(r.foto.split(",")[1], r.nombre.replace(/\.pdf$/i, ".jpg"), "image/jpeg");
    $("#ftP", c).innerHTML = `<img src="${r.foto}" alt="Foto de TPC">`;
    $("#ftB", c).disabled = false; $("#ftC", c).disabled = false;
  } catch (e) { $("#ftP", c).innerHTML = errBox(e); return; }
  const bajar = () => { const u = URL.createObjectURL(archivo); const a = document.createElement("a"); a.href = u; a.download = archivo.name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 1500); };
  $("#ftB", c).onclick = () => { bajar(); toast("Foto descargada", "ok", 3000); };
  $("#ftC", c).onclick = async () => {
    try {
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: archivo.name }); cerrarModal(true); }
      else { bajar(); toast("Este equipo no deja compartir directo: se descargó. Adjúntala en el grupo.", "warn", 8000); }
    } catch (er) { if (er && er.name !== "AbortError") toast("No se pudo compartir: " + er.message, "bad", 6000); }
  };
}

// ---------- 🟢 Compartir por WhatsApp (el celular abre su menú de compartir y se escoge el grupo) ----------
function b64aArchivo(b64, nombre, tipo) {
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
  return new File([bytes], nombre, { type: tipo });
}
async function compartirWA(tipo, id) {
  const c = abrirModal(`<h3>Compartir por WhatsApp</h3><p class="muted small">Escoge cómo mandarlo. Luego tocas «Compartir» y en WhatsApp escoges el grupo.</p>
    <div class="seg seg-sm" id="waF"><button data-f="pdf" class="on"><span class="ic">${ICO.pdf}</span> PDF</button><button data-f="foto">🖼️ Foto</button></div>
    <p class="muted small" id="waT">Un solo archivo PDF, igual al que se descarga.</p>
    <div id="waE"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="waOk">Preparar</button></div>`);
  let formato = "pdf", archivos = null;
  const textos = { pdf: "Un solo archivo PDF, igual al que se descarga.", foto: "Una foto por cada hoja: se ven de una vez en el chat, sin abrir archivos." };
  $("#waF", c).onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; formato = b.dataset.f; archivos = null; $$("#waF button", c).forEach(x => x.classList.toggle("on", x === b)); $("#waT", c).textContent = textos[formato]; $("#waOk", c).textContent = "Preparar"; $("#waE", c).innerHTML = ""; };
  $("#waOk", c).onclick = async () => {
    const btn = $("#waOk", c);
    // Segundo toque: compartir (el celular exige que salga de un toque del usuario)
    if (archivos) {
      try {
        if (navigator.canShare && navigator.canShare({ files: archivos })) { await navigator.share({ files: archivos, title: archivos[0].name }); cerrarModal(true); }
        else { archivos.forEach(f => { const u = URL.createObjectURL(f); const a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000); }); toast("Este equipo no deja compartir directo: se descargó. Adjúntalo en WhatsApp.", "warn", 8000); cerrarModal(true); }
      } catch (er) { if (er && er.name !== "AbortError") toast("No se pudo compartir: " + er.message, "bad", 6000); }
      return;
    }
    ocupado(btn, true, "Preparando…");
    try {
      if (formato === "pdf") { const r = await api("webPDF", tipo, idPdf(tipo, id)); archivos = [b64aArchivo(r.b64, r.nombre, "application/pdf")]; }
      else {
        const r = await api("webPDFFotos", tipo, idPdf(tipo, id)), base = r.nombre.replace(/\.pdf$/i, "");
        archivos = r.fotos.map((u, k) => b64aArchivo(u.split(",")[1], `${base}${r.fotos.length > 1 ? "_" + (k + 1) : ""}.jpg`, "image/jpeg"));
      }
      ocupado(btn, false); btn.textContent = "📤 Compartir";
      $("#waE", c).innerHTML = `<div class="note">Listo: ${archivos.length} ${formato === "pdf" ? "PDF" : (archivos.length > 1 ? "fotos" : "foto")}. Toca «Compartir».</div>`;
    } catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
  };
}

function bajarB64(nombre, b64) {
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => a.remove(), 1000);
  toast(`PDF listo: ${nombre}`, "ok", 9000, `<a href="${url}" target="_blank" rel="noopener">Abrir</a>`);
}
async function enviarTG(tipo, id, btn) {
  if (!S.grupoTg) { toast("No está configurado el grupo de Telegram.", "bad"); return; }
  if (!(await confirmar("Enviar a Telegram", "¿Enviar este PDF al grupo de calidad?", "Enviar"))) return;
  if (btn) btn.disabled = true;
  toast("Enviando al grupo de Telegram…", "", 2500);
  try { await api("webPDFTelegram", tipo, idPdf(tipo, id)); toast("PDF enviado al grupo de Telegram", "ok"); }
  catch (e) { toast(e.message, "bad", 6000); }
  finally { if (btn) btn.disabled = false; }
}
// Descargar siempre; Telegram solo si el usuario lo pide con su botón
function botonesPDF(tipo, etiqueta, id) {
  const d = id ? ` data-id="${h(id)}"` : "";
  // Ver (tal cual, sin convertir) y compartir por WhatsApp: solo en la versión web
  const web = !!window.FRECS_WEB;
  // Solo los íconos: el nombre queda en title / aria-label
  const et = h(etiqueta && !/^(PDF|Descargar( PDF)?)$/i.test(etiqueta) ? etiqueta : "PDF");
  return (web ? `<button class="btn sm ic-only" data-verinf="${tipo}"${d} title="Ver ${et}" aria-label="Ver ${et}"><span class="ic">👁</span></button>` : "") +
    `<button class="btn sm btn-ico ic-only" data-pdf="${tipo}"${d} title="Descargar ${et}" aria-label="Descargar ${et}"><span class="ic">${ICO.pdf}</span></button>` +
    (web ? `<button class="btn sm btn-ico btn-wa ic-only" data-wa="${tipo}"${d} title="Compartir por WhatsApp" aria-label="Compartir ${et} por WhatsApp"><span class="ic">${ICO.wa}</span></button>` : "") + "";   // (ya no se envía al grupo de Telegram desde la app)
}
// Barras de botones en una sola fila: si no caben con su texto, quedan solo los íconos
function ajustarBarras(raiz) {
  $$(".barra-acc", raiz || document).forEach(b => {
    // Si la barra ya se ajustó a este ancho no se vuelve a medir (medir mueve la página al deslizar en el celular)
    if (b.dataset.aw === String(b.clientWidth) && b.dataset.an === String(b.children.length)) return;
    const bs = $$(".btn", b);
    bs.forEach(x => { x.classList.remove("solo-ic"); if (!x.getAttribute("aria-label")) { const t = $(".txt", x); if (t) x.setAttribute("aria-label", t.textContent.trim()); } });
    // Se mide cada botón a su ancho natural; si no caben, se quita el texto al más largo, y así hasta que quepan
    b.classList.add("midiendo");
    for (let k = 0; k < bs.length && b.scrollWidth > b.clientWidth + 1; k++) {
      const con = bs.filter(x => !x.classList.contains("solo-ic") && $(".txt", x));
      if (!con.length) break;
      // Los principales (agregar, cerrar) conservan su texto hasta el final
      const prio = x => x.classList.contains("btn-neon") || x.classList.contains("warn") || x.classList.contains("primary") ? 1 : 0;
      con.sort((x, y) => prio(x) - prio(y) || y.offsetWidth - x.offsetWidth)[0].classList.add("solo-ic");
    }
    b.classList.remove("midiendo");
    b.dataset.aw = b.clientWidth; b.dataset.an = b.children.length;
  });
}
let _ajBarras = 0;
const pedirAjuste = () => { cancelAnimationFrame(_ajBarras); _ajBarras = requestAnimationFrame(() => ajustarBarras()); };
// Solo cuando aparecen barras nuevas (no con cada número que cambia dentro de una tarjeta)
new MutationObserver(ms => { if (ms.some(m => Array.from(m.addedNodes).some(n => n.nodeType === 1 && (n.matches(".barra-acc") || n.querySelector(".barra-acc"))))) pedirAjuste(); })
  .observe(document.getElementById("view") || document.body, { childList: true, subtree: true });
// En el celular la barra del navegador aparece y se esconde al deslizar (cambia el alto, no el ancho): eso no cuenta
let _anchoVent = window.innerWidth;
window.addEventListener("resize", () => { if (window.innerWidth === _anchoVent) return; _anchoVent = window.innerWidth; pedirAjuste(); });
document.addEventListener("click", e => {
  const v = e.target.closest("[data-verinf]"); if (v) { verInforme(v.dataset.verinf, v.dataset.id || ""); return; }
  const w = e.target.closest("[data-wa]"); if (w) { compartirWA(w.dataset.wa, w.dataset.id || ""); return; }
  const p = e.target.closest("[data-pdf]"); if (p) { descargarPDF(p.dataset.pdf, p.dataset.id || "", p); return; }
  const fo = e.target.closest("[data-jpg]"); if (fo) { descargarFoto(fo.dataset.jpg, fo.dataset.id || "", fo); return; }
  const t = e.target.closest("[data-tg]"); if (t) { enviarTG(t.dataset.tg, t.dataset.id || "", t); }
});

const VISTAS = {};

// =====================================================================
// Tarjeta de inventario y listas
// =====================================================================
function vencTxt(i) {
  if (!i.v) return `Sin fecha`;
  const dd = i.d === 9999 ? "sin días" : (i.d < 0 ? `Vencido (${i.d} d)` : `${i.d} días`);
  return `<b>${h(i.vf)}</b> · ${dd}`;
}
const canal = (n, ok, extra) => `<span class="canal ${ok ? "si" : "no"}" title="${h(extra || "")}">${n}</span>`;
function canalesHtml(i) {
  const m = i.min || {};
  return `<div class="canales">${canal("T1", i.T1, "Mínimo " + (m.T1 || "") + " días")}${canal("T2", i.T2, "Mínimo " + (m.T2 || "") + " días")}${canal("KA", i.KA, "Mínimo " + (m.KA || "") + " días")}</div>`;
}
function invCard(i, o) {
  o = o || {};
  const tags = [];
  if (i.prio) tags.push(`<span class="tag t-prio">🚨 Prioridad</span>`);
  if (i.tpc) tags.push(`<span class="tag">🏷️ Tapacódigo</span>`);
  if (i.reemp) tags.push(`<span class="tag ${canalAct() === "T2" ? "t-reemp" : ""}">📦 Reempaque</span>`);
  // Canal encendido: si cumple o no sus días mínimos
  const cn = canalAct();
  if (cn && i.T1 !== undefined && o.canalTag !== false) {
    const mn = (i.min || {})[cn];
    tags.unshift(cumpleCanal(i, cn) ? `<span class="tag t-cumple">✅ Cumple ${h(CANALES[cn])}</span>`
      : `<span class="tag t-nocumple" title="Mínimo ${h(mn || "?")} días">⛔ No cumple ${h(CANALES[cn])}${!i.disp ? " (bloqueado)" : ` · ${i.d === 9999 ? "sin fecha" : i.d + " d"} de ${h(mn || "?")}`}</span>`);
  }
  if (i.carpa && o.carpa !== false) tags.push(`<span class="tag">⛺ Carpa</span>`);
  // Recién salido de línea: varios módulos llenándose con la misma fecha
  const md = i.fis && i.disp && !i.esOp && i.v ? enModulacion(i.s, i.v) : null;
  if (md && md.mods.includes(i.m)) tags.unshift(i.m === md.primero
    ? `<span class="tag t-mod1" title="Mismo producto y fecha en ${h(md.mods.join(", "))}, ingresados hoy: este se creó primero en el WMS">🏭 Primero en ingresar (de ${md.mods.length} con la misma fecha)</span>`
    : `<span class="tag t-mod" title="Misma fecha que ${h(md.primero)}, que se creó antes en el WMS">🏭 Modulando · el primero es ${h(md.primero)}</span>`);
  if (esCuar(i)) tags.unshift(`<span class="tag t-cuar" title="Bloqueado por PNC cuarentena: solo puede salir por T1">🟠 PNC cuarentena · solo T1</span>`);
  // Estibas del módulo respecto a lo que le cabe (como en Consumo) y si es el único módulo con el producto
  // (compacta: va al lado de los canales)
  let capTag = "";
  if (o.ocup && S.ocup[i.m] && S.ocup[i.m].capTot) { const oc = S.ocup[i.m], t = oc.usadas >= oc.capTot ? `<span class="tag t-lleno" title="Estibas en el módulo / capacidad">Lleno ${fm(oc.usadas)}/${fm(oc.capTot)}</span>` : `<span class="tag t-inc" title="Estibas en el módulo / capacidad">Incompleto ${fm(oc.usadas)}/${fm(oc.capTot)}</span>`; if (o.compacto) capTag = t; else tags.unshift(t); }
  if (o.unico) tags.unshift(`<span class="tag t-unico">⚠️ Único módulo</span>`);
  // Reportes pendientes del módulo: el vacío no lleva puesto FEFO (lo hace quien llama con fefoN)
  const rp = repDe(i.m);
  if (rp.v) tags.unshift(`<span class="tag t-rv" title="Reportado por ${h(rp.v.por)} · ${h(fechaCorta(rp.v.en))}">🟠 Reportado como vacío</span>`);
  if (rp.c) tags.unshift(`<span class="tag t-rc" title="Encontraron ${h(rp.c.skuEnc)} · ${h(rp.c.prodEnc)}">⚠️ Conflicto reportado</span>`);
  // Fecha larga que puede estar tapando la corta (mismo producto, 2 fechas en el módulo)
  if (typeof tagsTapado === "function") tags.unshift(...tagsTapado(i));
  // Módulo en consumo para un canal (lo marcó un verificador / rotador)
  if (typeof tagsMarcas === "function") tags.unshift(...tagsMarcas(i.s, i.m, i.v));
  // Anotado a mano sin WMS (WMS caído): lo que se sacó o se guardó aquí
  if (typeof tagsAjuste === "function") tags.unshift(...tagsAjuste(i.s, i.m));
  const est = i.disp ? `<span class="pill ok">DISPONIBLE</span>` : `<span class="pill bad">BLOQ · ${h(i.est)}</span>`;
  let obs = "";
  if (!i.disp && (i.cand || i.obs)) obs = `<div class="obs">🔑 ${i.cand ? `<b>${h(i.cand)}</b> ` : ""}${h(i.obs || "")}</div>`;
  else if (i.obs) obs = `<div class="obs">📝 ${h(i.obs)}</div>`;
  // Módulo marcado en consumo: la tarjeta cambia de color y el borde late, para verlo de una en la lista
  const enCons = typeof marcasDe === "function" && marcasDe(i.s, i.m, i.v).length > 0;
  const canH = o.canales === false || i.T1 === undefined ? "" : canalesHtml(i);
  const actH = (i.actTxt ? `<div class="act">Act: ${h(i.actTxt)}</div>` : "") + (() => { const r = typeof revisionDe === "function" ? revisionDe(i.m) : null; return r ? `<div class="act act-mano">✍️ Actualizado a mano: ${h(r.que)} · @${h(r.por)} · ${h(fechaCorta(r.en))}</div>` : ""; })();
  const accH = o.marcar === false ? "" : (typeof botonMarcar === "function" ? botonMarcar(i) : "") + (o.ajustes && typeof botonSacar === "function" ? botonSacar(i) : "");
  // Compacta (Stock por SKU): canales con la capacidad del módulo al lado; abajo la actualización y a la derecha «Marcar»
  if (o.compacto) return `<article class="card inv inv-c v-${h(i.vida)} ${rp.v ? "rep-v" : ""} ${enCons ? "en-cons" : ""}">
    <div class="row sb"><span class="mod-l">${modChip(i.m)}${o.fefo ? `<span class="fefo" title="Orden FEFO: primero lo que vence antes">#${o.fefo} FEFO</span>` : ""}${i.prio ? botonFoto(i.s, i.m) : ""}</span>${est}</div>
    ${o.producto === false ? "" : `<div class="prod">${skuTxt(i.s, i.p)}</div>`}
    <div class="inv-qv">${qty(i.e, i.c, i.u, i.emp)}<span class="vence">${vencTxt(i)}</span></div>
    ${canH || capTag ? `<div class="inv-can">${canH}${capTag}</div>` : ""}
    ${tags.length ? `<div class="tags">${tags.join("")}</div>` : ""}
    ${obs}
    ${o.acomp ? acompHtml(i) : ""}
    ${o.extra ? `<div class="extra">${o.extra}</div>` : ""}
    ${actH || accH ? `<div class="inv-pie"><div class="inv-pie-i">${actH}</div>${accH ? `<div class="inv-acc">${accH}</div>` : ""}</div>` : ""}
  </article>`;
  return `<article class="card inv v-${h(i.vida)} ${rp.v ? "rep-v" : ""} ${enCons ? "en-cons" : ""}">
    <div class="row sb"><span class="mod-l">${modChip(i.m)}${o.fefo ? `<span class="fefo" title="Orden FEFO: primero lo que vence antes">#${o.fefo} FEFO</span>` : ""}${i.prio ? botonFoto(i.s, i.m) : ""}</span>${est}</div>
    ${o.producto === false ? "" : `<div class="prod">${skuTxt(i.s, i.p)}</div>${i.fam ? `<div class="sub">${h(i.fam)}</div>` : ""}`}
    ${qty(i.e, i.c, i.u, i.emp)}
    <div class="vence">${vencTxt(i)}</div>
    ${o.canales === false || i.T1 === undefined ? "" : canalesHtml(i)}
    ${tags.length ? `<div class="tags">${tags.join("")}</div>` : ""}
    ${obs}
    ${o.acomp ? acompHtml(i) : ""}
    ${o.extra ? `<div class="extra">${o.extra}</div>` : ""}
    ${i.actTxt ? `<div class="act">Act: ${h(i.actTxt)}</div>` : ""}
    ${(() => { const r = typeof revisionDe === "function" ? revisionDe(i.m) : null; return r ? `<div class="act act-mano">✍️ Actualizado a mano: ${h(r.que)} · @${h(r.por)} · ${h(fechaCorta(r.en))}</div>` : ""; })()}
    ${(() => { const acc = o.marcar === false ? "" : (typeof botonMarcar === "function" ? botonMarcar(i) : "") + (o.ajustes && typeof botonSacar === "function" ? botonSacar(i) : ""); return acc ? `<div class="inv-acc">${acc}</div>` : ""; })()}
  </article>`;
}

// Otros productos en el mismo módulo (al consultar un producto, para saber con qué está acompañado)
function acompHtml(i) {
  const g = {};
  (S.inv || []).filter(x => x.m === i.m && x.s !== i.s && x.fis).forEach(x => {
    const y = g[x.s] = g[x.s] || { s: x.s, p: x.p, e: 0, c: 0, u: 0, v: "", vf: "", bloq: 0, emp: x.emp };
    y.e += x.e || 0; y.c += x.c || 0; y.u += x.u || 0; if (!x.disp) y.bloq++;
    if (x.v && (!y.v || tV(x.v) < tV(y.v))) { y.v = x.v; y.vf = x.vf; }
  });
  const l = Object.values(g);
  if (!l.length) return "";
  return `<div class="acomp"><div class="acomp-t">👥 También en ${h(i.m)}:</div>${l.map(y => `<div class="acomp-i"><b>${skuTxt(y.s, y.p)}</b> · ${fm(Math.round(y.e * 10) / 10)} est · ${fm(y.c)} ${h(String(y.emp || "cajas").toLowerCase())}${y.vf ? ` · vence ${h(y.vf)}` : ""}${y.bloq ? ` · <span class="pill bad">BLOQ</span>` : ""}</div>`).join("")}</div>`;
}
function listaInv(el, cfg) {
  const LOTE = 60;
  let limite = LOTE, filtro = "";
  el.innerHTML = cab(cfg.titulo, cfg.sub, cfg.tools) + (cfg.arriba || "") + LEYENDA +
    `<div class="lista-tools"><input type="search" placeholder="Filtrar por SKU, producto, módulo u observación…" id="lfq"><span class="count" id="lfc"></span></div><div id="lfg"></div>`;
  const pintar = () => {
    const q = norm(filtro).split(/\s+/).filter(x => x);
    const items = q.length ? cfg.items.filter(i => coincide(norm(`${i.s} ${i.p} ${i.m} ${i.obs || ""} ${i.cand || ""} ${i.est || ""}`), q) > 0) : cfg.items;
    $("#lfc", el).textContent = `${fm(items.length)} ${items.length === 1 ? "ubicación" : "ubicaciones"}`;
    if (!items.length) { $("#lfg", el).innerHTML = vacio(cfg.items.length ? "Nada coincide con el filtro." : (cfg.vacio || "Sin resultados."), cfg.items.length ? "🔎" : "✅"); return; }
    $("#lfg", el).innerHTML = `<div class="grid">${items.slice(0, limite).map(i => invCard(i, cfg.card ? cfg.card(i) : {})).join("")}</div>` +
      (items.length > limite ? `<div style="text-align:center;margin-top:14px"><button class="btn" id="lfm">Mostrar más (${fm(items.length - limite)} restantes)</button></div>` : "");
    const m = $("#lfm", el); if (m) m.onclick = () => { limite += LOTE; pintar(); };
  };
  $("#lfq", el).oninput = e => { filtro = e.target.value; limite = LOTE; pintar(); };
  pintar();
  if (cfg.alMontar) cfg.alMontar(el);
}
async function vistaFiltro(el, cfg) {
  const inv = await cargarInv();
  listaInv(el, Object.assign({}, cfg, { items: inv.filter(i => i.fis && cfg.filtro(i)).sort(cfg.orden) }));
}
const ordPrioD = (a, b) => prio(a, b) || (a.d - b.d);
const ordPrioModD = (a, b) => prio(a, b) || cmpMod(a, b) || (a.d - b.d);
const ordPrioVence = (a, b) => prio(a, b) || (tV(a.v) - tV(b.v));
// Mismo criterio de Consumo (pony gasto): disponibles de bodega primero (KA / PREV y bloqueados al final),
// 1) prioridad · 2) fecha más corta · 3) con la misma fecha, el módulo incompleto · 4) el que tiene menos estibas en su módulo
const ocupMod = m => { const o = S.ocup[m]; return o && o.capTot ? o : null; };
// Fecha de creación en el WMS (carga) → milisegundos y día en Bogotá
const tCargaMs = s0 => { if (!s0) return 0; const x = String(s0).trim().replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"); const t = Date.parse(x); return isNaN(t) ? 0 : t; };
const diaCarga = i => { const t = tCargaMs(i && i.carga); return t ? new Date(t - 5 * 3600e3).toISOString().slice(0, 10) : ""; };
// Módulos que se están llenando: mismo producto y misma fecha, disponibles, en 2 o más módulos de bodega
// ingresados al WMS el mismo día. Devuelve { primero, mods } o null.
// Si hay disponible en bodega con fecha más corta, esos módulos no son de consumo (el de consumo es el de la
// fecha más corta): no se pregunta cuál dejar ni se marcan como «modulando» → null
function hayFechaMasCorta(sku, v) {
  const t = tV(v);
  return (S.inv || []).some(i => i.s === String(sku) && i.v && i.v !== v && i.fis && i.disp && !i.esOp && tV(i.v) < t && !(typeof repVacio === "function" && repVacio(i.m)));
}
function enModulacion(sku, v) {
  if (hayFechaMasCorta(sku, v)) return null;
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.v === v && i.fis && i.disp && !i.esOp && i.carga);
  const porDia = {};
  l.forEach(i => { const d = diaCarga(i); if (d) (porDia[d] = porDia[d] || []).push(i); });
  const ayer = new Date(Date.now() - 29 * 3600e3).toISOString().slice(0, 10);   // hoy o ayer (Bogotá)
  for (const d of Object.keys(porDia).sort().reverse()) {
    if (d < ayer) break;
    const g = porDia[d], mods = [...new Set(g.map(i => i.m))];
    if (mods.length < 2) continue;
    const pri = g.slice().sort((a, b) => tCargaMs(a.carga) - tCargaMs(b.carga))[0];
    return { primero: pri.m, mods: mods.sort((a, b) => a === pri.m ? -1 : b === pri.m ? 1 : cmpMod({ m: a }, { m: b })), dia: d };
  }
  return null;
}
// Con canal T1, lo de PNC cuarentena cuenta como disponible (es lo único que lo puede despachar)
const ordConsumoC = canal => (a, b) => {
  const g = i => (!dispEn(i, canal) ? 2 : (i.esOp || repVacio(i.m)) ? 1 : 0);
  if (g(a) !== g(b)) return g(a) - g(b);
  if (prio(a, b)) return prio(a, b);
  const t = tV(a.v) - tV(b.v); if (t) return t;
  // Recién salido de línea: misma fecha e ingresados al WMS el mismo día → el primero creado va primero
  // (el incompleto con la misma fecha se está modulando: no por eso va antes)
  const da = diaCarga(a), db = diaCarga(b);
  if (da && da === db) { const ca = tCargaMs(a.carga), cb = tCargaMs(b.carga); if (ca !== cb) return ca - cb; }
  const oa = ocupMod(a.m), ob = ocupMod(b.m);
  const ia = oa ? oa.usadas < oa.capTot : false, ib = ob ? ob.usadas < ob.capTot : false;
  if (ia !== ib) return ia ? -1 : 1;
  const ua = oa ? oa.usadas : 9999, ub = ob ? ob.usadas : 9999;
  if (ua !== ub) return ua - ub;
  return cmpMod(a, b);
};
const ordConsumo = ordConsumoC("");

// =====================================================================
// INICIO
// =====================================================================
// Resumen para el que entra al turno (desplegable: cada quien decide si lo ve)
function resumenTurno(box) {
  if (!box || !S.inv) return;
  const ab = abierto("ini", "res"), rec = S.turno && S.turno.recibido;
  const pend = repPend(), mods = typeof modulosActualizacion === "function" ? modulosActualizacion(S.inv) : [];
  const rojos = mods.filter(x => x.niv === "r").length, secs = mods.length ? seccionesActualizacion(mods).filter(s => s.viejo && s.niv !== "v") : [];
  const cortas = S.inv.filter(i => i.fis && i.disp && i.d >= 0 && i.d <= 45).length, venc = S.inv.filter(i => i.fis && i.d < 0).length;
  const item = (ic, txt, v, cls) => `<button type="button" class="rs-i ${cls || ""}" ${v ? `data-go="${v}"` : ""}><span class="rs-ic">${ic}</span><span>${txt}</span></button>`;
  box.innerHTML = `<section class="card plegable rs-card ${ab ? "abierto" : ""}"><div class="pl-cab" data-plegar="ini|res" role="button" tabindex="0" aria-expanded="${ab}">
      <h3 style="margin:0">📋 Resumen para tu turno ${pend.length ? `<span class="nav-n">${pend.length}</span>` : ""}</h3><span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo">
      ${rec ? `<div class="rs-rec"><div class="small muted">Recibes de</div><b>${h(rec.texto)}</b> · @${h(rec.cerradoPor)}${rec.cierre ? ` · ${h(fechaCorta(rec.cierre))}` : ""}
        ${rec.nota ? `<div class="rs-nota">📝 ${h(rec.nota)}</div>` : ""}${rec.notas && rec.notas.length ? `<ul class="rs-notas">${rec.notas.map(n => `<li>${h(n)}</li>`).join("")}</ul>` : ""}</div>` : ""}
      <div class="rs-g">
        ${item("📣", pend.length ? `<b>${pend.length}</b> reporte${pend.length > 1 ? "s" : ""} de módulos pendiente${pend.length > 1 ? "s" : ""}` : "Sin reportes de módulos pendientes", pend.length ? "repgen" : "", pend.length ? "warn" : "ok")}
        ${item("🕒", rojos ? `<b>${rojos}</b> módulos con más de 24 h sin actualizar${secs[0] ? ` · sigue <b>${h(nombreSeccion(secs[0].sec))}</b>` : ""}` : "Bodega actualizada en las últimas 24 h", "actualizacion", rojos ? "bad" : "ok")}
        ${item("⏳", `<b>${cortas}</b> ubicaciones disponibles vencen en 45 días o menos`, "fechas", cortas ? "warn" : "ok")}
        ${venc ? item("🛑", `<b>${venc}</b> ubicaciones vencidas`, "vencidos", "bad") : ""}
      </div></div></section>`;
  box.onclick = e => { const b = e.target.closest("[data-go]"); if (b) ir(b.dataset.go, b.dataset.go === "fechas" ? { dias: 45 } : {}); };
}
VISTAS.inicio = async (el, p, vigente) => {
  el.innerHTML = cab(`Hola, ${h(S.usuario ? S.usuario.nombre.split(" ")[0] : "")}`, "Resumen de la bodega y del turno") +
    `<div class="quick">${campoAuto("qq", "SKU, producto o módulo (ej: 3659, pony go, B12)")}</div>
     <div id="reI"></div><div id="ajI"></div><div id="pvI"></div><div id="tb"></div><div id="rsT"></div><div id="kp">${loader()}</div><h2>Validación del turno</h2><div id="vs">${loader()}</div>`;
  resumenTurno($("#rsT", el));
  avisoPocos($("#pvI", el));
  if (typeof avisoAjustes === "function") avisoAjustes($("#ajI", el));
  if (typeof avisoReaplicar === "function") avisoReaplicar($("#reI", el));
  autoSku($("#qq", el), c => ir("stock", { sku: c.sku }));
  $("#qq", el).addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.defaultPrevented) return;
    const q = e.target.value.trim(); if (!q) return;
    if (/^\d+$/.test(q)) ir("stock", { sku: q });
    else if (/^[a-z]{1,2}\d{0,3}$/i.test(q)) ir("modulo", { mod: q });
    else ir("producto", { q: q });
  });
  barraTurno($("#tb", el), true);
  api("webResumen").then(r => {
    if (!vigente()) return;
    const k = (n, l, v, cls) => `<button class="kpi ${cls || ""}" data-go="${v}"><span class="n">${fm(n)}</span><span class="l">${l}</span></button>`;
    $("#kp", el).innerHTML = `<div class="kpis">
      ${k(r.cVencidos, "Ubicaciones vencidas", "vencidos", r.cVencidos ? "bad" : "ok")}
      ${k(r.cRiesgo, "En riesgo (< 45 días)", "fechas|45", r.cRiesgo ? "warn" : "ok")}
      ${k(r.cBloq, "Ubicaciones bloqueadas", "bloqueados", r.cBloq ? "warn" : "ok")}
      ${k(r.cPocos, "SKUs bajo su mínimo", "pocos", r.cPocos ? "warn" : "ok")}
      ${k(r.cPrio, "Con prioridad FEFO", "prioridades")}
      ${k(r.cTpc, "Tapacódigos", "tpc")}
      ${k(r.mLimbo, "Registros en limbo", "limbo", r.mLimbo ? "warn" : "ok")}</div>`;
    $("#kp", el).onclick = e => { const b = e.target.closest("[data-go]"); if (!b) return; const [v, d] = b.dataset.go.split("|"); ir(v, d ? { dias: +d } : {}); };
  }).catch(e => { if (vigente()) $("#kp", el).innerHTML = errBox(e.red ? "Sin conexión." : e); });
  cargarVal().then(v => {
    if (!vigente()) return;
    if (!v.turno) { $("#vs", el).innerHTML = `<div class="card muted">No hay turno abierto.</div>`; return; }
    if (!v.productos.length) { $("#vs", el).innerHTML = `<div class="card">No hay productos en validación. <button class="link" data-go2="1">Ir a Validaciones →</button></div>`; }
    else $("#vs", el).innerHTML = `<div class="grid">${v.productos.map(p => `<div class="card vcard ${estadoVal(p)}"><div class="prod">${skuTxt(p.sku, p.producto)}</div><div class="disp"><span class="n">${fm(p.disponible)}</span><span class="l">disponibles de ${fm(p.inicial)}</span></div><div class="bar"><i style="width:${pctVal(p)}%"></i></div></div>`).join("")}</div>
      <div style="margin-top:10px"><button class="btn" data-go2="1">Abrir validaciones →</button></div>`;
    $("#vs", el).onclick = e => { if (e.target.closest("[data-go2]")) ir("validacion"); };
  }).catch(e => { if (vigente()) $("#vs", el).innerHTML = errBox(e); });
};

// =====================================================================
// STOCK POR SKU (buscar por SKU o por nombre, con autocompletado)
// =====================================================================
VISTAS.stock = async (el, p, vigente) => {
  const [inv] = await Promise.all([cargarInv(), cargarCat()]);
  if (!vigente()) return;
  let sku = p.sku || ls.get("ultSku", ""), filtro = canalAct() || "DISP", verKA = false;
  const ficha0 = sku && S.cat.find(c => c.sku === sku);
  el.innerHTML = cab("📡 Stock por SKU", "Existencias físicas en bodega, ordenadas por prioridad y vencimiento") +
    `<div class="st-busca">${barraBusqueda("sq", "SKU o nombre (ej: 3659 · pony go 2l)", ficha0 ? `${sku} · ${ficha0.prod}` : sku, "Consultar")}</div>` + `<div id="sCan">${canalBanner()}</div><div id="sr"></div>`;
  const inp = $("#sq", el);
  // Un solo cuadro: si escribe el SKU o el nombre, igual encuentra
  autoSku(inp, c => { sku = c.sku; ls.set("ultSku", sku); pintar(); });
  alLimpiar(inp, () => { sku = ""; ls.set("ultSku", ""); pintar(); });
  const pintar = () => {
    const r = $("#sr", el);
    if (!sku) { r.innerHTML = ""; return; }
    const ficha = S.cat.find(c => c.sku === sku);
    if (!ficha) { r.innerHTML = vacio("Este SKU no existe en la hoja Sku.", "❌"); return; }
    const fis = inv.filter(i => i.s === sku && i.fis);
    if (!fis.length) { r.innerHTML = `<div class="card" style="margin-bottom:12px"><div class="prod" style="font-weight:700;font-size:17px">${skuTxt(sku, ficha.prod)}</div></div>` + vacio("No hay existencias físicas.", "⚠️"); if (typeof vozStock === "function") vozStock(sku, ficha.prod, filtro); return; }
    const visibles = fis.filter(i => verKA || !i.esOp);
    const tot = visibles.filter(i => i.disp).reduce((a, i) => ({ e: a.e + i.e, c: a.c + i.c, u: a.u + i.u }), { e: 0, c: 0, u: 0 });
    // Lo marcado forzado también sale en «Disponible» y en su canal (con su etiqueta ⚠️ Forzado)
    const fz = (i, c) => typeof forzadoEn === "function" && forzadoEn(i, c);
    const lis = visibles.filter(i => (filtro === "DISP" ? i.disp || fz(i) : filtro === "ALL" ? true : cumpleCanal(i, filtro) || fz(i, filtro))).sort((a, b) => (filtro === "T2" && reempPrimero(a, b)) || ordConsumoC(filtro)(a, b));
    // Canal sin nada que cumpla: sí existe, pero no cumple; se muestra dónde está
    const esCanal = !!CANALES[filtro], noCumple = esCanal && !lis.length ? visibles.filter(i => i.disp).sort(ordConsumo) : [];
    const minC = esCanal ? Math.max(0, ...fis.map(i => +((i.min || {})[filtro]) || 0)) : 0;
    // Único módulo: el producto disponible está en un solo módulo de bodega (sin KA / PREV), igual que en Consumo
    const modsDisp = new Set(fis.filter(i => i.disp && !i.esOp).map(i => i.m)), unico = modsDisp.size === 1 ? [...modsDisp][0] : "";
    const segBtn = (f, t) => `<button data-f="${f}" class="${filtro === f ? "on" : ""}">${t}</button>`;
    $("#sCan", el).innerHTML = canalBanner(esCanal && minC ? `${h(CANALES[filtro])} pide ${minC} días para este producto` : "");
    r.innerHTML = `<div class="card st-card ${unico ? "unico" : ""}"><div class="prod">${skuTxt(sku, fis[0].p || ficha.prod)}${typeof botonVoz === "function" ? botonVoz() : ""}</div>${unico ? `<span class="pill unico-p">⚠️ Único módulo con este producto: ${h(unico)}</span>` : ""}
        <div class="st-tot">${qty(tot.e, tot.c, tot.u, fis[0].emp)}</div></div>
      <div class="lista-tools"><div class="seg" id="sf">${segBtn("DISP", "Disponible")}${segBtn("ALL", "Todos")}${segBtn("T1", "T1")}${segBtn("T2", "T2")}${segBtn("KA", "KA")}</div>
        <label class="toggle"><input type="checkbox" id="sk" ${verKA ? "checked" : ""}> Mostrar KA / PREV</label><span class="count">${fm(lis.length)} ubicaciones</span></div>
      ${LEYENDA}${avisoModulacion(sku)}${lis.length ? listaConsumoPrimero(lis, filtro, unico) : ""}${lis.length ? ""
        : noCumple.length ? `<div class="note warn no-cumple">⛔ <b>Sí hay este producto, pero no cumple los requisitos de ${h(CANALES[filtro])}</b>${minC ? ` (mínimo ${minC} días)` : ""}. Esto es lo que hay en bodega:</div><div class="grid">${noCumple.map(i => invCard(i, { producto: false, ocup: true, acomp: true, compacto: true })).join("")}</div>`
        : (fis.some(i => i.esOp) && !verKA ? vacio("Agotado en bodega general. Hay stock en KA / PREV: activa «Mostrar KA / PREV».", "⚠️") : vacio("Nada con este filtro.", "🔎"))}`;
    $("#sf", r).onclick = e => { const b = e.target.closest("button"); if (b) { filtro = b.dataset.f; pintar(); } };
    $("#sk", r).onchange = e => { verKA = e.target.checked; pintar(); };
    // 🔊 Módulo de consumo o de cuál debería salir (si la persona prendió la voz)
    if (typeof vozStock === "function") vozStock(sku, fis[0].p || ficha.prod, filtro);
  };
  const consultar = () => {
    const v = inp.value.trim();
    if (!v) { sku = ""; pintar(); return; }
    const m = v.match(/^(\d+)/);
    if (m) sku = m[1];
    else { const r = buscarCat(v, 1); if (r.length) { sku = r[0].sku; inp.value = `${sku} · ${r[0].prod}`; } }
    ls.set("ultSku", sku); pintar();
  };
  $("#sqB", el).onclick = consultar;
  inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.defaultPrevented) consultar(); });
  pintar();
};

// Stock por SKU: primero los módulos marcados en consumo (del canal escogido, o de cualquiera en
// Disponible / Todos), cada uno con su puesto FEFO; después los demás en orden FEFO con su número
function listaConsumoPrimero(lis, filtro, unico) {
  let n = 0;
  const conN = lis.map(i => ({ i, n: dispEn(i, filtro) && !i.esOp && !repVacio(i.m) ? ++n : 0 }));
  const canal = CANALES[filtro] ? filtro : "";
  const marcado = i => typeof marcasDe === "function" && marcasDe(i.s, i.m, i.v).some(x => !canal || x.canal === canal);
  const card = x => invCard(x.i, { producto: false, ocup: true, acomp: true, compacto: true, unico: x.i.m === unico && x.i.disp, fefo: x.n });
  const cons = conN.filter(x => marcado(x.i)), resto = conN.filter(x => !marcado(x.i));
  if (!cons.length) return `<div class="grid">${resto.map(card).join("")}</div>`;
  return `<h3 class="st-sec">🚚 En consumo${canal ? " para " + h(CANALES[canal]) : ""}</h3><div class="grid">${cons.map(card).join("")}</div>` +
    (resto.length ? `<h3 class="st-sec">📋 Los demás, en orden FEFO</h3><div class="grid">${resto.map(card).join("")}</div>` : "");
}
// Aviso: módulos llenándose con la misma fecha y ninguno marcado → ¿cuál se empezó primero?
function avisoModulacion(sku) {
  const vs = [...new Set((S.inv || []).filter(i => i.s === String(sku) && i.fis && i.disp && i.v).map(i => i.v))];
  return vs.map(v => {
    const md = enModulacion(sku, v); if (!md) return "";
    if (typeof marcasDe === "function" && md.mods.some(m => marcasDe(sku, m).length)) return "";
    const lt = (S.inv || []).find(i => i.s === String(sku) && i.m === md.primero && i.v === v);
    return `<div class="note warn st-modu">🏭 <b>Se están llenando ${h(md.mods.join(", "))}</b> con la misma fecha (${h(lt ? lt.vf : v)}), ingresados al WMS el mismo día.
      Sugerido para consumo: <b>${h(md.primero)}</b>, el primero que se creó en el WMS. ¿Es el que se empezó primero?
      ${typeof puedeMarcar === "function" && puedeMarcar() ? `<div class="row" style="margin-top:6px;gap:6px">${md.mods.map(m => `<button class="btn sm ${m === md.primero ? "primary" : ""}" data-marcar="${h(sku)}|${h(m)}|${h(v)}">🚚 Marcar ${h(m)}</button>`).join("")}</div>` : ""}</div>`;
  }).join("");
}

// =====================================================================
// INFORMACIÓN DE PRODUCTO (hoja Sku)
// =====================================================================
// La plancha va en cajas o bandejas, no en el empaque del producto (sixpacks / fourpacks)
const empDe = c => String((c && (c.empE || c.emp)) || "Cajas");
const planchaEt = c => `Plancha <small class="muted">(cajas o bandejas por plancha${/^(sixpacks|fourpacks)$/i.test(empDe(c)) ? `, no ${empDe(c).toLowerCase()}` : ""})</small>`;
const cantEstTxt = c => c.cantEst ? `${c.cantEst} ${empDe(c).toLowerCase()}` : "";
function fichaHtml(c, conStock) {
  const cajas = conStock ? (S.inv || []).filter(i => i.s === c.sku && i.fis && i.disp).reduce((a, i) => a + i.c, 0) : null;
  return `<article class="card"><div style="font-weight:700;font-size:15.5px">${skuTxt(c.sku, c.prod)}</div>
    <div class="ficha"><span>Cubicaje</span><b>${h(c.cub || "N/A")}</b><span>Piso</span><b>${h(c.piso || "N/A")}</b><span>${planchaEt(c)}</span><b>${h(c.plancha || "N/A")}</b>
    <span>Cant x estiba</span><b>${h(cantEstTxt(c) || "N/A")}</b><span>Presentación</span><b>${h(c.pres || "N/A")}</b></div>
    ${conStock ? `<div class="row sb" style="margin-top:10px"><span class="small muted">Disponible WMS: <b>${fm(cajas)}</b> cajas</span><button class="btn sm" data-sku="${h(c.sku)}">Ver stock →</button></div>` : ""}</article>`;
}
// Producto en una fila desplegable (colores intercalados): cerrada muestra SKU, nombre, presentación y lo disponible
function filaProducto(c, opts) {
  opts = opts || {};
  const cajas = (S.inv || []).filter(i => i.s === c.sku && i.fis && i.disp).reduce((a, i) => a + i.c, 0);
  const ab = abierto(opts.grupo || "pf", c.sku);
  const v = x => x === null || x === undefined || x === "" ? `<span class="muted">—</span>` : h(x);
  const campos = [["Presentación", c.pres], ["Cubicaje", c.cub], ["Piso", c.piso], [planchaEt(c), c.plancha], ["Cant x estiba", cantEstTxt(c)]]
    .concat(opts.todo ? [["Empaque", c.empE || c.emp], ["Factor cajas", c.fac], ["Est. por cara", c.estCara], ["Vida útil (días)", c.vida], ["Mínimo (pocos)", c.minimo], ["Días T1", c.t1], ["Días T2", c.t2], ["Días KA", c.ka], ["Canales de salida", canalTxt(c.sku)], ["Contexto", c.ctx]] : [])
    .concat(opts.revisar ? [["✓ Revisado", c.rev || "Sin revisar"]] : []);
  // ✓ Revisado (hoja Sku): el chulito se marca cuando ya se actualizó toda la información del producto
  const chu = opts.revisar ? `<button type="button" class="chu ${c.rev ? "on" : ""}" data-rev="${h(c.sku)}" aria-pressed="${c.rev ? "true" : "false"}" title="${c.rev ? `Revisado: ${h(c.rev)} (toca para quitarlo)` : "Marcar como revisado: ya está actualizada toda su información"}" aria-label="${c.rev ? "Revisado" : "Marcar como revisado"}">✓</button>` : "";
  return `<article class="pf plegable ${ab ? "abierto" : ""} ${opts.revisar && c.rev ? "rev" : ""}"><div class="pl-cab" data-plegar="${opts.grupo || "pf"}|${h(c.sku)}" role="button" tabindex="0" aria-expanded="${ab}">
      ${chu}<div class="pf-t"><div class="pf-n">${skuTxt(c.sku, c.prod)}</div><div class="pf-s">${c.pres ? `<span>${h(c.pres)}</span>` : ""}${opts.todo ? "" : `<span>Disponible <b>${fm(cajas)}</b> cj</span>`}</div></div>
      <span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo"><div class="pf-campos">${campos.map(([t, x]) => `<div><span>${t}</span><b>${v(x)}</b></div>`).join("")}</div>
      <div class="pf-acc">${opts.todo ? "" : `<button class="btn sm" data-sku="${h(c.sku)}">📡 Ver stock</button>`}${opts.editar ? `<button class="btn sm" data-ed="${h(c.sku)}">✎ Editar</button>` : ""}${opts.borrar ? `<button class="btn sm del" data-bo="${h(c.sku)}" title="Borrar" aria-label="Borrar">${ICO_DEL}</button>` : ""}</div></div></article>`;
}
// Toda la información de un producto (al escogerlo de la lista). El stock se ve en «Ver stock»;
// aquí solo se avisa en rojo si no hay existencias físicas en bodega.
function detalleProducto(c) {
  const v = x => x === null || x === undefined || x === "" ? `<span class="muted">—</span>` : h(x);
  const fis = (S.inv || []).filter(i => i.s === c.sku && i.fis);
  const g = (tit, campos) => `<div class="dp-g"><div class="dp-gt">${tit}</div><div class="pf-campos dp-campos">${campos.map(([t2, x, cls]) => `<div class="${cls || ""}"><span>${t2}</span><b>${v(x)}</b></div>`).join("")}</div></div>`;
  return `<article class="card dp-card">
    <div class="dp-cab"><div><div class="dp-n">${skuTxt(c.sku, c.prod)}${typeof botonVoz === "function" ? botonVoz() : ""}</div>${c.pres ? `<div class="sub">${h(c.pres)}</div>` : ""}</div>
      <div class="dp-acc"><button class="btn sm primary" data-sku="${h(c.sku)}">📡 Ver stock</button>${puede("administrador") ? `<button class="btn sm" data-ed="${h(c.sku)}">✎ Editar</button>` : ""}</div></div>
    ${fis.length ? "" : `<div class="note bad dp-sin">Sin existencias físicas en bodega.</div>`}
    ${g("📦 Estiba y presentación", [["Cant x estiba", cantEstTxt(c), "dp-est"], ["Presentación", c.pres], ["Empaque", empDe(c)], ["Unidades por caja", c.fac], ["Cubicaje", c.cub], ["Piso", c.piso], [planchaEt(c), c.plancha], ["Est. por cara", c.estCara]])}
    ${g("🚦 Reglas", [["Vida útil", c.vida ? c.vida + " días" : ""], ["Mínimo (pocos)", c.minimo || "10 (general)"], ["Días T1", c.t1], ["Días T2", c.t2], ["Días KA", c.ka], ["Sale por", canalTxt(c.sku, canalMins(c.sku))], ["Contexto", c.ctx]])}
  </article>`;
}
VISTAS.producto = async (el, p, vigente) => {
  await Promise.all([cargarCat(), cargarInv().catch(() => null)]);
  if (!vigente()) return;
  let sku = p.sku || ls.get("ultProd", "");
  const c0 = sku && S.cat.find(c => c.sku === sku);
  el.innerHTML = cab("🔍 Información de producto", "Escribe el nombre o el SKU y escoge el producto de la lista.") +
    barraBusqueda("bq", "SKU o nombre (ej: pony go 2l · 3659)", c0 ? `${c0.sku} · ${c0.prod}` : "", "Buscar") + `<div id="br"></div>`;
  const inp = $("#bq", el);
  const pintar = () => {
    const c = sku && S.cat.find(x => x.sku === sku);
    if (c && typeof vozProducto === "function") vozProducto(c);
    $("#br", el).innerHTML = c ? detalleProducto(c) : (sku ? vacio("Ese producto ya no está en la hoja Sku.", "❌") : `<div class="muted small dp-ayuda">👆 Escribe y escoge un producto de la lista para ver toda su información.</div>`);
  };
  const escoger = c => { sku = c.sku; ls.set("ultProd", sku); inp.value = `${c.sku} · ${c.prod}`; pintar(); };
  autoSku(inp, escoger, { max: 30 });
  alLimpiar(inp, () => { sku = ""; ls.set("ultProd", ""); pintar(); });
  // «Buscar» o Enter sin escoger: el que más se parece
  const buscar = () => { const q = inp.value.trim(); if (!q) return; const m = q.match(/^(\d+)\s*(·|$)/); const c = m ? S.cat.find(x => x.sku === m[1]) : buscarCat(q, 1)[0]; if (c) escoger(c); else { sku = ""; $("#br", el).innerHTML = vacio("No se encontró ningún producto.", "❌"); } };
  $("#bqB", el).onclick = buscar;
  inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.defaultPrevented) buscar(); });
  $("#br", el).onclick = e => {
    const b = e.target.closest("[data-sku]"); if (b) return ir("stock", { sku: b.dataset.sku });
    const ed = e.target.closest("[data-ed]"); if (ed) modalSku(S.cat.find(x => x.sku === ed.dataset.ed), pintar);
  };
  pintar();
  if (p.q && !p.sku) { inp.value = p.q; buscar(); }
};

// =====================================================================
// BÚSQUEDA GRUPAL
// =====================================================================
VISTAS.grupo = async (el, p, vigente) => {
  const [inv] = await Promise.all([cargarInv(), cargarCat()]);
  if (!vigente()) return;
  let filtro = canalAct() || "DISP", verKA = false;
  el.innerHTML = cab("📦 Búsqueda grupal", "Varios SKUs a la vez: las 2 mejores ubicaciones de cada uno") +
    barraBusqueda("gq", "SKUs o nombres: 2222 3810, pony go 2l, aguila lata", ls.get("ultGrupo", ""), "Buscar", "Varios productos: SKUs separados por espacio; nombres separados por coma") + `<div id="gr"></div>`;
  // Cada parte separada por coma: números = SKUs; texto = el producto que más se parece
  const leer = t => String(t || "").split(/[,;\n]+/).map(x => x.trim()).filter(x => x).flatMap(x => /^[\d\s]+$/.test(x) ? x.match(/\d+/g) : [(buscarCat(x.replace(/^\d+\s*·\s*/, ""), 1)[0] || { sku: (x.match(/^(\d+)/) || [])[1] }).sku]).filter(x => x);
  const pintar = () => {
    const skus = leer($("#gq", el).value).filter((v, k, a) => a.indexOf(v) === k);
    ls.set("ultGrupo", $("#gq", el).value.trim());
    if (!skus.length) { $("#gr", el).innerHTML = ""; return; }
    const segBtn = (f, t) => `<button data-f="${f}" class="${filtro === f ? "on" : ""}">${t}</button>`;
    let html = canalBanner() + `<div class="lista-tools"><div class="seg" id="gf">${segBtn("DISP", "Disponible")}${segBtn("ALL", "Todos")}${segBtn("T1", "T1")}${segBtn("T2", "T2")}${segBtn("KA", "KA")}</div><label class="toggle"><input type="checkbox" id="gk" ${verKA ? "checked" : ""}> Mostrar KA / PREV</label></div>${LEYENDA}`;
    skus.forEach(s => {
      const f = S.cat.find(c => c.sku === s);
      if (!f) { html += `<h2>❌ <span class="sku">${h(s)}</span></h2><div class="note">No existe en la hoja Sku.</div>`; return; }
      const fis = inv.filter(i => i.s === s && i.fis);
      html += `<h2>${skuTxt(s, fis[0] ? fis[0].p : f.prod)}</h2>`;
      if (!fis.length) { html += `<div class="note">Sin existencias físicas registradas en bodega.</div>`; return; }
      const lis = fis.filter(i => verKA || !i.esOp).filter(i => filtro === "ALL" ? true : filtro === "DISP" ? i.disp : cumpleCanal(i, filtro)).sort((a, b) => (filtro === "T2" && reempPrimero(a, b)) || ordConsumo(a, b));
      if (!lis.length) {
        const otros = CANALES[filtro] ? fis.filter(i => (verKA || !i.esOp) && i.disp).sort(ordConsumo) : [];
        if (otros.length) { html += `<div class="note warn no-cumple">⛔ Sí hay, pero no cumple los requisitos de <b>${h(CANALES[filtro])}</b>${otros[0].min && otros[0].min[filtro] ? ` (mínimo ${h(otros[0].min[filtro])} días)` : ""}. Dónde está:</div><div class="grid">${otros.slice(0, 2).map(i => invCard(i, { producto: false })).join("")}</div>${otros.length > 2 ? `<div class="small muted" style="margin-top:6px">+${otros.length - 2} ubicaciones más · <button class="link" data-sku="${h(s)}">ver todas</button></div>` : ""}`; return; }
        html += `<div class="note">${fis.some(i => i.esOp) && !verKA ? "Agotado en pasillos generales (disponible en KA / PREV)." : "Filtrado u oculto por canal."}</div>`; return; }
      html += `<div class="grid">${lis.slice(0, 2).map(i => invCard(i, { producto: false })).join("")}</div>`;
      if (lis.length > 2) html += `<div class="small muted" style="margin-top:6px">+${lis.length - 2} ubicaciones más · <button class="link" data-sku="${h(s)}">ver todas</button></div>`;
    });
    $("#gr", el).innerHTML = html;
    $("#gf", el).onclick = e => { const b = e.target.closest("button"); if (b) { filtro = b.dataset.f; pintar(); } };
    $("#gk", el).onchange = e => { verKA = e.target.checked; pintar(); };
  };
  $("#gr", el).addEventListener("click", e => { const b = e.target.closest("[data-sku]"); if (b) ir("stock", { sku: b.dataset.sku }); });
  $("#gqB", el).onclick = pintar; $("#gq", el).onkeydown = e => { if (e.key === "Enter") pintar(); };
  alLimpiar($("#gq", el), () => { ls.set("ultGrupo", ""); $("#gr", el).innerHTML = ""; });
  pintar();
};

// =====================================================================
// POR MÓDULO
// =====================================================================
function limpiarMod(q) {
  const s = String(q || "").trim().toUpperCase().replace(/\s+/g, " ");
  let x = s.match(/^F\s*AUX\s*(\d+)$/); if (x) return "H" + (+x[1]);
  x = s.match(/^CARPA\s*M\s*(\d+)$/); if (x) return "M" + (+x[1]);
  return s;
}
VISTAS.modulo = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  const q = limpiarMod(p.mod || ls.get("ultMod", ""));
  el.innerHTML = cab("📍 Por módulo", "Una letra para todo el pasillo (B = B1, B2…) o el módulo exacto (B12, KA3, M4, H2)") +
    barraBusqueda("mq", "Módulo o pasillo (ej: B o B12)", q, "Ver") + `<div id="mr"></div>`;
  const ver = () => { const v = $("#mq", el).value.trim(); ls.set("ultMod", v); ir("modulo", { mod: v }); };
  $("#mqB", el).onclick = ver;
  autoModulo($("#mq", el), modulosConProducto(inv), x => { ls.set("ultMod", x.m); ir("modulo", { mod: x.m }); }, { primero: false, dejar: true, alEnter: ver });
  alLimpiar($("#mq", el), () => { ls.set("ultMod", ""); $("#mr", el).innerHTML = ""; });
  if (!q) { $("#mr", el).innerHTML = ""; return; }
  const esPasillo = q.length <= 2 && !/\d/.test(q);
  const re = new RegExp("^" + q.replace(/[^A-Z]/g, "") + "\\d+$");
  const cn = canalAct();
  const todos = inv.filter(i => i.fis && (esPasillo ? re.test(i.m) : i.m === q)).sort((a, b) => (cn === "T2" && reempPrimero(a, b)) || ordPrioModD(a, b));
  // Pasillo con canal encendido: solo lo que cumple (lo demás, si se pide)
  const nNo = cn && esPasillo ? todos.filter(i => !cumpleCanal(i)).length : 0;
  const lis = nNo && !p.todo ? todos.filter(i => cumpleCanal(i)) : todos;
  let arriba = canalBanner(nNo ? (p.todo ? `<button class="link" data-solo-canal>ver solo lo que cumple</button>` : `<button class="link" data-todo-canal>ver también ${nNo} que no cumple${nNo > 1 ? "n" : ""}</button>`) : "");
  if (!esPasillo && S.ocup[q]) {
    const o = S.ocup[q];
    arriba = `<div class="card" style="margin-bottom:12px"><b>Ocupación:</b> ${fm(o.usadas)} / ${fm(o.capTot)} estibas (${o.caras} caras × ${o.porCara}) · ${o.libres <= 0 ? `<span class="pill bad">MÓDULO LLENO</span>` : `<span class="pill ok">Faltan ${fm(o.libres)} estibas</span>`}</div>`;
  }
  if (!esPasillo) arriba += `<div class="rep-atajos">${typeof botonVoz === "function" ? botonVoz() : ""}${lis.length && !repVacio(q) ? `<button class="btn sm" data-rep="repvacio">⬜ Reportar ${h(q)} vacío</button>` : ""}<button class="btn sm" data-rep="repconflicto">⚠️ Reportar conflicto en ${h(q)}</button></div>`;
  el.onclick = e => { const b = e.target.closest("[data-rep]"); if (b) return ir(b.dataset.rep, { m: q });
    if (e.target.closest("[data-todo-canal]")) return ir("modulo", { mod: q, todo: 1 });
    if (e.target.closest("[data-solo-canal]")) return ir("modulo", { mod: q }); };
  const r = $("#mr", el);
  // 🔊 Un módulo exacto: si está en consumo, o cuál es el de consumo / de cuál debería salir
  const voz = () => { if (!esPasillo && typeof vozModulo === "function") vozModulo(q, lis); };
  if (!lis.length) { r.innerHTML = arriba + (todos.length ? vacio(`Nada en ${q} cumple ${CANALES[cn]}.`, "⛔") : moduloVacioHtml(q)); voz(); return; }
  r.innerHTML = "<div></div>";
  listaInv(r.firstChild, { titulo: `Inventario en ${h(q)}`, arriba, items: lis });
  voz();
};

// Módulo sin producto: por qué está vacío (a mano sin WMS, reportado o según el WMS) y botón para añadir
function moduloVacioHtml(q) {
  const aj = typeof ajustesDe === "function" ? ajustesDe("", q).filter(x => x.fijar === 0 || x.tipo === "SACAR" || x.reemp) : [];
  const rp = repDe(q).v;
  const existe = (S.inv || []).some(i => i.m === q) || !!(S.ocup || {})[q];
  let motivo;
  if (aj.length) motivo = `Quedó vacío <b>a mano, sin WMS</b>: ${aj.map(x => `${h(queAj(x).replace(/^\S+ /, "").toLowerCase())} ${x.sku ? h(x.sku) : ""} · @${h(x.por)} ${h(fechaCorta(x.en))}`).join(" · ")}.`;
  else if (existe) motivo = `Está vacío <b>según el WMS</b> (última sincronización${S.sync && S.sync.bot ? `: ${h(S.sync.bot)}` : ""}).`;
  else motivo = `No aparece en el WMS: revisa el nombre. Si es un módulo real, igual puedes guardar producto aquí.`;
  return `<div class="card mod-vacio"><div class="mv-t">📭 <b>${h(q)}</b> sin producto</div><p class="small" style="margin:6px 0 0">${motivo}${rp ? ` <span class="tag t-rv">🟠 Reportado vacío por ${h(rp.por)}</span>` : ""}</p>
    ${puede("validador") ? `<div style="margin-top:10px"><button class="btn sm" data-ir-act="${h(q)}">✍️ Actualizar en «Actualizar módulos»</button></div>` : ""}</div>`;
}

// =====================================================================
// ZONAS, CARPA, BARRILES, RETORNABLES, FECHA
// =====================================================================
VISTAS.pk = el => vistaFiltro(el, { titulo: "🛒 Picking / Preventa", sub: "Módulos PREV y ubicaciones de picking", filtro: i => i.esPK, orden: ordPrioModD, vacio: "Zona PK sin existencias." });
VISTAS.ka = el => vistaFiltro(el, { titulo: "🏬 KA (grandes superficies)", sub: "Módulos KA", filtro: i => i.esKA, orden: ordPrioModD, vacio: "Zona KA sin existencias." });

VISTAS.carpa = async (el, p, vigente) => {
  const lis = await api("webCarpa");
  if (!vigente()) return;
  const con = lis.filter(x => !x.vacio).length;
  el.innerHTML = cab("⛺ Carpa (M1 a M15)", `${con} módulos con producto · ${lis.length - con} vacíos`, botonesPDF("CARPA", "PDF carpa")) + LEYENDA +
    `<div class="carpa-grid">${lis.map(x => `<button class="carpa-t ${x.vacio ? "vacio" : "v-" + h(x.vida)}" data-m="${h(x.m)}">
      <div class="row sb"><span class="m">${h(x.m)}</span>${x.vacio ? `<span class="pill">Vacío</span>` : (x.bloq ? `<span class="pill bad">BLOQ</span>` : "")}</div>
      ${x.ocup ? `<div class="sub">${fm(x.ocup.usadas)} / ${fm(x.ocup.capTot)} estibas</div>` : ""}
      ${x.items.slice(0, 3).map(i => `<div class="l"><span class="sku">${h(i.s)}</span> ${h(i.p)}<br><span class="muted">${fm(i.e)} Estibas · ${fm(i.c)} Cajas · ${i.d === 9999 ? "sin fecha" : i.d + " d"}</span></div>`).join("")}
      ${x.items.length > 3 ? `<div class="sub">+${x.items.length - 3} más</div>` : ""}</button>`).join("")}</div>`;
  el.onclick = e => {
    const b = e.target.closest(".carpa-t"); if (!b) return;
    const x = lis.find(y => y.m === b.dataset.m); if (!x || x.vacio) return;
    abrirModal(`<h3>⛺ Módulo ${h(x.m)}</h3>${x.ocup ? `<p class="muted small">Ocupación ${fm(x.ocup.usadas)} / ${fm(x.ocup.capTot)} estibas</p>` : ""}<div class="grid">${x.items.map(i => invCard(Object.assign({ emp: "Cajas", fis: true }, i), { canales: false, carpa: false })).join("")}</div><div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`, { wide: true });
  };
};

VISTAS.barriles = async (el, p, vigente) => {
  const b = await api("webBarriles");
  if (!vigente()) return;
  el.innerHTML = cab("🛢️ Barriles", "Módulo BARRILES en orden FEFO (primero lo que vence antes)", botonesPDF("BARRILES", "PDF barriles")) +
    (b.lotes.length ? `<table class="tabla resp" style="margin-bottom:16px"><thead><tr><th>SKU</th><th>Producto</th><th class="num">Unidades</th><th>Lotes</th><th>Vence primero</th></tr></thead><tbody>${b.resumen.map(r => `<tr><td data-l="SKU" class="sku">${h(r.s)}</td><td data-l="Producto">${h(r.p)}</td><td data-l="Unidades" class="num"><b>${fm(r.u)}</b></td><td data-l="Lotes">${r.lotes}</td><td data-l="Vence">${h(r.vf)}${r.dMin !== 9999 ? ` (${r.dMin} d)` : ""}</td></tr>`).join("")}</tbody></table>
      ${LEYENDA}<div class="grid">${(() => { let n = 0; return b.lotes.map(i => invCard(Object.assign({ emp: "Cajas", fis: true }, i), { canales: false, fefo: repVacio(i.m) ? 0 : ++n })).join(""); })()}</div>` : vacio("No hay producto en el módulo BARRILES.", "🛢️"));
};

VISTAS.retornables = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  let filtro = ls.get("retFiltro", "DISP");
  el.innerHTML = cab("🍾 Retornables", "Bodega general, top 2 FEFO por producto (sin KA / PREV). Lo que tiene prioridad siempre va primero.", botonesPDF("RETORNABLE", "PDF retornables")) +
    `<div class="lista-tools"><div class="seg" id="rf"><button data-f="DISP">Disponible</button><button data-f="BLOQ">Bloqueado</button><button data-f="ALL">Todos</button></div><span class="count" id="rc"></span></div>${LEYENDA}<div id="rr"></div>`;
  const pintar = () => {
    $$("#rf button", el).forEach(b => b.classList.toggle("on", b.dataset.f === filtro));
    const gr = {};
    inv.forEach(i => { if (i.fis && !i.esOp && i.ret && (filtro === "ALL" || (filtro === "DISP" ? i.disp : !i.disp))) (gr[i.s] = gr[i.s] || { p: i.p, s: i.s, u: [] }).u.push(i); });
    const lG = Object.values(gr).map(g => { g.u.sort((a, b) => (repVacio(a.m) ? 1 : 0) - (repVacio(b.m) ? 1 : 0) || ordPrioVence(a, b)); g.prio = g.u.some(x => x.prio); return g; }).sort((a, b) => prio(a, b) || cmpSku(a, b));
    $("#rc", el).textContent = `${lG.length} productos`;
    $("#rr", el).innerHTML = lG.length ? lG.map(g => `<h2>${skuTxt(g.s, g.p)}${g.prio ? ` <span class="tag t-prio">🚨 Prioridad</span>` : ""}</h2><div class="grid">${g.u.slice(0, 2).map((i, k) => invCard(i, { producto: false, fefo: i.disp && !repVacio(i.m) ? k + 1 : 0 })).join("")}</div>`).join("")
      : vacio(filtro === "BLOQ" ? "No hay retornables bloqueados." : "No hay retornables en almacenamiento general.");
  };
  $("#rf", el).onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; filtro = b.dataset.f; ls.set("retFiltro", filtro); pintar(); };
  pintar();
};

VISTAS.fecha = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  const f = p.f || ls.get("ultFecha", "");
  el.innerHTML = cab("📅 Fecha exacta", "Todo el inventario que vence en una fecha") +
    `<div class="form-row"><label class="field" style="max-width:260px"><span>Fecha de vencimiento</span><input type="date" id="fq" value="${h(f)}"></label><button class="btn primary" id="fb">Buscar</button></div><div id="fr"></div>`;
  const ver = () => { const v = $("#fq", el).value; ls.set("ultFecha", v); ir("fecha", { f: v }); };
  $("#fb", el).onclick = ver; $("#fq", el).onchange = ver;
  if (!f) { $("#fr", el).innerHTML = `<div class="note">Escoge una fecha.</div>`; return; }
  const lis = inv.filter(i => i.fis && i.v === f).sort((a, b) => prio(a, b) || cmpSku(a, b));
  if (!lis.length) { $("#fr", el).innerHTML = vacio(`No hay inventario físico que venza el ${fechaDMY(f)}.`, "📭"); return; }
  const r = $("#fr", el); r.innerHTML = "<div></div>";
  listaInv(r.firstChild, { titulo: `Vence el ${h(fechaDMY(f))}`, items: lis });
};

// =====================================================================
// CALIDAD
// =====================================================================
VISTAS.vencidos = el => vistaFiltro(el, { titulo: "🛑 Vencidos", sub: "Ubicaciones con producto vencido", filtro: i => i.d < 0, orden: ordPrioD, vacio: "Bodega libre de productos vencidos." });
// Fechas cortas: disponibles (quizás aún en bodega sin identificar) o bloqueadas (ya identificadas, en carpa esperando vencer)
const FC_EST = {
  DISP: { t: "✅ Disponibles", nota: "Fecha corta <b>disponible</b>: puede estar todavía en bodega <b>sin identificar</b>. Revisa, muévela a carpa y bloquéala.", vacio: "No hay fechas cortas disponibles en ese plazo." },
  BLOQ: { t: "❌ Bloqueadas", nota: "Fecha corta <b>bloqueada</b>: ya está identificada (normalmente en carpa), a la espera de vencer para darla de baja.", vacio: "No hay fechas cortas bloqueadas en ese plazo." },
  ALL: { t: "Todas", nota: "", vacio: "Cero resultados en ese plazo." }
};
VISTAS.fechas = async (el, p, vigente) => {
  const dias = p.dias || +ls.get("ultDias", 60) || 60;
  const est = FC_EST[p.est] ? p.est : (FC_EST[ls.get("fcEst", "DISP")] ? ls.get("fcEst", "DISP") : "DISP");
  const inv = await cargarInv();
  if (!vigente()) return;
  // Los barriles casi siempre están en fecha corta: ocultos por defecto, con un switch para verlos
  const verBarr = ls.get("fcBarr", "0") === "1";
  const esBarril = i => i.m === "BARRILES" || i.emp === "Barriles";
  const todos = inv.filter(i => i.fis && i.d >= 0 && i.d <= dias);
  const nBarr = todos.filter(esBarril).length;
  const enPlazo = verBarr ? todos : todos.filter(i => !esBarril(i));
  const n = { DISP: enPlazo.filter(i => i.disp).length, BLOQ: enPlazo.filter(i => !i.disp).length, ALL: enPlazo.length };
  listaInv(el, {
    titulo: `⏳ Fechas cortas (≤ ${dias} días)`, sub: "Producto que vence dentro del plazo indicado",
    tools: `<label class="field" style="width:130px"><span>Días</span><input type="number" min="1" id="fd" value="${dias}"></label><button class="btn" id="fdb" style="align-self:flex-end">Aplicar</button>`,
    arriba: `<div class="lista-tools"><div class="seg" id="fe">${Object.keys(FC_EST).map(k => `<button data-f="${k}" class="${k === est ? "on" : ""}">${FC_EST[k].t} <span class="sec-n">${n[k]}</span></button>`).join("")}</div>
      <label class="sw-fila ac-modo fc-barr" title="Los barriles casi siempre están en fecha corta; por eso se ocultan"><span><b>🛢️ Mostrar barriles</b>${!verBarr && nBarr ? ` <span class="small muted">(${nBarr} ocultos)</span>` : ""}</span><span class="sw"><input type="checkbox" id="fcB" ${verBarr ? "checked" : ""}><i></i></span></label></div>${FC_EST[est].nota ? `<div class="note small ayuda" style="margin:6px 0 10px">${FC_EST[est].nota}</div>` : ""}`,
    items: enPlazo.filter(i => est === "ALL" || (est === "DISP" ? i.disp : !i.disp)).sort(ordPrioD), vacio: FC_EST[est].vacio,
    alMontar: e2 => {
      const ap = () => { const v = parseInt($("#fd", e2).value, 10) || 60; ls.set("ultDias", v); ir("fechas", { dias: v, est: est }); };
      $("#fdb", e2).onclick = ap; $("#fd", e2).onkeydown = ev => { if (ev.key === "Enter") ap(); };
      $("#fcB", e2).onchange = ev => { ls.set("fcBarr", ev.target.checked ? "1" : "0"); ir("fechas", { dias: dias, est: est }); };
      $("#fe", e2).onclick = ev => { const b = ev.target.closest("[data-f]"); if (!b) return; ls.set("fcEst", b.dataset.f); ir("fechas", { dias: dias, est: b.dataset.f }); };
    }
  });
};
VISTAS.bloqueados = el => vistaFiltro(el, { titulo: "❌ Bloqueados", sub: "Ubicaciones con estado distinto a DISPONIBLE", filtro: i => !i.disp, orden: ordPrioModD, vacio: "No hay productos bloqueados." });
VISTAS.candados = el => vistaFiltro(el, { titulo: "🔒 Candados / bloqueos", sub: "Código de candado u observación de cada bloqueo", filtro: i => !i.disp, orden: ordPrioModD, vacio: "No hay productos bloqueados.", card: i => ({ extra: `🔑 <b>${h(i.cand || i.obs || "Sin candado registrado")}</b>` }) });
VISTAS.prioridades = el => vistaFiltro(el, { titulo: "🚨 Con prioridad", sub: "Observación con «prioridad» en el WMS", filtro: i => i.prio, orden: ordPrioD, vacio: "Sin prioridades activas." });
VISTAS.tpc = el => vistaFiltro(el, { titulo: "🏷️ Tapacódigos en bodega", tools: botonesPDF("TPC", "PDF tapacódigos"), filtro: i => i.tpc, orden: ordPrioD, vacio: "Sin tapacódigos activos." });
VISTAS.reempaque = el => vistaFiltro(el, { titulo: "📦 Reempaques en bodega", filtro: i => i.reemp, orden: ordPrioD, vacio: "Sin reempaques activos." });

async function vistaAvanzado(el, tipo, vigente) {
  const lis = await api("webAvanzados", tipo);
  if (!vigente()) return;
  const t = tipo === "MERMA" ? { titulo: "📉 Merma", sub: "Bloqueado y a menos de 30 días de vencer" } : { titulo: "⚠️ Mal ubicados", sub: "Producto en KA o Picking/Preventa que no cumple los días mínimos del canal" };
  listaInv(el, Object.assign(t, { items: lis.map(i => Object.assign({ emp: "Cajas" }, i)), vacio: "Zonas limpias. Cero infracciones.", card: i => ({ canales: false, extra: `📌 ${h(i.sT)}${i.sug ? `<br>💡 <b>${h(i.sug)}</b>` : ""}` }) }));
}
VISTAS.malubicados = (el, p, v) => vistaAvanzado(el, "MALUBICADOS", v);
VISTAS.merma = (el, p, v) => vistaAvanzado(el, "MERMA", v);

VISTAS.mezclados = async (el, p, vigente) => {
  const lis = await api("webMezclados");
  if (!vigente()) return;
  el.innerHTML = cab("🔀 Módulos con 2 o más SKUs", "Pasillos A a J (sin H, PREV ni KA). Posible error de ubicación en el WMS") +
    (lis.length ? `${LEYENDA}${lis.map(g => `<h2>${h(g.m)} <span class="muted small">${g.skus.length} SKUs</span></h2>
    <div class="mini-list">${g.skus.map(x => `<div class="mini v-${h(x.vida)}">${skuTxt(x.s, x.p)} · ${qty(x.e, x.c, x.u)} · vence ${h(x.vf)} (${x.d === 9999 ? "sin fecha" : x.d + " d"})${x.disp ? "" : ` · <b style="color:var(--bad)">❌ ${h(x.est)}</b>`}</div>`).join("")}</div>`).join("")}` : vacio("Ningún módulo de los pasillos A a J tiene dos productos distintos."));
};

VISTAS.infiltrados = async (el, p, vigente) => {
  const r = await api("webInfiltrados");
  if (!vigente()) return;
  el.innerHTML = cab("👻 Infiltrados y fantasmas", "Diferencias entre el WMS y la hoja Sku") +
    `<h2>❌ Faltan en la hoja Sku (físicos en el WMS) · ${r.infWMS.length}</h2>` +
    (r.infWMS.length ? `${LEYENDA}<div class="grid">${r.infWMS.map(i => invCard(Object.assign({ emp: "Cajas" }, i), { canales: false })).join("")}</div>` : vacio("Todos los productos del WMS están en la hoja Sku.")) +
    `<h2>🌫️ Fantasmas (en la hoja Sku, 0 en el WMS) · ${r.fantasmas.length}</h2>` +
    (r.fantasmas.length ? `<table class="tabla resp"><thead><tr><th>SKU</th><th>Producto</th></tr></thead><tbody>${r.fantasmas.map(f => `<tr><td data-l="SKU" class="sku">${h(f.s)}</td><td data-l="Producto">${h(f.p)}</td></tr>`).join("")}</tbody></table>` : vacio("Sin fantasmas."));
};

// =====================================================================
// GESTIÓN
// =====================================================================
VISTAS.resumen = async (el, p, vigente) => {
  const [r, inv] = await Promise.all([api("webResumen"), cargarInv()]);
  if (!vigente()) return;
  const bloq = inv.filter(i => i.fis && !i.disp).sort(cmpMod);
  const fila = (l, n, v) => `<tr><td data-l="Indicador">${l}</td><td data-l="Valor" class="num"><b>${fm(n)}</b></td><td class="acc">${v ? `<button class="btn sm" data-go="${v}">Ver</button>` : ""}</td></tr>`;
  el.innerHTML = cab("📊 Resumen gerencial", "Estado general, alertas de calidad y etiquetas activas", [["Prioridad", botonesPDF("INFORME", "Informe de prioridad (todos los productos)")], ["En riesgo", botonesPDF("INFORME", "Solo en riesgo (≤ 45 días)", "riesgo")], ["Resumen", botonesPDF("RESUMEN", "PDF resumen (5 págs)")]].map(([t, b]) => `<div class="pdf-grupo"><span>${t}</span>${b}</div>`).join("")) +
    `<table class="tabla resp"><thead><tr><th>Indicador</th><th class="num">Valor</th><th></th></tr></thead><tbody>
      ${fila("🧯 SKUs bajo su mínimo", r.cPocos, "pocos")}${fila("📦 SKUs críticos (&lt; 3 estibas)", r.c3, "pocos")}${fila("🔀 Módulos con 2+ SKUs", r.cMezcla, "mezclados")}
      ${fila("🌫️ Mercancía en limbo", r.mLimbo, "limbo")}${fila("🥤 SKUs de consumo interno", r.mConsumo, "consumo")}
      ${fila("🛑 Ubicaciones vencidas", r.cVencidos, "vencidos")}${fila("⏳ Riesgo (&lt; 45 días)", r.cRiesgo, "fechas|45")}${fila("❌ Bloqueados", r.cBloq, "bloqueados")}
      ${fila("🚨 Prioridad FEFO", r.cPrio, "prioridades")}${fila("🏷️ Tapacódigos", r.cTpc, "tpc")}${fila("📦 Reempaques", r.cReem, "reempaque")}
    </tbody></table><div id="rb"></div>`;
  el.querySelector("tbody").onclick = e => { const b = e.target.closest("[data-go]"); if (!b) return; const [v, d] = b.dataset.go.split("|"); ir(v, d ? { dias: +d } : {}); };
  $("#rb", el).innerHTML = bloq.length ? `<h2>🚫 Detalle de bloqueos en el WMS (${bloq.length})</h2>${LEYENDA}<div class="grid">${bloq.map(i => invCard(i, { canales: false })).join("")}</div>` : `<h2>🚫 Bloqueos</h2>` + vacio("No hay productos bloqueados en bodega.");
};

VISTAS.pocos = async (el, p, vigente) => {
  const lis = await api("webPocos");
  if (!vigente()) return;
  // Los vigilados (alerta de pocos) van primero, marcados con 🔔; arriba, la lista de vigilados para todos
  await cargarCat().catch(() => null);
  const vig = new Set(S.pocosVig || []);
  const nAl = typeof pocosAlerta === "function" ? pocosAlerta().length : 0;
  const abV = abierto("pocos", "vig");
  el.innerHTML = cab("🧯 Pocos en bodega", "SKUs con menos estibas que su mínimo (columna Minimo de la hoja Sku; vacío = 10). Se cuentan solo las estibas disponibles en bodega, carpa y demás áreas: no cuentan PREV / picking, KA ni lo bloqueado. Agrupados por presentación.", botonesPDF("POCOS", "Formato de auditoría")) +
    `<section class="card plegable pv-vig ${abV ? "abierto" : ""}"><div class="pl-cab" data-plegar="pocos|vig" role="button" tabindex="0" aria-expanded="${abV}"><h3 style="margin:0">🔔 Productos vigilados <span class="muted small">(${(S.pocosVig || []).length})</span>${nAl ? ` <span class="nav-n" title="En un solo módulo, o agotados">${nAl}</span>` : ""}</h3><span class="pl-flecha" aria-hidden="true">▾</span></div>
      <div class="pl-cuerpo"><p class="small muted" style="margin-top:0">Salen cuando les queda un solo módulo en bodega, o se agotan.${puede("validador") ? ` <button class="link" data-admvig>Agregar o quitar →</button>` : ` <button class="link" data-admvig>Ver todos →</button>`}</p>${tablaVigilados(false)}</div></section>` +
    `<div class="lista-tools"><input type="search" id="pq" placeholder="Filtrar SKU o producto…"><span class="count" id="pc"></span></div><div id="pr"></div>`;
  lis.sort((a, b) => (vig.has(b.s) ? 1 : 0) - (vig.has(a.s) ? 1 : 0));
  const pintar = () => {
    const q = norm($("#pq", el).value).split(/\s+/).filter(x => x);
    const items = lis.filter(it => coincide(norm(it.s + " " + it.p), q) > 0);
    $("#pc", el).textContent = `${items.length} SKUs`;
    // Por presentación (PET, Lata, Retornable, TW, Barril, otros), cada una con su título
    const famI = it => it.fam && it.fam !== "OTROS" ? it.fam : famDe(it.s, it.p);
    const grupos = {};
    items.forEach(it => { const f = famI(it); (grupos[f] = grupos[f] || []).push(it); });
    const orden = Object.keys(grupos).sort((a, b) => rangoPres(a) - rangoPres(b));
    const tarjeta = it => `<article class="card">
      <div class="row sb"><b style="font-size:15.5px">${skuTxt(it.s, it.p)}</b><span>${vig.has(it.s) ? `<span class="pill warn" title="Producto vigilado (alerta de pocos)">🔔 Vigilado</span> ` : ""}${it.prio ? `<span class="pill bad">🚨 PRIORIDAD</span>` : ""}</span></div>
      <div class="sub">≈ <b>${fm(it.eq)}</b> estibas en bodega de mínimo <b>${fm(it.minimo)}</b> · aparte: KA ${fm(it.zonas.ka)} cajas · PREV / picking ${fm(it.zonas.pk)} cajas</div>
      <div style="margin:8px 0 4px">${qty(it.totE, it.totC, it.totU)}</div>
      <div class="mini-list">${it.locs.map(l => `<div class="mini v-${h(l.vida)}"><b>${h(l.m)}</b> · ${fm(l.e)} Estibas | ${fm(l.c)} Cajas · vence ${h(l.vf)} (${l.d === 9999 ? "sin fecha" : l.d + " d"})</div>`).join("")}</div>
      <div class="row" style="margin-top:8px"><button class="btn sm" data-sku="${h(it.s)}">Ver stock →</button></div></article>`;
    $("#pr", el).innerHTML = items.length ? orden.map(f => `<h2 class="pocos-fam">${h(NOMBRE_PRES[f] || f)} <span class="sec-n">${grupos[f].length}</span></h2><div class="grid">${grupos[f].map(tarjeta).join("")}</div>`).join("") : vacio(lis.length ? "Nada coincide." : "Ningún SKU está por debajo de su mínimo.");
  };
  $("#pq", el).oninput = pintar;
  $("#pr", el).onclick = e => { const b = e.target.closest("[data-sku]"); if (b) ir("stock", { sku: b.dataset.sku }); };
  $(".pv-vig", el).onclick = e => { if (e.target.closest("[data-admvig]")) return ir("pocosvig"); const v = e.target.closest("[data-vsku]"); if (v) ir("stock", { sku: v.dataset.vsku }); };
  pintar();
};

// Formulario del limbo (registrar y corregir): el SKU va si ya se sabe cuál es (tiene que existir en la hoja Sku)
function formLimbo(x) {
  x = x || {};
  const v = k => h(x[k] === null || x[k] === undefined || (typeof x[k] === "number" && !x[k] && k !== "sku") ? "" : x[k]);
  return `<div class="lb-form">
    <label class="field lb-ancho"><span>Producto</span><input type="text" data-l="nombre" value="${h(x.p || "")}" placeholder="Ej: Michelob 210 x6"></label>
    <label class="field lb-sku"><span>SKU (si existe)</span><input type="search" data-l="sku" value="${x.sku ? h(x.sku + (x.skuProd ? " · " + x.skuProd : "")) : ""}" placeholder="Nombre o SKU" autocomplete="off"></label>
    <label class="field lb-fecha"><span>Vencimiento</span><input type="date" data-l="fecha" value="${h(x.vIso || "")}"></label>
    <label class="field"><span>Presentación</span><input type="text" data-l="pres" list="lpres" value="${v("pres")}" placeholder="Lata, TW…"></label>
    <label class="field"><span>Cubicaje</span><input type="text" data-l="cub" value="${v("cub")}" placeholder="330cc"></label>
    <div class="lb-cant"><label class="field"><span>Estibas</span><input type="text" inputmode="decimal" data-l="e" value="${v("e")}" placeholder="0"></label>
      <label class="field"><span>Cajas</span><input type="text" inputmode="decimal" data-l="c" value="${v("c")}" placeholder="0"></label>
      <label class="field"><span>Unidades</span><input type="text" inputmode="decimal" data-l="u" value="${v("u")}" placeholder="0"></label></div>
    <datalist id="lpres"><option>Lata</option><option>Retornable</option><option>Pet</option><option>TW</option><option>Barril</option></datalist></div>`;
}
// Lee el formulario; con SKU escogido, el nombre y la presentación se llenan solos si están vacíos
function prepararFormLimbo(box) {
  const sk = $("[data-l=sku]", box);
  autoSku(sk, c => {
    sk.dataset.sku = c.sku;
    const n = $("[data-l=nombre]", box), pr = $("[data-l=pres]", box);
    if (!n.value.trim()) n.value = c.prod;
    if (!pr.value.trim() && c.pres) pr.value = c.pres;
  });
  sk.addEventListener("input", () => { delete sk.dataset.sku; });
  return () => {
    const g = k => $(`[data-l=${k}]`, box).value.trim();
    const t = g("sku"), m = t.match(/^(\d+)/);
    return { nombre: g("nombre"), fecha: g("fecha"), pres: g("pres"), cub: g("cub"), sku: sk.dataset.sku || (m ? m[1] : ""), skuTxt: t, e: g("e"), c: g("c"), u: g("u") };
  };
}
const validarLimbo = o => !o.nombre || !o.fecha ? "Escribe el producto y la fecha de vencimiento." : (o.skuTxt && !o.sku ? "Escoge el SKU de la lista (o déjalo vacío si no se sabe)." : "");
VISTAS.limbo = async (el, p, vigente) => {
  const [lis] = await Promise.all([api("webLimbo"), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  const esc = puede("validador");
  const cant = x => x.e || x.c || x.u ? qty(x.e, x.c, x.u) : `<span class="small muted">Sin cantidades</span>`;
  el.innerHTML = cab("🌫️ Mercancía en limbo", "Producto físico que aún no tiene SKU asignado en el WMS. Si ya sabes cuál es, ponle el SKU.") +
    (esc ? `<details class="card lb-nuevo" ${lis.length ? "" : "open"} style="margin:0 0 14px"><summary>➕ Registrar producto en limbo</summary>
      ${formLimbo()}<div class="lb-acc"><button class="btn primary" id="lb">Guardar</button></div></details>` : "") +
    (lis.length ? `${LEYENDA}<div class="grid">${lis.map(x => `<article class="card inv v-${h(x.vida)}"><div class="row sb"><span class="mono small">${h(x.id)}</span>${esc ? `<span class="lb-bts"><button class="btn sm" data-ed="${h(x.id)}">✎ Editar</button><button class="btn sm del" data-del="${h(x.id)}" title="Eliminar" aria-label="Eliminar ${h(x.id)}">${ICO_DEL}</button></span>` : ""}</div>
      <div class="prod">${h(x.p)}</div>${x.sku ? `<div class="lb-skuv">🔖 ${skuTxt(x.sku, x.skuProd || "")}</div>` : `<div class="small muted">Sin SKU</div>`}
      <div style="margin:6px 0">${cant(x)}</div>
      <div class="vence">Vence <b>${h(x.v)}</b>${x.dias !== 9999 ? ` · ${x.dias < 0 ? "Vencido" : x.dias + " días"}` : ""}</div>
      <div class="small">Presentación: <b>${h(x.pres || "N/A")}</b> · Cubicaje: <b>${h(x.cub || "N/A")}</b></div><div class="act">Reportado: ${h(x.fecha)}</div></article>`).join("")}</div>` : vacio("No hay productos pendientes de SKU."));
  if (esc) {
    const leer = prepararFormLimbo($(".lb-nuevo", el));
    $("#lb", el).onclick = async () => {
      const obj = leer(), mal = validarLimbo(obj); if (mal) { toast(mal, "bad"); return; }
      const b = $("#lb", el); ocupado(b, true);
      try { const id = await api("webLimboAgregar", obj); ocupado(b, false); toast(`Añadido al limbo con ID ${id}`, "ok"); ir("limbo"); } catch (e) { ocupado(b, false); toast(e.message, "bad", 6000); }
    };
  }
  el.onclick = async e => {
    const ed = e.target.closest("[data-ed]");
    if (ed) {
      const x = lis.find(y => y.id === ed.dataset.ed); if (!x) return;
      const m = abrirModal(`<h3>✎ Limbo ${h(x.id)}</h3>${formLimbo(x)}<div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="lbE">Guardar</button></div>`);
      const leerE = prepararFormLimbo(m);
      if (x.sku) $("[data-l=sku]", m).dataset.sku = x.sku;
      $("#lbE", m).onclick = async () => {
        const obj = leerE(), mal = validarLimbo(obj); if (mal) { toast(mal, "bad"); return; }
        const b = $("#lbE", m); ocupado(b, true);
        try { await api("webLimboEditar", x.id, obj); ocupado(b, false); cerrarModal(true); toast("Registro corregido", "ok"); ir("limbo"); } catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
      };
      return;
    }
    const b = e.target.closest("[data-del]"); if (!b) return;
    if (!(await confirmar("Eliminar del limbo", `¿Eliminar el registro <b>${h(b.dataset.del)}</b>?`, "Eliminar", true))) return;
    try { await api("webLimboEliminar", b.dataset.del); toast("Registro eliminado", "ok"); ir("limbo"); } catch (er) { toast(er.message, "bad"); }
  };
};

// =====================================================================
// SLOTTING
// =====================================================================
// Organizar bodega en dos partes: retornable y lata. Cada persona escoge qué secciones entran en cada una
// (queda guardado); lo que se mueve y a donde se mueve quedan dentro de la misma parte.
const ORG_PARTES = { ret: { t: "🍾 Retornable", def: ["A", "B", "C", "D"] }, lata: { t: "🥫 Lata", def: ["H", "M", "I", "F", "E", "G"] } };
const orgSecs = () => { const p = (S.usuario && S.usuario.prefs && S.usuario.prefs.orgSecs) || {}; const r = {}; Object.keys(ORG_PARTES).forEach(k => r[k] = Array.isArray(p[k]) ? p[k] : ORG_PARTES[k].def); return r; };
VISTAS.organizar = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  let parte = ORG_PARTES[ls.get("orgParte", "")] ? ls.get("orgParte", "") : "ret", filtroF = ls.get("orgFefo", "ALL"), lis = [], editando = false;
  // Secciones que hay en bodega (sin KA ni PREV, que nunca se organizan)
  const todas = [...new Set(inv.filter(i => i.fis && !i.esKA && !i.esPK).map(i => seccionMod(i.m)))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  el.innerHTML = cab("🧩 Organizar bodega", "Movimientos sugeridos para liberar módulos (mismo SKU repartido). Retornable y lata por separado: lo que se mueve se queda en las secciones de su parte.") +
    `<div class="seg org-partes" id="oP">${Object.keys(ORG_PARTES).map(k => `<button data-p="${k}">${ORG_PARTES[k].t}</button>`).join("")}</div>
    <div class="card org-secs" id="oS"></div>${LEYENDA}
    <div class="lista-tools"><input type="search" id="oq" placeholder="Buscar por SKU, producto o módulo…"><div class="seg" id="of"><button data-f="ALL">Todos</button><button data-f="OK">✅ FEFO se cumple</button><button data-f="MAL">⚠️ FEFO en riesgo</button></div><span class="count" id="oc"></span></div><div id="or"></div>`;
  const pintarSecs = () => {
    const sel = orgSecs()[parte];
    $$("#oP button", el).forEach(b => b.classList.toggle("on", b.dataset.p === parte));
    $("#oS", el).innerHTML = editando
      ? `<div class="org-st"><b>Secciones de ${ORG_PARTES[parte].t}</b><span class="small muted">Toca para poner o quitar</span></div>
        <div class="org-chips">${todas.map(x => `<button type="button" class="org-chip ${sel.includes(x) ? "on" : ""}" data-s="${h(x)}">${h(nombreSeccion(x))}</button>`).join("")}</div>
        <div class="org-acc"><button class="btn sm" data-def>↺ Las de siempre</button><button class="btn sm primary" data-listo>Listo</button></div>`
      : `<div class="org-st"><span>Secciones: ${sel.length ? sel.map(x => `<span class="org-chip on mini">${h(nombreSeccion(x))}</span>`).join("") : `<span class="muted">ninguna</span>`}</span><button class="btn sm" data-cambiar>✎ Cambiar</button></div>`;
  };
  const guardarSecs = async lista => {
    const v = Object.assign(orgSecs(), { [parte]: lista });
    S.usuario.prefs = Object.assign({}, S.usuario.prefs, { orgSecs: v }); ls.setJ("usuario", S.usuario);
    pintarSecs(); await calcular();
    try { S.usuario.prefs = await api("webPref", "orgSecs", v); ls.setJ("usuario", S.usuario); } catch (e) { toast(e.message, "bad", 5000); }
  };
  const calcular = async () => {
    const sel = orgSecs()[parte];
    if (!sel.length) { lis = []; pintar(); return; }
    $("#or", el).innerHTML = loader();
    try { lis = await api("webOrganizar", sel); } catch (e) { $("#or", el).innerHTML = errBox(e); return; }
    if (vigente()) pintar();
  };
  const pintar = () => {
    $$("#of button", el).forEach(b => b.classList.toggle("on", b.dataset.f === filtroF));
    const q = norm($("#oq", el).value).split(/\s+/).filter(x => x);
    const it = lis.filter(s2 => (filtroF === "ALL" || (filtroF === "OK" ? s2.fefoOk !== false : s2.fefoOk === false)) && (!q.length || coincide(norm(`${s2.sku} ${s2.p} ${s2.from} ${s2.to}`), q) > 0));
    $("#oc", el).textContent = `${it.length} movimientos`;
    $("#or", el).innerHTML = !orgSecs()[parte].length ? vacio(`Escoge las secciones de ${ORG_PARTES[parte].t}.`, "🧩") : it.length ? `<div class="grid">${it.map(s2 => `<article class="card inv v-${h(s2.vida)}">
    <div class="prod">${skuTxt(s2.sku, s2.p)}</div><div class="fefo-est ${s2.fefoOk === false ? "mal" : "bien"}"><b>${h(s2.fefo)}</b>${s2.fefoDet ? `<div class="small">${h(s2.fefoDet)}</div>` : ""}</div>
    <div style="font-size:16px;margin:6px 0">👉 Mover ${modChip(s2.from)} → ${modChip(s2.to)}</div>
    ${qty(s2.e, s2.c, s2.u)}
    <div class="vence">Vence <b>${h(s2.vf)}</b> · ${s2.d === 9999 ? "sin fecha" : s2.d + " días"}</div>
    <div class="extra">Beneficio: ${s2.libera === false ? `se junta el producto (en ${modChip(s2.from)} quedan ${s2.otros} producto${s2.otros > 1 ? "s" : ""} más)` : `${modChip(s2.from)} queda libre.`}</div><div class="act">Act: ${h(s2.actTxt)}</div></article>`).join("")}</div>` : vacio(lis.length ? "Nada coincide con la búsqueda." : `${ORG_PARTES[parte].t}: organizado. No hay nada por consolidar.`, lis.length ? "🔎" : "✅");
  };
  $("#oP", el).onclick = e => { const b = e.target.closest("[data-p]"); if (!b || b.dataset.p === parte) return; parte = b.dataset.p; ls.set("orgParte", parte); editando = false; pintarSecs(); calcular(); };
  $("#oS", el).onclick = e => {
    if (e.target.closest("[data-cambiar]")) { editando = true; pintarSecs(); return; }
    if (e.target.closest("[data-listo]")) { editando = false; pintarSecs(); return; }
    if (e.target.closest("[data-def]")) { guardarSecs(ORG_PARTES[parte].def.slice()); return; }
    const c = e.target.closest("[data-s]"); if (!c) return;
    const sel = orgSecs()[parte], x = c.dataset.s;
    guardarSecs(sel.includes(x) ? sel.filter(y => y !== x) : sel.concat(x));
  };
  $("#of", el).onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; filtroF = b.dataset.f; ls.set("orgFefo", filtroF); pintar(); };
  $("#oq", el).oninput = pintar;
  pintarSecs(); calcular();
};
VISTAS.huecos = async (el, p, vigente) => {
  const lis = await api("webHuecos");
  if (!vigente()) return;
  el.innerHTML = cab("🕳️ Huecos en bodega", "Capacidad = caras (Capacidad_Bodega) × estibas por cara del producto que está en el módulo") +
    `<div class="lista-tools"><input type="search" id="hq" placeholder="Filtrar módulo o producto…"><span class="count" id="hc"></span></div><div id="hr"></div>`;
  const pintar = () => {
    const q = norm($("#hq", el).value);
    const it = lis.filter(x => !q || norm(x.modulo + " " + x.prod).includes(q));
    $("#hc", el).textContent = `${it.length} módulos`;
    $("#hr", el).innerHTML = it.length ? `<table class="tabla resp"><thead><tr><th>Módulo</th><th class="num">Usado</th><th class="num">Capacidad</th><th class="num">Caben</th><th>Ocupa</th></tr></thead><tbody>${it.map(x => `<tr><td data-l="Módulo">${modChip(x.modulo)}</td><td data-l="Usado" class="num">${fm(x.estAct)}</td><td data-l="Capacidad" class="num">${fm(x.cTot)} <span class="muted small">(${x.caras}×${x.porCara})</span></td><td data-l="Caben" class="num"><b style="color:var(--ok)">${fm(x.libres)}</b></td><td data-l="Ocupa" class="small">${h(x.prod)}</td></tr>`).join("")}</tbody></table>` : vacio(lis.length ? "Nada coincide." : "Bodega al 100%. No hay huecos.", lis.length ? "🔎" : "❌");
  };
  $("#hq", el).oninput = pintar; pintar();
};
VISTAS.vacios = async (el, p, vigente) => {
  const lis = await api("webVacios");
  if (!vigente()) return;
  const secs = {};
  lis.forEach(x => (secs[x.sec || x.zona] = secs[x.sec || x.zona] || []).push(x.m));
  const orden = Object.keys(secs).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const nombre = k => ({ M: "Carpa (M)", KA: "KA", PREV: "Picking preventa", H: "Módulos H", BARRILES: "Barriles" }[k] || (/^[A-Z]$/.test(k) ? "Pasillo " + k : k));
  el.innerHTML = cab("⬜ Módulos 100% vacíos", "Solo los módulos que existen en físico (pestaña Capacidad_Bodega), sin inventario. Agrupados por pasillo.") +
    (lis.length ? `<div class="count" style="margin:4px 0 10px">${lis.length} módulos vacíos</div>` + orden.map(z => `<h2>${h(nombre(z))} <span class="muted small">(${secs[z].length})</span></h2><div class="vac-grid">${secs[z].map(m => modChip(m)).join("")}</div>`).join("") : vacio("No hay módulos 100% vacíos.", "❌"));
};
VISTAS.consolidar = async (el, p, vigente) => {
  const lis = await api("webConsolidar");
  if (!vigente()) return;
  el.innerHTML = cab("🧹 Picoteo y sueltas", "SKUs con estibas incompletas regadas en 3 o más módulos") + (lis.length ? lis.map(g => `<h2>${skuTxt(g.s, g.p)} <span class="muted small">· ${g.locs.length} módulos</span></h2>
    <div class="mini-list">${g.locs.map(l => `<div class="mini v-${h(l.vida)}"><b>${h(l.m)}</b> · ${fm(l.e)} Estibas | ${fm(l.c)} Cajas | ${fm(l.u)} Unidades · vence ${h(l.vf)} (${l.d === 9999 ? "sin fecha" : l.d + " d"}) · <span class="muted">${h(l.actTxt)}</span></div>`).join("")}</div>`).join("") : vacio("Cero regueros en bodega."));
};
VISTAS.acomodar = async (el, p) => {
  await cargarCat().catch(() => null);
  el.innerHTML = cab("🎯 Acomodar ingreso", "Dónde ubicar un ingreso sin tapar mercancía más vieja") +
    barraBusqueda("as", "SKU o nombre del producto", p.sku || "", "", "Producto") +
    `<div class="form-row"><label class="field" style="max-width:220px"><span>Vencimiento del ingreso</span><input type="date" id="af" value="${h(p.f || "")}"></label><button class="btn primary sm" id="ab">Calcular</button></div><div id="ar"></div>`;
  let sku = p.sku || "";
  autoSku($("#as", el), c => { sku = c.sku; });
  alLimpiar($("#as", el), () => { sku = ""; $("#ar", el).innerHTML = ""; });
  $("#ab", el).onclick = async () => {
    const v = $("#as", el).value.trim(), m = v.match(/^(\d+)/); if (m) sku = m[1]; else if (v) { const r = buscarCat(v, 1); if (r.length) sku = r[0].sku; }
    const f = $("#af", el).value;
    if (!sku || !f) { toast("Escribe el SKU y la fecha.", "bad"); return; }
    $("#ar", el).innerHTML = loader("Calculando…");
    try {
      const r = await api("webAcomodar", sku, f);
      $("#ar", el).innerHTML = `<div class="card" style="margin-bottom:12px">${skuTxt(r.sku, r.prodName)} · ingreso vence <b>${h(r.fIngTxt)}</b></div>` +
        (r.opciones.length ? `<div class="note ayuda">🔹 FEFO correcto (lo que hay vence igual o después) · 🔸 Taparía mercancía más vieja</div><div class="grid">${r.opciones.map(o => `<article class="card" style="border-left:5px solid ${o.fefoOk ? "var(--cyan)" : "var(--warn)"}">
          <div class="row sb"><span style="font-weight:800;font-size:17px">${o.fefoOk ? "🔹" : "🔸"} ${h(o.modulo)}</span><span class="pill ${o.fefoOk ? "info" : "warn"}">${o.fefoOk ? "FEFO correcto" : "Tapa mercancía vieja"}</span></div>
          <div>Caben <b>${fm(o.libres)}</b> estibas de ${fm(o.capTot)}</div><div class="small">Lote existente vence <b>${h(o.vf)}</b> (${o.dias === 9999 ? "sin fecha" : o.dias + " d"})</div><div class="act">Act: ${h(o.actTxt)}</div></article>`).join("")}</div>`
        : `<div class="err">Sin espacio en las ubicaciones actuales del producto.</div><h2>💡 Módulos vacíos sugeridos</h2>${r.vacios.length ? `<div class="vac-grid">${r.vacios.map(m => `<span>${h(m.m)}<br><small class="muted">caben ${fm(m.cap)}</small></span>`).join("")}</div>` : vacio("No hay módulos vacíos.", "❌")}`);
    } catch (e) { $("#ar", el).innerHTML = errBox(e); }
  };
};
// Fecha de envasado: producto + vencimiento → fecha de producción (vencimiento − vida útil)
// y fecha límite de salida de cada canal (vencimiento − días mínimos del canal)
VISTAS.envasado = async (el, p, vigente) => {
  await cargarCat();
  if (!vigente()) return;
  let prod = null;
  el.innerHTML = cab("🧮 Fecha de envasado", "Escoge el producto y la fecha de vencimiento: sale la fecha de producción (vencimiento menos la vida útil de la hoja Sku) y hasta cuándo puede salir a cada canal (vencimiento menos sus días mínimos).") +
    `<div class="card env-form"><div class="env-campos">
      <div class="env-prod">${campoAuto("eP", "Nombre o SKU")}</div>
      <label class="field env-f"><span>Fecha de vencimiento</span><input type="date" id="ef"></label>
      <label class="field env-v"><span>Vida útil (días)</span><input type="text" inputmode="numeric" id="eV" placeholder="de la hoja Sku"></label>
      <button class="btn primary" id="eb">Calcular</button></div><div class="small muted" id="eVh"></div></div><div id="er"></div>`;
  const pintarVida = () => {
    $("#eV", el).value = prod && prod.vida ? prod.vida : "";
    $("#eVh", el).textContent = !prod ? "" : prod.vida ? `Vida útil de ${prod.sku} en la hoja Sku: ${prod.vida} días (puedes cambiarla solo para este cálculo).` : `${prod.sku} no tiene vida útil en la hoja Sku: escríbela en días${puede("administrador") ? " (o guárdala en Productos)" : ""}.`;
  };
  autoSku($("#eP", el), c => { prod = c; pintarVida(); });
  $("#eP", el).addEventListener("input", () => { prod = null; pintarVida(); });
  const calcular = async () => {
    if (!prod) { toast("Escoge el producto de la lista.", "bad"); return; }
    const f = $("#ef", el).value;
    if (!f) { toast("Escoge la fecha de vencimiento.", "bad"); return; }
    const v = $("#eV", el).value.trim();
    try {
      const r = await api("webEnvasadoProducto", prod.sku, f, String(v) === String(prod.vida || "") ? "" : v);
      const est = n => n < 0 ? `<span class="pill bad">Ya pasó (hace ${-n} d)</span>` : n === 0 ? `<span class="pill warn">Hoy es el último día</span>` : `<span class="pill ok">Faltan ${n} d</span>`;
      $("#er", el).innerHTML = `<div class="card env-res"><div class="env-t">${skuTxt(r.sku, r.prod)}</div>
        <div class="env-g">
          <div class="env-k env-prodk"><span>🏭 Fecha de producción</span><b>${h(r.produccion)}</b><small>${h(r.vence)} menos ${fm(r.vida)} días de vida útil${r.edad >= 0 ? ` · tiene ${fm(r.edad)} días` : ""}</small></div>
          <div class="env-k"><span>⏳ Vencimiento</span><b>${h(r.vence)}</b><small>${r.venceFaltan < 0 ? `Vencido hace ${-r.venceFaltan} días` : `Faltan ${fm(r.venceFaltan)} días`}</small></div></div>
        <div class="env-st">Fecha límite de salida por canal</div>
        <div class="env-cans">${r.canales.map(c => `<div class="env-can ${c.faltan < 0 ? "no" : "si"}"><b>${h(CANALES[c.c] || c.c)}</b><span class="env-l">${h(c.limite)}</span><small>Mínimo ${fm(c.min)} días antes de vencer</small>${est(c.faltan)}</div>`).join("")}</div></div>`;
    } catch (e) { $("#er", el).innerHTML = errBox(e); }
  };
  $("#eb", el).onclick = calcular;
  $("#ef", el).addEventListener("keydown", e => { if (e.key === "Enter") calcular(); });
};

// =====================================================================
// REPORTES
// =====================================================================
VISTAS.reportes = async el => {
  const pdfs = [
    ["INFORME", "📊 Informe de prioridad de consumo", "Todos los productos, del que vence primero al último, con su color y hacia dónde moverlo según el vencimiento"],
    ["INFORME", "🚨 Prioridad de consumo · solo en riesgo", "Solo lo vencido y lo que vence en 45 días o menos (rojo, amarillo y gris)", "riesgo"],
    ["POCOS", "🧯 Formato de pocos", "Hoja de auditoría física de los SKUs bajo su mínimo"],
    ["CARPA", "⛺ Mapa de carpa", "M1 a M15 con lo que hay en cada módulo"],
    ["BARRILES", "🛢️ Barriles (FEFO)", "Módulo BARRILES en orden de vencimiento"],
    ["TPC", "🏷️ Tapacódigos", "Por producto: módulos, cantidades y vencimiento"],
    ["VALIDACION", "📝 Validación del turno abierto", "Saldo por producto, horas de conteo y de validación"],
    ["ENTREGA", "📋 Entrega del turno abierto", "Bodega, TPC, PK y KA en dos columnas, y notas; al final, las conciliaciones del mismo turno"],
    ["CONCILIACION", "⚖️ Conciliación (abierta o la última)", "Conteos por área contra facturación"]
  ];
  if (S.instructivo) pdfs.push(["INSTRUCTIVO", "📘 Instructivo", "Manual de uso del bot"]);
  el.innerHTML = cab("📄 Reportes PDF", "Descárgalos, míralos o compártelos por WhatsApp") +
    `<div style="display:flex;flex-direction:column;gap:10px">${pdfs.map(p => `<div class="card pdf-row"><div class="t"><b>${p[1]}</b><div class="sub ayuda">${p[2]}</div></div><div class="row">${botonesPDF(p[0], "Descargar", p[3])}</div></div>`).join("")}</div>
    <p class="muted small ayuda" style="margin-top:14px">Los PDF de turnos y conciliaciones anteriores están en <button class="link" id="goH">Historial</button>.</p>`;
  $("#goH", el).onclick = () => ir("historial");
};

// =====================================================================
// TURNO COMPARTIDO (validación + entrega de turno)
// =====================================================================
// Turno según la hora de Bogotá: 22–6 → 1 · 6–14 → 2 · 14–22 → 3 (se puede cambiar a mano)
function turnoPorHora() {
  let hr;
  try { hr = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", hour: "numeric", hourCycle: "h23" }).format(new Date())) % 24; }
  catch (e) { hr = new Date().getHours(); }
  return hr >= 22 || hr < 6 ? 1 : hr < 14 ? 2 : 3;
}
// Tres formas de guardar (cerrar): solo guardar · guardar y descargar el PDF · guardar y enviarlo al grupo
const botonesCierre = (id, dis) => `<div class="modal-actions cierre-acc">
  <button class="btn sm c-verde" data-modo="solo" id="${id}S" ${dis}>💾 Solo guardar</button>
  <button class="btn sm c-amar btn-ico" data-modo="pdf" id="${id}P" ${dis}><span class="ic">${ICO.pdf}</span> Guardar y descargar PDF</button>
  <button class="btn sm c-rojo" data-x>Cancelar</button></div>`;
// Al final de la página, pequeños: cancelar (borde rojo) o guardar (borde verde) el turno o la conciliación
const botonGuardar = (accion, texto, cancelar, textoCancelar) => `<div class="fin-acc">${cancelar ? `<button type="button" class="btn sm b-rojo" data-a="${cancelar}" title="Pide tu PIN">✖ ${h(textoCancelar)}</button>` : "<span></span>"}<button type="button" class="btn b-verde" data-a="${accion}">💾 ${h(texto)}</button></div>`;
// Lista para escoger de qué conciliación anterior copiar (filas de colores alternos; la escogida queda marcada)
const listaCopiar = (id, ants, conNinguna) => `<div class="cp-lista" id="${id}" role="listbox">${conNinguna ? `<button type="button" data-cp="" class="on"><b>No copiar</b></button>` : ""}${ants.map((x, k) => `<button type="button" data-cp="${h(x.id)}" class="${!conNinguna && !k ? "on" : ""}"><b>${h(x.texto)}</b><span>${x.productos} productos</span></button>`).join("")}</div>`;
document.addEventListener("click", e => { const b = e.target.closest(".cp-lista [data-cp]"); if (!b) return; $$("[data-cp]", b.parentNode).forEach(x => x.classList.toggle("on", x === b)); });
const cpElegida = (c, id) => { const b = $(`#${id} .on`, c); return b ? b.dataset.cp : ""; };

// La tarjeta del turno (y la de la conciliación) queda recogida: se ve el número y se despliega si el usuario quiere
const infoAbierta = () => ls.get("infoTurno", "") === "1";
const clsInfo = () => infoAbierta() ? "" : " plegada";
const togInfo = () => `<button type="button" class="turno-tog" data-info-tog title="Ver u ocultar la información" aria-expanded="${infoAbierta()}"><span class="tt-v">ℹ️ Ver</span><span class="tt-o">Ocultar ▴</span></button>`;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-info-tog]"); if (!b) return;
  e.stopPropagation();
  const ab = !infoAbierta(); ls.set("infoTurno", ab ? "1" : "");
  $$(".turno[data-info]").forEach(x => x.classList.toggle("plegada", !ab));
  $$("[data-info-tog]").forEach(x => x.setAttribute("aria-expanded", ab ? "true" : "false"));
  if (ab) requestAnimationFrame(() => ajustarBarras());   // los botones de la tarjeta se miden ya visibles
}, true);

// ---------- piezas comunes de validación, conciliación y entrega ----------
// Presentación (columna Presentacion de Sku): PET, Lata, Retornable, TW, Barril y lo demás
const PRES_ORDEN = ["PET", "LATA", "RETORNABLE", "TW", "BARRIL"];
const presNorm = t => { const x = norm(t || "").toUpperCase(); return /\bPET\b/.test(x) ? "PET" : /\bLATA/.test(x) ? "LATA" : /RETORNABLE|\bRET\b/.test(x) ? "RETORNABLE" : /\bTW\b/.test(x) ? "TW" : /BARRIL|\bBRRL\b|\bBRL\b/.test(x) ? "BARRIL" : ""; };
// (para lo que todavía no confirmó el servidor)
const famDe = (sku, prod) => { const c = (S.cat || []).find(x => x.sku === sku); return presNorm(c && c.pres) || presNorm(prod || (c && c.prod)) || "OTROS"; };
const rangoPres = f => { const k = PRES_ORDEN.indexOf(f); return k === -1 ? PRES_ORDEN.length : k; };
const porPres = (a, b) => rangoPres(a.familia || famDe(a.sku, a.producto)) - rangoPres(b.familia || famDe(b.sku, b.producto)) || porNombre(a, b);
const NOMBRE_PRES = { PET: "PET", LATA: "Lata", RETORNABLE: "Retornable", TW: "TW", BARRIL: "Barril", OTROS: "Otros" };
// Grupos por presentación que se recogen y despliegan; se recuerda cuáles cerró el usuario
S.famCerradas = S.famCerradas || {};
// Ordena por presentación (PET, Lata, Retornable, TW, Barril, otros), una debajo de la otra y sin títulos
function gruposFamilia(clave, items, tarjeta, extra, orden) {
  return items.slice().sort((a, b) => rangoPres(a.familia || famDe(a.sku, a.producto)) - rangoPres(b.familia || famDe(b.sku, b.producto)) || (orden || porNombre)(a, b)).map(tarjeta).join("");
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-famtog]"); if (!b) return;
  const k = b.dataset.famtog; S.famCerradas[k] = !S.famCerradas[k];
  b.closest(".fam-g").classList.toggle("cerrada", S.famCerradas[k]); b.setAttribute("aria-expanded", String(!S.famCerradas[k]));
});
// Cajas por estiba de un SKU (columna «Cant x Estibas» de Sku; si no tiene, la del WMS)
const cpeDe = sku => { const c = (S.cat || []).find(x => x.sku === sku); const n = c ? parseInt(c.cantEst, 10) : 0; if (n > 0) return n; const i = (S.inv || []).find(x => x.s === sku && x.cpe > 1); return i ? i.cpe : 0; };
// Al buscar se abren los grupos y se esconden los que no tienen resultados
function filtrarGrupos(el, buscando, sel) {
  el.classList.toggle("buscando", buscando);
  $$(".fam-g, .pc-g", el).forEach(g => g.classList.toggle("hidden", !$$(sel + ":not(.hidden)", g).length));
}
// Selector pequeño propio (el del celular abre una lista enorme)
const miniSel = (id, opciones, valor, ph, otro) => `<div class="mini-sel" id="${id}" data-v="${h(valor || "")}"><button type="button" class="ms-b"><span class="ms-t">${h(valor || ph || "Escoge…")}</span><span aria-hidden="true">▾</span></button>
  <div class="ms-l hidden" role="listbox">${opciones.map(o => `<button type="button" data-o="${h(o)}" class="${o === valor ? "on" : ""}">${h(o)}</button>`).join("")}${otro ? `<button type="button" data-o="__otro" class="ms-otro">${h(otro)}</button>` : ""}</div></div>`;
document.addEventListener("click", e => {
  const ms = e.target.closest(".mini-sel");
  $$(".mini-sel .ms-l:not(.hidden)").forEach(l => { if (!ms || l.parentNode !== ms) l.classList.add("hidden"); });
  if (!ms) return;
  const o = e.target.closest("[data-o]");
  if (o) {
    ms.dataset.v = o.dataset.o; $(".ms-t", ms).textContent = o.dataset.o === "__otro" ? o.textContent : o.dataset.o;
    $$("[data-o]", ms).forEach(x => x.classList.toggle("on", x === o)); $(".ms-l", ms).classList.add("hidden");
    ms.dispatchEvent(new Event("elegido", { bubbles: true })); return;
  }
  if (e.target.closest(".ms-b")) {
    const l = $(".ms-l", ms); l.classList.toggle("hidden");
    if (l.classList.contains("hidden")) return;
    // Si abajo no cabe (fin de la ventana o del teclado), la lista se abre hacia arriba
    l.classList.remove("arriba");
    const caja = ms.closest(".modal-card") || document.documentElement;
    const r = ms.getBoundingClientRect(), lim = Math.min(caja.getBoundingClientRect().bottom, window.visualViewport ? window.visualViewport.height + window.visualViewport.offsetTop : window.innerHeight);
    const alto = l.scrollHeight;
    if (r.bottom + alto + 8 > lim && r.top - alto - 8 > (caja.getBoundingClientRect ? Math.max(0, caja.getBoundingClientRect().top) : 0)) l.classList.add("arriba");
  }
});
// Botón flotante de agregar (abajo a la derecha)
const fab = (accion, titulo) => `<button type="button" class="fab" data-a="${accion}" title="${h(titulo)}" aria-label="${h(titulo)}">＋</button>`;
// Hora pequeña y editable, con su calendario, al lado de un título
const aInputHora = t => t ? String(t).replace(" ", "T").slice(0, 16) : ahoraLocal();
const horaTxt = v => { const m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : "—"; };
const horaEd = (id, valor, etiqueta) => `<label class="hora-ed" title="${h(etiqueta || "Cambiar la hora")}"><span class="he-t">🕐 <b data-hora="${id}">${horaTxt(aInputHora(valor))}</b> 📅</span><input type="datetime-local" data-fm="1" id="${id}" value="${h(aInputHora(valor))}" aria-label="${h(etiqueta || "Hora")}"></label>`;
// La hora se ve como texto pequeño; al tocarla se abre el calendario del celular
document.addEventListener("change", e => { const i = e.target.closest(".hora-ed input"); if (!i) return; const b = document.querySelector(`[data-hora="${i.id}"]`); if (b) b.textContent = horaTxt(i.value); });
document.addEventListener("click", e => { const l = e.target.closest(".hora-ed"); if (!l) return; const i = l.querySelector("input"); if (i && i.showPicker) { e.preventDefault(); try { i.showPicker(); } catch (x) { i.focus(); } } });

function pintarBarra(cont, te, compacto, extra) {
  if (!cont) return;
  S.turno = te;
  const esc = puede("validador");
  let html;
  if (!te || !te.turno) {
    html = `<section class="card turno cerrado"><div class="turno-info"><div class="turno-num" style="color:var(--bad)">—</div>
      <div><div class="k">Turno</div><div class="v">No hay turno abierto</div></div>
      ${te && te.ultimo ? `<div class="solo-escritorio"><div class="k">Último</div><div class="v">${h(te.ultimo.texto)} · cerrado por ${h(te.ultimo.cerradoPor)}</div></div>` : ""}</div>
      <div class="acciones">${compacto ? `<span class="muted small">Se abre desde Entrega de turno</span>` : esc ? `<button class="btn primary" data-t="abrir">Abrir turno</button>` : `<span class="muted small">Un rotador debe abrir el turno.</span>`}</div></section>`;
  } else {
    const t = te.turno;
    html = `<section class="card turno${clsInfo()}" data-info="turno"><div class="turno-info"><div class="turno-num">T${h(t.numero)}</div>
      <div class="t-res">${h(t.texto)}</div>${togInfo()}
      <div><div class="k">Turno</div><div class="v">${h(t.texto)} <span class="muted small solo-escritorio">(${h(t.horario)})</span></div></div>
      <div><div class="k">Abierto por</div><div class="v">${h(t.abiertoPor)} · ${h(soloHora(t.inicio))}</div></div>
      ${t.recibeDe ? `<div class="solo-escritorio"><div class="k">Recibe de</div><div class="v">${h(t.recibeDe.replace(/^Recibe de /, ""))}</div></div>` : ""}</div>
      ${extra ? `<div class="acciones barra-acc acc-inf">${extra}</div>` : ""}<div class="acciones barra-acc">${compacto ? `<button class="btn sm" data-t="val"><span class="ic">📝</span><span class="txt">Validaciones</span></button><button class="btn sm" data-t="ent"><span class="ic">📋</span><span class="txt">Entrega</span></button>` : ""}${esc && compacto && puedoEliminar(t.abiertoPor) ? `<button class="btn sm del" data-t="cancelar" title="Cancelar turno (deshacer)"><span class="ic">✖</span><span class="txt">Cancelar</span></button>` : ""}${esc && compacto ? `<button class="btn warn sm" data-t="cerrar"><span class="ic">💾</span><span class="txt">Guardar turno</span></button>` : ""}</div></section>`;
  }
  if (cont.__html !== html) { cont.innerHTML = html; cont.__html = html; }
  cont.onclick = e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    e.stopPropagation();
    if (b.dataset.t === "abrir") modalAbrirTurno(te);
    else if (b.dataset.t === "cerrar") modalCerrarTurno();
    else if (b.dataset.t === "cancelar") cancelarTurno(te.turno);
    else if (b.dataset.t === "val") ir("validacion");
    else if (b.dataset.t === "ent") ir("entrega");
  };
}
// Pinta de una vez con lo guardado y luego con lo fresco
async function barraTurno(cont, compacto) {
  const c = S.turno || ls.getJ("turno", null);
  if (c) pintarBarra(cont, c, compacto); else cont.innerHTML = loader("Cargando turno…");
  try { const te = await api("webTurno"); ls.setJ("turno", te); if (document.body.contains(cont)) pintarBarra(cont, te, compacto); }
  catch (e) { if (!c) cont.innerHTML = errBox(e); }
}

// Cancelar el turno abierto: se deshace completo (validación y entrega). Las conciliaciones no se tocan.
async function cancelarTurno(t) {
  if (!t) return;
  if (!(await pedirPin("✖ Cancelar turno", `¿Cancelar el <b>${h(t.texto || "turno abierto")}</b>?<br><br>Se deshace su <b>validación</b> y su <b>entrega de turno</b> y queda como si no se hubiera abierto. Las conciliaciones no se tocan. Un administrador lo puede restaurar desde el historial.<br><br>Para no cancelarlo por error, escribe tu PIN.`, "Cancelar turno"))) return;
  try { await api("webTurnoEliminar", t.id); S.turno = null; S.val = null; S.ent = null; ls.del("turno"); ls.del("val"); ls.del("ent"); toast("Turno cancelado", "ok"); repintar(); }
  catch (er) { toast(er.message, "bad", 7000); }
}

function modalAbrirTurno(te) {
  let num = turnoPorHora();
  const hor = (te && te.horarios) || { 1: "10 p.m. – 6 a.m.", 2: "6 a.m. – 2 p.m.", 3: "2 p.m. – 10 p.m." };
  const ult = (te && te.cerrados) || [];
  const c = abrirModal(`<h3>Abrir turno</h3><p class="muted small">Escoge tu turno. No se puede abrir otro hasta cerrar este.</p>
    <div class="num-pick" id="np">${[1, 2, 3].map(n => `<button type="button" data-n="${n}" class="${n === num ? "on" : ""}"><b>${n}</b><span>${h(String(hor[n] || "").replace(/:00/g, ""))}</span></button>`).join("")}</div>
    ${te && te.ultimo ? `<p class="small" style="margin:4px 0 8px">Recibes de <b>${h(te.ultimo.texto)}</b> de <b>@${h(te.ultimo.cerradoPor)}</b>.</p>` : ""}
    ${ult.length ? `<label class="check" id="atHL"><input type="checkbox" id="atH"><span>Heredar los productos de la validación de un turno anterior (se puede editar después)</span></label>
      <div id="atHB" class="hidden">
        <div class="seg seg-sm" id="atHM"><button type="button" data-hm="saldos" class="on">Con sus saldos</button><button type="button" data-hm="blanco">En blanco (solo los nombres)</button></div>
        <div class="small muted" style="margin:6px 0 4px">¿De qué turno? (los últimos ${ult.length})</div>
        <div class="ht-lista">${ult.map((t, k) => `<label class="ht-op ${k === 0 ? "on" : ""}"><input type="radio" name="atT" value="${h(t.id)}" ${k === 0 ? "checked" : ""}>
          <span class="ht-t"><b>${h(t.texto)}</b><span class="small muted">@${h(t.cerradoPor)} · cerró ${h(fechaCorta(t.cierre))}</span></span><span class="pill">${fm(t.productos)} prod.</span></label>`).join("")}</div>
      </div>` : `<p class="muted small">No hay turnos cerrados de los que heredar.</p>`}
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="atOk">Abrir turno</button></div>`);
  $("#np", c).onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; num = +b.dataset.n; $$("#np button", c).forEach(x => x.classList.toggle("on", x === b)); };
  // Heredar con los saldos o en blanco (solo los productos, para contarlos de nuevo), del turno que se escoja
  let modoH = "saldos";
  if ($("#atH", c)) {
    $("#atH", c).addEventListener("change", () => $("#atHB", c).classList.toggle("hidden", !$("#atH", c).checked));
    $("#atHM", c).onclick = e => { const b = e.target.closest("[data-hm]"); if (!b) return; modoH = b.dataset.hm; $$("#atHM button", c).forEach(x => x.classList.toggle("on", x === b)); };
    $(".ht-lista", c).addEventListener("change", () => $$(".ht-op", c).forEach(o => o.classList.toggle("on", $("input", o).checked)));
  }
  $("#atOk", c).onclick = async () => {
    const btn = $("#atOk", c); ocupado(btn, true, "Abriendo…");
    const her = $("#atH", c) && $("#atH", c).checked ? (modoH === "blanco" ? "blanco" : true) : false;
    const desde = her ? (($("input[name=atT]:checked", c) || {}).value || "") : "";
    try {
      const r = await api("webTurnoAbrir", num, her, desde);
      ocupado(btn, false); cerrarModal(true);
      S.turno = r.turno; ls.setJ("turno", r.turno); S.val = null; S.ent = null; ls.del("val"); ls.del("ent");
      toast(`Turno ${num} abierto${r.resultado.heredados ? `. Heredó ${r.resultado.heredados} producto(s) en validación` : ""}.`, "ok", 6000);
      repintar();
    } catch (e) { ocupado(btn, false); toast(e.message, "bad", 7000); }
  };
}

async function modalCerrarTurno() {
  const c = abrirModal(loader("Revisando el turno…"), { wide: true });
  let v, en;
  try { [v, en] = await Promise.all([api("webVal"), api("webEnt")]); }
  catch (e) { c.innerHTML = errBox(e.red ? "Para cerrar el turno necesitas conexión." : e) + `<div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`; $$("[data-x]", c).forEach(b => b.onclick = () => cerrarModal()); return; }
  if (!v.turno) { cerrarModal(true); toast("No hay turno abierto.", "bad"); return; }
  const conf = v.registros.filter(r => r.estado === "CONFLICTO").length;
  const pend = cola().length + S.enviando.length;
  const nSec = s => en.secciones[s].length;
  c.innerHTML = `<h3>Guardar ${h(v.turno.texto)}</h3>
    <p class="muted small">El turno se cierra y la validación y la entrega quedan en el historial. Escoge si solo guardar, descargar los dos PDF o enviarlos al grupo. Si se te olvida algo, después lo puedes editar desde el historial.</p>
    ${pend ? `<div class="err">Hay ${pend} cambio(s) que aún no suben. Espera a que suban antes de guardar.</div>` : ""}
    ${conf ? `<div class="note warn">⚠️ Hay ${conf} validación(es) en conflicto. Quedarán así si no las corriges o anulas.</div>` : ""}
    <div class="kv-list">
      <div><span>📝 Productos en validación</span><b>${v.productos.length}</b></div>
      <div><span>✔ Validaciones activas</span><b>${v.registros.filter(r => r.estado === "ACTIVO").length}</b></div>
      <div><span>📋 Bodega · TPC · KA · PK</span><b>${nSec("BODEGA")} · ${nSec("TPC")} · ${nSec("KA")} · ${nSec("PK")}</b></div>
      <div><span>🗒️ Puntos en la nota</span><b>${en.notas.length}</b></div></div>
    <label class="field"><span>Nota de cierre (opcional)</span><textarea id="ctN" placeholder="Algo más para el siguiente turno…"></textarea></label>
    ${botonesCierre("ct", pend ? "disabled" : "")}`;
  $$("[data-x]", c).forEach(b => b.onclick = () => cerrarModal());
  $$("[data-modo]", c).forEach(btn => btn.onclick = async () => {
    const modo = btn.dataset.modo;
    $$("[data-modo]", c).forEach(x => { x.disabled = true; }); ocupado(btn, true, "Guardando turno…");
    try {
      const r = await api("webTurnoCerrar", { nota: $("#ctN", c).value.trim(), pdf: modo === "pdf", telegram: modo === "tg", valTodo: ls.get("valTodo", "") === "1" });
      ocupado(btn, false); cerrarModal(true);
      S.turno = r.turno; ls.setJ("turno", r.turno); S.val = null; S.ent = null; ls.del("val"); ls.del("ent");
      toast(`Turno ${r.resultado.numero} guardado.`, "ok", 6000);
      if (modo === "tg") toast(r.telegram ? "PDF enviados al grupo de Telegram" : "El turno se guardó, pero no se pudieron enviar los PDF al grupo. Envíalos desde el historial.", r.telegram ? "ok" : "bad", 7000);
      if (modo === "pdf") (r.pdfs || []).forEach((p, k) => setTimeout(() => bajarB64(p.nombre, p.b64), k * 700));
      repintar();
    } catch (e) { ocupado(btn, false); $$("[data-modo]", c).forEach(x => { x.disabled = false; }); toast(e.message, "bad", 7000); }
  });
}

function refrescarVistaTurno() {
  if (["validacion", "entrega", "conciliacion", "preconciliacion", "inicio"].includes(S.vista) && !modalAbierto()) repintar();
}

// =====================================================================
// MODO HISTORIAL: aviso arriba de la vista cuando se edita algo ya cerrado
// =====================================================================
const puedoEliminar = abiertoPor => puede("administrador") || String(abiertoPor || "").replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase() === String(S.usuario && S.usuario.nombre || "").toLowerCase();
function bannerHist(o, tipo) {
  const volver = { VALIDACION: "hval", ENTREGA: "hent", CONCILIACION: "hconc" }[tipo];
  return `<section class="card hist-banner"><div class="row sb" style="align-items:flex-start">
      <div><div class="k">✏️ Editando desde el historial</div><div style="font-weight:800;font-size:17px">${h(o.texto || "")} <span class="pill ${o.estado === "ELIMINADO" || o.estado === "ELIMINADA" ? "bad" : ""}">${h(o.estado)}</span></div>
      <div class="sub">Abierto por ${h(o.abiertoPor)} · ${h(fechaCorta(o.inicio))}${o.cerradoPor ? ` · Cerrado por ${h(o.cerradoPor)} · ${h(fechaCorta(o.cierre))}` : ""}</div>
      ${o.editadoPor ? `<div class="sub" style="color:var(--warn)">Último cambio: ${h(fmtEd(o.editadoPor))}</div>` : ""}
      ${o.nota ? `<div class="sub">📝 ${h(o.nota)}</div>` : ""}
      <div class="sub">Los cambios quedan guardados con tu nombre.</div></div></div>
    <div class="acciones" style="margin-top:10px"><button class="btn sm" data-hb="volver" data-v="${volver}">← Volver al historial</button>${botonesPDF(tipo, "PDF", o.id)}
      ${puede("validador") ? `<button class="btn sm" data-hb="nota">📝 Nota</button>` : ""}${puede("validador") && puedoEliminar(o.abiertoPor) ? `<button class="btn sm del" data-hb="eliminar">${ICO_DEL} Eliminar</button>` : ""}</div></section>`;
}
function onBanner(e, o, tipo) {
  const b = e.target.closest("[data-hb]"); if (!b) return false;
  e.stopPropagation();
  if (b.dataset.hb === "volver") ir(b.dataset.v);
  else if (b.dataset.hb === "eliminar") eliminarHist(tipo, o, () => ir({ VALIDACION: "hval", ENTREGA: "hent", CONCILIACION: "hconc" }[tipo]));
  else if (b.dataset.hb === "nota") {
    const c = abrirModal(`<h3>Nota de cierre</h3><label class="field"><span>Nota</span><textarea id="hnT">${h(o.nota || "")}</textarea></label><div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="hnOk">Guardar</button></div>`);
    $("#hnOk", c).onclick = async () => {
      try { await api(tipo === "CONCILIACION" ? "webConcNota" : "webTurnoNota", o.id, $("#hnT", c).value.trim()); cerrarModal(true); toast("Nota guardada", "ok"); repintar(); }
      catch (er) { toast(er.message, "bad", 6000); }
    };
  }
  return true;
}
// Cada historial borra solo lo suyo: la validación no se lleva la entrega ni la conciliación, y al revés.
const PARTE = { VALIDACION: "VAL", ENTREGA: "ENT" };
async function eliminarHist(tipo, o, luego) {
  const esConc = tipo === "CONCILIACION";
  const abierto = /ABIERT/.test(o.estado);
  if (!esConc && abierto) return cancelarTurno(Object.assign({ texto: o.texto }, o)).then(luego);
  const que = esConc ? (abierto ? "Se cancela la conciliación abierta; lo que vino de la pre-conciliación vuelve a quedar pendiente." : "Solo esta conciliación: los turnos, validaciones y entregas no se tocan.")
    : tipo === "VALIDACION" ? "Solo la <b>validación</b> de ese turno: su entrega de turno y las conciliaciones no se tocan. No se hereda su saldo."
    : "Solo la <b>entrega de turno</b>: la validación de ese turno y las conciliaciones no se tocan.";
  if (!(await confirmar("Eliminar", `¿Eliminar <b>${h(o.texto || o.id)}</b>?<br><br>${que}<br><br>Queda oculto del historial. Un administrador lo puede restaurar.`, "Eliminar", true))) return;
  try { await api(esConc ? "webConcEliminar" : "webTurnoEliminar", o.id, esConc ? undefined : PARTE[tipo]); toast("Eliminado", "ok"); if (luego) luego(); }
  catch (er) { toast(er.message, "bad", 7000); }
}

// =====================================================================
// VALIDACIÓN DE FACTURACIÓN
// =====================================================================
const estadoVal = p => p.disponible <= 0 ? "bad" : (p.inicial > 0 && p.disponible / p.inicial < 0.2 ? "warn" : "ok");
const pctVal = p => p.inicial > 0 ? Math.max(0, Math.min(100, p.validado / p.inicial * 100)) : (p.validado > 0 ? 100 : 0);
S.valEnviando = [];
S.valTurno = null;

async function cargarVal() {
  if (S.valTurno) { S.val = await api("webVal", S.valTurno); return S.val; }
  try { S.val = await api("webVal"); ls.setJ("val", S.val); }
  catch (e) { const c = ls.getJ("val", null); if (e.red && c) { S.val = c; } else throw e; }
  return S.val;
}
function valConPendientes() {
  const v = JSON.parse(JSON.stringify(S.val));
  if (!v.turno || S.valTurno) return v;
  const pend = cola().filter(x => x.fn === "webValRegistrar" && x.args[0] && x.args[0].turnoId === v.turno.id).map(x => Object.assign({ _estado: "PENDIENTE" }, x.args[0]))
    .concat(S.valEnviando.map(x => Object.assign({ _estado: "ENVIANDO" }, x)));
  pend.forEach(o => {
    const p = v.productos.find(x => x.sku === o.sku);
    const n = parseInt(o.cantidad, 10) || 0;
    if (p) { p.validado += n; p.disponible -= n; p.porDestino[o.destino] = (p.porDestino[o.destino] || 0) + n; }
    v.registros.unshift({ id: "", fecha: o.hora, sku: o.sku, producto: p ? p.producto : o.sku, destino: o.destino, cantidad: n, usuario: S.usuario.nombre, nota: o.nota, estado: o._estado, contadoEn: p ? p.contadoEn : "" });
  });
  return v;
}

VISTAS.validacion = async (el, p, vigente) => {
  S.valTurno = p.turnoId || null;
  // Se pinta ya con lo guardado y luego con lo fresco
  const c = !S.valTurno && (S.val && !S.val.historial ? S.val : ls.getJ("val", null));
  if (c) { S.val = c; pintarVal(el); }
  await cargarVal();
  if (!vigente()) return;
  if (!c) pintarVal(el); else if (!mismo(c, S.val)) refrescarVista(() => pintarVal());
};

function pintarVal(el) {
  quitarChip();
  el = el || $("#view");
  const v = valConPendientes(), t = v.turno, hist = !!S.valTurno;
  const esc = puede("validador");
  let html = cab("📝 Validación de facturación", hist ? "" : "Saldo por producto escaso en el turno") + `<div id="tb"></div>`;
  if (!t) { el.innerHTML = html + vacio("Abre el turno para empezar a validar.", "🔒"); pintarBarra($("#tb", el), v.turnoInfo); return; }
  const regs = v.registros;
  const nConf = regs.filter(r => r.estado === "CONFLICTO").length;
  numerarRegs(v);
  const regsDe = sku => regs.filter(r => r.sku === sku);
  const tarjeta = p => cardVal(p, esc, hist, regsDe(p.sku));
  // Primero lo que está por confirmar (desaparece cuando todo está confirmado) y luego lo confirmado; cada uno por presentación
  const porConf = v.productos.filter(p => p.porConfirmar).sort(porPres), normales = v.productos.filter(p => !p.porConfirmar).sort(porPres);
  // «📍 Estoy en» Bodega / KA / PK: solo lo que falta contar en esa área, para llenarlo rápido (como en conciliación)
  const faltaEn = (p, z) => { const vac = x => x === "" || x === null || x === undefined; const hayZ = [p.bodega, p.ka, p.pk].some(x => !vac(x)); return (hayZ || !p.inicial) && vac(p[z]); };
  if (S.valZona && !v.productos.some(p => faltaEn(p, S.valZona)) && !(S.valHechos || []).length) S.valZona = "";
  const vz = esc && !hist ? (S.valZona || "") : "";
  const hayFaltaV = ZONAS_C.some(([z]) => v.productos.some(p => faltaEn(p, z)));
  const filaZonaVal = (p, z) => { const hecho = (S.valHechos || []).includes(p.sku) && !faltaEn(p, z), cpe = cpeDe(p.sku);
    return `<div class="cz-row ${hecho ? "hecho" : ""}" data-row="${h(p.sku)}" data-q="${h(p.sku + " " + p.producto)}"><div class="cz-p">${skuTxt(p.sku, p.producto)}${hecho ? `<div class="sub">Lleva <b data-czv>${fm(p[z])}</b> cajas</div>` : ""}</div>
      <div class="cz-in">${unBtn(cpe, z === "bodega" ? "est" : "cj")}<input type="text" inputmode="numeric" data-vz="${z}" data-sku="${h(p.sku)}" value="" placeholder="${hecho ? "＋ sumar" : "cantidad"}" data-ph="${hecho ? "＋ sumar" : "cantidad"}"><span class="cz-h">${hecho ? "✓" : ""}</span></div></div>`; };
  const selZona = esc && !hist && (hayFaltaV || vz) ? `<div class="seg seg-sm cz-f" id="vzf"><span class="ez-l">📍 Estoy en</span>${[["", "Todo"]].concat(ZONAS_C).map(([z, t]) => { const n = z ? v.productos.filter(p => faltaEn(p, z)).length : 0;
      return z && !n && vz !== z ? "" : `<button type="button" data-vz-sel="${z}" class="${vz === z ? "on" : ""}">${t}${z ? ` <span class="fam-n">${n}</span>` : ""}</button>`; }).join("")}</div>` : "";
  const listaZona = vz ? `<div class="cz-tools"><span class="muted small">Falta contar en <b>${h(ZONAS_C.find(x => x[0] === vz)[1])}</b>: escribe y pasa al siguiente, se guarda solo. Con <b>cj / est</b> escoges cajas o estibas; en lo ya contado, lo que escribas se <b>suma</b>.</span></div>
      <div class="cz-lista">${gruposFamilia("vz-" + vz, v.productos.filter(p => faltaEn(p, vz) || (S.valHechos || []).includes(p.sku)).sort(porPres), p => filaZonaVal(p, vz))}</div>` : "";
  html += `
    ${nConf ? `<div class="err">⚠️ Hay ${nConf} validación(es) en conflicto: se hicieron sin conexión y al subir ya no alcanzaba el saldo. Corrígelas o anúlalas.</div>` : ""}
    ${selZona}
    ${vz ? listaZona : ""}
    ${!vz && v.productos.length ? `<div class="lista-tools"><input type="search" id="vq" placeholder="Buscar producto (SKU o nombre)…" value="${h(S.valQ || "")}"><button class="btn sm" data-a="vabrir">Abrir todas</button><button class="btn sm" data-a="vcerrar">Cerrar todas</button><span class="count" id="vqc"></span></div>
      ${porConf.length ? `<section class="pc-g"><div class="pc-t">⏳ Por confirmar <span class="fam-n">${porConf.length}</span></div><div class="vlista">${gruposFamilia("valpc", porConf, tarjeta)}</div></section>
        <section class="pc-g conf-g"><div class="pc-t">✅ Confirmadas <span class="fam-n">${normales.length}</span></div><div class="vlista">${gruposFamilia("valok", normales, tarjeta)}</div></section>` : `<div class="vlista">${gruposFamilia("valok", normales, tarjeta)}</div>`}` : vacio("No hay productos en este turno. Toca ＋ para agregarlos.", "📝")}
    ${esc && !hist ? botonGuardar("gturno", "Guardar", puedoEliminar(t.abiertoPor) ? "cturno" : "", "Cancelar") : ""}
    ${esc ? fab("agregar", "Agregar productos") : ""}`;
  el.innerHTML = html;
  if (hist) $("#tb", el).innerHTML = bannerHist(Object.assign({}, t, { texto: t.texto }), "VALIDACION");
  else pintarBarra($("#tb", el), v.turnoInfo, false, botonesPDF("VALIDACION", "PDF", t.id));
  el.onclick = e => {
    if (hist && onBanner(e, t, "VALIDACION")) return;
    const zb = e.target.closest("[data-vz-sel]"); if (zb) { S.valZona = zb.dataset.vzSel; S.valHechos = []; pintarVal(el); return; }
    onValClick(e);
  };
  // Modo «Estoy en»: cada cantidad se guarda al salir del cuadro, sumándose a esa área (sin repintar la lista)
  el.onchange = async e => {
    const i = e.target.closest("[data-vz]"); if (!i || i.dataset.ocupado) return;   // (deshabilitar el cuadro lo desenfoca y dispara otro «change»)
    const n = cajasDe(i); if (n === "") return;
    const z = i.dataset.vz, sku = i.dataset.sku, row = i.closest(".cz-row"), cont = unCont(i);
    const obj = { bodega: "", pk: "", ka: "", sumar: true }; obj[z] = n;
    i.dataset.ocupado = "1"; i.readOnly = true;
    try {
      const r = await api("webValInicial", sku, obj, "", S.valTurno || "");
      S.val = r.estado; if (!S.valTurno) ls.setJ("val", S.val);
      S.valHechos = (S.valHechos || []).concat([sku]);
      const p = S.val.productos.find(x => x.sku === sku);
      i.value = ""; unReset(cont); i.placeholder = "＋ sumar"; i.dataset.ph = "＋ sumar";
      if (row) { row.classList.add("hecho"); const pz = row.querySelector(".cz-p"); let b = pz.querySelector("[data-czv]"); if (!b) { pz.insertAdjacentHTML("beforeend", `<div class="sub">Lleva <b data-czv></b> cajas</div>`); b = pz.querySelector("[data-czv]"); } b.textContent = fm(p ? p[z] : n); const hz = row.querySelector(".cz-h"); if (hz) hz.textContent = `✓ +${fm(n)}`; }
      const bz = $(`[data-vz-sel="${z}"] .fam-n`, el); if (bz) bz.textContent = S.val.productos.filter(x => faltaEn(x, z)).length;
    } catch (er) { toast(er.red ? "Sin conexión: esta acción necesita conexión." : er.message, "bad", 7000); }
    delete i.dataset.ocupado; i.readOnly = false;
  };
  const vq = $("#vq", el);
  if (vq) { vq.oninput = () => { S.valQ = vq.value; filtrarVal(el); }; filtrarVal(el); }
}
const porNombre = (a, b) => String(a.producto || "").localeCompare(String(b.producto || ""), "es", { numeric: true });
// El buscador solo esconde tarjetas (no repinta: el teclado no se cierra mientras se escribe)
function filtrarVal(el) {
  const q = norm(S.valQ || "").split(/\s+/).filter(x => x);
  let n = 0;
  $$(".vlista .vcard", el).forEach(c => { const ok = !q.length || coincide(norm(c.dataset.q), q) > 0; c.classList.toggle("hidden", !ok); if (ok) n++; });
  filtrarGrupos(el, q.length > 0, ".vcard");
  const c = $("#vqc", el); if (c) c.textContent = q.length ? `${n} de ${$$(".vlista .vcard", el).length}` : "";
}
// Número de cada validación dentro de su producto y saldo que quedó después (igual que el servidor)
function numerarRegs(v) {
  const ini = {}, n = {};
  v.productos.forEach(p => { ini[p.sku] = p.inicial; });
  v.registros.slice().sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : ((a.seq || 1e9) - (b.seq || 1e9))).forEach(r => {
    n[r.sku] = (n[r.sku] || 0) + 1; r.seq = n[r.sku];
    if (r.estado === "ANULADO" || r.estado === "CONFLICTO" || ini[r.sku] === undefined) { r.saldo = null; return; }
    ini[r.sku] -= r.cantidad; r.saldo = ini[r.sku];
  });
}
// Una validación dentro de la tarjeta de su producto (compacta, con editar y anular)
function filaReg(r, esc, hist) {
  const cls = r.estado === "ANULADO" ? "anulado" : r.estado === "CONFLICTO" ? "conflicto" : (r.estado === "PENDIENTE" || r.estado === "ENVIANDO") ? "pendiente" : "";
  return `<div class="vreg ${cls}" title="${h((r.usuario || "") + (r.modificadoPor ? " · " + r.modificadoPor : ""))}"><span class="rr-num">${r.seq}</span>
    <span class="vr-d">${h(r.destino)}</span><b class="vr-c">${fm(r.cantidad)}</b>
    <span class="vr-s">${r.saldo !== null && r.saldo !== undefined ? `saldo <b>${fm(r.saldo)}</b>` : ""}${r.estado === "ANULADO" ? ` <span class="pill">anulada</span>` : ""}${r.estado === "CONFLICTO" ? ` <span class="pill bad">conflicto</span>` : ""}${r.estado === "PENDIENTE" ? ` <span class="pill warn">⏳</span>` : ""}${r.estado === "ENVIANDO" ? ` <span class="pill info">↑</span>` : ""}</span>
    <span class="vr-h">${h(hist ? fechaCorta(r.fecha) : soloHora(r.fecha))}${r.nota ? ` · 📝 ${h(r.nota)}` : ""}</span>
    ${esc && r.id && r.estado !== "ANULADO" ? `<span class="vr-acc"><button class="btn sm icon" data-a="editar" data-id="${h(r.id)}" title="${r.estado === "CONFLICTO" ? "Corregir" : "Editar"}" aria-label="Editar">✎</button><button class="btn sm icon del" data-a="anular" data-id="${h(r.id)}" title="Anular" aria-label="Anular">🚫</button></span>` : ""}</div>`;
}
// Cada producto: cerrado muestra SKU, nombre y el saldo; abierto muestra lo contado en cada zona y sus validaciones
function cardVal(p, esc, hist, regs) {
  regs = regs || [];
  const activos = regs.filter(r => r.estado === "ACTIVO" || r.estado === "PENDIENTE" || r.estado === "ENVIANDO");
  const ultima = activos.map(r => r.fecha).filter(x => x).sort().pop();
  const ab = abierto("val", p.sku);
  const vacia = x => x === "" || x === null || x === undefined;
  const z = x => vacia(x) ? `<b class="z-no" title="No se contó">—</b>` : `<b>${fm(x)}</b>`;
  const hayZ = [p.bodega, p.ka, p.pk].some(x => !vacia(x));
  // Qué zona falta por contar (si se contó por zonas o todavía no tiene nada)
  const faltaZ = hayZ || !p.inicial ? [["bodega", "Bodega"], ["ka", "KA"], ["pk", "PK"]].filter(z => vacia(p[z[0]])).map(z => z[1]).join(", ") : "";
  const sinSaldo = p.disponible <= 0 && !p.porConfirmar;
  return `<article class="card vcard plegable ${estadoVal(p)} ${p.porConfirmar ? "pc" : ""} ${ab ? "abierto" : ""}" data-q="${h(p.sku + " " + p.producto)}">
    <div class="pl-cab" data-plegar="val|${h(p.sku)}" role="button" tabindex="0" aria-expanded="${ab}">
      <div class="rc-tit"><span class="rc-n" title="Validaciones">${activos.length}</span><div><div class="prod">${skuTxt(p.sku, p.producto)}</div>${faltaZ ? `<span class="z-falta">falta ${faltaZ}</span>` : ""}${Number(p.reempaque) > 0 ? ` <span class="reemp-p" title="De lo contado, esto es reempaque">♻️ ${fm(p.reempaque)} reempaque</span>` : ""}</div></div>
      <span class="vc-mini" title="Disponible de la cantidad inicial"><b>${fm(p.disponible)}</b><small>/${fm(p.inicial)}</small></span><span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo">
      <div class="vc-zonas"><span>Bodega ${z(p.bodega)}</span><span>KA ${z(p.ka)}</span><span>PK ${z(p.pk)}</span><span class="vc-ini">Total <b>${fm(p.inicial)}</b></span>${Number(p.reempaque) > 0 ? `<span class="vc-reemp">♻️ Reempaque <b>${fm(p.reempaque)}</b></span>` : ""}</div>
      ${!hayZ && p.inicial ? `<div class="muted small">Sin detalle por zona (cantidad total).</div>` : ""}
      <div class="vc-cifras"><span class="vc-val">Validado <b>${fm(p.validado)}</b></span><span class="vc-dis">Disponible <b>${fm(p.disponible)}</b></span>${vNum(p.final) !== "" ? `<span class="vc-fin" title="Reconteo al entregar el turno">🔁 Al entregar <b>${fm(p.final)}</b></span>` : ""}${!hist && verWms() && p.wmsCajas !== undefined ? `<span class="muted small">WMS ${fm(p.wmsCajas)}</span>` : ""}
        <button type="button" class="reloj" data-a="horas" title="Ver horas de conteo y de validación" aria-label="Ver horas">🕐</button></div>
      <div class="vc-horas hidden">🕐 Contado: <b>${p.contadoEn ? h(fechaCorta(p.contadoEn)) : "Heredado"}</b> · ✔ Última validación: <b>${ultima ? h(fechaCorta(ultima)) : "—"}</b></div>
      ${p.porConfirmar ? `<div class="vc-alerta">⏳ Cantidad por confirmar: se puede validar, pero confirma el conteo con «✎ Cantidad».</div>` : ""}
      ${p.alertaWms && verWms() ? `<div class="vc-alerta">⚠️ El WMS tiene menos cajas (${fm(p.wmsCajas)}) que las disponibles.</div>` : ""}
      ${Object.keys(p.porDestino).length ? `<div class="dest">${Object.keys(p.porDestino).map(d => `<span class="chip">${h(d)} <b>${fm(p.porDestino[d])}</b></span>`).join("")}</div>` : ""}
      ${regs.length ? `<div class="vc-regs">${regs.slice().sort((a, b) => a.seq - b.seq).map(r => filaReg(r, esc, hist)).join("")}</div>` : `<div class="muted small">Sin validaciones todavía.</div>`}
      ${esc ? `<div class="vc-acc"><button class="btn primary sm grow" data-a="validar" data-sku="${h(p.sku)}" ${sinSaldo ? "disabled" : ""}>${sinSaldo ? "Sin saldo" : "Validar"}</button><button class="btn sm" data-a="sumari" data-sku="${h(p.sku)}" title="Sumar a la cantidad inicial">＋ Sumar</button><button class="btn sm" data-a="inicial" data-sku="${h(p.sku)}" title="Corregir la cantidad inicial">✎</button><button class="btn sm icon del" data-a="quitar" data-sku="${h(p.sku)}" title="Quitar del turno" aria-label="Quitar del turno">${ICO_DEL}</button></div>` : ""}
    </div>
  </article>`;
}

async function onValClick(e) {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, v = valConPendientes(), T = S.valTurno || "";
  const prod = sku => v.productos.find(x => x.sku === sku);
  if (a === "agregar") return modalAgregar();
  if (a === "gturno") return modalCerrarTurno();
  if (a === "cturno") return cancelarTurno(v.turno);
  if (a === "vabrir" || a === "vcerrar") { S.abiertos.val = {}; v.productos.forEach(p => { S.abiertos.val[p.sku] = a === "vabrir"; }); $$(".vlista .vcard").forEach(c => c.classList.toggle("abierto", a === "vabrir")); return; }
  if (a === "horas") { const hz = b.closest(".pl-cuerpo").querySelector(".vc-horas"); if (hz) hz.classList.toggle("hidden"); return; }
  if (a === "validar") return modalValidar(prod(b.dataset.sku));
  if (a === "editar") { const r = v.registros.find(x => x.id === b.dataset.id); return modalValidar(prod(r.sku), r); }
  if (a === "inicial") return modalInicial(prod(b.dataset.sku));
  if (a === "sumari") return modalInicial(prod(b.dataset.sku), true);
  if (a === "quitar") {
    const p = prod(b.dataset.sku);
    if (p.validado > 0 || p.conflictos) { toast(`No se puede quitar: tiene validaciones registradas. Anúlalas primero.`, "bad", 6000); return; }
    if (!(await confirmar("Quitar producto", `¿Quitar ${skuTxt(p.sku, p.producto)} del turno?`, "Quitar", true))) return;
    return guardarVal(api("webValQuitar", p.sku, T), "Producto quitado");
  }
  if (a === "anular") {
    const r = v.registros.find(x => x.id === b.dataset.id);
    if (!(await confirmar("Anular validación", `¿Anular <b>${fm(r.cantidad)}</b> cajas de ${skuTxt(r.sku, r.producto)} para <b>${h(r.destino)}</b>? El saldo vuelve a quedar disponible.`, "Anular", true))) return;
    return guardarVal(api("webValAnular", r.id, T), "Validación anulada");
  }
  if (a === "adest") { const n = $("#nd").value.trim(); if (!n) return; return guardarVal(api("webValDestino", "agregar", n, T), `Destino «${n}» agregado`); }
  if (a === "qdest") {
    if (!(await confirmar("Quitar destino", `¿Quitar <b>${h(b.dataset.d)}</b> de la lista? Las validaciones ya hechas no cambian.`, "Quitar"))) return;
    return guardarVal(api("webValDestino", "quitar", b.dataset.d, T), "Destino quitado");
  }
}

async function guardarVal(promesa, okMsg) {
  try { const r = await promesa; S.val = r.estado; if (!S.valTurno) ls.setJ("val", S.val); if (S.vista === "validacion") pintarVal(); if (okMsg) toast(okMsg, "ok"); return r; }
  catch (e) { toast(e.red ? "Sin conexión: esta acción necesita conexión." : e.message, "bad", 7000); throw e; }
}

function modalValidar(p, reg) {
  if (!p) return;
  const hist = !!S.valTurno;
  const max = p.disponible + (reg && reg.estado === "ACTIVO" ? reg.cantidad : 0);
  const libre = !!p.porConfirmar;   // por confirmar: se puede validar aunque quede negativo
  const destinos = S.val.destinos.slice();
  if (reg && reg.destino && !destinos.includes(reg.destino)) destinos.push(reg.destino);
  const c = abrirModal(`<div class="m-tit"><h3>${reg ? (reg.estado === "CONFLICTO" ? "Corregir validación" : "Editar validación") : (hist ? "Validación olvidada" : "Validar")}</h3>${horaEd("vh", reg ? reg.fecha : "", "Hora en que se validó")}</div>
    <div class="m-prod">${skuTxt(p.sku, p.producto)}</div>
    <div class="m-info">Disponible <b>${fm(max)}</b>${libre ? ` · <span class="pill warn">por confirmar</span>` : ""}</div>
    <div class="m-fila">
      <div class="field f-dest"><span>Destino</span>${miniSel("vd", destinos, reg ? reg.destino : "", "Escoge…", "＋ Otro destino…")}</div>
      <label class="field f-cant"><span>Cantidad ${unBtn(cpeDe(p.sku))}</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="vc" value="${reg ? reg.cantidad : ""}" placeholder="0" autofocus></label></div>
    <label class="field hidden" id="otroF"><span>Nuevo destino (queda en la lista)</span><input type="text" id="otro" placeholder="Ej: Mayoristas"></label>
    <div class="small m-res" id="vr"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="vok">${reg ? "Guardar" : "Validar"}</button></div>`);
  const horaIni = $("#vh", c).value;
  const cant = () => Number(cajasDe($("#vc", c))) || 0;
  const destino = () => $("#vd", c).dataset.v === "__otro" ? $("#otro", c).value.trim() : ($("#vd", c).dataset.v || "");
  const upd = () => {
    const n = cant(), resto = max - n;
    $("#otroF", c).classList.toggle("hidden", $("#vd", c).dataset.v !== "__otro");
    $("#vr", c).innerHTML = n ? (resto < 0 ? (libre ? `<span style="color:var(--warn)">Queda en ${fm(resto)} (producto por confirmar).</span>` : `<span style="color:var(--bad)">⛔ Excede el disponible por ${fm(-resto)} cajas.</span>`) : `Quedarán <b>${fm(resto)}</b> cajas.`) : "";
    $("#vok", c).disabled = !n || (resto < 0 && !libre) || !destino();
  };
  $("#vd", c).addEventListener("elegido", () => { upd(); if ($("#vd", c).dataset.v === "__otro") $("#otro", c).focus(); else $("#vc", c).focus(); });
  $("#vc", c).oninput = upd; $("#otro", c).oninput = upd;
  $("#vc", c).onkeydown = e => { if (e.key === "Enter" && !$("#vok", c).disabled) $("#vok", c).click(); };
  upd();
  $("#vok", c).onclick = async () => {
    const d = destino();
    const horaElegida = $("#vh", c).value && $("#vh", c).value !== horaIni;
    const obj = { sku: p.sku, destino: d, cantidad: cant(), nota: reg ? reg.nota : "", turnoId: S.val.turno.id, hora: horaElegida || hist ? $("#vh", c).value : ahoraTxt(), horaElegida: !!horaElegida };
    if (reg || hist) {
      const btn = $("#vok", c); ocupado(btn, true);
      try { await guardarVal(reg ? api("webValEditar", reg.id, obj, S.valTurno || "") : api("webValRegistrar", obj, S.valTurno)); ocupado(btn, false); cerrarModal(true); toast("Guardado", "ok"); } catch (e) { ocupado(btn, false); }
      return;
    }
    // Validación optimista: la pantalla descuenta ya y el servidor confirma por detrás
    cerrarModal(true);
    const tmp = Object.assign({ _tmp: Date.now() }, obj);
    S.valEnviando.push(tmp);
    if (S.vista === "validacion") pintarVal();
    toast(`✔ ${fm(obj.cantidad)} cajas de ${p.producto} para ${d}`, "ok", 3000);
    try {
      const r = await api("webValRegistrar", obj);
      S.valEnviando = S.valEnviando.filter(x => x !== tmp);
      S.val = r.estado; ls.setJ("val", S.val);
      if (r.resultado && r.resultado.conflicto) toast("La validación quedó en conflicto: ya no alcanzaba el saldo.", "bad", 8000);
    } catch (e) {
      S.valEnviando = S.valEnviando.filter(x => x !== tmp);
      if (e.red) encolar("webValRegistrar", [Object.assign({ offline: true }, obj)], `Validar ${obj.cantidad} cajas de ${p.sku} para ${d}`);
      else toast("No se registró: " + e.message, "bad", 8000);
    }
    if (S.vista === "validacion" && !modalAbierto()) pintarVal();
  };
}

// Cantidad inicial por zona (Bodega, PK y KA) y el total; «Sumar» agrega a lo que ya había
// Bodega arranca en estibas (lo que ya estaba en cajas se muestra en estibas si son completas)
const campoZona = (id, l, v, cpe) => { const d = l === "Bodega" ? "est" : "cj", r = cantIni(v, cpe, d);
  return `<label class="field f-zona"><span>${l}${cpe !== undefined ? " " + unBtn(cpe, d, r.def) : ""}</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="${id}" value="${r.v}" placeholder="${r.def === "est" ? "estibas" : "—"}"></label>`; };
function modalInicial(p, sumar) {
  let modo = "fijar";
  const vacia = x => x === "" || x === null || x === undefined;
  const hayZ = [p.bodega, p.ka, p.pk].some(x => !vacia(x));
  const ant = { bodega: hayZ ? p.bodega : (p.inicial ? p.inicial : ""), pk: hayZ ? p.pk : "", ka: hayZ ? p.ka : "" };
  const c = abrirModal(`<div class="m-tit"><h3>Cantidad inicial</h3>${horaEd("ih", p.contadoEn, "Hora en que se contó")}</div>
    <div class="m-prod">${skuTxt(p.sku, p.producto)}</div>
    <div class="seg seg-sm" id="imo"><button data-m="fijar" class="on">Corregir</button><button data-m="sumar">＋ Sumar</button></div>
    <div class="m-zonas">${campoZona("iB", "Bodega", ant.bodega, cpeDe(p.sku))}${campoZona("iK", "KA", ant.ka, cpeDe(p.sku))}${campoZona("iP", "PK", ant.pk, cpeDe(p.sku))}<div class="z-tot"><span>Total</span><b id="iT">0</b></div></div>
    <label class="field f-reemp"><span>♻️ De esto, reempaque ${unBtn(cpeDe(p.sku), "cj")}</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="iR" value="${vacia(p.reempaque) ? "" : p.reempaque}" placeholder="0"></label>
    <div class="m-cifras"><span class="vc-val">Validado <b>${fm(p.validado)}</b></span>${verWms() && p.wmsCajas !== undefined ? `<span class="muted small">WMS hoy ${fm(p.wmsCajas)}</span>` : ""}</div>
    <div class="check solo-cuadro"><input type="checkbox" id="iC" ${p.porConfirmar ? "checked" : ""} aria-label="Cantidad por confirmar"><span>Cantidad por confirmar</span></div>
    <div class="small m-res" id="ir"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="iok">Guardar</button></div>`);
  const horaIni = $("#ih", c).value;
  const val = id => cajasDe($("#" + id, c));
  const upd = () => {
    const z = { bodega: val("iB"), pk: val("iP"), ka: val("iK") };
    const suma = (z.bodega || 0) + (z.pk || 0) + (z.ka || 0);
    const total = modo === "sumar" ? (hayZ ? (p.bodega || 0) + (p.pk || 0) + (p.ka || 0) : p.inicial) + suma : suma;
    $("#iT", c).textContent = fm(total);
    $("#ir", c).innerHTML = (modo === "sumar" ? `Se suma <b>${fm(suma)}</b> a lo que ya había. ` : "") + (total < p.validado ? `<span style="color:var(--bad)">⚠️ Queda por debajo de lo ya validado: el disponible será ${fm(total - p.validado)}.</span>` : `Disponible quedará en <b>${fm(total - p.validado)}</b>.`);
  };
  $("#imo", c).onclick = e => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    modo = b.dataset.m; $$("#imo button", c).forEach(x => x.classList.toggle("on", x === b));
    [["iB", "bodega"], ["iK", "ka"], ["iP", "pk"]].forEach(([id, k]) => { const i = $("#" + id, c); unReset(unCont(i)); mostrarCant(i, modo === "sumar" ? "" : (vacia(ant[k]) ? "" : ant[k])); });
    upd(); $("#iB", c).focus();
  };
  c.addEventListener("input", e => { if (e.target.closest(".f-zona, .f-reemp")) { e.target.value = e.target.value.replace(/\D/g, ""); upd(); } });
  upd();
  if (sumar) $("#imo [data-m=sumar]", c).click();
  $("#iok", c).onclick = async () => {
    const btn = $("#iok", c); ocupado(btn, true);
    const obj = { bodega: val("iB"), pk: val("iP"), ka: val("iK"), porConfirmar: $("#iC", c).checked, sumar: modo === "sumar", reempaque: val("iR") };
    const hora = $("#ih", c).value !== horaIni ? $("#ih", c).value : (modo === "fijar" ? $("#ih", c).value : "");
    try { await guardarVal(api("webValInicial", p.sku, obj, hora, S.valTurno || ""), modo === "sumar" ? "Cantidad sumada" : "Cantidad inicial actualizada"); ocupado(btn, false); cerrarModal(true); }
    catch (e) { ocupado(btn, false); }
  };
}

// Agregar productos: solo el buscador (SKU o nombre). Los «pocos» salen solo si se marca la casilla.
async function modalAgregar() {
  const sel = new Map();
  const c = abrirModal(`<div class="m-tit"><h3>Agregar productos</h3>${horaEd("agH", "", "Hora en que se contó")}</div>
    <div class="buscador"><div class="bq-fila"><input type="search" id="agQ" placeholder="SKU o nombre del producto…" autocomplete="off"></div></div>
    <label class="check"><input type="checkbox" id="agCo"><span>Mostrar los de la <b>conciliación</b> (de este turno o del anterior)</span></label>
    <div class="ag-list hidden" id="agCL"></div>
    <label class="check"><input type="checkbox" id="agP"><span>Mostrar los <b>pocos</b> (debajo de su mínimo)</span></label>
    <div class="ag-list hidden" id="agPL"></div>
    <div id="agS"></div>
    <div class="modal-actions"><span class="muted small" id="agC">Ninguno</span><button class="btn" data-x>Cancelar</button><button class="btn primary" id="agOk" disabled>Agregar</button></div>`, { wide: true });
  const enTurno = new Set(S.val.productos.map(p => p.sku));
  let pocos = null, concs = null;
  const cuenta = () => { $("#agC", c).textContent = sel.size ? `${sel.size} producto${sel.size > 1 ? "s" : ""}` : "Ninguno"; $("#agOk", c).disabled = !sel.size; };
  // Cada producto escogido: Bodega, PK y KA (vacío = no se contó ahí) y si la cantidad está por confirmar
  const pintarSel = () => {
    $("#agS", c).innerHTML = [...sel.values()].map(x => `<div class="ag-sel" data-sku="${h(x.sku)}"><div class="ag-st">${skuTxt(x.sku, x.producto)}<button type="button" class="btn sm icon del" data-q="${h(x.sku)}" title="Quitar de la lista" aria-label="Quitar">✕</button></div>
      <div class="m-zonas">${campoZona("b" + x.sku, "Bodega", x.bodega, cpeDe(x.sku))}${campoZona("k" + x.sku, "KA", x.ka, cpeDe(x.sku))}${campoZona("p" + x.sku, "PK", x.pk, cpeDe(x.sku))}<div class="z-tot"><span>Total</span><b>${fm((x.bodega || 0) + (x.pk || 0) + (x.ka || 0))}</b></div></div>
      <label class="field f-reemp"><span>♻️ De esto, reempaque ${unBtn(cpeDe(x.sku), "cj")}</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="r${h(x.sku)}" value="${x.reempaque === "" || x.reempaque === undefined ? "" : x.reempaque}" placeholder="0"></label>
      <div class="check solo-cuadro"><input type="checkbox" data-pc="${h(x.sku)}" ${x.porConfirmar ? "checked" : ""} aria-label="Por confirmar"><span>No sé la cantidad real: <b>por confirmar</b></span></div></div>`).join("");
    cuenta();
  };
  // cant = conteos de la conciliación (en cajas) para empezar; se pueden corregir antes de agregar
  const agregar = (sku, prod, cant, sinFoco) => {
    // Si ya está en el turno se abre de una vez su cantidad (para sumar o corregir)
    if (enTurno.has(sku)) { const p = S.val.productos.find(x => x.sku === sku); if (!sel.size && p) { cerrarModal(true); toast("Ya está en el turno: suma o corrige su cantidad.", "", 3000); modalInicial(p, true); } else toast("Ese producto ya está en el turno.", "warn"); return; }
    if (!sel.has(sku)) sel.set(sku, Object.assign({ sku: sku, producto: prod, bodega: "", pk: "", ka: "", reempaque: "", porConfirmar: false }, cant || {}));
    pintarSel();
    const i = $("#b" + sku, c); if (i && !sinFoco) i.focus();
  };
  const concDe = sku => { for (const cc of concs || []) { const x = cc.items.find(y => y.sku === sku); if (x) return x; } return null; };
  const cantConc = x => x ? { bodega: x.bodega, ka: x.ka, pk: x.pk, reempaque: x.reempaque === undefined ? "" : x.reempaque } : null;
  const marcarListas = () => $$("#agCL input[data-sku], #agPL input[data-sku]", c).forEach(i => { if (!i.disabled && !i.dataset.todos) i.checked = sel.has(i.dataset.sku); });
  autoSku($("#agQ", c), p => agregar(p.sku, p.prod), { limpiar: true });
  c.addEventListener("input", e => {
    const ir = e.target.closest(".f-reemp input");
    if (ir) { ir.value = ir.value.replace(/\D/g, ""); const bx = ir.closest(".ag-sel"); if (bx) sel.get(bx.dataset.sku).reempaque = cajasDe(ir); return; }
    const i = e.target.closest(".f-zona input"); if (!i) return;
    i.value = i.value.replace(/\D/g, "");
    const box = i.closest(".ag-sel"); if (!box) return;
    const x = sel.get(box.dataset.sku), k = { b: "bodega", p: "pk", k: "ka" }[i.id[0]];
    x[k] = cajasDe(i);
    box.querySelector(".z-tot b").textContent = fm((x.bodega || 0) + (x.pk || 0) + (x.ka || 0));
  });
  c.addEventListener("change", e => {
    const pc = e.target.closest("[data-pc]"); if (pc) { sel.get(pc.dataset.pc).porConfirmar = pc.checked; return; }
    // Todos los de una conciliación
    const td = e.target.closest("#agCL input[data-todos]");
    if (td) {
      const cc = (concs || []).find(x => x.id === td.dataset.todos);
      if (cc) cc.items.filter(x => !x.enTurno && !enTurno.has(x.sku)).forEach(x => { if (td.checked) { if (!sel.has(x.sku)) agregar(x.sku, x.producto, cantConc(x), true); } else sel.delete(x.sku); });
      pintarSel(); marcarListas(); return;
    }
    const cb = e.target.closest("#agPL input[type=checkbox], #agCL input[data-sku]");
    if (cb) { if (cb.checked) agregar(cb.dataset.sku, cb.dataset.prod, cb.closest("#agCL") ? cantConc(concDe(cb.dataset.sku)) : null); else { sel.delete(cb.dataset.sku); pintarSel(); } marcarListas(); }
  });
  c.addEventListener("click", e => { const q = e.target.closest("[data-q]"); if (!q) return; sel.delete(q.dataset.q); pintarSel(); marcarListas(); });
  $("#agCo", c).onchange = async () => {
    const L = $("#agCL", c);
    L.classList.toggle("hidden", !$("#agCo", c).checked);
    if (!$("#agCo", c).checked) return;
    if (!concs) {
      L.innerHTML = loader("Cargando conciliación…");
      try { concs = await api("webValConc", S.valTurno || ""); } catch (er) { L.innerHTML = errBox(er); return; }
    }
    const cz = x => [["Bodega", x.bodega], ["KA", x.ka], ["PK", x.pk]].filter(z => z[1] !== "" && z[1] !== null && z[1] !== undefined).map(z => `${z[0]} ${fm(z[1])}`).join(" · ");
    L.innerHTML = concs.length ? concs.map(cc => { const libres = cc.items.filter(x => !x.enTurno && !enTurno.has(x.sku)).length;
      return `<div class="ag-conc"><label class="ag-row ag-ct"><input type="checkbox" data-todos="${h(cc.id)}" ${libres ? "" : "disabled"}><div><b>${h(cc.texto)}</b><div class="sub">${cc.items.length} producto${cc.items.length > 1 ? "s" : ""}${libres ? ` · marcar todos los que faltan (${libres})` : " · ya están todos en el turno"}</div></div></label>
        ${cc.items.map(x => { const ya = x.enTurno || enTurno.has(x.sku); return `<label class="ag-row ${ya ? "dis" : ""}"><input type="checkbox" data-sku="${h(x.sku)}" data-prod="${h(x.producto)}" ${sel.has(x.sku) ? "checked" : ""} ${ya ? "disabled" : ""}>
          <div>${skuTxt(x.sku, x.producto)}<div class="sub">${cz(x) ? `Conciliación: ${cz(x)} cajas` : "Sin conteo en la conciliación"}${ya ? " · <b>ya está</b>" : ""}</div></div></label>`; }).join("")}</div>`; }).join("")
      : `<p class="muted small">No hay conciliación de este turno ni del turno anterior con productos.</p>`;
  };
  $("#agP", c).onchange = async () => {
    const L = $("#agPL", c);
    L.classList.toggle("hidden", !$("#agP", c).checked);
    if (!$("#agP", c).checked) return;
    if (!pocos) {
      L.innerHTML = loader("Cargando pocos…");
      try { pocos = await api("webValSugerencias", S.valTurno || ""); } catch (er) { L.innerHTML = errBox(er); return; }
    }
    L.innerHTML = pocos.length ? pocos.map(it => `<label class="ag-row ${enTurno.has(it.sku) ? "dis" : ""}"><input type="checkbox" data-sku="${h(it.sku)}" data-prod="${h(it.producto)}" ${sel.has(it.sku) ? "checked" : ""} ${enTurno.has(it.sku) ? "disabled" : ""}>
      <div>${skuTxt(it.sku, it.producto)}${it.prio ? ' <span class="pill bad">PRIORIDAD</span>' : ""}<div class="sub">WMS ${fm(it.cajas)} cajas · ≈ ${fm(it.estibas)} de mín. ${fm(it.minimo)} estibas${enTurno.has(it.sku) ? " · <b>ya está</b>" : ""}</div></div></label>`).join("") : `<p class="muted small">No hay productos por debajo de su mínimo.</p>`;
  };
  $("#agOk", c).onclick = async () => {
    const btn = $("#agOk", c); ocupado(btn, true);
    const hora = $("#agH", c).value;
    try {
      const r = await guardarVal(api("webValAgregar", [...sel.values()].map(x => Object.assign({ contadoEn: hora }, x)), S.valTurno || ""));
      ocupado(btn, false); cerrarModal(true);
      toast(`${r.resultado.agregados} producto(s) agregados`, "ok");
      if (r.resultado.omitidos.length) toast("Omitidos: " + r.resultado.omitidos.join(" · "), "bad", 8000);
    } catch (e) { ocupado(btn, false); }
  };
  cargarCat().catch(() => null);
  if (window.innerWidth > 699) $("#agQ", c).focus();
}

// =====================================================================
// ENTREGA DE TURNO
// =====================================================================
const SECC = { BODEGA: { t: "🏭 Bodega", un: "Estibas", mod: true }, TPC: { t: "🏷️ TPC", un: "Estibas", mod: true }, KA: { t: "🏬 KA", un: "Cajas", mod: false }, PK: { t: "🛒 PK", un: "Cajas", mod: false } };
// «1 estiba», «4 estibas», «1 caja», «30 cajas»
const UN_PAL = { Estibas: ["estiba", "estibas"], Cajas: ["caja", "cajas"], Unidades: ["unidad", "unidades"] };
const unPal = (n, un) => `${fm(n)} ${(UN_PAL[un] || [un, un])[Number(n) === 1 ? 0 : 1]}`;
// Total por unidad (2 estibas + 2 estibas = 4 estibas, y aparte la suma de las cajas)
const totalUn = arr => { const t = {}; arr.forEach(x => { t[x.un] = (t[x.un] || 0) + (Number(x.n) || 0); }); return ["Estibas", "Cajas", "Unidades"].filter(u => t[u] !== undefined).map(u => unPal(t[u], u)).join(" <b class=\"mas\">+</b> "); };
// Sin cantidades = «–» (falta contar, sin color) · un 0 contado se ve igual que cualquier número («0 cajas»)
const cantChips = (arr, s) => {
  if (!arr || !arr.length) return `<span class="cant-pend" title="Falta contar">–</span>`;
  if ((s === "KA" || s === "PK") && arr.length > 1) return `<span class="cant tot"><b>${totalUn(arr)}</b></span><span class="muted small">(${arr.length} conteos sumados)</span>`;
  const tot = arr.length > 1 ? `<span class="cant tot">Total: <b>${totalUn(arr)}</b></span>` : "";
  return tot + arr.map(x => `<span class="cant">${unPal(x.n, x.un).replace(/^([\d.]+)/, "<b>$1</b>")}${x.m ? ` ${modChip(x.m)}` : ""}</span>`).join("");
};
// Lo que vino de una conciliación y nadie ha revisado (al editarlo deja de estar marcado)
const esHeredadoEnt = x => /^Conciliación/.test(x.origen || "");
S.entTurno = null;

async function cargarEnt() {
  if (S.entTurno) { S.ent = await api("webEnt", S.entTurno); return S.ent; }
  try { S.ent = await api("webEnt"); ls.setJ("ent", S.ent); }
  catch (e) { const c = ls.getJ("ent", null); if (e.red && c) S.ent = c; else throw e; }
  return S.ent;
}
// Suma lo que está guardándose o en la cola (se ve al instante)
function entConPendientes() {
  const en = JSON.parse(JSON.stringify(S.ent));
  if (!en.turno) return en;
  const ctx = S.entTurno || "";
  noConfirmados("webEntGuardar").filter(x => (x.args[4] || "") === ctx).forEach(x => {
    const [s, sku, prod, cant] = x.args;
    const lista = en.secciones[s]; if (!lista) return;
    const it = lista.find(y => y.sku === sku);
    if (it) { it.cant = cant; it.pendiente = true; } else {
      lista.push({ sku: sku, producto: prod, cant: cant, pendiente: true, usuario: x.quien, actualizado: x.ts, origen: "Usuario" });
      // Igual que el servidor: lo nuevo en KA o PK aparece también en la otra y en Bodega con 0
      if (s === "KA" || s === "PK") ["BODEGA", "KA", "PK"].filter(o => o !== s && !en.secciones[o].some(y => y.sku === sku))
        .forEach(o => en.secciones[o].push({ sku: sku, producto: prod, cant: [], pendiente: true, usuario: x.quien, actualizado: x.ts, origen: `Automático (se agregó en ${s})` }));
    }
  });
  noConfirmados("webEntNota").filter(x => (x.args[1] || "") === ctx).forEach(x => en.notas.push({ id: "", hora: x.ts, usuario: x.quien, texto: x.args[0], pendiente: true }));
  return en;
}

VISTAS.entrega = async (el, p, vigente) => {
  S.entTurno = p.turnoId || null;
  const c = !S.entTurno && (S.ent && !S.ent.historial ? S.ent : ls.getJ("ent", null));
  if (c) { S.ent = c; pintarEnt(el); }
  await Promise.all([cargarEnt(), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  if (!c) pintarEnt(el); else if (!mismo(c, S.ent)) refrescarVista(() => pintarEnt());
};

function pintarEnt(el) {
  quitarChip();
  el = el || $("#view");
  const en = entConPendientes(), esc = puede("validador"), hist = !!S.entTurno;
  let html = cab("📋 Entrega de turno", hist ? "" : "Lo que se cuenta en cada área") + `<div id="tb"></div>`;
  if (!en.turno) { el.innerHTML = html + vacio("Abre el turno para hacer la entrega.", "🔒"); pintarBarra($("#tb", el), en.turnoInfo); return; }
  // «Estoy en»: Bodega, KA o PK muestra solo esa sección (abierta y con lo que falta por contar primero); «Todo» las muestra todas
  const zona = hist ? "" : ls.get("entZona", "");
  const fila = s => x => `<div class="ent-row ${esHeredadoEnt(x) ? "her" : ""} ${x.cant && x.cant.length ? "" : "pend"}"><div class="ent-main"><div>${skuTxt(x.sku, x.producto)}${x.pendiente ? ` <span class="pill warn">guardando…</span>` : ""}${esHeredadoEnt(x) ? ` <span class="pill her-p" title="Viene de la conciliación: revísalo y edítalo si cambió">heredado · revisar</span>` : ""}</div><div class="cants">${cantChips(x.cant, s)}</div><div class="sub">${h(x.origen || "")}${x.usuario ? " · " + h(x.usuario) : ""}${x.actualizado ? " · " + h(fechaCorta(x.actualizado)) : ""}</div></div>
        ${esc ? `<div class="ent-acc"><button class="btn sm icon mas" data-a="mas" data-s="${s}" data-sku="${h(x.sku)}" title="Añadir otra cantidad" aria-label="Añadir otra cantidad">＋</button><button class="btn sm icon" data-a="edit" data-s="${s}" data-sku="${h(x.sku)}" aria-label="Editar">✎</button><button class="btn sm icon del" data-a="del" data-s="${s}" data-sku="${h(x.sku)}" aria-label="Quitar">${ICO_DEL}</button></div>` : ""}</div>`;
  // Cada sección es una tarjeta de su color: cerrada muestra el nombre y cuántos productos tiene
  const sec = s => {
    const it = en.secciones[s], ab = zona ? true : abierto("ent", s);
    const pendN = it.filter(x => !x.cant || !x.cant.length).length;
    // En «Estoy en …» lo que falta contar («–») va primero dentro de cada presentación
    const lista = `<div class="ent-list">${gruposFamilia("ent-" + s, it, fila(s), null, zona ? (a, b) => ((a.cant && a.cant.length) ? 1 : 0) - ((b.cant && b.cant.length) ? 1 : 0) || porNombre(a, b) : null)}</div>`;
    return `<section class="card sec-card plegable sec-${s.toLowerCase()} ${ab ? "abierto" : ""}">
      <div class="pl-cab" ${zona ? "" : `data-plegar="ent|${s}" role="button" tabindex="0"`} aria-expanded="${ab}"><h3><span>${SECC[s].t} <span class="sec-n">${it.length}</span>${pendN ? ` <span class="pill pend-p" title="Falta contar">– ${pendN}</span>` : ""}</span></h3>
        ${esc && it.length ? `<button type="button" class="btn sm danger-ghost sec-vaciar" data-a="vaciar" data-s="${s}" title="Quitar todos los productos de la sección">🧹 Quitar todo</button>` : ""}${zona ? "" : `<span class="pl-flecha" aria-hidden="true">▾</span>`}</div>
      <div class="pl-cuerpo">
      ${it.length ? lista : `<p class="muted small">Sin productos. Toca ＋ para agregar.</p>`}
      </div></section>`;
  };
  // Si ya se está agregando a mano, la precarga se bloquea (llenaría todo por error)
  const aMano = ["BODEGA", "TPC", "KA", "PK"].some(s2 => en.secciones[s2].some(x => !/^(WMS|Conciliación|Validación)/.test(x.origen || "")));
  S.entAMano = aMano;
  // 📸 Foto de TPC (con la fecha) para mandarla al grupo de tapacódigos: solo en la versión web
  const btnFotoTpc = window.FRECS_WEB ? `<button class="btn sm" data-a="fototpc" title="Foto de TPC con la fecha, para el grupo de tapacódigos"><span class="ic">📸</span><span class="txt">Foto TPC</span></button>` : "";
  const botonesTurno = (esc && !hist ? `<button class="btn sm" data-a="precargar" title="Precargar (pocos o la conciliación del turno)"><span class="ic">⤓</span><span class="txt">Precargar</span></button>` : "") + btnFotoTpc + botonesPDF("ENTREGA", "PDF", en.turno.id);
  const abN = abierto("entn", "notas");
  const cp = !hist && esc && en.concPropia && ls.get("entConcNo", "") !== en.turno.id + "|" + en.concPropia.id ? en.concPropia : null;
  // Lo último que se trajo de una conciliación (se puede deshacer mientras sea el mismo turno)
  const dz0 = ls.getJ("entDeshacer", null), dz = !hist && esc && dz0 && dz0.turnoId === en.turno.id && dz0.items && dz0.items.length ? dz0 : null;
  html += `
    ${dz ? `<section class="card ent-dz"><div><b>↩️ Se trajo la conciliación ${h(dz.conc)}</b><div class="sub">${dz.items.length} conteo(s) de Bodega, KA y PK. Si te equivocaste, deshazlo: se quita lo que se agregó y lo que estaba sin contar vuelve a como estaba (lo que ya cambiaste a mano se respeta).</div></div>
      <div class="row"><button class="btn sm" data-a="dzok">Listo</button><button class="btn sm warn" data-a="dzdes">Deshacer</button></div></section>` : ""}
    ${cp ? `<section class="card ent-cp"><div><b>⚖️ Hay conciliación del turno ${h(cp.numero)}${cp.por && !cp.mia ? ` (la hizo ${h(cp.por)})` : ""}</b><div class="sub">${cp.porTraer} conteo(s) de Bodega, KA y PK que aún no están en la entrega. Se traen con sus valores (en cajas) para revisarlos y editarlos.</div></div>
      <div class="row"><button class="btn sm" data-a="cpno">No, gracias</button><button class="btn sm primary" data-a="cptraer">Traer</button></div></section>` : ""}
    ${hist ? "" : `<div class="seg seg-sm ent-zona" id="entZ"><span class="ez-l">📍 Estoy en</span>${[["", "Todo"], ["BODEGA", "Bodega"], ["KA", "KA"], ["PK", "PK"]].map(([k, t]) => `<button type="button" data-ez="${k}" class="${zona === k ? "on" : ""}">${t}</button>`).join("")}</div>`}
    ${zona ? sec(zona) : `<div class="grid2"><div class="col-sec">${sec("BODEGA")}${sec("TPC")}</div><div class="col-sec">${sec("KA")}${sec("PK")}</div></div>`}
    ${seccionReconteo(en, esc)}
    <section class="card notas-card plegable ${abN ? "abierto" : ""}" style="margin-top:14px"><div class="pl-cab" data-plegar="entn|notas" role="button" tabindex="0" aria-expanded="${abN}"><h3>🗒️ Notas del turno <span class="sec-n">${en.notas.length}</span></h3><span class="pl-flecha" aria-hidden="true">▾</span></div>
      <div class="pl-cuerpo"><ol class="notas-l">${en.notas.map(n => `<li><div class="row sb" style="flex-wrap:nowrap;align-items:flex-start"><span>${h(n.texto)}${n.pendiente ? ` <span class="pill warn">guardando…</span>` : ""}</span>${esc && n.id ? `<span class="row" style="flex-wrap:nowrap"><button class="btn sm icon" data-a="nedit" data-id="${h(n.id)}">✎</button><button class="btn sm icon del" data-a="ndel" data-id="${h(n.id)}">${ICO_DEL}</button></span>` : ""}</div><div class="sub">${h(soloHora(n.hora))} · ${h(n.usuario)}</div></li>`).join("")}</ol>
      ${esc ? `<div class="form-row" style="margin:10px 0 0"><label class="field"><span>Nueva novedad</span><input type="text" id="nNota" placeholder="Ej: llegó producto nuevo de Club Colombia 850"></label><button class="btn primary sm" data-a="nota">Agregar</button></div>` : ""}</div></section>
    ${esc && !hist ? botonGuardar("gturno", "Guardar", puedoEliminar(en.turno.abiertoPor) ? "cturno" : "", "Cancelar") : ""}
    ${esc ? fab("add", "Agregar a la entrega") : ""}`;
  el.innerHTML = html;
  // Lo validado que aún no está en la entrega se trae solo (una vez por turno), sin valor, para recontarlo
  if (!hist && esc && (en.validados || []).some(v => !v.enEntrega) && S.entSync !== en.turno.id) {
    S.entSync = en.turno.id;
    api("webEntTraerValidados").then(r => { if (r && r.estado) { S.ent = r.estado; ls.setJ("ent", S.ent); if (S.vista === "entrega" && !modalAbierto()) pintarEnt(); } }).catch(() => { S.entSync = null; });
  }
  if (hist) $("#tb", el).innerHTML = bannerHist(en.turno, "ENTREGA") + (window.FRECS_WEB ? `<div class="barra-acc barra-mini"><button class="btn sm" data-a="fototpc"><span class="ic">📸</span><span class="txt">Foto TPC</span></button></div>` : "");
  else pintarBarra($("#tb", el), en.turnoInfo, false, botonesTurno);
  const nn = $("#nNota", el); if (nn) nn.onkeydown = e => { if (e.key === "Enter") agregarNota(); };
  el.onclick = e => {
    if (hist && onBanner(e, en.turno, "ENTREGA")) return;
    const z = e.target.closest("[data-ez]"); if (z) { ls.set("entZona", z.dataset.ez); pintarEnt(); return; }
    if (e.target.closest('[data-a="fototpc"]')) { fotoTpc(en); return; }
    onEntClick(e);
  };
}

// Reconteo de los validados: lo contado en la entrega (Bodega + KA + PK + TPC, en cajas) contra lo que debería quedar
// (inicial − validado). No se escribe aquí: sale solo de lo que se cuenta en cada zona de la entrega.
const recUn = () => ls.get("recUn", "cj");
const enUn = (n, cpe) => recUn() === "est" && cpe ? (Math.round(n / cpe * 10) / 10) : n;
const fmUn = (n, cpe) => n === null || n === undefined ? "—" : fm(enUn(n, cpe));
const difRec = v => { if (v.diferencia === null || v.diferencia === undefined) return `<span class="muted">—</span>`; const d = v.diferencia; return d ? `<span class="rc-dif ${d < 0 ? "neg" : "pos"}">${d > 0 ? "+" : ""}${fmUn(d, v.cpe)}</span>` : `<span class="rc-dif ok">✓ cuadra</span>`; };
function seccionReconteo(en, esc) {
  const vs = en.validados || [];
  if (!vs.length) return "";
  const ab = abierto("entr", "rec"), listos = vs.filter(v => v.contado !== null && !v.faltan.length).length;
  const un = recUn() === "est" ? "estibas" : "cajas";
  return `<section class="card rec-card plegable ${ab ? "abierto" : ""}" style="margin-top:14px"><div class="pl-cab" data-plegar="entr|rec" role="button" tabindex="0" aria-expanded="${ab}"><h3>🔁 Reconteo de validados <span class="sec-n">${listos}/${vs.length}</span></h3><span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo"><div class="rec-top"><p class="muted small ayuda">Se suma solo lo contado en <b>Bodega, KA, PK y TPC</b> de esta entrega y se compara con lo que debería quedar (inicial − validado).</p>
      <label class="rec-un"><span>Ver en</span>${miniSel("recU", ["Cajas", "Estibas"], recUn() === "est" ? "Estibas" : "Cajas").replace('class="mini-sel"', 'class="mini-sel ms-un"')}</label></div>
    <div class="rec-tabla"><div class="rec-h"><span>Producto</span><span>Inicial</span><span>Validado</span><span>Debe quedar</span><span>Contado</span><span>Diferencia</span></div>
    ${vs.map(v => `<div class="rec-row ${v.faltan.length ? "falta" : ""}"><div class="rec-p">${skuTxt(v.sku, v.producto)}${v.faltan.length ? `<span class="z-falta">falta ${h(v.faltan.join(", "))}</span>` : ""}${recUn() === "est" && !v.cpe ? `<span class="muted small"> (sin «Cant x Estibas»: en cajas)</span>` : ""}</div>
      <span class="r-ini" data-l="Inicial"><b>${fmUn(v.inicial, v.cpe)}</b></span><span data-l="Validado"><b>${fmUn(v.validado, v.cpe)}</b></span><span class="r-deb" data-l="Debe quedar"><b>${fmUn(v.disponible, v.cpe)}</b></span><span class="r-cont" data-l="Contado"><b>${fmUn(v.contado, v.cpe)}</b></span><span data-l="Diferencia">${difRec(v)}</span></div>`).join("")}</div>
    <p class="muted small" style="margin-bottom:0">En ${un}. ${vs.some(v => v.faltan.length) ? "«Falta» = zonas donde el producto está en la entrega pero todavía no se contó." : ""}</p></div></section>`;
}
document.addEventListener("elegido", e => { if (e.target.id !== "recU") return; ls.set("recUn", e.target.dataset.v === "Estibas" ? "est" : "cj"); if (S.vista === "entrega") pintarEnt(); });

// Guardar sin esperar: se pinta ya y el servidor confirma por detrás
function guardarEntRapido(fn, args, desc, okMsg) {
  enviarOptimista(fn, args, desc, r => { if (r && r.estado) { S.ent = r.estado; if (!S.entTurno) ls.setJ("ent", S.ent); } if (S.vista === "entrega" && !modalAbierto()) pintarEnt(); });
  if (S.vista === "entrega") pintarEnt();
  if (okMsg) toast(okMsg, "ok", 2000);
}
async function guardarEnt(fn, args, okMsg) {
  try { const r = await api(fn, ...args); S.ent = r.estado; if (!S.entTurno) ls.setJ("ent", S.ent); if (okMsg) toast(okMsg, "ok"); }
  catch (e) { toast(e.red ? "Sin conexión: esta acción necesita conexión." : e.message, "bad", 7000); }
  if (S.vista === "entrega") pintarEnt();
}
function agregarNota() {
  const i = $("#nNota"); const t = i.value.trim(); if (!t) return;
  i.value = "";
  guardarEntRapido("webEntNota", [t, S.entTurno || ""], `Nota: ${t.substring(0, 40)}`, "Punto agregado");
}
async function onEntClick(e) {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, en = entConPendientes(), T = S.entTurno || "";
  if (a === "add") return modalEntItem(b.dataset.s || ls.get("entZona", "") || S.entSec || Object.keys(SECC).find(s2 => abierto("ent", s2)) || "BODEGA", null, true);
  if (a === "gturno") return modalCerrarTurno();
  if (a === "cturno") return cancelarTurno(en.turno);
  if (a === "cpno") { ls.set("entConcNo", en.turno.id + "|" + en.concPropia.id); pintarEnt(); return; }
  if (a === "cptraer") {
    ocupado(b, true, "Trayendo…");
    try { const r = await api("webEntPrecargar", ["BODEGA", "KA", "PK"], { fuente: "conc" }); S.ent = r.estado; ls.setJ("ent", S.ent); if (r.resultado.deshacer) ls.setJ("entDeshacer", r.resultado.deshacer); toast(`Traído de la conciliación ${r.resultado.de || ""}: Bodega ${r.resultado.BODEGA} · KA ${r.resultado.KA} · PK ${r.resultado.PK}`, "ok", 6000); }
    catch (er) { toast(er.message, "bad", 7000); }
    pintarEnt(); return;
  }
  if (a === "dzok") { ls.del("entDeshacer"); pintarEnt(); return; }
  if (a === "dzdes") {
    const dz = ls.getJ("entDeshacer", null); if (!dz) return pintarEnt();
    if (!(await confirmar("Deshacer lo traído", `¿Deshacer lo que se trajo de la conciliación <b>${h(dz.conc)}</b>? Se quitan los productos que se agregaron y lo que estaba sin contar vuelve a quedar sin contar.`, "Deshacer", true))) return;
    ocupado(b, true, "Deshaciendo…");
    try { const r = await api("webEntDeshacerConc", dz); S.ent = r.estado; ls.setJ("ent", S.ent); ls.del("entDeshacer"); ls.del("entConcNo"); toast(r.deshechos ? `Deshecho: ${r.deshechos} conteo(s)` : "No había nada para deshacer (ya lo habían cambiado).", "ok", 5000); }
    catch (er) { toast(er.message, "bad", 7000); }
    pintarEnt(); return;
  }
  if (a === "edit") return modalEntItem(b.dataset.s, en.secciones[b.dataset.s].find(x => x.sku === b.dataset.sku));
  if (a === "mas") return modalEntItem(b.dataset.s, en.secciones[b.dataset.s].find(x => x.sku === b.dataset.sku), false, true);
  if (a === "del") {
    const it = en.secciones[b.dataset.s].find(x => x.sku === b.dataset.sku);
    if (!(await confirmar("Quitar de la entrega", `¿Quitar ${skuTxt(it.sku, it.producto)} de ${SECC[b.dataset.s].t}?`, "Quitar", true))) return;
    return guardarEnt("webEntQuitar", [b.dataset.s, it.sku, T], "Quitado");
  }
  if (a === "vaciar") {
    const s2 = b.dataset.s, n = en.secciones[s2].length;
    if (!(await confirmar("Quitar toda la sección", `¿Quitar los <b>${n}</b> productos de <b>${SECC[s2].t}</b>? Sirve si se precargó por error. No se puede deshacer.`, "Quitar todo", true))) return;
    return guardarEnt("webEntQuitarSeccion", [s2, T], `${SECC[s2].t}: sección vacía`);
  }
  if (a === "nota") return agregarNota();
  if (a === "ndel") { if (!(await confirmar("Quitar punto", "¿Quitar este punto de la nota?", "Quitar", true))) return; return guardarEnt("webEntNotaQuitar", [b.dataset.id, T], "Punto quitado"); }
  if (a === "nedit") {
    const n = en.notas.find(x => x.id === b.dataset.id);
    const c = abrirModal(`<h3>Editar punto</h3><label class="field"><span>Novedad</span><textarea id="neT">${h(n.texto)}</textarea></label><div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="neOk">Guardar</button></div>`);
    $("#neOk", c).onclick = async () => { const t = $("#neT", c).value.trim(); if (!t) return; cerrarModal(true); await guardarEnt("webEntNotaEditar", [n.id, t, T], "Punto actualizado"); };
    return;
  }
  if (a === "precargar") {
    let fuente = S.entAMano ? "conc" : "pocos";
    const c = abrirModal(`<h3>Precargar la entrega</h3>
      <div class="seg seg-sm" id="prF"><button data-f="conc" class="${fuente === "conc" ? "on" : ""}">⚖️ Conciliación del turno</button><button data-f="pocos" class="${fuente === "pocos" ? "on" : ""}" ${S.entAMano ? "disabled" : ""}>Pocos del sistema</button></div>
      <p class="muted small" id="prT"></p>
      <div id="prS"></div>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="prOk">Precargar</button></div>`);
    const pintarF = () => {
      $$("#prF button", c).forEach(x => x.classList.toggle("on", x.dataset.f === fuente));
      $("#prT", c).innerHTML = fuente === "conc"
        ? `Trae lo contado en la conciliación de este turno o de hoy, <b>la haya hecho quien la haya hecho</b> (a veces se hace en el turno 2): Bodega, KA y PK (en cajas). No toca lo que ya está en la entrega y después se puede deshacer.`
        : (S.entAMano ? `Desactivado: ya estás agregando a mano. Para precargar los pocos, usa «Quitar todo» en cada sección.` : `⚠️ Carga <b>todos</b> los productos con pocas existencias (y los TPC). Pueden ser muchísimos. Se agregan los que falten.`);
      const secs = fuente === "conc" ? ["BODEGA", "KA", "PK"] : Object.keys(SECC);
      $("#prS", c).innerHTML = secs.map(s2 => `<label class="check"><input type="checkbox" data-s="${s2}"><span>${SECC[s2].t}</span></label>`).join("");
    };
    $("#prF", c).onclick = e => { const b2 = e.target.closest("[data-f]"); if (!b2 || b2.disabled) return; fuente = b2.dataset.f; pintarF(); };
    pintarF();
    $("#prOk", c).onclick = async () => {
      const secs = $$("input[data-s]:checked", c).map(x => x.dataset.s);
      if (!secs.length) { toast("Marca al menos una sección.", "bad"); return; }
      if (fuente === "pocos" && S.entAMano) { toast("La precarga de pocos está desactivada porque ya agregaste a mano.", "bad"); return; }
      const btn = $("#prOk", c); ocupado(btn, true, "Precargando…");
      try { const r = await api("webEntPrecargar", secs, { fuente: fuente }); ocupado(btn, false); cerrarModal(true); S.ent = r.estado; ls.setJ("ent", S.ent); if (fuente === "conc" && r.resultado.deshacer) ls.setJ("entDeshacer", r.resultado.deshacer); toast(`Agregados: Bodega ${r.resultado.BODEGA} · TPC ${r.resultado.TPC} · KA ${r.resultado.KA} · PK ${r.resultado.PK}`, "ok", 6000); pintarEnt(); }
      catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
    };
  }
}

function modalEntItem(s, item, elegir, otra) {
  let cfg = SECC[s];
  let prodSel = item ? { sku: item.sku, prod: item.producto } : null;
  let cant = item ? JSON.parse(JSON.stringify(item.cant || [])) : [];
  // «＋»: se abre con una cantidad nueva al final para sumarla a las que ya tiene
  if (!cant.length || otra) cant.push({ n: "", un: cfg.un, m: "" });
  const c = abrirModal(`<h3 id="eiT">${item ? "Editar" : "Agregar"} · ${cfg.t}</h3>
    ${elegir && !item ? `<div class="seg seg-sm" id="eiS">${Object.keys(SECC).map(k => `<button data-s="${k}" class="${k === s ? "on" : ""}">${h(SECC[k].t.replace(/ \(.*\)$/, ""))}</button>`).join("")}</div>` : ""}
    ${item ? `<div class="m-prod">${skuTxt(item.sku, item.producto)}</div>` : `<div class="buscador"><div class="bq-fila"><input type="search" id="eiP" placeholder="SKU o nombre del producto…" autocomplete="off"></div></div><div class="small muted ei-tpc" id="eiTpc"></div>`}
    <div class="field"><span id="eiL">Cantidades ${cfg.mod ? "(cada una con su módulo)" : ""}</span><div id="eiC"></div></div>
    <button class="btn sm" id="eiMas" style="margin-top:6px">＋ Otra cantidad</button>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="eiOk">Guardar</button></div>`, { wide: true });
  const pintarCant = () => {
    $("#eiC", c).innerHTML = cant.map((x, k) => `<div class="cant-ed ${cfg.mod ? "" : "sin-mod"}" data-k="${k}"><span class="cant-n">${k + 1}</span>
      <input type="text" inputmode="decimal" data-f="n" value="${h(x.n)}" placeholder="Cantidad">
      ${miniSel("eu" + k, ["Estibas", "Cajas", "Unidades"], x.un).replace('class="mini-sel"', 'class="mini-sel ms-un" data-f="un"')}
      ${cfg.mod ? `<input type="text" data-f="m" value="${h(x.m)}" placeholder="Módulo" autocapitalize="characters" autocomplete="off">` : ""}
      <button class="btn sm icon" data-q="${k}" title="Quitar">✕</button></div>`).join("");
  };
  pintarCant();
  // TPC: solo los productos de la lista de tapacódigos (Administración); si está vacía, todos
  const filtroSec = () => s === "TPC" ? tpcFiltro() : null;
  const pintarTpc = () => {
    const t = $("#eiTpc", c); if (!t) return;
    const n = (S.tpcLista || []).length;
    t.innerHTML = s === "TPC" && n ? `🏷️ Solo salen los <b>${n}</b> producto${n > 1 ? "s" : ""} de la lista de tapacódigos.` : "";
    const f = filtroSec();
    if (f && prodSel && !f(prodSel)) { prodSel = null; $("#eiP", c).value = ""; }
  };
  pintarTpc();
  if (otra) setTimeout(() => { const ns = $$("#eiC input[data-f=n]", c); if (ns.length) ns[ns.length - 1].focus(); }, 80);
  if ($("#eiS", c)) $("#eiS", c).onclick = e => {
    const b = e.target.closest("[data-s]"); if (!b) return;
    s = b.dataset.s; S.entSec = s; cfg = SECC[s]; pintarTpc();
    $$("#eiS button", c).forEach(x => x.classList.toggle("on", x === b));
    $("#eiT", c).textContent = `Agregar · ${cfg.t}`; $("#eiL", c).textContent = `Cantidades ${cfg.mod ? "(cada una con su módulo)" : ""}`;
    cant = cant.map(x => Object.assign({}, x, { un: x.n === "" ? cfg.un : x.un }));
    pintarCant();
  };
  if (!item) {
    autoSku($("#eiP", c), p => {
      // Si ya está en esa sección se abre de una vez para editar sus cantidades
      const ya = ((S.ent && S.ent.secciones[s]) || []).find(x => x.sku === p.sku);
      if (ya) { cerrarModal(true); toast(`Ya está en ${SECC[s].t}: edita sus cantidades.`, "", 3000); modalEntItem(s, ya); return; }
      prodSel = p; const n = $("#eiC input[data-f=n]", c); if (n) n.focus();
    }, { filtro: filtroSec, max: 20 });
    alLimpiar($("#eiP", c), () => { prodSel = null; });
  }
  $("#eiC", c).addEventListener("input", e => { const r = e.target.closest("[data-k]"); if (!r) return; cant[+r.dataset.k][e.target.dataset.f] = e.target.value; });
  $("#eiC", c).addEventListener("elegido", e => { const r = e.target.closest("[data-k]"); if (!r) return; cant[+r.dataset.k].un = e.target.dataset.v; });
  $("#eiC", c).addEventListener("click", e => { const q = e.target.closest("[data-q]"); if (!q) return; cant.splice(+q.dataset.q, 1); if (!cant.length) cant.push({ n: "", un: cfg.un, m: "" }); pintarCant(); });
  $("#eiMas", c).onclick = () => { cant.push({ n: "", un: cfg.un, m: "" }); pintarCant(); };
  $("#eiOk", c).onclick = () => {
    if (!prodSel) { const v = $("#eiP", c).value.trim(); const m = v.match(/^(\d+)/); const f = m ? (S.cat || []).find(x => x.sku === m[1]) : (v ? buscarCat(v, 1, filtroSec())[0] : null); if (f) prodSel = f; }
    if (!prodSel) { toast("Escoge el producto de la lista.", "bad"); return; }
    if (!item && filtroSec() && !filtroSec()(prodSel)) { toast(`${prodSel.sku} no está en la lista de tapacódigos (Administración → Tapacódigos).`, "bad", 6000); return; }
    const limpias = cant.map(x => ({ n: String(x.n).replace(",", "."), un: x.un, m: (x.m || "").trim().toUpperCase() })).filter(x => x.n !== "" || x.m);
    if (limpias.some(x => isNaN(Number(x.n)) || Number(x.n) < 0)) { toast("Revisa las cantidades.", "bad"); return; }
    cerrarModal(true);
    guardarEntRapido("webEntGuardar", [s, prodSel.sku, prodSel.prod, limpias.map(x => ({ n: Number(x.n) || 0, un: x.un, m: x.m })), S.entTurno || ""], `Entrega ${s}: ${prodSel.sku}`, "Guardado");
  };
}

// =====================================================================
// CONCILIACIÓN Y PRE-CONCILIACIÓN
// =====================================================================
S.concId = null;
async function cargarConc() {
  if (S.concId) { S.conc = await api("webConc", S.concId); return S.conc; }
  try { S.conc = await api("webConc"); ls.setJ("conc", S.conc); }
  catch (e) { const c = ls.getJ("conc", null); if (e.red && c) S.conc = c; else throw e; }
  return S.conc;
}
const vNum = x => x === "" || x === null || x === undefined ? "" : x;

VISTAS.conciliacion = async (el, p, vigente) => {
  if ((p.concId || null) !== S.concId) S.concZona = "";
  S.concId = p.concId || null; S.concHechos = [];
  const c = !S.concId && (S.conc && !S.conc.historial ? S.conc : ls.getJ("conc", null));
  if (c) { S.conc = c; pintarConc(el); }
  await Promise.all([cargarConc(), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  if (!c) pintarConc(el); else if (!mismo(c, S.conc)) refrescarVista(() => pintarConc());
};

function pintarConc(el) {
  quitarChip();
  el = el || $("#view");
  const k = S.conc, esc = puede("validador"), hist = !!S.concId;
  const pend = k.pre.filter(x => x.estado === "PENDIENTE");
  let html = cab("⚖️ Conciliación con facturación", "Todo en cajas. Total = original + ♻️ reempaque + 6️⃣ sixpacks sueltos. Sin color: falta la facturación · Verde: tenemos lo mismo o más que facturación · Rojo: tenemos menos que facturación (revisar el bloqueo del excedente). La tarjeta que estás llenando se ve en gris con el borde celeste girando.");
  if (!k.conc) {
    html += `<div class="card" style="margin-bottom:14px"><p style="margin-top:0">No hay conciliación abierta.</p>
      <p class="muted small ayuda">Al abrirla escoges el turno (normalmente el 3) y se precargan los pocos, lo que escojas de la pre-conciliación (${pend.length} pendientes), los conteos de la entrega del turno anterior o los productos de una conciliación anterior.</p>
      ${esc ? `<button class="btn primary" data-a="abrir">Abrir conciliación</button>` : ""}</div>
      ${k.ultima ? `<div class="card pdf-row"><div class="t"><b>Última conciliación</b><div class="sub">${h(fechaDMY(k.ultima.fecha))} · cerrada por ${h(k.ultima.cerradoPor)}</div></div>${botonesPDF("CONCILIACION", "PDF", k.ultima.id)}</div>` : ""}`;
    el.innerHTML = html; el.onclick = onConcClick; return;
  }
  k.items.forEach(concRecalc);
  html += hist ? bannerHist(k.conc, "CONCILIACION") : `<section class="card turno${clsInfo()}" data-info="conc"><div class="turno-info"><div class="turno-num">T${h(k.conc.numero)}</div>
      <div class="t-res">Conciliación · ${h(fechaDMY(k.conc.fecha))} <span data-cfalt>${k.faltantes ? `<span class="pill bad">✗ ${k.faltantes}</span>` : ""}</span></div>${togInfo()}
      <div><div class="k">Conciliación</div><div class="v">${h(fechaDMY(k.conc.fecha))}</div></div>
      <div><div class="k">Abierta por</div><div class="v">${h(k.conc.abiertoPor)} · ${h(soloHora(k.conc.inicio))}</div></div>
      <div><div class="k">Resultado</div><div class="v">${k.faltantes ? `<span class="pill bad">✗ ${k.faltantes} con facturación de más</span>` : `<span class="pill ok">✓ Sin faltantes</span>`}</div></div></div>
      <div class="acciones barra-acc">${botonesPDF("CONCILIACION", "PDF", k.conc.id)}</div></section>`;
  // «Falta Bodega / KA / PK»: muestra solo lo que le falta a esa zona, para ir llenándola rápido (se esconde cuando todo está completo)
  if (S.concZona && !k.items.some(x => vNum(x[S.concZona]) === "") && !(S.concHechos || []).length) S.concZona = "";
  const zf = esc ? (S.concZona || "") : "";
  const hayFaltas = ZONAS_C.some(([z]) => k.items.some(x => vNum(x[z]) === ""));
  const inc = k.items.filter(x => !x.completo), comp = k.items.filter(x => x.completo);
  const tarjeta = x => tarjetaConc(x, esc);
  // En el orden en que se agregaron; cada apartado sale solo si tiene productos
  const bloque = (t, cls, lis) => lis.length ? `<section class="cc-col ${cls}"><div class="cc-col-t">${t} <span class="fam-n">${lis.length}</span></div><div class="cc-col-b">${gruposFamilia("c" + cls, lis, tarjeta)}</div></section>` : "";
  const lista = zf ? `<div class="cz-tools"><span class="muted small">Escribe y pasa al siguiente: se guarda solo. Cada producto tiene el <b>original</b>, el <b>♻️ reempaque</b> y los <b>6️⃣ sixpacks sueltos</b> de esta área (en cajas; el original de Bodega también en estibas). Donde ya hay algo (<b>＋</b>), lo que escribas se <b>suma</b>.</span></div>
      <div class="cz-lista">${gruposFamilia("cz-" + zf, k.items.filter(x => vNum(x[zf]) === "" || (S.concHechos || []).includes(x.sku)), x => filaZonaConc(x, zf))}</div>`
    : `<div class="cc-cols ${inc.length && comp.length ? "" : "una"}">${bloque("⏳ Incompletos", "cc-inc", inc)}${bloque("✅ Completos", "cc-comp", comp)}</div>`;
  html += `${esc && pend.length && !hist ? `<div class="barra-acc barra-mini"><button class="btn sm" data-a="pasarpre" title="Pasar de pre-conciliación"><span class="ic">📌</span><span class="txt">Pre-conciliación (${pend.length})</span></button></div>` : ""}
    ${k.items.length ? `<div class="lista-tools"><input type="search" id="cq" placeholder="Buscar producto (SKU o nombre)…" value="${h(S.concQ || "")}">${zf ? "" : `<button class="btn sm" data-a="cabrir">Abrir todas</button><button class="btn sm" data-a="ccerrar">Cerrar todas</button>`}<span class="count" id="cqc"></span></div>
      ${esc && (hayFaltas || zf) ? `<div class="seg seg-sm cz-f" id="czf">${[["", "Todo"]].concat(ZONAS_C).map(([z, t]) => { const n = z ? k.items.filter(x => vNum(x[z]) === "").length : 0; return z && !n && zf !== z ? "" : `<button type="button" data-cz="${z}" class="${zf === z ? "on" : ""}" ${z ? `title="Falta ${h(t)}" aria-label="Falta ${h(t)}"` : ""}>${t}${z ? ` <b data-czn="${z}">${n}</b>` : ""}</button>`; }).join("")}</div>` : ""}
      <div class="conc-resumen" id="cRes">${resumenConc(k.items)}</div>` : ""}
    <div class="clista" id="cTab">${k.items.length ? lista : `<div class="card muted">Sin productos. Toca ＋ para agregarlos.</div>`}</div>
    ${esc && !hist ? botonGuardar("cerrar", "Guardar", puedoEliminar(k.conc.abiertoPor) ? "ccancelar" : "", "Cancelar") : ""}
    ${esc ? fab("agregarc", "Agregar producto") : ""}`;
  el.innerHTML = html;
  el.onclick = e => {
    if (hist && onBanner(e, k.conc, "CONCILIACION")) return;
    const z = e.target.closest("[data-cz]"); if (z) { S.concZona = z.dataset.cz; S.concHechos = []; pintarConc(); return; }
    onConcClick(e);
    // Al cerrar (o cambiar) de tarjeta, la que se completó pasa a «Completos»
    const pl = e.target.closest("[data-plegar]");
    if (pl) { const card = pl.closest(".conc-card"); setTimeout(() => { if (card) S.concActiva = card.classList.contains("abierto") ? card.dataset.row : (S.concActiva === card.dataset.row ? "" : S.concActiva); marcarActivaConc(); reubicarConc(card); }, 0); }
    if (e.target.closest('[data-a="cabrir"], [data-a="ccerrar"]')) marcarActivaConc();
  };
  const tab = $("#cTab", el);
  if (tab) {
    tab.addEventListener("change", onConcCampo);
    // La tarjeta en la que se está escribiendo es la que se está gestionando
    tab.addEventListener("focusin", e => { const card = e.target.closest(".conc-card.abierto"); if (card && S.concActiva !== card.dataset.row) { S.concActiva = card.dataset.row; marcarActivaConc(); } });
  }
  marcarActivaConc();
  const cq = $("#cq", el);
  if (cq) { cq.oninput = () => { S.concQ = cq.value; filtrarConc(el); }; filtrarConc(el); }
}
const ZONAS_C = [["bodega", "Bodega"], ["ka", "KA"], ["pk", "PK"]];
// Recalcula un producto con lo que hay en pantalla (igual que el servidor)
// Reempaque por área: se cuenta aparte de lo original y se suma al total
const REEMP_C = [["reemp_bodega", "bodega"], ["reemp_ka", "ka"], ["reemp_pk", "pk"]];
// Sixpacks sueltos por área (en cajas): también aparte y también se suman al total
const SIXP_C = [["sixp_bodega", "bodega"], ["sixp_ka", "ka"], ["sixp_pk", "pk"]];
function concRecalc(x) {
  x.reempZonas = REEMP_C.some(([r]) => vNum(x[r]) !== "");
  if (x.reempZonas) x.reempaque = REEMP_C.reduce((a, [r]) => a + (Number(x[r]) || 0), 0);
  x.sixpZonas = SIXP_C.some(([r]) => vNum(x[r]) !== "");
  x.sixpacks = x.sixpZonas ? SIXP_C.reduce((a, [r]) => a + (Number(x[r]) || 0), 0) : "";
  x.total = (Number(x.bodega) || 0) + (Number(x.ka) || 0) + (Number(x.pk) || 0) + (x.reempZonas ? x.reempaque : 0) + (Number(x.sixpacks) || 0);
  x.nivel = nivelConc(x.total, vNum(x.fact) === "" ? null : Number(x.fact));
  x.check = vNum(x.fact) === "" ? null : x.total >= Number(x.fact);
  x.completo = ZONAS_C.every(([z]) => vNum(x[z]) !== "");
  return x;
}
const resumenConc = items => `<span class="chip c-mal">✗ ${items.filter(x => x.nivel === "mal").length}</span><span class="chip c-ok">✓ ${items.filter(x => x.nivel === "ok").length}</span><span class="chip">Sin facturación ${items.filter(x => !x.nivel).length}</span>`;
const faltaConcHtml = x => { const f = ZONAS_C.filter(([z]) => vNum(x[z]) === "").map(z => z[1]); return f.length ? ` <span class="z-falta">falta ${f.join(", ")}</span>` : ""; };
// Fila rápida del modo «Estoy en …»: el producto y tres cuadros de esa zona: original, ♻️ reempaque y 6️⃣ sixpacks sueltos
// (en cajas; el original de Bodega también en estibas). Si un cuadro ya tiene valor, lo que se escriba se SUMA.
const CAMPOS_ZONA_C = z => [[z, "Original"], ["reemp_" + z, "♻️ Reemp."], ["sixp_" + z, "6️⃣ Sixp."]];
const llevaZona = v => vNum(v) === "" ? "" : `lleva <b>${fm(v)}</b>`;
function filaZonaConc(x, z) {
  const hecho = vNum(x[z]) !== "", cpe = cpeDe(x.sku);
  const campo = ([f, l]) => { const ya = vNum(x[f]) !== "";
    return `<div class="cz-in cz-${f.split("_")[0]}"><span class="cz-k">${l} <span class="cz-lleva" data-czv="${f}">${llevaZona(x[f])}</span></span>
      <span class="cz-c">${unBtn(cpe, f === "bodega" ? "est" : "cj")}<input type="text" inputmode="numeric" data-f="${f}" data-sku="${h(x.sku)}" ${ya ? `data-sumar="1"` : ""} value="" placeholder="${ya ? "＋" : "—"}" data-ph="${ya ? "＋" : "—"}" title="${ya ? "Lo que escribas se suma" : "Cantidad"}"><span class="cz-h">${ya ? "✓" : ""}</span></span></div>`; };
  return `<div class="cz-row ${hecho ? "hecho" : ""}" data-row="${h(x.sku)}" data-q="${h(x.sku + " " + x.producto)}"><div class="cz-p">${skuTxt(x.sku, x.producto)}</div>
    <div class="cz-ins">${CAMPOS_ZONA_C(z).map(campo).join("")}</div></div>`;
}
function filtrarConc(el) {
  const q = norm(S.concQ || "").split(/\s+/).filter(x => x);
  let n = 0;
  const filas = $$(".clista .conc-card, .clista .cz-row", el);
  filas.forEach(c => { const ok = !q.length || coincide(norm(c.dataset.q), q) > 0; c.classList.toggle("hidden", !ok); if (ok) n++; });
  filtrarGrupos(el, q.length > 0, S.concZona ? ".cz-row" : ".conc-card");
  const c = $("#cqc", el); if (c) c.textContent = q.length ? `${n} de ${filas.length}` : `${filas.length} productos`;
}
// Solo 3 colores: sin color (falta la facturación) · verde (tenemos lo mismo o más) · rojo (tenemos menos)
const nivelConc = (tot, fact) => fact === null || fact === "" ? "" : (tot < fact ? "mal" : "ok");
const chkConc = (nivel, tot, fact) => nivel === "mal" ? `<span class="chk-no">✗ faltan ${fm(fact - tot)}</span>` : nivel === "ok" ? `<span class="chk-ok">✓${tot > fact ? ` +${fm(tot - fact)}` : ""}</span>` : "";
const pillsConc = x => (Number(x.reempaque) > 0 ? ` <span class="reemp-p">♻️ ${fm(x.reempaque)}</span>` : "") + (Number(x.sixpacks) > 0 ? ` <span class="sixp-p" title="Sixpacks sueltos (cajas)">6️⃣ ${fm(x.sixpacks)}</span>` : "");
// Cada producto es una tarjeta: cerrada muestra SKU, nombre, total y facturación con su color
function tarjetaConc(x, esc) {
  const inp = (f, v, l) => { const d = f === "bodega" ? "est" : "cj", r = cantIni(vNum(v), cpeDe(x.sku), d);
    return `<label class="cc-campo cc-${f}"><span>${l}${esc && f !== "fact" ? " " + unBtn(cpeDe(x.sku), d, r.def) : ""}</span>${esc ? `<input type="text" inputmode="numeric" data-f="${f}" data-sku="${h(x.sku)}" value="${h(f === "fact" ? vNum(v) : r.v)}" placeholder="${r.def === "est" ? "estibas" : "—"}" data-ph="${r.def === "est" ? "estibas" : "—"}">` : `<b>${v === "" ? "—" : fm(v)}</b>`}</label>`; };
  const ab = abierto("conc", x.sku);
  return `<article class="card conc-card plegable ${x.nivel || "sin"} ${ab ? "abierto" : ""}" data-row="${h(x.sku)}" data-comp="${x.completo ? 1 : 0}" data-q="${h(x.sku + " " + x.producto)}">
    <div class="pl-cab" data-plegar="conc|${h(x.sku)}" role="button" tabindex="0" aria-expanded="${ab}">
      <div class="cc-tit"><div class="prod">${skuTxt(x.sku, x.producto)}</div><div class="cc-res">Total <b data-tot>${fm(x.total)}</b> · Fact <b data-fact>${vNum(x.fact) === "" ? "—" : fm(x.fact)}</b> <span data-chk>${chkConc(x.nivel, x.total, x.fact)}</span><span data-falta>${faltaConcHtml(x)}</span><span data-reemp>${pillsConc(x)}</span>${x.bloqueo ? ` <span class="pill">🔒 bloqueo</span>` : ""}<span data-tnota>${x.nota ? ` <span class="pill cc-tn" title="${h(x.nota)}">📝</span>` : ""}</span></div></div>
      <span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo">
      <div class="cc-zonas">${inp("bodega", x.bodega, "Bodega")}${inp("ka", x.ka, "KA")}${inp("pk", x.pk, "PK")}
        ${inp("reemp_bodega", vNum(x.reemp_bodega), "♻️ Reemp.")}${inp("reemp_ka", vNum(x.reemp_ka), "♻️ Reemp.")}${inp("reemp_pk", vNum(x.reemp_pk), "♻️ Reemp.")}
        ${inp("sixp_bodega", vNum(x.sixp_bodega), "6️⃣ Sixp. sueltos")}${inp("sixp_ka", vNum(x.sixp_ka), "6️⃣ Sixp. sueltos")}${inp("sixp_pk", vNum(x.sixp_pk), "6️⃣ Sixp. sueltos")}</div>
      <div class="cc-grid">${inp("fact", x.fact, "Facturación")}
        <label class="cc-bloq ${x.bloqueo ? "on" : ""}"><input type="checkbox" data-f="bloqueo" data-sku="${h(x.sku)}" ${x.bloqueo ? "checked" : ""} ${esc ? "" : "disabled"}><span>🔒 Bloqueo del excedente</span></label>
        ${esc ? `<button class="btn sm cc-sum" data-a="ccant" data-sku="${h(x.sku)}" title="Sumar o corregir (Bodega en cajas o estibas)">＋ Sumar</button><button class="btn sm icon del cc-del" data-a="qconc" data-sku="${h(x.sku)}" title="Quitar de la conciliación" aria-label="Quitar de la conciliación">${ICO_DEL}</button>` : ""}
        <label class="cc-nota"><span>📝 Nota</span>${esc ? `<input type="text" data-f="nota" data-sku="${h(x.sku)}" value="${h(x.nota || "")}" maxlength="300" placeholder="Opcional: algo que deba saber quien revise">` : `<b>${h(x.nota || "—")}</b>`}</label></div>
    </div></article>`;
}
// Lo que cambia en pantalla apenas se guarda un valor: la tarjeta (total, color, «falta …») y los contadores
function pintarConcItem(it) {
  const tr = document.querySelector(`.conc-card[data-row="${CSS.escape(it.sku)}"]`);
  if (tr) {
    tr.querySelector("[data-tot]").textContent = fm(it.total);
    tr.querySelector("[data-fact]").textContent = vNum(it.fact) === "" ? "—" : fm(it.fact);
    tr.querySelector("[data-chk]").innerHTML = chkConc(it.nivel, it.total, it.fact);
    tr.querySelector("[data-falta]").innerHTML = faltaConcHtml(it);
    ["mal", "ok", "sin"].forEach(c => tr.classList.toggle(c, (it.nivel || "sin") === c));
    ZONAS_C.concat(REEMP_C, SIXP_C).forEach(([z]) => { const i = tr.querySelector(`input[data-f="${z}"]`); if (i && document.activeElement !== i) mostrarCant(i, vNum(it[z])); });
    const fi = tr.querySelector('input[data-f="fact"]'); if (fi && document.activeElement !== fi) fi.value = vNum(it.fact);
    const re = tr.querySelector("[data-reemp]"); if (re) re.innerHTML = pillsConc(it);
  }
  const items = S.conc.items;
  const r = $("#cRes"); if (r) r.innerHTML = resumenConc(items);
  ZONAS_C.forEach(([z]) => { const b = document.querySelector(`[data-czn="${z}"]`); if (b) b.textContent = items.filter(x => vNum(x[z]) === "").length; });
  const nf = items.filter(x => x.nivel === "mal").length, f = document.querySelector("[data-cfalt]");
  if (f) f.innerHTML = nf ? `<span class="pill bad">✗ ${nf}</span>` : "";
  setTimeout(() => reubicarConc(), 0);
}
// Una tarjeta cerrada que cambió de completo a incompleto (o al revés) pasa a su apartado sin recargar la página.
// La que está abierta (se está escribiendo en ella) espera a que se cierre.
// La tarjeta que se está gestionando (la abierta; si hay varias abiertas, la última que se tocó) se resalta:
// fondo gris / blanco y el borde celeste girando
function marcarActivaConc() {
  const ab = $$(".conc-card.abierto");
  ab.forEach(c => c.classList.toggle("activa", ab.length === 1 || c.dataset.row === S.concActiva));
  $$(".conc-card.activa:not(.abierto)").forEach(c => c.classList.remove("activa"));
}
function reubicarConc(ancla) {
  if (S.vista !== "conciliacion" || S.concZona || !S.conc || !S.conc.conc) return;
  const mal = $$(".conc-card").filter(c => !c.classList.contains("abierto")).some(c => { const it = S.conc.items.find(x => x.sku === c.dataset.row); return it && String(it.completo ? 1 : 0) !== c.dataset.comp; });
  if (!mal) return;
  const act = document.activeElement; if (act && /INPUT|TEXTAREA/.test(act.tagName) && act.closest(".conc-card")) return;
  const ref = ancla || $(".conc-card.abierto"), sku = ref && ref.dataset.row, y0 = ref ? ref.getBoundingClientRect().top : 0;
  pintarConc();
  if (sku) { const n = document.querySelector(`.conc-card[data-row="${CSS.escape(sku)}"]`); if (n) window.scrollBy(0, n.getBoundingClientRect().top - y0); }
}
function guardarConcCampos(sku, campos, desc) {
  enviarOptimista("webConcGuardar", [sku, campos, S.concId || ""], desc, r => {
    if (!(r && r.estado)) return;
    S.conc = r.estado; if (!S.concId) ls.setJ("conc", S.conc);
    // Si el servidor calculó distinto (otra persona también escribió), se corrige sin recargar
    const it = S.conc.items.find(x => x.sku === sku);
    if (it && S.vista === "conciliacion") pintarConcItem(concRecalc(it));
  });
}
function onConcCampo(e) {
  const i = e.target.closest("[data-f]"); if (!i) return;
  const sku = i.dataset.sku, f = i.dataset.f;
  const tr = i.closest(".conc-card");
  const it = S.conc && S.conc.items.find(x => x.sku === sku);
  if (f === "nota") {
    const nota = i.value.trim(); i.value = nota;
    if (tr) tr.querySelector("[data-tnota]").innerHTML = nota ? ` <span class="pill cc-tn" title="${h(nota)}">📝</span>` : "";
    if (it) it.nota = nota;
    guardarConcCampos(sku, { nota: nota }, `Conciliación ${sku}: nota`);
    return;
  }
  if (f === "bloqueo") {
    const l = i.closest(".cc-bloq"); if (l) l.classList.toggle("on", i.checked);
    if (it) it.bloqueo = i.checked;
    guardarConcCampos(sku, { bloqueo: i.checked }, `Conciliación ${sku}: bloqueo`);
    return;
  }
  // Lo escrito puede estar en estibas (cj / est): se guarda en cajas
  const n = f === "fact" ? (i.value.replace(/\D/g, "") === "" ? "" : Number(i.value.replace(/\D/g, ""))) : cajasDe(i);
  const cont = i.closest("label, .cz-in"), ub = cont && cont.querySelector(".un-sel");
  if (ub && ub.dataset.unt === "est" && n !== "") toast(`= ${fm(n)} cajas`, "", 2500);
  const row = i.closest(".cz-row");
  const valor = n === "" ? "" : String(n);
  // Modo «Estoy en …» en lo ya contado: lo escrito se suma (original, reempaque o sixpacks de esa zona)
  const hz = cont && cont.querySelector(".cz-h"), lleva = row && row.querySelector(`[data-czv="${f}"]`);
  if (row && i.dataset.sumar && n !== "") {
    if (it) { it[f] = (Number(it[f]) || 0) + n; concRecalc(it); pintarConcItem(it); }
    i.value = ""; unReset(cont); if (lleva && it) lleva.innerHTML = llevaZona(it[f]);
    if (hz) hz.textContent = `✓ +${fm(n)}`;
    const c2 = { sumar: true }; c2[f] = valor;
    guardarConcCampos(sku, c2, `Conciliación ${sku}: sumar ${f}`);
    return;
  }
  if (row) { i.value = ""; unReset(cont); } else mostrarCant(i, valor);
  if (it) { it[f] = valor === "" ? "" : Number(valor); concRecalc(it); pintarConcItem(it); }
  // Fila del modo «Estoy en …»: ese cuadro queda hecho y desde ahí lo que se escriba se suma. La fila sigue a la vista
  // (aunque el original ya esté) para poder anotar también el reempaque y los sixpacks.
  if (row && valor !== "") {
    if (!(S.concHechos || []).includes(sku)) S.concHechos = (S.concHechos || []).concat([sku]);
    if (ZONAS_C.some(([z]) => z === f)) row.classList.add("hecho");
    i.dataset.sumar = "1"; i.placeholder = "＋"; i.dataset.ph = "＋"; i.title = "Lo que escribas se suma";
    if (lleva) lleva.innerHTML = llevaZona(Number(valor));
    if (hz) hz.textContent = "✓";
  }
  const campos = {}; campos[f] = valor;
  guardarConcCampos(sku, campos, `Conciliación ${sku}: ${f}`);
}
// Sumar o corregir Bodega, KA y PK de un producto; Bodega se puede escribir en estibas (se convierte con «Cant x Estibas»)
function modalConcCant(x) {
  let modo = "sumar";
  const cpe = cpeDe(x.sku);
  const c = abrirModal(`<h3>Cantidades</h3><div class="m-prod">${skuTxt(x.sku, x.producto)}</div>
    <div class="seg seg-sm" id="kmo"><button data-m="sumar" class="on">＋ Sumar</button><button data-m="fijar">Corregir</button></div>
    <div class="m-zonas">${campoZona("kB", "Bodega", "", cpe)}${campoZona("kK", "KA", "", cpe)}${campoZona("kP", "PK", "", cpe)}<div class="z-tot"><span>Total</span><b id="kT">0</b></div></div>
    <div class="small m-res" id="kr"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="kok">Guardar</button></div>`);
  const val = id => cajasDe($("#" + id, c));
  const llenar = () => {
    mostrarCant($("#kB", c), modo === "fijar" ? vNum(x.bodega) : ""); mostrarCant($("#kK", c), modo === "fijar" ? vNum(x.ka) : ""); mostrarCant($("#kP", c), modo === "fijar" ? vNum(x.pk) : "");
  };
  const upd = () => {
    const z = { bodega: val("kB"), ka: val("kK"), pk: val("kP") };
    const nuevo = k2 => modo === "sumar" ? (z[k2] === "" ? vNum(x[k2]) : (Number(x[k2]) || 0) + z[k2]) : z[k2];
    const tot = ZONAS_C.reduce((a, [k2]) => a + (Number(nuevo(k2)) || 0), 0);
    $("#kT", c).textContent = fm(tot);
    $("#kr", c).innerHTML = modo === "sumar" ? `Queda: Bodega <b>${nuevo("bodega") === "" ? "—" : fm(nuevo("bodega"))}</b> · KA <b>${nuevo("ka") === "" ? "—" : fm(nuevo("ka"))}</b> · PK <b>${nuevo("pk") === "" ? "—" : fm(nuevo("pk"))}</b> (en cajas)` : "";
  };
  $("#kmo", c).onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; modo = b.dataset.m; $$("#kmo button", c).forEach(y => y.classList.toggle("on", y === b)); llenar(); upd(); $("#kB", c).focus(); };
  c.addEventListener("input", e => { if (e.target.closest(".f-zona")) { e.target.value = e.target.value.replace(/\D/g, ""); upd(); } });
  llenar(); upd();
  $("#kok", c).onclick = () => {
    const z = { bodega: val("kB"), ka: val("kK"), pk: val("kP") };
    if (modo === "sumar" && ZONAS_C.every(([k2]) => z[k2] === "")) { toast("Escribe cuánto sumar.", "bad"); return; }
    const campos = modo === "sumar" ? Object.assign({ sumar: true }, z) : z;
    const it = S.conc.items.find(y => y.sku === x.sku);
    if (it) { ZONAS_C.forEach(([k2]) => { if (modo === "sumar") { if (z[k2] !== "") it[k2] = (Number(it[k2]) || 0) + z[k2]; } else it[k2] = z[k2]; }); concRecalc(it); }
    cerrarModal(true);
    if (it) pintarConcItem(it);
    guardarConcCampos(x.sku, campos, `Conciliación ${x.sku}: ${modo === "sumar" ? "sumar" : "cantidades"}`);
    toast(modo === "sumar" ? "Sumado" : "Guardado", "ok", 2000);
  };
  setTimeout(() => $("#kB", c).focus(), 60);
}
async function onConcClick(e) {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, k = S.conc;
  if (a === "abrir") {
    const pend = k.pre.filter(x => x.estado === "PENDIENTE");
    let num = turnoPorHora();
    const hor = k.horarios || { 1: "10 p.m. – 6 a.m.", 2: "6 a.m. – 2 p.m.", 3: "2 p.m. – 10 p.m." };
    const horC = n => String(hor[n] || "").replace(/:00/g, "");
    const ant = n => ({ 1: 3, 2: 1, 3: 2 })[n];
    const c = abrirModal(`<h3>Abrir conciliación</h3><p class="muted small">¿De qué turno es la conciliación? Normalmente se hace en el turno 3.</p>
      <div class="num-pick" id="caN">${[1, 2, 3].map(n => `<button type="button" data-n="${n}" class="${n === num ? "on" : ""}"><b>${n}</b><span>${h(horC(n))}</span></button>`).join("")}</div>
      <label class="check"><input type="checkbox" id="caP"><span>Precargar los <b>pocos</b> (columna Minimo): solo SKU y nombre, los valores quedan en «—» para contarlos</span></label>
      <label class="check"><input type="checkbox" id="caE"><span>Incluir los productos de la <b>entrega del turno <span id="caA">${ant(num)}</span></b>: solo SKU y nombre, los valores quedan en «—» para llenarlos</span></label>
      ${(k.anteriores || []).length ? `<details class="cp-ant"><summary>📋 Copiar los productos de una conciliación anterior</summary><p class="muted small">Solo los productos, con los valores en blanco para contarlos.</p>${listaCopiar("caC", k.anteriores, true)}</details>` : ""}
      <h2 style="margin-top:14px">📌 Pre-conciliación (${pend.length})</h2>
      ${pend.length ? pend.map(x => `<label class="check"><input type="checkbox" data-pre="${h(x.id)}"><span>${skuTxt(x.sku, x.producto)}<br><span class="sub">Turno ${h(x.turno || "?")} · ${h(x.usuario)}${x.motivo ? " · " + h(x.motivo) : ""}</span></span></label>`).join("") : `<p class="muted small">No hay productos anotados.</p>`}
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="caOk">Abrir conciliación</button></div>`, { wide: true });
    $("#caN", c).onclick = e2 => { const bt = e2.target.closest("[data-n]"); if (!bt) return; num = +bt.dataset.n; $$("#caN button", c).forEach(x => x.classList.toggle("on", x === bt)); $("#caA", c).textContent = ant(num); };
    $("#caOk", c).onclick = async () => {
      const btn = $("#caOk", c); ocupado(btn, true, "Abriendo…");
      try {
        const r = await api("webConcAbrir", { numero: num, pocos: $("#caP", c).checked, entrega: $("#caE", c).checked, pre: $$("input[data-pre]:checked", c).map(x => x.dataset.pre), copiar: cpElegida(c, "caC") });
        ocupado(btn, false); cerrarModal(true); S.conc = r.estado; ls.setJ("conc", S.conc);
        toast(`Conciliación del turno ${r.resultado.numero} abierta con ${r.resultado.productos} productos${r.resultado.conteoDe ? ` (con los de ${r.resultado.conteoDe}, por contar)` : ""}`, "ok", 6000); pintarConc();
      } catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
    };
    return;
  }
  if (a === "ccancelar") {
    if (!(await pedirPin("✖ Cancelar conciliación", `¿Cancelar la conciliación del <b>turno ${h(k.conc.numero)}</b>?<br><br>Se deshace completa: sus productos y conteos quedan fuera y lo que vino de la pre-conciliación vuelve a quedar pendiente. Los turnos, validaciones y entregas no se tocan. Un administrador la puede restaurar desde el historial.<br><br>Para no cancelarla por error, escribe tu PIN.`, "Cancelar conciliación"))) return;
    try { await api("webConcEliminar", k.conc.id); S.conc = await api("webConc"); ls.setJ("conc", S.conc); toast("Conciliación cancelada", "ok"); pintarConc(); } catch (er) { toast(er.message, "bad", 7000); }
    return;
  }
  if (a === "cabrir" || a === "ccerrar") {
    S.abiertos.conc = {}; k.items.forEach(x => { S.abiertos.conc[x.sku] = a === "cabrir"; });
    $$(".conc-card").forEach(c => c.classList.toggle("abierto", a === "cabrir"));
    return;
  }
  if (a === "ccant") { const x = k.items.find(y => y.sku === b.dataset.sku); if (x) modalConcCant(x); return; }
  if (a === "agregarc") {
    const ants = k.anteriores || [];
    const c = abrirModal(`<h3>Agregar a la conciliación</h3><div class="buscador"><div class="bq-fila"><input type="search" id="cAdd" placeholder="SKU o nombre del producto…" autocomplete="off"></div></div><p class="muted small">Escoge el producto de la lista: entra en blanco («—») para que pongas los valores. Si ya está, se abre para sumar.</p>
      ${ants.length ? `<details class="cp-ant"><summary>📋 Copiar los productos de una conciliación anterior</summary><p class="muted small">Solo los productos, con los valores en blanco para contarlos. Los que ya están no se tocan.</p>${listaCopiar("cCp", ants, false)}<div class="cp-acc"><button class="btn sm primary" id="cCpOk">📋 Copiar</button></div></details>` : ""}
      <div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`);
    autoSku($("#cAdd", c), async p => {
      // Si ya está en la conciliación se abre de una vez para sumar o corregir
      const ya = k.items.find(x => x.sku === p.sku);
      if (ya) { cerrarModal(true); modalConcCant(ya); return; }
      try {
        const r = await api("webConcAgregar", [{ sku: p.sku, producto: p.prod }], S.concId || "");
        S.conc = r.estado; S.abiertos.conc = S.abiertos.conc || {}; S.abiertos.conc[p.sku] = true;
        toast(r.resultado.agregados ? `${p.prod} agregado` : "Ya estaba en la conciliación", r.resultado.agregados ? "ok" : "warn");
        cerrarModal(true); pintarConc();
      } catch (e) { toast(e.message, "bad", 6000); }
    }, { limpiar: true });
    if ($("#cCpOk", c)) $("#cCpOk", c).onclick = async () => {
      const btn = $("#cCpOk", c); ocupado(btn, true, "Copiando…");
      try { const r = await api("webConcCopiar", cpElegida(c, "cCp"), S.concId || ""); S.conc = r.estado; ocupado(btn, false); cerrarModal(true); toast(`${r.resultado.agregados} producto(s) copiados${r.resultado.yaEstaban ? ` · ${r.resultado.yaEstaban} ya estaban` : ""}`, "ok", 5000); pintarConc(); }
      catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
    };
    return;
  }
  if (a === "pasarpre") {
    const pend = k.pre.filter(x => x.estado === "PENDIENTE");
    const c = abrirModal(`<h3>Pasar de pre-conciliación</h3>${pend.map(x => `<label class="check"><input type="checkbox" data-pre="${h(x.id)}"><span>${skuTxt(x.sku, x.producto)}<br><span class="sub">Turno ${h(x.turno || "?")} · ${h(x.usuario)}${x.motivo ? " · " + h(x.motivo) : ""}</span></span></label>`).join("")}
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="ppOk">Pasar a la conciliación</button></div>`);
    $("#ppOk", c).onclick = async () => {
      const ids = new Set($$("input[data-pre]:checked", c).map(x => x.dataset.pre));
      const items = pend.filter(x => ids.has(x.id)).map(x => ({ sku: x.sku, producto: x.producto, preId: x.id }));
      try { const r = await api("webConcAgregar", items, ""); cerrarModal(true); S.conc = r.estado; toast(`${r.resultado.agregados} producto(s) pasados`, "ok"); pintarConc(); } catch (er) { toast(er.message, "bad", 6000); }
    };
    return;
  }
  if (a === "qconc") {
    if (!(await confirmar("Quitar producto", `¿Quitar el SKU <b>${h(b.dataset.sku)}</b> de la conciliación?`, "Quitar", true))) return;
    try { const r = await api("webConcQuitar", b.dataset.sku, S.concId || ""); S.conc = r.estado; pintarConc(); } catch (er) { toast(er.message, "bad"); }
    return;
  }
  if (a === "cerrar") {
    const pendCola = noConfirmados("webConcGuardar").length;
    const c = abrirModal(`<h3>Guardar conciliación</h3>
      ${pendCola ? `<div class="err">Hay ${pendCola} cambio(s) sin subir. Espera a que suban.</div>` : ""}
      ${k.faltantes ? `<div class="note warn">✗ ${k.faltantes} producto(s) con facturación de más. Revisa que tengan marcado el bloqueo del excedente.</div>` : ""}
      <p class="muted small">La conciliación se cierra y queda en el historial. Si se te olvida algo, después la puedes editar desde allá.</p>
      <label class="field"><span>Nota (opcional)</span><textarea id="ccN"></textarea></label>
      ${botonesCierre("cc", pendCola ? "disabled" : "")}`);
    $$("[data-modo]", c).forEach(btn => btn.onclick = async () => {
      const modo = btn.dataset.modo;
      $$("[data-modo]", c).forEach(x => { x.disabled = true; }); ocupado(btn, true, "Guardando…");
      try {
        const r = await api("webConcCerrar", { nota: $("#ccN", c).value.trim(), pdf: modo === "pdf", telegram: modo === "tg" });
        ocupado(btn, false); cerrarModal(true); S.conc = r.estado; ls.setJ("conc", S.conc); toast("Conciliación guardada", "ok");
        if (modo === "pdf" && r.pdf) bajarB64(r.pdf.nombre, r.pdf.b64);
        if (modo === "tg") toast(r.telegram ? "PDF enviado al grupo de Telegram" : "Se guardó, pero no se pudo enviar el PDF al grupo. Envíalo desde el historial.", r.telegram ? "ok" : "bad", 7000);
        pintarConc();
      } catch (er) { ocupado(btn, false); $$("[data-modo]", c).forEach(x => { x.disabled = false; }); toast(er.message, "bad", 7000); }
    });
  }
}

VISTAS.preconciliacion = async (el, p, vigente) => {
  S.concId = null;
  const c = S.conc && !S.conc.historial ? S.conc : ls.getJ("conc", null);
  if (c) { S.conc = c; pintarPre(el); }
  await Promise.all([cargarConc(), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  if (!c) pintarPre(el); else if (!mismo(c, S.conc)) refrescarVista(() => pintarPre());
};
function pintarPre(el) {
  quitarChip();
  el = el || $("#view");
  const k = S.conc, esc = puede("validador");
  const locales = noConfirmados("webPreAgregar").map(x => ({ id: "", sku: x.args[0], producto: x.args[1], motivo: x.args[2], usuario: x.quien, fecha: x.ts, estado: "PENDIENTE", local: true }));
  const pend = k.pre.filter(x => x.estado === "PENDIENTE").concat(locales), pas = k.pre.filter(x => x.estado !== "PENDIENTE");
  el.innerHTML = cab("📌 Pre-conciliación", "Los turnos 1 y 2 anotan productos que creen que hay que conciliar; el turno 3 escoge cuáles pasar.",
      esc && k.pre.length ? `<button class="btn danger sm" data-a="limpiar">Limpiar lista</button>` : "") +
    (esc ? `<div class="card" style="margin-bottom:14px"><div class="form-row" style="margin:0"><div style="flex:2 1 280px">${campoAuto("preP")}</div><label class="field" style="flex:1 1 200px"><span>Motivo (opcional)</span><input type="text" id="preM" placeholder="Ej: facturaron más de lo que hay"></label><button class="btn primary" data-a="anotar">Anotar</button></div></div>` : "") +
    `<h2>Pendientes (${pend.length})</h2>` +
    (pend.length ? `<div class="grid tarjetas">${pend.map(x => `<article class="card ${x.local ? "pendiente" : ""}"><div class="row sb" style="flex-wrap:nowrap;align-items:flex-start"><div><b>${skuTxt(x.sku, x.producto)}</b>${x.local ? ` <span class="pill warn">guardando…</span>` : ""}</div>${esc && x.id ? `<button class="btn sm icon del" data-a="qpre" data-id="${h(x.id)}" aria-label="Quitar">${ICO_DEL}</button>` : ""}</div>
        <div class="sub" style="margin-top:6px">${x.turno ? "Turno " + h(x.turno) + " · " : ""}${h(x.usuario)} · ${h(fechaCorta(x.fecha))}</div>${x.motivo ? `<div class="small" style="margin-top:6px">📝 ${h(x.motivo)}</div>` : ""}</article>`).join("")}</div>` : vacio("No hay productos anotados.", "📌")) +
    (k.conc && pend.filter(x => x.id).length && esc ? `<div style="margin-top:12px"><button class="btn primary" data-a="pasar">Pasar pendientes a la conciliación abierta</button></div>` : "") +
    (pas.length ? `<details class="card"><summary>Ya pasados a una conciliación (${pas.length})</summary><div class="mini-list" style="margin-top:8px">${pas.map(x => `<div class="mini">${skuTxt(x.sku, x.producto)} · ${h(x.usuario)} · ${h(fechaCorta(x.fecha))}</div>`).join("")}</div></details>` : "");
  let elegido = null;
  const inp = $("#preP", el);
  if (inp) {
    autoSku(inp, c => { elegido = c; });
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.defaultPrevented && elegido) $("[data-a=anotar]", el).click(); });
  }
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "anotar") {
      if (!elegido) { const v = inp.value.trim(), m = v.match(/^(\d+)/); if (m) elegido = (S.cat || []).find(x => x.sku === m[1]) || null; }
      if (!elegido) { toast("Escoge el producto de la lista.", "bad"); return; }
      const args = [elegido.sku, elegido.prod, $("#preM", el).value.trim()];
      enviarOptimista("webPreAgregar", args, `Pre-conciliación: ${elegido.sku}`, r => { if (r && r.estado) { S.conc = r.estado; ls.setJ("conc", S.conc); } if (S.vista === "preconciliacion") pintarPre(); });
      toast("Anotado", "ok", 2000);
      pintarPre();
    } else if (a === "qpre") {
      try { const r = await api("webPreQuitar", b.dataset.id); S.conc = r.estado; pintarPre(); } catch (er) { toast(er.message, "bad"); }
    } else if (a === "limpiar") {
      if (!(await confirmar("Limpiar pre-conciliación", "Se borra toda la lista (pendientes y ya pasados). Úsalo después de conciliar.", "Limpiar", true))) return;
      try { const r = await api("webPreLimpiar"); S.conc = r.estado; toast("Lista en blanco", "ok"); pintarPre(); } catch (er) { toast(er.message, "bad"); }
    } else if (a === "pasar") {
      const items = pend.filter(x => x.id).map(x => ({ sku: x.sku, producto: x.producto, preId: x.id }));
      try { const r = await api("webConcAgregar", items, ""); S.conc = r.estado; toast(`${r.resultado.agregados} producto(s) pasados a la conciliación`, "ok"); pintarPre(); } catch (er) { toast(er.message, "bad", 6000); }
    }
  };
}

// =====================================================================
// CONSUMO / PONY GASTO
// =====================================================================
VISTAS.consumo = async (el, p, vigente) => {
  const [lis] = await Promise.all([api("webConsumo"), cargarCat().catch(() => null), cargarInv().catch(() => null)]);
  if (!vigente()) return;
  // La lista, el nombre y el orden se cambian en Administración › Lista de consumo; el módulo a consumir
  // lo escogen aquí a mano el rotador y el administrador («Elegir» / «volver a automático»).
  // «Elegir» marca el módulo en consumo para un canal (T1, T2 o KA) y lo marcado en consumo sale aquí
  const esc = puede("validador");
  // Los módulos van en su orden FEFO; el elegido (automático o a mano) solo se resalta, no sube
  const lote = (x, l) => `<div class="lote v-${h(l.vida)} ${l.sel ? "sel" : ""} ${l.sel && x.modo === "manual" ? "manual" : ""} ${l.sel && x.unico ? "unico" : ""} ${!l.disp ? "bloq" : ""}"><div>
      ${l.sel ? `🎯 <b style="color:var(--brand)">CONSUMIR AQUÍ</b>${x.modo === "manual" ? ` <span class="pill mano-p">✋ Elegido a mano</span>` : ""}<br>` : ""}${l.sel && x.unico ? `<span class="pill unico-p">⚠️ Único módulo con este producto</span><br>` : ""}${l.fefo ? `<span class="fefo-n" title="Puesto en el FEFO">${l.fefo}</span>` : ""}${modChip(l.m)}${l.rv ? ` <span class="tag t-rv">🟠 Reportado vacío</span>` : ""}${typeof tagsMarcas === "function" ? " " + tagsMarcas(x.sku, l.m, l.v).join("") : ""}${l.esOp ? ` <span class="pill info">KA/PREV</span>` : ""}${l.prio ? " 🚨" + botonFoto(x.sku, l.m) : ""}
      ${l.lleno === false ? ` <span class="pill warn">Incompleto ${fm(l.usadas)}/${fm(l.capTot)}</span>` : (l.lleno ? ` <span class="pill">Lleno</span>` : "")}
      ${!l.disp ? ` <span class="pill bad">BLOQ · ${h(l.est)}</span>` : ""}<br>${qty(l.e, l.c, l.u)}<br>
      <span class="small">Vence <b>${h(l.vf)}</b> (${l.d === 9999 ? "sin fecha" : l.d + " d"})</span></div>
      ${esc && l.disp && !l.sel && !l.esOp && !l.rv ? `<button class="btn sm" data-el="${h(l.m)}" data-sku="${h(x.sku)}" data-v="${h(l.v || "")}">Elegir</button>` : ""}</div>`;
  // KA y PREV se surten desde bodega (ya están listos para despachar): se ocultan salvo que se pidan
  const verOp = ls.get("consVerOp", "") === "1";
  const visibles = x => x.locs.filter(l => verOp || !l.esOp);
  const sinTxt = x => x.estado === "sin_fisico" ? `❌ Sin existencias <span class="muted">· quizás haya en PK o KA</span>` : x.estado === "solo_operativa" ? "Solo en KA / PREV (ya surtido)" : x.estado === "solo_reportado" ? "🟠 Solo en módulos reportados vacíos" : "❌ Sin módulo disponible";
  // Dos tarjetas desplegables: los módulos a consumir y los módulos completos (la lista se edita en Administración)
  const abS = S.abiertos.consv ? !!S.abiertos.consv.solo : true, abT = !!(S.abiertos.consv && S.abiertos.consv.todo);
  const tarjetaV = (k, ab, tit, cuerpo) => `<section class="card plegable cons-sec ${ab ? "abierto" : ""}"><div class="pl-cab" data-plegar="consv|${k}" role="button" tabindex="0" aria-expanded="${ab}"><h3>${tit}</h3><span class="pl-flecha" aria-hidden="true">▾</span></div><div class="pl-cuerpo">${cuerpo}</div></section>`;
  // Canales que cumple el lote del módulo (T1 · T2 · KA), del inventario
  const canDe = (sku, m) => { const it = (S.inv || []).find(i => i.s === String(sku) && i.m === m && i.fis && i.disp && i.T1 !== undefined); return it ? canalesHtml(it) : ""; };
  // Cada producto en una fila desplegable: cerrada, el nombre, el módulo de donde tomar y los canales; abierta, lo demás
  const fila = x => { const t = x.locs.filter(l => l.sel); const l = t[0];
    if (!l) return `<div class="cs-row sin ${x.unico ? "unico" : ""}"><div class="cs-p">${skuTxt(x.sku, x.nom)}</div><div class="cs-sin">${sinTxt(x)}</div></div>`;
    const ab = abierto("csr", x.sku), mc = typeof tagsMarcas === "function" ? tagsMarcas(x.sku, l.m, l.v).join("") : "";
    return `<article class="cs-row plegable ${x.unico ? "unico" : ""} ${ab ? "abierto" : ""}">
      <div class="pl-cab cs-cab" data-plegar="csr|${h(x.sku)}" role="button" tabindex="0" aria-expanded="${ab}"><div class="cs-p">${skuTxt(x.sku, x.nom)}</div><div class="cs-m">${modChip(l.m)}${l.prio ? " 🚨" : ""}${x.unico ? " ⚠️" : ""}</div><div class="cs-can">${canDe(x.sku, l.m)}</div><span class="pl-flecha" aria-hidden="true">▾</span></div>
      <div class="pl-cuerpo cs-det"><div class="cs-q">${qty(t.reduce((a, y) => a + y.e, 0), t.reduce((a, y) => a + y.c, 0), t.reduce((a, y) => a + y.u, 0))}</div><div class="cs-v">Vence <b>${h(l.vf)}</b>${l.d === 9999 ? "" : ` · ${l.d} d`}</div>
        ${x.unico ? `<span class="pill unico-p">⚠️ Único módulo con este producto</span>` : ""}${x.modo === "manual" ? `<span class="pill">✋ Elegido a mano${x.elegidoPor ? " por " + h(x.elegidoPor) : ""}</span>` : `<span class="pill">⚙️ Automático</span>`}${mc ? `<span class="cs-mc">${mc}</span>` : ""}</div></article>`; };
  const solo = `<div class="barra-acc barra-mini">${botonesPDF("CONSUMO_SOLO", "PDF")}</div><div class="cs-lista">${lis.map(fila).join("")}</div>`;
  const todo = `<div class="barra-acc barra-mini">${botonesPDF("CONSUMO", "PDF completo")}</div>
    <p class="small muted ayuda" style="margin-top:0">Orden FEFO (criterios): 1) prioridad · 2) fecha más corta y módulo incompleto · 3) fecha · 4) con la misma fecha, el más incompleto. ${esc ? "Toca «Elegir» para cambiar el módulo: escoges el canal (T1, T2 o KA), queda marcado en consumo y se ve también al consultar el stock. " : "El módulo lo escoge el rotador o el administrador. "}KA y PREV no se usan: se surten desde bodega y lo que hay allá ya está listo para despachar.</p>
    <div class="lista-tools"><button class="btn sm" id="cAll">Abrir todas</button><button class="btn sm" id="cNone">Cerrar todas</button><label class="toggle"><input type="checkbox" id="cOp" ${verOp ? "checked" : ""}> Mostrar KA / PREV</label></div>
    <div class="grid tarjetas">${lis.map(x => { const sel = x.locs.find(l => l.sel), ab = abierto("cons", x.sku); return `<article class="card plegable cons-card ${x.unico ? "unico" : ""} ${ab ? "abierto" : ""}">
      <div class="pl-cab" data-plegar="cons|${h(x.sku)}" role="button" tabindex="0" aria-expanded="${ab}"><div><div class="prod">${skuTxt(x.sku, x.nom)}</div>${x.unico ? `<span class="pill unico-p">⚠️ Observación: único módulo</span>` : ""}<div class="sub">${sel ? `🎯 Consumir en ${modChip(sel.m)} <span class="cs-can">${canDe(x.sku, sel.m)}</span>` : sinTxt(x)}</div></div><span class="pl-flecha" aria-hidden="true">▾</span></div>
      <div class="pl-cuerpo">
      <div class="sub" style="margin:4px 0 8px">${x.modo === "manual" ? `✋ Elegido a mano por <b>${h(x.elegidoPor)}</b> · ${h(fechaCorta(x.elegidoEn))} ${esc ? `<button class="link" data-auto="${h(x.sku)}">volver a automático</button>` : ""}` : "⚙️ Automático (criterios)"}${x.manualVencido ? ` · <span style="color:var(--warn)">el módulo elegido a mano se vació</span>` : ""}</div>
      ${x.estado === "sin_fisico" ? `<div class="mini">❌ Sin existencias físicas en bodega. Quizás haya en PK o KA.</div>` : ""}
      ${x.estado === "solo_bloqueado" ? `<div class="note warn">Todos los módulos están bloqueados.</div>` : ""}
      ${x.estado === "solo_operativa" ? `<div class="note warn">Solo hay en KA / PREV (ya surtido para despacho): no se consume de ahí.</div>` : ""}
      <div class="mini-list">${visibles(x).map(l => lote(x, l)).join("")}</div></div></article>`; }).join("")}</div>`;
  el.innerHTML = cab("🥤 Consumo / Pony gasto", "") +
    (lis.length ? tarjetaV("solo", abS, "🎯 Módulos a consumir", solo) + tarjetaV("todo", abT, "📦 Módulos completos", todo) : vacio(`La lista de consumo está vacía.${esc ? " Agrégala desde Administración › Lista de consumo." : " El administrador la arma."}`, "🛒"));
  const todas = abrir => { S.abiertos.cons = {}; lis.forEach(x => { S.abiertos.cons[x.sku] = abrir; }); $$(".cons-card", el).forEach(c => c.classList.toggle("abierto", abrir)); };
  if ($("#cAll", el)) { $("#cAll", el).onclick = () => todas(true); $("#cNone", el).onclick = () => todas(false); }
  if ($("#cOp", el)) $("#cOp", el).onchange = e => { ls.set("consVerOp", e.target.checked ? "1" : ""); ir("consumo"); };
  el.onclick = async e => {
    if (e.target.closest("[data-lista]")) return ir("consumolista");
    const s = e.target.closest("[data-el]");
    // Elegir = marcar el módulo en consumo para un canal (con la validación de días del canal); Pony y las marcas van juntos
    if (s) { if (typeof modalMarcar === "function") modalMarcar(s.dataset.sku, s.dataset.el, s.dataset.v || ""); else { try { await api("webConsumoElegir", s.dataset.sku, s.dataset.el); ir("consumo"); } catch (er) { toast(er.message, "bad", 6000); } } return; }
    const a = e.target.closest("[data-auto]");
    if (a) { try { await api("webConsumoElegir", a.dataset.auto, ""); toast("Volvió al cálculo automático", "ok"); ir("consumo"); } catch (er) { toast(er.message, "bad"); } }
  };
};

// =====================================================================
// "Huber · 2026-09-27 22:37:41" → "Huber · 27/09 22:37"
const fmtEd = s => String(s || "").replace(/\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?/, m => fechaCorta(m));
// HISTORIALES (uno para validaciones, otro para entregas y otro para conciliaciones)
// =====================================================================
const HIST = {
  VALIDACION: { t: "🗂️ Historial de validaciones", vista: "validacion", param: "turnoId", sub: "Turnos cerrados: saldo validado por producto" },
  ENTREGA: { t: "🗂️ Historial de entregas de turno", vista: "entrega", param: "turnoId", sub: "Bodega, TPC, KA, PK y notas de cada turno" },
  CONCILIACION: { t: "🗂️ Historial de conciliaciones", vista: "conciliacion", param: "concId", sub: "Conteos por área contra facturación" }
};
VISTAS.hval = (el, p, v) => vistaHistorial(el, "VALIDACION", v);
VISTAS.hent = (el, p, v) => vistaHistorial(el, "ENTREGA", v);
VISTAS.hconc = (el, p, v) => vistaHistorial(el, "CONCILIACION", v);

async function vistaHistorial(el, tipo, vigente) {
  const cfg = HIST[tipo];
  const f = Object.assign({ desde: "", hasta: "", turno: "", persona: "", eliminados: false }, ls.getJ("filt_" + tipo, {}));
  const admin = puede("administrador");
  el.innerHTML = cab(cfg.t, cfg.sub, admin ? `<button class="btn sm" id="hArch">🧹 Archivar historial viejo</button>` : "") +
    `<details class="card filtros" ${window.innerWidth > 699 ? "open" : ""}><summary>🔎 Filtros</summary><div class="form-row" style="margin:10px 0 0">
      <label class="field"><span>Desde</span><input type="date" id="hD" value="${h(f.desde)}"></label>
      <label class="field"><span>Hasta</span><input type="date" id="hH" value="${h(f.hasta)}"></label>
      <label class="field"><span>Turno</span><select id="hT"><option value="">Todos</option>${[1, 2, 3].map(n => `<option ${String(n) === String(f.turno) ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label class="field"><span>Persona</span><input type="text" id="hP" value="${h(f.persona)}" placeholder="Nombre"></label>
      ${admin ? `<label class="toggle"><input type="checkbox" id="hE" ${f.eliminados ? "checked" : ""}> Ver eliminados</label>` : ""}
      <button class="btn primary" id="hB">Buscar</button></div></details><div id="hR">${loader()}</div>`;
  let lis = [];
  const pintar = () => {
    $("#hR", el).innerHTML = lis.length ? `<div class="count" style="margin:4px 0 10px">${lis.length} registros</div><div class="grid tarjetas">${lis.map(x => {
      const elim = /ELIMINAD/.test(x.estado), abierto = /ABIERT/.test(x.estado);
      return `<article class="card hcard ${elim ? "elim" : ""}">
        <div class="row sb" style="flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap"><span class="turno-num sm">T${h(x.numero || "?")}</span><b style="font-size:16px">${h(fechaDMY(x.fecha))}</b></div>
          <span class="pill ${elim ? "bad" : abierto ? "warn" : "ok"}">${h(abierto ? "En curso" : elim ? "Eliminado" : "Cerrado")}</span></div>
        <div class="hc-l">🔓 <b>${h(x.abiertoPor)}</b> · ${h(fechaCorta(x.inicio))}</div>
        ${x.cerradoPor ? `<div class="hc-l">🔒 <b>${h(x.cerradoPor)}</b> · ${h(fechaCorta(x.cierre))}</div>` : ""}
        ${x.editadoPor ? `<div class="hc-l" style="color:var(--warn)">✏️ Editado: ${h(fmtEd(x.editadoPor))}</div>` : ""}
        ${x.eliminadoPor ? `<div class="hc-l" style="color:var(--bad)">${ICO_DEL} Eliminado: ${h(x.eliminadoPor)}</div>` : ""}
        <div class="hc-chips">${x.resumen.map(r => `<span class="chip">${h(r[0])} <b>${fm(r[1])}</b></span>`).join("")}</div>
        ${x.nota ? `<div class="hc-l small">📝 ${h(x.nota)}</div>` : ""}
        <div class="hc-acc">${!elim ? `<button class="btn sm primary" data-ver="${h(x.id)}">${puede("validador") ? "✏️ Ver / editar" : "👁 Ver"}</button><button class="btn sm" data-pdf="${tipo}" data-id="${h(x.id)}">📄 PDF</button>` : ""}
          ${!elim && puede("validador") && x.puedeEliminar ? `<button class="btn sm icon del" data-el="${h(x.id)}" title="Eliminar" aria-label="Eliminar">${ICO_DEL}</button>` : ""}
          ${elim && admin ? `<button class="btn sm" data-res="${h(x.id)}">↩ Restaurar</button>` : ""}</div></article>`;
    }).join("")}</div>` : vacio("Nada con esos filtros.", "🔎");
  };
  const buscar = async () => {
    const q = { tipo: tipo, desde: $("#hD", el).value, hasta: $("#hH", el).value, turno: $("#hT", el).value, persona: $("#hP", el).value.trim(), eliminados: $("#hE", el) ? $("#hE", el).checked : false };
    ls.setJ("filt_" + tipo, q);
    $("#hR", el).innerHTML = loader();
    try { lis = await api("webHistorial", q); if (vigente()) pintar(); }
    catch (e) { $("#hR", el).innerHTML = errBox(e); }
  };
  $("#hB", el).onclick = buscar;
  if ($("#hArch", el)) $("#hArch", el).onclick = () => modalArchivar(buscar);
  $("#hR", el).onclick = async e => {
    const ver = e.target.closest("[data-ver]");
    if (ver) {
      const x = lis.find(y => y.id === ver.dataset.ver);
      if (/ABIERT/.test(x.estado)) ir(cfg.vista); else { const p = {}; p[cfg.param] = x.id; ir(cfg.vista, p); }
      return;
    }
    const d = e.target.closest("[data-el]");
    if (d) { const x = lis.find(y => y.id === d.dataset.el); await eliminarHist(tipo, Object.assign({ texto: `${{ VALIDACION: "Validación", ENTREGA: "Entrega", CONCILIACION: "Conciliación" }[tipo]} · Turno ${x.numero} · ${fechaDMY(x.fecha)}` }, x), buscar); return; }
    const r = e.target.closest("[data-res]");
    if (r) { try { await (tipo === "CONCILIACION" ? api("webConcRestaurar", r.dataset.res) : api("webTurnoRestaurar", r.dataset.res, PARTE[tipo])); toast("Restaurado", "ok"); buscar(); } catch (er) { toast(er.message, "bad", 6000); } }
  };
  buscar();
}

// Refresco automático de las vistas de turno (varias personas trabajan a la vez).
// No repinta si alguien está escribiendo, tocando la pantalla o con una ventana abierta.
setInterval(async () => {
  if (document.hidden || S.sinCon || !S.tk || S.pendRepintar || S.enviando.length) return;
  const act = document.activeElement;
  if (act && /INPUT|TEXTAREA|SELECT/.test(act.tagName)) return;
  const vista = S.vista;
  try {
    if (vista === "validacion" && !S.valTurno && !S.valEnviando.length) { const v = await api("webVal"); if (S.vista === vista && !mismo(v, S.val)) { S.val = v; ls.setJ("val", v); refrescarVista(() => pintarVal()); } }
    else if (vista === "entrega" && !S.entTurno) { const v = await api("webEnt"); if (S.vista === vista && !mismo(v, S.ent)) { S.ent = v; ls.setJ("ent", v); refrescarVista(() => pintarEnt()); } }
    else if ((vista === "conciliacion" || vista === "preconciliacion") && !S.concId) { const v = await api("webConc"); if (S.vista === vista && !mismo(v, S.conc)) { S.conc = v; ls.setJ("conc", v); refrescarVista(() => vista === "conciliacion" ? pintarConc() : pintarPre()); } }
  } catch (e) {}
}, 30000);

// Archivar lo de hace más de 1 mes (validaciones, entregas, conciliaciones y pre-conciliación)
async function modalArchivar(alTerminar) {
  const c = abrirModal(`<h3>🧹 Archivar historial viejo</h3>${loader("Revisando qué hay para archivar…")}`);
  let p;
  try { p = await api("webMantPrevia", 30); }
  catch (e) { c.innerHTML = `<h3>🧹 Archivar historial viejo</h3>${errBox(e)}<div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`; $$("[data-x]", c).forEach(b => b.onclick = () => cerrarModal()); return; }
  const nada = !p.filas;
  c.innerHTML = `<h3>🧹 Archivar historial viejo</h3>
    <p class="muted small">Se mueve al archivo <b>Frecs_Archivo</b> todo lo cerrado o eliminado de antes del <b>${h(fechaDMY(p.corte))}</b> (más de 1 mes). No se borra: queda guardado allá con las mismas columnas. Lo abierto y el último turno cerrado nunca se mueven. Después de archivar, esos turnos ya no salen en los historiales.</p>
    <div class="kv-list">
      <div><span>🔄 Turnos (validación y entrega)</span><b>${fm(p.turnos)}</b></div>
      <div><span>⚖️ Conciliaciones</span><b>${fm(p.conciliaciones)}</b></div>
      <div><span>📄 Filas en total</span><b>${fm(p.filas)}</b></div></div>
    ${p.archivo ? `<p class="small"><a href="${h(p.archivo)}" target="_blank" rel="noopener">Abrir Frecs_Archivo</a></p>` : ""}
    ${nada ? `<div class="note">No hay nada de hace más de 1 mes para archivar.</div>` : ""}
    <div class="modal-actions"><button class="btn" data-x>${nada ? "Cerrar" : "Cancelar"}</button>${nada ? "" : `<button class="btn primary" id="arOk">Archivar ${fm(p.filas)} filas</button>`}</div>`;
  $$("[data-x]", c).forEach(b => b.onclick = () => cerrarModal());
  if (nada) return;
  $("#arOk", c).onclick = async () => {
    const b = $("#arOk", c); ocupado(b, true, "Archivando…"); modalBusy = true;
    try {
      const r = await api("webMantArchivar", 30);
      modalBusy = false; cerrarModal(true);
      toast(`Archivado: ${fm(r.turnos)} turnos y ${fm(r.conciliaciones)} conciliaciones (${fm(r.filas)} filas)`, "ok", 7000);
      if (alTerminar) alTerminar();
    } catch (e) { modalBusy = false; ocupado(b, false); toast(e.message, "bad", 8000); }
  };
}

// =====================================================================
// ENTREGA FINAL: un solo PDF con la entrega, las conciliaciones y la validación de un turno
// =====================================================================
VISTAS.final = async (el, p, vigente) => {
  el.innerHTML = cab("📦 Entrega final", "Une en un solo PDF lo del turno que escojas, en este orden: la entrega de turno (en su hoja), el reconteo de validados, las conciliaciones (si hubo), la validación detallada y, si quieres, el consumo / pony gasto. Conciliación y validación van juntas si caben; si son largas, cada una en su hoja.") + loader("Buscando turnos…");
  let base;
  try { base = await api("webFinal", ""); } catch (e) { if (vigente()) el.insertAdjacentHTML("beforeend", errBox(e)); return; }
  if (!vigente()) return;
  if (!base.turnos.length) { el.innerHTML = cab("📦 Entrega final") + vacio("No tienes turnos para armar la entrega final (solo se usan tus propios turnos).", "📭"); return; }
  const def = (base.turnos.find(t => t.estado === "CERRADO") || base.turnos[0]).id;
  S.finalTurno = base.turnos.some(t => t.id === S.finalTurno) ? S.finalTurno : def;
  await pintarFinal(el, base, vigente);
};
async function pintarFinal(el, base, vigente) {
  const cabF = cab("📦 Entrega final", "Une en un solo PDF lo del turno que escojas, en este orden: la entrega de turno (en su hoja), el reconteo de validados, las conciliaciones (si hubo), la validación detallada y, si quieres, el consumo / pony gasto. Conciliación y validación van juntas si caben; si son largas, cada una en su hoja.");
  const selT = `<label class="field"><span>Turno</span><select id="fnT">${base.turnos.map(t => `<option value="${h(t.id)}" ${t.id === S.finalTurno ? "selected" : ""}>${h(t.texto)}${t.estado === "ABIERTO" ? " (en curso)" : ""}</option>`).join("")}</select></label>`;
  el.innerHTML = cabF + `<section class="card fin-card"><h3>1 · Turno</h3>${selT}</section>` + loader("Revisando el turno…");
  $("#fnT", el).onchange = e => { S.finalTurno = e.target.value; pintarFinal(el, base, vigente); };
  let d;
  try { d = await api("webFinal", S.finalTurno); } catch (e) { el.insertAdjacentHTML("beforeend", errBox(e)); return; }
  if (!vigente() || S.vista !== "final") return;
  const sug = d.conc.filter(c => c.sugerida), otras = d.conc.filter(c => !c.sugerida);
  const chkConc = (c, on) => `<label class="check"><input type="checkbox" data-fc="${h(c.id)}" ${on ? "checked" : ""}><span>⚖️ ${h(c.texto)}<br><span class="sub">${c.estado === "ABIERTA" ? "En curso" : "Cerrada"}${c.cerradoPor ? " · " + h(c.cerradoPor) : ""}${c.sugerida ? " · del mismo turno" : ""}</span></span></label>`;
  const ent = d.ent || {}, val = d.val || {};
  el.innerHTML = cabF + `<section class="card fin-card"><h3>1 · Turno</h3>${selT}</section>
    <section class="card fin-card"><h3>2 · Qué va en el PDF</h3>
      <label class="check"><input type="checkbox" id="fnE" ${ent.items || ent.notas ? "checked" : ""}><span>📋 <b>Entrega de turno</b><br><span class="sub">${ent.items || 0} productos · ${ent.notas || 0} notas${ent.eliminada ? " · ⚠️ eliminada" : ""}</span></span></label>
      <label class="check"><input type="checkbox" id="fnR" ${val.productos ? "checked" : ""}><span>🔁 <b>Reconteo de validados</b><br><span class="sub">Lo contado en la entrega contra lo que debía quedar de cada producto validado</span></span></label>
      <div class="fin-sub">Conciliaciones</div>
      ${sug.length ? sug.map(c => chkConc(c, true)).join("") : `<p class="muted small">No hay conciliación tuya de este mismo turno.</p>`}
      ${otras.length ? `<details class="fin-otras"><summary>Ver otras conciliaciones (${otras.length})</summary>${otras.map(c => chkConc(c, false)).join("")}</details>` : ""}
      <div class="fin-sub">Validación</div>
      <label class="check"><input type="checkbox" id="fnV" ${val.productos || val.registros ? "checked" : ""}><span>📝 <b>Validación de facturación</b><br><span class="sub">${val.productos || 0} productos · ${val.registros || 0} validaciones${val.eliminada ? " · ⚠️ eliminada" : ""}</span></span></label>
      <label class="check sub-check"><input type="checkbox" id="fnW" checked><span>Detallada: con lo contado en cada zona y lo validado a cada destino</span></label>
      <div class="fin-sub">Consumo</div>
      <label class="check"><input type="checkbox" id="fnC"><span>🥤 <b>Consumo / pony gasto</b> (módulos a consumir)<br><span class="sub">${d.consumo || 0} productos en la lista</span></span></label>
    </section>
    <section class="card fin-card"><h3>3 · PDF</h3><p class="muted small" id="fnRes"></p><div class="barra-acc" id="fnB"></div></section>`;
  $("#fnT", el).onchange = e => { S.finalTurno = e.target.value; pintarFinal(el, base, vigente); };
  const actualizar = () => {
    const concs = $$("input[data-fc]:checked", el).map(x => x.dataset.fc);
    const partes = ($("#fnE", el).checked ? "E" : "") + ($("#fnR", el).checked ? "R" : "") + ($("#fnV", el).checked ? ($("#fnW", el).checked ? "W" : "V") : "") + ($("#fnC", el).checked ? "C" : "");
    const orden = [partes.includes("E") && "Entrega de turno", partes.includes("R") && "Reconteo de validados", concs.length && (concs.length > 1 ? `${concs.length} conciliaciones` : "Conciliación"), (partes.includes("V") || partes.includes("W")) && "Validación", partes.includes("C") && "Consumo"].filter(x => x);
    $("#fnRes", el).textContent = orden.length ? "Orden: " + orden.join(" → ") : "Escoge al menos una parte.";
    $("#fnB", el).innerHTML = orden.length ? botonesPDF("FINAL", "Descargar PDF", `${S.finalTurno}|${concs.join(",")}|${partes}`) : "";
  };
  el.onchange = e => { if (e.target.id !== "fnT") actualizar(); };
  actualizar();
}

// =====================================================================
// REPORTE DE MÓDULOS: reportar vacío, reportar conflicto y reportes generados
// Lo usa el verificador (y cualquiera con sesión). Al guardar le llega un aviso al grupo
// de Telegram; un validador o administrador lo marca completado (o se cierra solo cuando
// una sincronización del WMS lo confirma).
// =====================================================================
const seccionMod = m => { const x = /^[A-Za-z]+/.exec(String(m || "")); return x ? x[0].toUpperCase() : "OTROS"; };
// Módulos con producto según el aplicativo (lo que dice el WMS), agrupados por sección
function modulosConProducto(inv) {
  const mods = {};
  inv.forEach(i => { if (i.fis) (mods[i.m] = mods[i.m] || { m: i.m, sec: seccionMod(i.m), lotes: [] }).lotes.push(i); });
  return Object.values(mods).sort((a, b) => a.sec.localeCompare(b.sec) || cmpMod(a, b));
}
// Lo que dice el aplicativo de un módulo (queda guardado en el reporte)
function sistemaDe(lotes) {
  if (!lotes || !lotes.length) return { sku_sistema: "", producto_sistema: "(vacío en el aplicativo)", detalle_sistema: "" };
  const skus = [...new Set(lotes.map(l => l.s))], prods = [...new Set(lotes.map(l => l.p))];
  const e = lotes.reduce((a, l) => a + (l.e || 0), 0), c = lotes.reduce((a, l) => a + (l.c || 0), 0);
  const v = lotes.map(l => l.v).filter(x => x).sort()[0];
  // Los lotes que muestra el aplicativo (SKU + fecha de creación): el reporte se cierra solo cuando el WMS ya no los tiene
  const vistos = lotes.slice(0, 40).map(l => ({ sku: String(l.s || ""), carga: l.carga ? String(l.carga) : "", v: l.v ? String(l.v).slice(0, 10) : "" }));
  return { sku_sistema: skus.join(", "), producto_sistema: prods.join(" / "), detalle_sistema: `${fm(e)} estibas · ${fm(c)} cajas${v ? " · vence " + fechaDMY(v) : ""}`, lotes: vistos };
}
const repMatch = (m, q) => !q || norm(m).replace(/\s+/g, "").startsWith(q) || norm(m).replace(/\s+/g, "").includes(q);
const qMod = v => norm(limpiarMod(v)).replace(/\s+/g, "");
// Lista de módulos por secciones (sirve de sugerencias mientras se escribe)
function listaModulos(mods, q, sel, opts) {
  const f = mods.filter(x => repMatch(x.m, q));
  if (!f.length) return "";
  const grupos = {};
  f.forEach(x => (grupos[x.sec] = grupos[x.sec] || []).push(x));
  return Object.keys(grupos).map(s => `<section class="rep-sec"><h3>${h(nombreSeccion(s))} <span class="sec-n">${grupos[s].length}</span></h3><div class="rep-mods">${grupos[s].map(x => {
    // Verde: con producto disponible · rojo: todo lo que tiene está bloqueado. Se muestra el lote que vence primero.
    const ya = opts.ya ? opts.ya(x.m) : null, on = sel.has(x.m);
    const l = x.lotes.slice().sort((a, b) => (b.disp ? 1 : 0) - (a.disp ? 1 : 0) || tV(a.v) - tV(b.v))[0];
    const disp = x.lotes.some(y => y.disp);
    return `<button type="button" class="rep-mod ${disp ? "m-disp" : "m-bloq"} ${on ? "on" : ""} ${ya ? "ya" : ""}" data-m="${h(x.m)}" ${ya ? `disabled title="${h(ya)}"` : ""}>
      <span class="rm-n">${h(x.m)}${disp ? "" : ` <span class="rm-b">BLOQ</span>`}</span>
      ${ya ? `<span class="rm-p">${h(ya)}</span>` : `<span class="rm-prod">${h(l.p)}</span>
      <span class="rm-p">Vence <b>${h(l.vf)}</b>${l.d !== 9999 ? ` · ${l.d < 0 ? `vencido hace ${-l.d} d` : `${l.d} d`}` : ""}</span>
      ${l.actTxt ? `<span class="rm-p">Act: ${h(l.actTxt)}</span>` : ""}${x.lotes.length > 1 ? `<span class="rm-p">+${x.lotes.length - 1} lote${x.lotes.length > 2 ? "s" : ""}</span>` : ""}`}</button>`;
  }).join("")}</div></section>`).join("");
}
// Sugerencias del módulo mientras se escribe (como el buscador de SKU): se toca y queda escogido
function autoModulo(input, mods, onPick, opts) {
  opts = opts || {};
  const box = document.createElement("div");
  box.className = "ac-list hidden";
  input.parentNode.appendChild(box);
  input.setAttribute("autocomplete", "off");
  let items = [], sel = -1;
  const pintar = () => {
    const q = qMod(input.value);
    if (!q) { items = []; box.classList.add("hidden"); return; }
    // primero los que empiezan igual (B1 → B1, B10, B11…), luego los que lo contienen
    items = mods.filter(x => qMod(x.m).startsWith(q)).concat(mods.filter(x => !qMod(x.m).startsWith(q) && qMod(x.m).includes(q))).slice(0, opts.max || 10);
    sel = items.length && opts.primero !== false ? 0 : -1;
    if (!items.length) { box.classList.add("hidden"); if (opts.sinCoincidencia) opts.sinCoincidencia(input.value.trim()); return; }
    if (opts.sinCoincidencia) opts.sinCoincidencia("");
    box.innerHTML = items.map((x, k) => {
      const l = x.lotes.slice().sort((a, b) => (b.disp ? 1 : 0) - (a.disp ? 1 : 0) || tV(a.v) - tV(b.v))[0], disp = x.lotes.some(y => y.disp), ya = opts.ya ? opts.ya(x.m) : null;
      return `<div class="ac-item ac-mod ${k === sel ? "on" : ""} ${ya ? "ya" : ""}" data-k="${k}"><span class="acm-n ${disp ? "d" : "b"}">${h(x.m)}</span><div class="acm-t"><b>${h(l.p)}</b><div class="sub">${ya ? h(ya) : `Vence ${h(l.vf)}${disp ? "" : " · BLOQUEADO"}${x.lotes.length > 1 ? ` · ${x.lotes.length} lotes` : ""}`}</div></div></div>`;
    }).join("");
    box.classList.remove("hidden");
  };
  const elegir = k => {
    const x = items[k]; if (!x) return;
    if (opts.ya && opts.ya(x.m)) { toast(opts.ya(x.m), "warn", 4000); return; }
    box.classList.add("hidden"); input.value = opts.dejar ? x.m : ""; input.blur();
    if (opts.dejar) input.dispatchEvent(new Event("change", { bubbles: true }));
    onPick(x);
  };
  input.addEventListener("input", pintar);
  input.addEventListener("input", () => subirAlEscribir(input), { once: true });
  input.addEventListener("focus", () => { if (input.value.trim()) pintar(); });
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); if (!box.classList.contains("hidden") && sel >= 0) elegir(sel); else if (opts.alEnter) opts.alEnter(); return; }
    if (box.classList.contains("hidden")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); }
    else if (e.key === "Escape") { box.classList.add("hidden"); return; }
    else return;
    $$(".ac-item", box).forEach((x, k) => x.classList.toggle("on", k === sel));
  });
  box.addEventListener("mousedown", e => { const it = e.target.closest("[data-k]"); if (it) { e.preventDefault(); elegir(+it.dataset.k); } });
  input.addEventListener("blur", () => setTimeout(() => box.classList.add("hidden"), 150));
}
function avisoGuardado(r, que) {
  const n = (r.creados || []).length, rep = (r.repetidos || []);
  if (n) toast(`${que}: ${n} módulo${n > 1 ? "s" : ""}${r.telegram ? " · aviso enviado al grupo" : ""}`, "ok", 4000);
  if (rep.length) toast(`Ya estaba${rep.length > 1 ? "n" : ""} reportado${rep.length > 1 ? "s" : ""}: ${rep.join(", ")}`, "warn", 6000);
  if (n && r.telegram === false && S.grupoTg) toast("El reporte quedó guardado, pero no se pudo avisar al grupo de Telegram.", "warn", 6000);
}

// ---------- Reportar vacío (un módulo a la vez: se escoge y se confirma) ----------
// Al tocar el módulo sale una tarjeta con lo que dice el aplicativo y «¿Seguro?»; con Aceptar queda reportado.
function confirmarVacio(x, mods, alListo) {
  const l = x.lotes.slice().sort((a, b) => (b.disp ? 1 : 0) - (a.disp ? 1 : 0) || tV(a.v) - tV(b.v));
  const c = abrirModal(`<h3>⬜ ¿Reportar ${modChip(x.m)} como vacío?</h3>
    <p class="small muted">A los rotadores les llega un aviso para ponerlo en cero en el WMS. Mientras tanto sale con la etiqueta «Reportado como vacío» y el FEFO lo salta.</p>
    <div class="rep-dice"><div class="small muted">El aplicativo dice que tiene:</div>
      <div class="mini-list">${l.map(y => `<div class="mini v-${h(y.vida)}">${skuTxt(y.s, y.p)} · ${qty(y.e, y.c, y.u)} · vence ${h(y.vf)}${y.disp ? "" : " · BLOQUEADO"}</div>`).join("")}</div></div>
    <label class="field" style="margin-top:12px"><span>Nota (opcional)</span><input type="text" id="rvN" maxlength="300" placeholder="Ej: quedó una estiba rota"></label>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn b-verde" id="rvOk">Aceptar, está vacío</button></div>`);
  $("#rvN", c).onkeydown = e => { if (e.key === "Enter") $("#rvOk", c).click(); };
  $("#rvOk", c).onclick = async () => {
    const btn = $("#rvOk", c); ocupado(btn, true, "Reportando…");
    try {
      const r = await api("webReporteCrear", [Object.assign({ tipo: "VACIO", modulo: x.m, nota: $("#rvN", c).value.trim() }, sistemaDe(x.lotes))]);
      guardarRep(r.lista); ocupado(btn, false); cerrarModal(true); avisoGuardado(r, "Reportado vacío");
      if (typeof guardarMarcas === "function") api("webMarcas").then(guardarMarcas).catch(() => null);
      if (alListo) alListo();
    } catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
}
VISTAS.repvacio = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  const mods = modulosConProducto(inv), nada = new Set();
  el.innerHTML = cab("⬜ Reportar módulo vacío", "Escribe el módulo que encontraste vacío (o búscalo en la lista) y tócalo: sale una tarjeta para confirmar y, al aceptar, queda reportado. Un módulo a la vez. A los rotadores les llega un aviso para ponerlo en cero en el WMS.") +
    `<div class="rep-busca"><input type="search" id="rvQ" placeholder="Módulo (ej: B12)" autocomplete="off" autocapitalize="characters" enterkeyhint="done"></div><div id="rvL"></div>`;
  const ya = m => repVacio(m) ? `Ya reportado vacío por ${repDe(m).v.por}` : null;
  const q0 = $("#rvQ", el);
  const pintar = () => {
    const q = qMod(q0.value);
    $("#rvL", el).innerHTML = listaModulos(mods, q, nada, { ya }) || vacio(q ? `Ningún módulo con producto coincide con «${h(q0.value.trim())}». Si el aplicativo ya lo muestra vacío, no hace falta reportarlo.` : "No hay módulos con producto.", "🔎");
  };
  const elegir = x => { if (!x || ya(x.m)) return; confirmarVacio(x, mods, () => { q0.value = ""; pintar(); }); };
  q0.addEventListener("input", pintar);
  autoModulo(q0, mods, elegir, { ya, dejar: false });
  el.onclick = e => {
    const b = e.target.closest(".rep-mod[data-m]");
    if (b && !b.disabled) elegir(mods.find(x => x.m === b.dataset.m));
  };
  pintar();
  // Desde otra pantalla con el módulo ya escogido (p. ej. Por módulo): la tarjeta sale de una vez
  if (p.m) { const x = mods.find(y => y.m === p.m); if (x && !ya(x.m)) elegir(x); }
};

// ---------- Reportar conflicto (el módulo tiene otro producto) ----------
VISTAS.repconflicto = async (el, p, vigente) => {
  const [inv] = await Promise.all([cargarInv(), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  const mods = modulosConProducto(inv), vacia = new Set();
  let mod = p.m ? limpiarMod(p.m) : "", prod = null;
  el.innerHTML = cab("⚠️ Reportar conflicto", "Cuando en el módulo hay un producto distinto al que dice el aplicativo (por ejemplo, no se reportó vacío y modularon ahí). Escoge el módulo, mira lo que dice el aplicativo y escoge el producto que encontraste.") +
    `<div id="rcPaso1"><div class="rep-busca"><input type="search" id="rcQ" placeholder="Módulo (ej: B12)" autocomplete="off" autocapitalize="characters" enterkeyhint="done"></div><div id="rcO"></div><div id="rcL"></div></div>
    <div id="rcPaso2" class="hidden"></div>`;
  const q0 = $("#rcQ", el);
  const pintarLista = () => {
    const txt = q0.value.trim(), q = qMod(txt);
    const exacto = mods.some(x => qMod(x.m) === q);
    $("#rcO", el).innerHTML = q.length >= 2 && !exacto ? `<button type="button" class="btn sm" data-otro="${h(limpiarMod(txt))}">Usar «${h(limpiarMod(txt))}» (el aplicativo lo tiene vacío)</button>` : "";
    $("#rcL", el).innerHTML = listaModulos(mods, q, vacia, { ya: m => repDe(m).c ? `Conflicto ya reportado por ${repDe(m).c.por}` : null }) || (q ? "" : vacio("No hay módulos con producto.", "🔎"));
  };
  const pintarForm = () => {
    const x = mods.find(y => y.m === mod), lotes = x ? x.lotes : [], yaC = repDe(mod).c;
    $("#rcPaso1", el).classList.add("hidden");
    const f = $("#rcPaso2", el); f.classList.remove("hidden");
    f.innerHTML = `<section class="card rep-form">
      <div class="row sb"><h3 style="margin:0">📍 ${modChip(mod)}</h3><button type="button" class="link" data-cambiar>Cambiar módulo</button></div>
      ${yaC ? `<div class="note warn">Ya hay un conflicto pendiente en ${h(mod)} (reportado por ${h(yaC.por)}).</div>` : ""}
      <div class="rep-dice"><div class="small muted">El aplicativo dice que tiene:</div>
        ${lotes.length ? `<div class="mini-list">${lotes.map(l => `<div class="mini v-${h(l.vida)}">${skuTxt(l.s, l.p)} · ${qty(l.e, l.c, l.u)} · vence ${h(l.vf)}</div>`).join("")}</div>` : `<div class="mini">Nada: el módulo está vacío en el aplicativo.</div>`}</div>
      <div style="margin-top:12px">${campoAuto("rcP", "¿Qué producto encontraste? Nombre o SKU")}</div>
      <div id="rcE" class="rep-enc"></div>
      <label class="field"><span>Nota (opcional)</span><input type="text" id="rcN" maxlength="300" placeholder="Ej: 3 estibas, sin etiqueta del WMS"></label>
      <div class="fin-acc"><span></span><button type="button" class="btn b-verde" id="rcG" ${yaC ? "disabled" : ""}>💾 Guardar</button></div></section>`;
    const pintarProd = () => { $("#rcE", f).innerHTML = prod ? `<span class="small muted">Encontrado:</span> <span class="chip rep-chip">${skuTxt(prod.sku, prod.prod)}<button type="button" class="cs-x" data-xp aria-label="Quitar">✕</button></span>` : ""; };
    autoSku($("#rcP", f), c => { prod = { sku: c.sku, prod: c.prod }; $("#rcP", f).value = ""; pintarProd(); }, { limpiar: true });
    pintarProd();
  };
  q0.addEventListener("input", pintarLista);
  autoModulo(q0, mods, x => { mod = x.m; pintarForm(); }, { ya: m => repDe(m).c ? `Conflicto ya reportado por ${repDe(m).c.por}` : null,
    alEnter: () => { const t = limpiarMod(q0.value.trim()); if (qMod(t).length >= 2) { mod = t; pintarForm(); } } });
  el.onclick = async e => {
    const b = e.target.closest(".rep-mod[data-m]"); if (b && !b.disabled) { mod = b.dataset.m; pintarForm(); return; }
    const o = e.target.closest("[data-otro]"); if (o) { mod = o.dataset.otro; pintarForm(); return; }
    if (e.target.closest("[data-cambiar]")) { mod = ""; prod = null; $("#rcPaso2", el).classList.add("hidden"); $("#rcPaso1", el).classList.remove("hidden"); q0.value = ""; pintarLista(); q0.focus(); return; }
    if (e.target.closest("[data-xp]")) { prod = null; $("#rcE", el).innerHTML = ""; return; }
    if (e.target.closest("#rcG")) {
      if (!prod) { toast("Escoge el producto que encontraste en el módulo.", "warn", 4000); $("#rcP", el).focus(); return; }
      const x = mods.find(y => y.m === mod), sis = sistemaDe(x ? x.lotes : []);
      if (x && x.lotes.length && x.lotes.every(l => l.s === prod.sku) && !(await confirmar("Mismo producto", `El aplicativo ya dice que ${h(mod)} tiene <b>${h(prod.sku)}</b>. ¿Reportarlo de todas formas?`, "Sí, reportar"))) return;
      const btn = $("#rcG", el); ocupado(btn, true);
      try {
        const r = await api("webReporteCrear", [Object.assign({ tipo: "CONFLICTO", modulo: mod, sku_encontrado: prod.sku, producto_encontrado: prod.prod, nota: $("#rcN", el).value.trim() }, sis)]);
        guardarRep(r.lista); avisoGuardado(r, "Conflicto reportado"); ocupado(btn, false);
        if ((r.creados || []).length) { mod = ""; prod = null; $("#rcPaso2", el).classList.add("hidden"); $("#rcPaso1", el).classList.remove("hidden"); q0.value = ""; pintarLista(); }
      } catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
    }
  };
  if (mod) pintarForm(); else pintarLista();
};

// ---------- Reportes generados ----------
// =====================================================================
// ✅ TAREAS (Turnos, para todos): lo que queda por hacer en bodega, clasificado en FEFO, Bloqueos u Otros.
// Cualquiera crea una tarea; quien la haga la marca como hecha (con nota). Corregir o quitar una pendiente:
// quien la creó o un rotador; reabrir una hecha: quien la hizo o un rotador. Vive en Supabase (versión web).
// =====================================================================
const TAREA_TIPOS = [["FEFO", "🔄", "FEFO"], ["BLOQUEOS", "🔒", "Bloqueos"], ["OTROS", "📌", "Otros"]];
const tareaTipo = k => TAREA_TIPOS.find(x => x[0] === k) || ["OTROS", "📌", "Otros"];
// Fecha y hora de Bogotá de un instante que llega de Supabase («03/11 17:40»)
const fechaBog = iso => { const t = Date.parse(iso || ""); if (isNaN(t)) return ""; const d = new Date(t - 5 * 3600e3).toISOString(); return `${d.slice(8, 10)}/${d.slice(5, 7)} ${d.slice(11, 16)}`; };
const tareasPend = () => (S.tareas || []).filter(x => x.estado === "PENDIENTE");
function guardarTareas(l) { if (!Array.isArray(l)) return; S.tareas = l; ls.setJ("tareas", l); if (S.usuario) pintarNav(); }
// Se revisan solas cada minuto (para el contador del menú y si otra persona agrega o termina una)
let _tarRev = 0;
async function revisarTareas(forzar) {
  if (!window.FRECS_WEB || !S.usuario || document.hidden || !navigator.onLine || !vistaPermitida("tareas")) return;
  if (!forzar && Date.now() - _tarRev < 55000) return;
  _tarRev = Date.now();
  try {
    const l = await api("webTareas"), antes = JSON.stringify(S.tareas || []);
    guardarTareas(l);
    if (S.vista === "tareas" && antes !== JSON.stringify(l) && !modalAbierto() && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) pintarTareas();
  } catch (e) {}
}
setInterval(() => revisarTareas(), 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) revisarTareas(true); });

VISTAS.tareas = async (el, p, vigente) => {
  if (!S.tareas) S.tareas = ls.getJ("tareas", null);
  if (S.tareas) pintarTareas(el); else el.innerHTML = cab("✅ Tareas") + loader("Cargando tareas…");
  try { const l = await api("webTareas"); if (!vigente()) return; _tarRev = Date.now(); guardarTareas(l); pintarTareas(el); }
  catch (e) { if (!vigente()) return; if (!S.tareas) el.innerHTML = cab("✅ Tareas") + errBox(e); else toast(e.message, "bad", 5000); }
};
function pintarTareas(el) {
  el = el || $("#view");
  const lis = S.tareas || [], yo = S.usuario ? S.usuario.nombre : "", rot = puede("validador");
  let tipo = ls.get("tarTipo", ""), estado = ls.get("tarEstado", "PEND");
  if (!["PEND", "HECHA"].includes(estado)) estado = "PEND";
  const base = lis.filter(x => !tipo || x.tipo === tipo);
  const nP = base.filter(x => x.estado === "PENDIENTE").length, nH = base.filter(x => x.estado === "HECHA").length;
  const nTipo = k => lis.filter(x => x.tipo === k && (estado === "PEND" ? x.estado === "PENDIENTE" : x.estado === "HECHA")).length;
  const vis = base.filter(x => estado === "PEND" ? x.estado === "PENDIENTE" : x.estado === "HECHA");
  const tarjeta = x => {
    const [, ic, nom] = tareaTipo(x.tipo), pend = x.estado === "PENDIENTE";
    const puedeEd = pend && (x.por === yo || rot), puedeRe = !pend && (x.hechaPor === yo || rot);
    // Fila compacta: ícono de la clasificación, el texto (toca para verlo completo), quién y cuándo, y los botones a la derecha
    return `<article class="tar-card tar-row tar-${x.tipo.toLowerCase()} ${pend ? "pend" : "hecha"}" data-tar="${h(x.id)}">
      <span class="tar-ic" title="${h(nom)}" aria-label="${h(nom)}">${ic}</span>
      <div class="tar-b">
        <div class="tar-txt" data-tx title="Toca para ver todo">${h(x.texto)}</div>
        <div class="tar-quien"><b>${h(x.por)}</b> · ${h(fechaBog(x.en))}${x.turno ? ` · T${h(x.turno)}` : ""}${x.editadaPor ? ` · corregida por ${h(x.editadaPor)}` : ""}</div>
        ${pend ? "" : `<div class="tar-hecha">✓ Hecha por <b>${h(x.hechaPor)}</b> · ${h(fechaBog(x.hechaEn))}${x.nota ? `<span class="tar-nota"> · 📝 ${h(x.nota)}</span>` : ""}</div>`}
      </div>
      <div class="tar-acc">${puedeEd ? `<button class="btn sm icon del" data-tan="${h(x.id)}" title="Quitar la tarea" aria-label="Quitar la tarea">${ICO_DEL}</button><button class="btn sm icon" data-ted="${h(x.id)}" title="Corregir" aria-label="Corregir la tarea">✎</button>` : ""}${pend ? `<button class="btn sm b-verde tar-ok" data-tok="${h(x.id)}" title="Marcar hecha" aria-label="Marcar hecha">✔<span> Hecha</span></button>` : ""}${puedeRe ? `<button class="btn sm icon" data-tre="${h(x.id)}" title="Reabrir" aria-label="Reabrir la tarea">↩</button>` : ""}</div>
    </article>`;
  };
  el.innerHTML = cab("✅ Tareas", "Lo que queda por hacer en bodega, para cualquier turno. Toca ＋ para crear una (FEFO, Bloqueos u Otros). Quien la haga la marca como hecha y puede dejar una nota. Quien la creó o un rotador la puede corregir o quitar; quien la hizo o un rotador la puede reabrir. Se ven las pendientes y las hechas de los últimos 60 días.") +
    `<div class="tar-fil"><div class="seg seg-sm tar-est" id="tarE"><button data-te="PEND" class="${estado === "PEND" ? "on" : ""}">⏳ Pendientes <span class="sec-n">${nP}</span></button><button data-te="HECHA" class="${estado === "HECHA" ? "on" : ""}">✅ Terminadas <span class="sec-n">${nH}</span></button></div>
    <div class="seg seg-sm tar-tipos" id="tarT"><button data-tt="" class="${!tipo ? "on" : ""}">Todas</button>${TAREA_TIPOS.map(([k, ic, t]) => `<button data-tt="${k}" class="${tipo === k ? "on" : ""}">${ic} ${t} <span class="sec-n">${nTipo(k)}</span></button>`).join("")}</div></div>
    <div id="tarL">${vis.length ? `<div class="tar-lista">${vis.map(tarjeta).join("")}</div>` : vacio(estado === "PEND" ? (tipo ? `No hay tareas pendientes de ${tareaTipo(tipo)[2]}.` : "No hay tareas pendientes.") : "No hay tareas terminadas en los últimos 60 días.", estado === "PEND" ? "🎉" : "📭")}</div>
    ${fab("tarnueva", "Nueva tarea")}`;
  el.onclick = e => onTareasClick(e);
}
async function onTareasClick(e) {
  const tx0 = e.target.closest("[data-tx]"); if (tx0) { tx0.classList.toggle("abierto"); return; }
  const te = e.target.closest("[data-te]"); if (te) { ls.set("tarEstado", te.dataset.te); pintarTareas(); return; }
  const tt = e.target.closest("[data-tt]"); if (tt) { ls.set("tarTipo", tt.dataset.tt); pintarTareas(); return; }
  if (e.target.closest('[data-a="tarnueva"]')) { modalTarea(null); return; }
  const id = (b => b && (b.dataset.tok || b.dataset.ted || b.dataset.tan || b.dataset.tre))(e.target.closest("[data-tok],[data-ted],[data-tan],[data-tre]"));
  if (!id) return;
  const x = (S.tareas || []).find(y => String(y.id) === String(id)); if (!x) return;
  const b = e.target.closest("[data-tok],[data-ted],[data-tan],[data-tre]");
  if (b.dataset.ted) { modalTarea(x); return; }
  if (b.dataset.tok) { modalTareaHecha(x); return; }
  const tx = `<div class="small muted" style="margin-top:6px">${h(x.texto)}</div>`;
  if (b.dataset.tan && !(await confirmar("Quitar tarea", `¿Quitar esta tarea? Úsalo si ya no hace falta o se creó por error.${tx}`, "Quitar", true))) return;
  if (b.dataset.tre && !(await confirmar("Reabrir tarea", `¿Volver a dejarla pendiente? Se quita quién la hizo y la nota.${tx}`, "Reabrir"))) return;
  b.disabled = true;
  try { guardarTareas(await api(b.dataset.tan ? "webTareaAnular" : "webTareaReabrir", x.id)); toast(b.dataset.tan ? "Tarea quitada" : "Tarea pendiente otra vez", "ok", 3000); pintarTareas(); }
  catch (er) { b.disabled = false; toast(er.message, "bad", 6000); }
}
// Nueva tarea (o corregir una pendiente): clasificación y qué hay que hacer
function modalTarea(x) {
  let tipo = x ? x.tipo : (ls.get("tarTipo", "") || "");
  const c = abrirModal(`<h3>${x ? "✎ Corregir tarea" : "✅ Nueva tarea"}</h3>
    <div class="field"><span>Clasificación</span><div class="seg tar-sel" id="mtT">${TAREA_TIPOS.map(([k, ic, t]) => `<button type="button" data-k="${k}" class="${tipo === k ? "on" : ""}">${ic} ${t}</button>`).join("")}</div></div>
    <label class="field"><span>¿Qué hay que hacer?</span><textarea id="mtX" maxlength="500" rows="4" placeholder="Ej: hacer FEFO de Aguila lata 330 en el pasillo C · bloquear el lote del 22/11 en B4">${h(x ? x.texto : "")}</textarea></label>
    <div class="small muted" id="mtN"></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="mtOk">${x ? "Guardar" : "Crear tarea"}</button></div>`);
  const ta = $("#mtX", c), cuenta = () => { $("#mtN", c).textContent = `${ta.value.length}/500`; };
  ta.oninput = cuenta; cuenta();
  $("#mtT", c).onclick = e => { const b = e.target.closest("[data-k]"); if (!b) return; tipo = b.dataset.k; $$("#mtT button", c).forEach(y => y.classList.toggle("on", y === b)); };
  $("#mtOk", c).onclick = async () => {
    const t = ta.value.trim();
    if (!tipo) { toast("Escoge la clasificación: FEFO, Bloqueos u Otros.", "bad"); return; }
    if (!t) { toast("Escribe qué hay que hacer.", "bad"); ta.focus(); return; }
    const btn = $("#mtOk", c); ocupado(btn, true, "Guardando…");
    try {
      guardarTareas(x ? await api("webTareaEditar", x.id, tipo, t) : await api("webTareaCrear", tipo, t));
      ocupado(btn, false); cerrarModal(true); toast(x ? "Tarea corregida" : "Tarea creada", "ok", 3000);
      if (!x) { ls.set("tarEstado", "PEND"); if (ls.get("tarTipo", "") && ls.get("tarTipo", "") !== tipo) ls.set("tarTipo", ""); }
      if (S.vista === "tareas") pintarTareas();
    } catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
  };
  setTimeout(() => ta.focus(), 60);
}
// Marcar como hecha, con nota opcional
function modalTareaHecha(x) {
  const c = abrirModal(`<h3>✔ Marcar como hecha</h3><div class="tar-mt"><span class="pill tar-p">${tareaTipo(x.tipo)[1]} ${h(tareaTipo(x.tipo)[2])}</span><div>${h(x.texto)}</div><div class="small muted">Creada por ${h(x.por)} · ${h(fechaBog(x.en))}</div></div>
    <label class="field"><span>Nota (opcional)</span><textarea id="mhN" maxlength="500" rows="3" placeholder="Ej: quedó C4 de consumo · faltó B5, no había montacargas"></textarea></label>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="mhOk">✔ Hecha</button></div>`);
  $("#mhOk", c).onclick = async () => {
    const btn = $("#mhOk", c); ocupado(btn, true, "Guardando…");
    try { guardarTareas(await api("webTareaCompletar", x.id, $("#mhN", c).value.trim())); ocupado(btn, false); cerrarModal(true); toast("✔ Tarea hecha", "ok", 3000); if (S.vista === "tareas") pintarTareas(); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); revisarTareas(true); }
  };
  setTimeout(() => $("#mhN", c).focus(), 60);
}

// =====================================================================
// TARJETAS: tarjetas rojas (carta horizontal), rótulos por estiba y marcación de bodega (carta vertical)
// Cada sección llena la tarjeta con la hoja Sku; se guardan en una lista de este equipo y al final
// sale un solo PDF (o impresión) con todas las hojas.
// =====================================================================
// mm: tarjeta roja = carta horizontal con margen pequeño · marcación y rótulos = carta vertical con más margen
// (la tarjeta roja va un poco más pequeña que la hoja para que las marcas queden lejos del borde y no las tape el margen de la impresora)
const TRJ_PAG = { H: { w: 259, h: 196, o: "landscape" }, V: { w: 190, h: 254, o: "portrait" } };
const TRJ_MK_X = 8, TRJ_MK_Y = 5;   // mm de las marcas al borde de la hoja
const trjHoy = () => { try { return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }); } catch (e) { return new Date().toISOString().slice(0, 10); } };
const trjMenos = (iso, dias) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); if (!m || dias === null || dias === undefined || !isFinite(dias)) return ""; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); d.setUTCDate(d.getUTCDate() - Math.round(dias)); return d.toISOString().slice(0, 10); };
const trjDmy = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
const TRJ_MES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
const trjDma = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${+m[3]}-${TRJ_MES[+m[2] - 1]}-${m[1].slice(2)}` : ""; };
const trjNum = v => { const n = parseFloat(String(v === null || v === undefined ? "" : v).replace(",", ".")); return isFinite(n) ? n : null; };
const trjEnt = v => { const n = trjNum(v); return n === null ? null : Math.round(n); };
const trjMay = s => String(s || "").replace(/\s+/g, " ").trim().toUpperCase();
const trjN = x => x === "" || x === null || x === undefined ? "" : fm(x);
const trjCat = sku => sku ? (S.cat || []).find(x => x.sku === String(sku)) || null : null;
// Días de T2 del SKU; si no tiene, la regla de Canales (t2E)
const trjT2 = c => c ? trjNum(c.t2 !== null && c.t2 !== undefined && c.t2 !== "" ? c.t2 : c.t2E) : null;

// ---------- piezas comunes del formulario ----------
// Cuadros uno debajo del otro: los que escribe el usuario van con color; los automáticos, sin color
const trjCampo = f => `<label class="field trj-f ${f.user || f.vis ? "trj-in" : "trj-au"}" id="${f.id}W"><span>${f.l}</span><input ${f.tipo || 'type="text"'} id="${f.id}" autocomplete="off" ${f.extra || ""}><small class="trj-h" id="${f.id}H"></small></label>`;
// Muestra en los cuadros lo que va en la tarjeta (menos el que se está escribiendo)
function trjMostrar(el, campos, t, a, desde) {
  campos.forEach(f => {
    const x = $("#" + f.id, el); if (!x || f.id === desde) return;
    x.value = f.auto ? (t.man[f.k] ? t[f.k] : (a[f.k] === null || a[f.k] === undefined ? "" : a[f.k])) : (t[f.k] || "");
    const tx = x.type === "date" && x.parentNode.querySelector(".fecha-txt");
    if (tx && document.activeElement !== tx) { tx.value = trjDmy(x.value); tx.classList.remove("mal"); }
    // (los automáticos que van a la vista solo avisan cuando se escribieron a mano)
    if (f.auto) $("#" + f.id + "H", el).textContent = t.man[f.k] ? "ESCRITO A MANO (BÓRRALO PARA VOLVER AL CÁLCULO)" : f.vis ? "" : (a.ayuda[f.k] ? "AUTOMÁTICO · " + a.ayuda[f.k] : "AUTOMÁTICO");
  });
}
// Escribir en un cuadro: lo automático que se escribe queda a mano; vacío vuelve al cálculo
function trjEnlazar(el, campos, t, pintar) {
  campos.forEach(f => {
    const x = $("#" + f.id, el); if (!x) return;
    x.addEventListener("input", () => {
      t[f.k] = x.value;
      if (f.auto) { if (String(x.value).trim() === "") delete t.man[f.k]; else t.man[f.k] = true; }
      (f.reinicia || []).forEach(k => delete t.man[k]);
      pintar(f.id);
    });
    if (f.auto) ["blur", "change"].forEach(ev => x.addEventListener(ev, () => { if (!t.man[f.k]) pintar(); }));
  });
}
// Las fuentes de las tarjetas se cargan antes de medir (si no, la letra se ajusta con otra fuente y se monta)
let trjFuentesOk = false;
function trjFuentes() {
  if (trjFuentesOk || !document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.all(["400 20px \"Frecs Tarjeta\"", "700 20px \"Frecs Tarjeta\"", "400 20px \"Frecs Marcacion\"", "700 20px \"Frecs Marcacion\"", "700 20px \"Fira Code\"", "700 20px \"Frecs Rotulo\"", "400 20px \"Patrick Hand\"", "400 20px \"Ink Free\""].map(f => document.fonts.load(f)))
    .then(() => { trjFuentesOk = true; }).catch(() => { trjFuentesOk = true; });
}
// Vista previa: la hoja a tamaño real, reducida al ancho de la pantalla
function trjPrevia(prev, html) {
  if (!trjFuentesOk) trjFuentes().then(() => { if (document.body.contains(prev)) trjPrevia(prev, html); });
  prev.innerHTML = html;
  const card = prev.firstElementChild; if (!card) return;
  const w = parseFloat(card.dataset.w) * 96 / 25.4, hh = parseFloat(card.dataset.h) * 96 / 25.4;
  const e = Math.min(1, prev.parentNode.clientWidth / w);
  card.style.transform = `scale(${e})`; prev.style.width = Math.ceil(w * e) + "px"; prev.style.height = Math.ceil(hh * e) + "px";
  trjAjustar(prev);
}
// Achica la letra de lo que no cabe en su casilla (nombres largos, números grandes)
function trjAjustar(raiz) {
  $$(".fit", raiz).forEach(s => {
    const c = s.parentNode; let f = parseFloat(getComputedStyle(c).fontSize), n = 0;
    while (n++ < 40 && f > 4 && (s.scrollHeight > c.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1)) { f *= 0.93; c.style.fontSize = f.toFixed(2) + "px"; }
  });
}
// Hojas listas (con la letra ajustada) en un contenedor fuera de la pantalla
// Cada hoja es la hoja carta completa: la tarjeta centrada, «𝐹𝓇𝑒𝒸𝓈! ツ» arriba a la izquierda y «HxH» (letra Ink Free)
// abajo a la derecha, fuera de la tarjeta. Se imprime sin margen para que el navegador no ponga su enlace ni la fecha.
const TRJ_MK = {
  f: { t: "𝐹𝓇𝑒𝒸𝓈! ツ", fam: 'Arial, "Segoe UI Symbol", "Cambria Math", "Noto Sans Math", "Noto Sans Symbols", sans-serif', peso: 700, mm: 3.6, color: "#555555" },
  a: { t: "HxH", fam: '"Ink Free", "Patrick Hand", cursive', peso: 400, mm: 3.4, color: "#555555" },
  s: { t: "", fam: '"Frecs Marcacion", Arial, sans-serif', peso: 400, mm: 2.8, color: "#555555" } };
// Sello de los rótulos: solo la fecha y la hora de impresión
const rtuSello = () => { const d = new Date(); let hh = "", fe = trjDmy(trjHoy()); try { hh = d.toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+/g, " "); } catch (e) { hh = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; }
  return `${fe} ${hh}`; };
const TRJ_MARCAS = `<span class="trj-mk trj-mk-f">${TRJ_MK.f.t}</span><span class="trj-mk trj-mk-a">${TRJ_MK.a.t}</span>`;
// Para el PDF: la marca como imagen (jsPDF no tiene esas letras); medidas en mm
function trjMarcaImg(m) {
  const k = 14, c = document.createElement("canvas"), x = c.getContext("2d"), font = `${m.peso} ${m.mm * k}px ${m.fam}`;
  x.font = font; const me = x.measureText(m.t), asc = me.actualBoundingBoxAscent || m.mm * k * .8, des = me.actualBoundingBoxDescent || m.mm * k * .25;
  c.width = Math.ceil(me.width + 6); c.height = Math.ceil(asc + des + 6);
  x.font = font; x.fillStyle = m.color; x.fillText(m.t, 3, 3 + asc);
  return { url: c.toDataURL("image/png"), w: c.width / k, h: c.height / k };
}
// sello: texto pequeño arriba a la derecha de la hoja (rótulos: cuándo y quién lo imprimió)
async function trjArmar(htmls, orient, sello) {
  const caja = document.createElement("div"); caja.className = "trj-fuera";
  const se = sello ? `<span class="trj-mk trj-mk-s">${h(sello)}</span>` : "";
  caja.innerHTML = htmls.map(x => `<div class="trj-hoja ${orient === "landscape" ? "pag-h" : "pag-v"}">${x}${TRJ_MARCAS}${se}</div>`).join("");
  document.body.appendChild(caja);
  await Promise.all($$("img", caja).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  await trjFuentes();
  try { if (document.fonts) await document.fonts.ready; } catch (e) {}
  trjAjustar(caja);
  return caja;
}
// Imprimir. En el computador se imprime el mismo PDF (con las marcas puestas) desde un marco escondido: al imprimir
// un PDF el navegador no agrega su fecha, su hora ni el enlace de la página, aunque en la ventana de impresión
// estén activos «Encabezados y pies de página» o los márgenes no estén en «Predeterminado».
// En el celular (o si el PDF no se puede armar) se imprime la página, sin margen.
const trjEsCel = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ""));
async function trjImprimir(htmls, orient, sello) {
  if (!trjEsCel()) {
    toast("Preparando la impresión…", "", 2500);
    try { return await trjImprimirPdf(htmls, orient, sello); } catch (e) { /* sin el generador de PDF: se imprime la página */ }
  }
  return trjImprimirPagina(htmls, orient, sello);
}
async function trjImprimirPdf(htmls, orient, sello) {
  const pdf = await trjPdfDoc(htmls, orient, sello, 3);
  const viejo = $("#trjMarco"); if (viejo) { try { URL.revokeObjectURL(viejo.dataset.url); } catch (e) {} viejo.remove(); }
  const url = URL.createObjectURL(pdf.output("blob"));
  const fr = document.createElement("iframe"); fr.id = "trjMarco"; fr.dataset.url = url; fr.title = "Impresión";
  fr.style.cssText = "position:fixed;right:0;bottom:0;width:2px;height:2px;border:0;opacity:0.01;pointer-events:none;";
  await new Promise((ok, mal) => {
    let listo = false;
    const t = setTimeout(() => { listo = true; fr.remove(); mal(new Error("tiempo")); }, 15000);
    fr.onload = () => { if (listo) return; listo = true; clearTimeout(t); setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); ok(); } catch (e) { mal(e); } }, 400); };
    fr.src = url; document.body.appendChild(fr);
  });
}
async function trjImprimirPagina(htmls, orient, sello) {
  const viejo = $("#trjPrint"); if (viejo) viejo.remove();
  const viejoSt = $("#trjPage"); if (viejoSt) viejoSt.remove();
  const raiz = await trjArmar(htmls, orient, sello); raiz.id = "trjPrint";
  // En tablet y celular (Android con Mopria, iPad…) el sistema deja su propio margen aunque la página pida 0:
  // la hoja carta completa no cabe y sale una hoja en blanco de más. Ahí se pide un margen fijo de 6,5 mm
  // y la hoja se arma más pequeña (tarjeta al 95 %), para que cada rótulo quepa en una sola hoja.
  const cel = trjEsCel();
  const st = document.createElement("style"); st.id = "trjPage";
  st.textContent = `@page { size: letter ${orient}; margin: ${cel ? "6.5mm" : "0"}; }`;
  document.head.appendChild(st);
  document.body.classList.add("trj-imprimiendo");
  document.body.classList.toggle("trj-cel", cel);
  const fin = () => { document.body.classList.remove("trj-imprimiendo", "trj-cel"); raiz.remove(); st.remove(); window.removeEventListener("afterprint", fin); };
  window.addEventListener("afterprint", fin);
  setTimeout(() => window.print(), 60);
}
// PDF (para el celular o para guardarlo): cada hoja como imagen en carta
let trjLibs = null;
function trjCargarLibs() {
  const carga = src => new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar el generador de PDF (¿sin internet?).")); document.head.appendChild(s); });
  if (!trjLibs) trjLibs = Promise.all([window.html2canvas ? 0 : carga("vendor/html2canvas.min.js"), window.jspdf ? 0 : carga("vendor/jspdf.umd.min.js")]).catch(e => { trjLibs = null; throw e; });
  return trjLibs;
}
// El PDF con una hoja carta por tarjeta: la tarjeta centrada y las marcas (Frecs arriba a la izquierda, sello arriba
// a la derecha, HxH abajo a la derecha). escala: nitidez de la imagen (más alta para imprimir)
async function trjPdfDoc(htmls, orient, sello, escala) {
  await trjCargarLibs();
  const caja = await trjArmar(htmls, orient, sello), hoja = orient === "landscape" ? { w: 279.4, h: 215.9 } : { w: 215.9, h: 279.4 };
  try {
    const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "letter", orientation: orient, compress: true });
    const hechas = {};   // las copias iguales se dibujan una sola vez
    const mf = trjMarcaImg(TRJ_MK.f), ma = trjMarcaImg(TRJ_MK.a), ms = sello ? trjMarcaImg(Object.assign({}, TRJ_MK.s, { t: sello })) : null;
    const cards = $$(".trj-hoja > .trj, .trj-hoja > .mrc", caja);
    // Rótulos con conteo (1/35…): la tarjeta sin el conteo se dibuja una sola vez y el conteo va encima como texto
    const RX_NUM = /(<span class="mrc-cont">)[^<]*(<\/span>)/;
    const claves = [];
    for (let k = 0; k < cards.length; k++) {
      const card = cards[k], w = parseFloat(card.dataset.w), hh = parseFloat(card.dataset.h), clave = htmls[k].replace(RX_NUM, "$1$2");
      const sn = $(".mrc-cont", card), num = sn ? sn.textContent : "";
      if (!hechas[clave]) {
        let caj = null;
        if (sn) {
          const cr = card.getBoundingClientRect(), br = sn.getBoundingClientRect(), f = w / cr.width;
          caj = { der: (br.right - cr.left) * f, y: (br.top - cr.top + br.height / 2) * f, mm: parseFloat(getComputedStyle(sn).fontSize) * f };
          sn.textContent = "";
        }
        const lienzo = await window.html2canvas(card, { scale: escala || (cards.length > 20 ? 2 : 2.5), backgroundColor: "#ffffff", logging: false, windowWidth: 1400, windowHeight: 1100 });
        hechas[clave] = { img: lienzo.toDataURL("image/jpeg", 0.93), caj: caj }; claves.push(clave);
      }
      if (k) pdf.addPage("letter", orient);
      const x0 = (hoja.w - w) / 2, y0 = (hoja.h - hh) / 2, hc = hechas[clave];
      pdf.addImage(hc.img, "JPEG", x0, y0, w, hh, "c" + claves.indexOf(clave));
      if (hc.caj && num) {
        pdf.setFont("helvetica", "bold"); pdf.setTextColor(0, 0, 0); pdf.setFontSize(hc.caj.mm / 0.3528);
        pdf.text(num, x0 + hc.caj.der, y0 + hc.caj.y, { align: "right", baseline: "middle" });
      }
      pdf.addImage(mf.url, "PNG", TRJ_MK_X, TRJ_MK_Y - 0.4, mf.w, mf.h, "mf"); pdf.addImage(ma.url, "PNG", hoja.w - TRJ_MK_X - ma.w, hoja.h - TRJ_MK_Y + 0.4 - ma.h, ma.w, ma.h, "ma");
      if (ms) pdf.addImage(ms.url, "PNG", hoja.w - TRJ_MK_X - ms.w, TRJ_MK_Y, ms.w, ms.h, "ms");
    }
    return pdf;
  } finally { caja.remove(); }
}
async function trjPdf(htmls, orient, nombre, sello) {
  (await trjPdfDoc(htmls, orient, sello)).save(nombre);
}
// Lista de tarjetas guardadas por cada usuario (en Supabase): queda hasta que el usuario las quite.
// Cada una con sus copias; al final un solo PDF con una tarjeta por página.
function trjCola(el, o) {
  // Lo del servidor + lo guardado sin internet (en espera en este equipo, se sube solo)
  let cola = S["cola" + o.seccion] || ls.getJ("colaSrv_" + o.seccion, []) || [];
  const enEspera = () => ls.getJ("cola", []).filter(x => x.fn === "webTrjColaAgregar" && x.args && x.args[0] === o.seccion).map(x => ({ id: "L" + x.id, d: x.args[1], copias: x.args[2], local: true }));
  const lista = () => cola.concat(enEspera());
  // o.paginas(x, sello): las hojas de un guardado a la medida (T1: sus N rótulos numerados); si no, copias iguales
  const paginas = (x, se) => { if (o.paginas) return o.paginas(x, se); const pg = o.pagina(x); return Array.from({ length: Math.max(1, Math.min(50, trjEnt(x.copias) || 1)) }, () => pg); };
  const nHojas = x => o.hojas ? o.hojas(x) : Math.max(1, trjEnt(x.copias) || 1);
  const pintar = () => {
    const l = lista(), hojas = l.reduce((n, x) => n + nHojas(x), 0);
    $("#" + o.id, el).innerHTML = `<div class="trj-cola-t"><b>GUARDADAS PARA IMPRIMIR</b> <span class="sec-n">${l.length}</span>${l.length ? ` <span class="small muted">${hojas} ${hojas === 1 ? "HOJA" : "HOJAS"} EN EL PDF</span>` : ""}</div>
      ${l.length ? `<div class="trj-cola-l">${l.map((x, k) => `<div class="trj-cola-i${x.local ? " trj-cola-loc" : ""}" data-cid="${h(x.id)}"><span class="trj-cola-n">${k + 1}</span><div class="trj-cola-d">${o.etiqueta(x)}${x.local ? `<br><span class="trj-cola-esp">⏳ EN ESTE EQUIPO · SUBE AL VOLVER EL INTERNET</span>` : ""}</div>
          ${o.sinCopias || x.local ? `<span class="trj-cola-c" title="${o.sinCopias ? "Rótulos que salen (uno por estiba)" : "Copias"}"><span>${o.sinCopias ? "ESTIBAS" : "COPIAS"}</span><b>${fm(nHojas(x))}</b></span>`
            : `<label class="trj-cola-c" title="Copias en el PDF"><span>COPIAS</span><input type="number" min="1" max="50" inputmode="numeric" value="${h(x.copias)}" data-cc></label>`}
          <button type="button" class="btn sm icon del" data-qc title="Quitar" aria-label="Quitar">${ICO_DEL}</button></div>`).join("")}</div>
        <div class="trj-btns"><button type="button" class="btn trj-b-pdf" data-cola="pdf">GENERAR PDF</button><button type="button" class="btn trj-b-imp" data-cola="imp">IMPRIMIR</button><button type="button" class="btn ghost" data-cola="vaciar">VACIAR LISTA</button></div>`
        : `<div class="small muted">TODAVÍA NO HAS GUARDADO NINGUNA. LLENA LOS DATOS Y TOCA «${h(o.boton || "GUARDAR")}».</div>`}`;
  };
  const poner = l => { cola = Array.isArray(l) ? l : []; S["cola" + o.seccion] = cola; ls.setJ("colaSrv_" + o.seccion, cola); if (document.body.contains($("#" + o.id, el))) pintar(); };
  const caja = $("#" + o.id, el);
  caja.onclick = async e => {
    const q = e.target.closest("[data-qc]");
    if (q) {
      const id = q.closest("[data-cid]").dataset.cid;
      // Las que están en espera (sin internet) se quitan de este equipo
      if (id[0] === "L") { ls.setJ("cola", ls.getJ("cola", []).filter(x => "L" + x.id !== id)); pintarCola(); pintar(); return; }
      try { poner(await api("webTrjColaQuitar", +id)); } catch (er) { toast(er.red ? "Sin internet: no se puede quitar ahora una guardada en el servidor." : er.message, "bad", 6000); } return;
    }
    const l = lista(), b = e.target.closest("[data-cola]"); if (!b || !l.length) return;
    if (b.dataset.cola === "vaciar") {
      if (!(await confirmar("Vaciar lista", `¿Quitar las ${l.length} guardadas?`, "Vaciar", true))) return;
      ls.setJ("cola", ls.getJ("cola", []).filter(x => !(x.fn === "webTrjColaAgregar" && x.args && x.args[0] === o.seccion))); pintarCola();
      if (cola.length) { try { poner(await api("webTrjColaVaciar", o.seccion)); } catch (er) { toast(er.red ? "Sin internet: se quitaron las de este equipo; las del servidor se quitan cuando vuelva la conexión." : er.message, "bad", 6000); pintar(); } }
      else pintar();
      return;
    }
    const se = o.sello ? o.sello() : "", htmls = l.flatMap(x => paginas(x, se));
    if (b.dataset.cola === "imp") return trjImprimir(htmls, o.orient, se);
    ocupado(b, true, "ARMANDO…");
    try { await trjPdf(htmls, o.orient, `${o.nombre}_${trjHoy().replace(/-/g, "")}.pdf`, se); }
    catch (er) { toast(er.message || "No se pudo armar el PDF.", "bad", 6000); }
    ocupado(b, false);
  };
  caja.onchange = async e => {
    const c = e.target.closest("[data-cc]"); if (!c) return;
    const id = +c.closest("[data-cid]").dataset.cid, n = Math.max(1, Math.min(50, trjEnt(c.value) || 1));
    try { poner(await api("webTrjColaCopias", id, n)); } catch (er) { toast(er.message, "bad", 6000); }
  };
  pintar();
  api("webTrjCola", o.seccion).then(poner).catch(er => { if (!lista().length && !er.red) $("#" + o.id, el).innerHTML = `<div class="note warn small">NO SE PUDO CARGAR LA LISTA GUARDADA: ${h(er.message)}</div>`; });
  // Cuando suben las que estaban en espera, la lista se vuelve a pedir
  const alSubir = () => { if (!document.body.contains(caja)) return window.removeEventListener("frecs:cola-subida", alSubir); api("webTrjCola", o.seccion).then(poner).catch(() => pintar()); };
  window.addEventListener("frecs:cola-subida", alSubir);
  return {
    // Sin internet: queda en espera en este equipo (se ve en la lista y se puede imprimir) y sube sola después
    agregar: async (datos, copias) => {
      const cp = Math.max(1, Math.min(50, trjEnt(copias) || 1));
      try { poner(await api("webTrjColaAgregar", o.seccion, datos, cp)); }
      catch (er) { if (!er.red) throw er; encolar("webTrjColaAgregar", [o.seccion, datos, cp], `Guardar en la lista: ${datos.sku || ""} ${datos.prod || ""}`); pintar(); }
    },
    pintar: pintar
  };
}
// Datos automáticos plegados debajo de un botón (naranja claro). El botón dice cuántos se cambiaron a mano.
// clave: dónde se recuerda si está abierto (S[clave]); def: valor por defecto de los que no son «auto»
function trjMas(el, idB, idP, autos, t, clave) {
  const pintar = () => {
    const n = autos.filter(f => f.auto ? t.man[f.k] : (f.def !== undefined && trjMay(t[f.k]) !== f.def)).length, ab = !!S[clave];
    $("#" + idP, el).classList.toggle("hidden", !ab);
    const b = $("#" + idB, el); b.setAttribute("aria-expanded", String(ab));
    b.innerHTML = `<span>${ab ? "OCULTAR DATOS AUTOMÁTICOS" : "CAMBIAR DATOS AUTOMÁTICOS"}${n ? ` <b class="trj-mas-n">${n} ${n === 1 ? "CAMBIADO" : "CAMBIADOS"}</b>` : ""}</span><span class="trj-mas-f" aria-hidden="true">${ab ? "▴" : "▾"}</span>`;
  };
  $("#" + idB, el).onclick = () => { S[clave] = !S[clave]; pintar(); };
  return pintar;
}
// La vista previa se ajusta al ancho de la pantalla
function trjAlCambiarTamano(vista, fn) {
  if (window.__trjRs) window.removeEventListener("resize", window.__trjRs);
  window.__trjRs = () => { if (S.vista !== vista) { window.removeEventListener("resize", window.__trjRs); window.__trjRs = null; return; } fn(); };
  window.addEventListener("resize", window.__trjRs);
}

// =====================================================================
// TARJETAS ROJAS (producto bloqueado): carta horizontal, como el formato de Excel
// «Por estiba»: la que va en cada estiba (1 pallet, sus cajas). «Bolsillo»: va al frente del producto con
// el total de estibas bloqueadas (+ cajas sueltas).
// =====================================================================
const TRJ_COLS = [11.44, 19.66, 18.55, 25.44, 18.33, 11.44, 11.44, 31.55, 14.89, 14.55, 19.55, 11.44, 11.44, 30.89];
const TRJ_TIPOS = {
  TRANSPORTE: { b: "P. TRANSPORTE", titulo: "PRUEBA DE TRANSPORTE", altoT: 265.5, uni: false, lab: 40, centro: false, bloqueo: "HOY (DÍA EN QUE SE HACE LA TARJETA)" },
  CUARENTENA: { b: "CUARENTENA", titulo: "CUARENTENA", altoT: 265.5, uni: false, lab: 40, centro: true, bloqueo: "IGUAL A LA FECHA DE ENVASADO" },
  CALIDAD: { b: "CALIDAD", titulo: "PNC CALIDAD", altoT: 145.5, uni: true, lab: 36, centro: false, lote: "a. CODIGO DE LOTE (completo, legible)", desc: "b. SKU + DESCRIPCION DEL PRODUCTO", bloqueo: "HOY (DÍA EN QUE SE HACE LA TARJETA)" },
  FRESCURA: { b: "FRESCURA", titulo: "PNC FRESCURA", altoT: 145.5, uni: true, lab: 36, centro: false, fres: true, bloqueo: "VENCIMIENTO MENOS LOS DÍAS DE T2" },
  // Sixpacks sueltos que el cliente quiere en bandeja: se mandan al CRM para volverlos a armar. Mismos datos que PNC frescura.
  BANDEJAS: { b: "BANDEJAS", titulo: "HACER BANDEJAS", altoT: 145.5, uni: true, lab: 36, centro: false, fres: true, bloqueo: "VENCIMIENTO MENOS LOS DÍAS DE T2" },
  // Baja / destrucción: el formato trae sus propias letras (a = el título) y el vencimiento va al final
  DESTRUCCION: { b: "DESTRUCCIÓN", titulo: "a. BAJA / DESTRUCCION", altoT: 145.5, uni: true, lab: 36, centro: false, bloqueo: "HOY (DÍA EN QUE SE HACE LA TARJETA)",
    lote: "b. CODIGO DE LOTE (completo, legible)", desc: "c. SKU + DESCRIPCION DEL PRODUCTO", sol: "d. SOLICITANTE BLOQUEO (Nombre completo)",
    fenv: "e.1 FECHA ENVASADO (ddmmaaaa)", fbloq: "e.2 FECHA BLOQUEO (ddmmaaaa)", fven: "f. CADUCIDAD/VENCIMIENTO/CONS.PREFERENTE", venFinal: true,
    borde: 7, fechas3: true, cant: ["#PALLETS", "# CAJAS", "# UNIDADES"] }
};
function trjEstado() {
  // Por defecto PNC Calidad y por estiba
  if (!S.trj) S.trj = ls.getJ("trjForm", null);
  if (!S.trj || typeof S.trj !== "object" || !S.trj.man) S.trj = { tipo: "CALIDAD", modo: "estiba",
    sku: "", lote: "", sol: "CALIDAD", vence: "", env: "", bloq: "", pallets: "1", sueltas: "", cajas: "", uni: "", copias: "1", man: {} };
  return S.trj;
}
// Lo que la tarjeta lleva: lo escrito a mano manda; lo vacío se calcula
function trjCalcular(t) {
  const c = trjCat(t.sku), T = TRJ_TIPOS[t.tipo];
  const vida = c ? trjNum(c.vida) : null, cpe = c ? trjEnt(c.cantEst) : null, fac = c ? trjNum(c.fac) : null, t2 = trjT2(c);
  const a = { c: c, vida: vida, cpe: cpe, fac: fac, t2: t2, ayuda: {}, falta: [] };
  a.env = t.man.env ? t.env : (t.vence && vida ? trjMenos(t.vence, vida) : "");
  a.ayuda.env = vida ? `VENCIMIENTO − ${fm(vida)} DÍAS DE VIDA ÚTIL` : "";
  if (t.man.bloq) a.bloq = t.bloq;
  else if (T.fres) a.bloq = t.vence && t2 !== null ? trjMenos(t.vence, t2) : "";
  else if (t.tipo === "CUARENTENA") a.bloq = a.env;
  else a.bloq = trjHoy();
  a.ayuda.bloq = T.fres ? (t2 !== null ? `VENCIMIENTO − ${fm(t2)} DÍAS DE T2` : "") : T.bloqueo;
  const pal = trjEnt(t.pallets), sue = trjEnt(t.sueltas) || 0;
  // Cajas = pallets × cajas por estiba (+ las sueltas en el bolsillo); al cambiar los pallets cambian las cajas y las unidades
  const sueM = t.modo === "bolsillo" ? sue : 0;
  if (t.man.cajas) a.cajas = t.cajas;
  // Sin pallets ni sueltas (el cuadro en blanco): las cajas y las unidades salen en blanco, no en 0
  else a.cajas = pal === null && !sueM ? "" : cpe ? String((pal || 0) * cpe + sueM) : (sueM ? String(sueM) : "");
  a.ayuda.cajas = !cpe || (pal === null && !sueM) ? "" : `${fm(pal || 0)} ${pal === 1 ? "PALLET" : "PALLETS"} × ${fm(cpe)} CAJAS${sueM ? ` + ${fm(sueM)} SUELTAS` : ""}`;
  // Las cajas sueltas son una estiba incompleta: en la tarjeta cuentan como un pallet más (5 pallets + sueltas = 6)
  a.palTot = (pal || 0) + (sueM > 0 ? 1 : 0);
  if (sueM > 0) a.ayuda.cajas += ` · EN LA TARJETA ${fm(a.palTot)} PALLETS`;
  const caj = trjNum(a.cajas);
  a.uni = !T.uni ? "" : t.man.uni ? t.uni : (caj !== null && fac ? String(Math.round(caj * fac)) : "");
  a.ayuda.uni = fac && caj !== null ? `${fm(caj)} CAJAS × ${fm(fac)} UNIDADES POR CAJA` : "";
  if (c) {
    if (!vida) a.falta.push("VIDA ÚTIL");
    if (!cpe) a.falta.push("CANT X ESTIBAS");
    if (T.uni && !fac) a.falta.push("FACTOR CAJAS");
    if (T.fres && t2 === null) a.falta.push("DÍAS DE T2");
  }
  return a;
}
// Lo que se imprime (se guarda así en la lista)
const trjDatos = (t, a) => ({ tipo: t.tipo, lote: trjMay(t.lote), desc: a.c ? trjMay(a.c.prod) : "", sku: a.c ? a.c.sku : "", sol: trjMay(t.sol), env: a.env, bloq: a.bloq, vence: t.vence, pallets: a.palTot ? String(a.palTot) : t.pallets, cajas: a.cajas, uni: a.uni, vida: a.vida });
// HTML de una tarjeta roja (tamaño real, en mm)
function trjHtml(d) {
  const T = TRJ_TIPOS[d.tipo], tq = d.tipo === "CUARENTENA" || d.tipo === "TRANSPORTE", P = TRJ_PAG.H;
  const filas = [67.5, 92.85, T.altoT, 80.1, 80.1, 80.1, 80.1, 80.1, 80.1, 80.1, 80.1, 46.5];
  // borde: marco negro grueso (mm) como el formato impreso de la tarjeta de destrucción
  const B = T.borde || 0, tot = filas.reduce((x, y) => x + y, 0), k = (P.h - (B ? 2 * B : 0.5)) / tot;   // mm por punto
  const mm = pt => (pt * k).toFixed(2) + "mm";
  const celda = (col, txt, pt, cls) => `<div class="trj-c ${cls || ""}" style="grid-column:${col};font-size:${mm(pt)}"><span class="fit">${txt}</span></div>`;
  const lb = (col, txt, pt) => celda(col, h(txt), pt || T.lab, "lb" + (T.centro ? " ce" : ""));
  const vl = (col, txt, pt) => celda(col, h(txt || ""), pt || 55, "vl");
  const fila = (l, v) => lb("1 / 9", l) + vl("9 / 15", v);
  // Fecha en tres casillas (día | mes | año), como en el formato impreso
  const f3 = iso => { const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return `<div class="trj-c vl f3" style="grid-column:9 / 15;font-size:${mm(55)}"><div class="trj-f3"><span>${x ? +x[3] : ""}</span><span>${x ? +x[2] : ""}</span><span>${x ? x[1] : ""}</span></div></div>`; };
  const fecha = (l, iso) => T.fechas3 ? lb("1 / 9", l) + f3(iso) : fila(l, trjDmy(iso));
  return `<div class="trj${B ? " trj-marco" : ""}" data-w="${P.w}" data-h="${P.h}" style="width:${P.w}mm;height:${P.h}mm;${B ? `border:${B}mm solid #111;` : ""}grid-template-columns:${TRJ_COLS.map(w => w + "fr").join(" ")};grid-template-rows:${filas.map(mm).join(" ")}">
    <div class="trj-c trj-cab" style="grid-column:1 / 15;font-size:${mm(26)}"><span>MA-APP4-VPOQ-A5-101-TAG ID / v1.2 / 2021 05 16</span><img src="vendor/tarjeta-logo.png" alt=""></div>
    ${celda("1 / 15", "PRODUCTO BLOQUEADO", 100, "tt ce")}${celda("1 / 15", h(T.titulo), 100, "tt ce")}
    ${fila(T.lote || "a. CODIGO DE LOTE", d.lote)}${fila(T.desc || "b. DESCRIPCION DEL PRODUCTO", d.desc)}${fila(T.sol || "c. SOLICITANTE BLOQUEO", d.sol)}
    ${fecha(T.fenv || "d. FECHA ENVASADO (ddmmaaaa)", d.env)}${fecha(T.fbloq || "e. FECHA BLOQUEO (ddmmaaaa)", d.bloq)}${T.venFinal ? "" : fecha(T.fven || "f. FECHA VENCIMIENTO (ddmmaaaa)", d.vence)}
    ${T.cant ? lb("1 / 3", T.cant[0], 30) + vl("3 / 5", trjN(d.pallets), 72) + lb("5 / 7", T.cant[1], 30) + vl("7 / 9", trjN(d.cajas), 72) + lb("9 / 12", T.cant[2], 30) + vl("12 / 15", trjN(d.uni), 72)
      : tq ? lb("1 / 5", "#TOTAL PALLETS", 36) + vl("5 / 9", trjN(d.pallets), 72) + lb("9 / 12", "#TOTAL CAJAS", 28) + vl("12 / 15", trjN(d.cajas), 72)
      : lb("1 / 4", "#TOTAL PALLETS", 28) + vl("4 / 5", trjN(d.pallets), 48) + lb("5 / 8", "# TOTAL CAJAS", 28) + vl("8 / 9", trjN(d.cajas), 48) + lb("9 / 12", "# TOTAL UNIDADES", 28) + vl("12 / 15", trjN(d.uni), 72)}
    ${lb("1 / 9", "CODIGO PRODUCTO (WMS/SAP)", 36) + vl("9 / 15", d.sku, 72)}${T.venFinal ? fecha(T.fven, d.vence) : ""}
    <div class="trj-c trj-pie" style="grid-column:1 / 15;font-size:${mm(30)}"><span>${d.vida ? `Vida útil: ${fm(d.vida)} días` : ""}</span></div>
  </div>`;
}

VISTAS.tarjetas = async (el, p, vigente) => {
  await cargarCat();
  if (!vigente()) return;
  const t = trjEstado(), c0 = trjCat(t.sku);
  const CAMPOS = [
    { id: "trjL", k: "lote", l: "CÓDIGO DE LOTE", user: true, extra: 'autocapitalize="characters"' },
    { id: "trjV", k: "vence", l: "FECHA DE VENCIMIENTO", tipo: 'type="date"', user: true },
    { id: "trjPa", k: "pallets", l: "TOTAL DE PALLETS", tipo: 'type="number" min="0" inputmode="numeric"', user: true, reinicia: ["cajas", "uni"] },
    { id: "trjSu", k: "sueltas", l: "CAJAS SUELTAS", tipo: 'type="number" min="0" inputmode="numeric"', user: true, reinicia: ["cajas", "uni"] },
    { id: "trjN", k: "copias", l: "COPIAS", tipo: 'type="number" min="1" max="50" inputmode="numeric"', user: true },
    { id: "trjS", k: "sol", l: "SOLICITANTE DEL BLOQUEO", extra: 'autocapitalize="characters"', def: "CALIDAD" },
    { id: "trjE", k: "env", l: "FECHA DE ENVASADO", tipo: 'type="date"', auto: true },
    { id: "trjB", k: "bloq", l: "FECHA DE BLOQUEO", tipo: 'type="date"', auto: true },
    { id: "trjC", k: "cajas", l: "TOTAL DE CAJAS", tipo: 'type="number" min="0" inputmode="numeric"', auto: true, reinicia: ["uni"] },
    { id: "trjU", k: "uni", l: "TOTAL DE UNIDADES", tipo: 'type="number" min="0" inputmode="numeric"', auto: true }
  ];
  // Visibles: lote, vencimiento, pallets (y sueltas en bolsillo) y copias. Lo automático va en «CAMBIAR DATOS AUTOMÁTICOS»
  const USUARIO = CAMPOS.filter(f => f.user), AUTOS = CAMPOS.filter(f => !f.user);
  // Pallets, sueltas (bolsillo) y copias en una sola fila
  const FILA = ["trjPa", "trjSu", "trjN"], camposUsuario = USUARIO.filter(f => !FILA.includes(f.id)).map(trjCampo).join("") + `<div class="trj-fila">${USUARIO.filter(f => FILA.includes(f.id)).map(trjCampo).join("")}</div>`;
  el.innerHTML = cab("TARJETAS ROJAS", "Producto bloqueado: escoge el producto, escribe el lote, la fecha de vencimiento, los pallets y las copias. El tipo de tarjeta y el modo se cambian arriba (toca el recuadro para abrirlo). El solicitante, las fechas de envasado y bloqueo, las cajas y las unidades se calculan solos; para cambiar alguno toca CAMBIAR DATOS AUTOMÁTICOS. IMPRIMIR saca esta tarjeta ya; GUARDAR la deja en tu lista para generar al final un solo PDF con todas (hoja carta horizontal). Lo escrito se queda después de imprimir o guardar (y si recargas la página); se borra al escoger otro producto o con LIMPIAR DATOS (que no borra las guardadas).") +
    `<div class="trj-wrap"><div class="card trj-form">
      <button type="button" class="trj-sel-b" id="trjSelB" aria-expanded="false" aria-controls="trjSel"></button>
      <div class="trj-sel hidden" id="trjSel">
        <div class="trj-st">TIPO DE TARJETA</div>
        <div class="seg trj-seg" id="trjT">${Object.keys(TRJ_TIPOS).map(k => `<button data-tt="${k}">${TRJ_TIPOS[k].b}</button>`).join("")}</div>
        <div class="trj-st">MODO</div>
        <div class="seg trj-seg" id="trjM"><button data-tm="estiba">POR ESTIBA</button><button data-tm="bolsillo">BOLSILLO</button></div>
      </div>
      <div class="trj-f trj-in">${campoAuto("trjP", "NOMBRE O SKU", c0 ? `${c0.sku} · ${c0.prod}` : "")}</div>
      <div class="trj-aviso" id="trjAv"></div>
      <div class="trj-g">${camposUsuario}</div>
      <button type="button" class="trj-mas-b" id="trjMasB" aria-expanded="false" aria-controls="trjMas"></button>
      <div class="trj-mas hidden" id="trjMas"><div class="trj-g">${AUTOS.map(trjCampo).join("")}</div></div>
      <div class="trj-btns"><button class="btn trj-b-imp" id="trjImp">IMPRIMIR</button><button class="btn trj-b-gua" id="trjOk">GUARDAR</button><button class="btn trj-b-lim" id="trjNue" title="Borra lo escrito en el formulario (no las tarjetas guardadas)">LIMPIAR DATOS</button></div>
      <div class="trj-cola" id="trjCola"></div>
    </div><div class="trj-prev-w"><div class="trj-prev" id="trjPrev"></div></div></div>`;
  let a = null, tPrev = 0;
  const cola = trjCola(el, { id: "trjCola", seccion: "ROJAS", orient: "landscape", nombre: "Tarjetas_rojas", pagina: x => trjHtml(x.d),
    etiqueta: x => `<b>${h((TRJ_TIPOS[x.d.tipo] || {}).titulo || x.d.tipo)}</b> · ${x.d.sku ? `${h(x.d.sku)} · ${h(x.d.desc)}` : "SIN PRODUCTO"}<br><span class="small muted">LOTE ${h(x.d.lote || "—")} · VENCE ${h(trjDmy(x.d.vence) || "—")} · ${h(x.d.modo === "bolsillo" ? "BOLSILLO" : "POR ESTIBA")} · ${h(trjN(x.d.pallets) || "0")} PALLETS · ${h(trjN(x.d.cajas) || "0")} CAJAS</span>` });
  const previa = () => trjPrevia($("#trjPrev", el), trjHtml(trjDatos(t, a)));
  const pintarMas = trjMas(el, "trjMasB", "trjMas", AUTOS, t, "trjMasAb");
  // Tipo y modo: recuadro plegable; cerrado muestra qué tipo y qué modo están escogidos
  const pintarSel = () => {
    const ab = !!S.trjSelAb, T = TRJ_TIPOS[t.tipo];
    $("#trjSel", el).classList.toggle("hidden", !ab);
    const b = $("#trjSelB", el); b.setAttribute("aria-expanded", String(ab));
    b.innerHTML = `<span class="trj-sel-r"><span class="trj-sel-k">TIPO</span><b>${h(T.b)}</b></span><span class="trj-sel-r"><span class="trj-sel-k">MODO</span><b>${t.modo === "bolsillo" ? "BOLSILLO" : "POR ESTIBA"}</b></span><span class="trj-sel-c">${ab ? "LISTO ▴" : "CAMBIAR ▾"}</span>`;
  };
  $("#trjSelB", el).onclick = () => { S.trjSelAb = !S.trjSelAb; pintarSel(); };
  const pintar = desde => {
    a = trjCalcular(t);
    ls.setJ("trjForm", t);   // lo escrito se queda (también si se recarga la página) hasta LIMPIAR DATOS
    const T = TRJ_TIPOS[t.tipo];
    pintarSel(); pintarMas();
    $$("#trjT [data-tt]", el).forEach(b => b.classList.toggle("on", b.dataset.tt === t.tipo));
    $$("#trjM [data-tm]", el).forEach(b => b.classList.toggle("on", b.dataset.tm === t.modo));
    $("#trjSuW", el).classList.toggle("hidden", t.modo !== "bolsillo");
    $("#trjUW", el).classList.toggle("hidden", !T.uni);
    trjMostrar(el, CAMPOS, t, a, desde);
    $("#trjAv", el).innerHTML = !a.c ? ""
      : a.falta.length ? `<div class="note warn small">${h(a.c.sku)} NO TIENE EN LA HOJA SKU: <b>${h(a.falta.join(", "))}</b>. TOCA «CAMBIAR DATOS AUTOMÁTICOS» Y ESCRÍBELO AHÍ${puede("administrador") ? ", O COMPLÉTALO EN PRODUCTOS (HOJA SKU)" : ""}.</div>` : "";
    clearTimeout(tPrev); tPrev = setTimeout(previa, desde ? 150 : 0);
  };
  $("#trjT", el).onclick = e => { const b = e.target.closest("[data-tt]"); if (!b) return; t.tipo = b.dataset.tt; delete t.man.bloq; delete t.man.uni; pintar(); };
  // Al tocar el producto se cierra el recuadro de tipo y modo
  $("#trjP", el).addEventListener("focus", () => { if (S.trjSelAb) { S.trjSelAb = false; pintarSel(); } });
  $("#trjM", el).onclick = e => { const b = e.target.closest("[data-tm]"); if (!b) return; t.modo = b.dataset.tm; if (t.modo === "estiba") { t.pallets = "1"; t.sueltas = ""; } delete t.man.cajas; delete t.man.uni; pintar(); };
  // Otro producto: se borra lo escrito (lote, fechas, pallets, copias); quedan el tipo, el modo y el solicitante.
  // Al imprimir o guardar, en cambio, lo escrito se queda hasta LIMPIAR DATOS
  autoSku($("#trjP", el), c => {
    if (c.sku !== t.sku) Object.assign(t, { sku: c.sku, lote: "", vence: "", env: "", bloq: "", pallets: "1", sueltas: "", cajas: "", uni: "", copias: "1", man: {} });
    pintar();
  }, { max: 20 });
  alLimpiar($("#trjP", el), () => { t.sku = ""; pintar(); });
  trjEnlazar(el, CAMPOS, t, pintar);
  // LIMPIAR DATOS: borra lo escrito en el formulario (no la lista de guardadas); quedan el tipo y el modo
  $("#trjNue", el).onclick = () => { S.trj = null; ls.del("trjForm"); const n = trjEstado(); n.tipo = t.tipo; n.modo = t.modo; ls.setJ("trjForm", n); ir("tarjetas"); };
  // Imprimir ya esta tarjeta (con sus copias)
  $("#trjImp", el).onclick = () => {
    if (!a.c) toast("Tarjeta en blanco (sin producto)", "", 3000);
    const pg = trjHtml(trjDatos(t, a));
    trjImprimir(Array.from({ length: Math.max(1, Math.min(50, trjEnt(t.copias) || 1)) }, () => pg), "landscape");
  };
  // Guardar: queda en la lista y el formulario sigue con todo lo escrito (para borrarlo, LIMPIAR DATOS)
  $("#trjOk", el).onclick = async () => {
    if (!a.c) { toast("Escoge el producto.", "warn"); $("#trjP", el).focus(); return; }
    if (!String(t.lote || "").trim() && !String(t.vence || "").trim()) { toast("Escribe el lote y la fecha de vencimiento.", "warn"); return; }
    const btn = $("#trjOk", el); ocupado(btn, true, "GUARDANDO…");
    try { await cola.agregar(Object.assign(trjDatos(t, a), { modo: t.modo }), t.copias); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); return; }
    ocupado(btn, false);
    toast("Tarjeta guardada · los datos siguen escritos", "ok", 3000);
    pintar();
  };
  trjAlCambiarTamano("tarjetas", previa);
  pintar();
  try { if (document.fonts) document.fonts.ready.then(() => { if (S.vista === "tarjetas") previa(); }); } catch (e) {}
};

// =====================================================================
// TARJETA DE MARCACIÓN (carta vertical): la usan los rótulos (una por estiba) y la marcación de bodega
// (una por módulo, desde la sección Marcación bodegas)
// =====================================================================
// Chulito de quién imprimió el rótulo: Rotador (Rótulos bodega: rerotulación) o Verificador (Rótulos para T1)
const MRC_CHK = `<svg class="mrc-chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.8l5.6 5.4L20.8 5.6" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Pie de los rótulos de T1 (debajo de la fecha grande): placa, fecha y hora de impresión y código del verificador
const mrcPie = p => { const v = x => `<span class="mrc-pv">${h(x || "")}</span>`;
  return `<div class="mrc-pie"><span><b>PLACA VH:</b> ${v(p.placa)}</span><span><b>IMPRESO:</b> ${v(p.impreso)}</span><span class="mrc-pc">${v(p.verif)}</span></div>`; };
function marcaHtml(d) {
  const P = TRJ_PAG.V;
  const caja = (cls, txt, sp) => `<div class="mrc-box ${cls}"><span class="fit${sp ? " " + sp : ""}">${h(txt === null || txt === undefined ? "" : txt)}</span></div>`;
  const k4 = (l, v, sp) => `<div class="mrc-k"><div class="mrc-lab">${h(l)}</div>${caja("mrc-big", v, sp)}</div>`;
  const dim = (l, v) => `<div class="mrc-dk"><div class="mrc-lab">${h(l)}</div>${caja("mrc-dv", v)}</div>`;
  const fe = (l, v) => `<div class="mrc-f"><div class="mrc-fl">${h(l)}</div>${caja("mrc-fv", trjDma(v))}</div>`;
  return `<div class="mrc${d.pie ? " con-pie" : ""}" data-w="${P.w}" data-h="${P.h}" style="width:${P.w}mm;height:${P.h}mm">
    <div class="mrc-cab"><div class="mrc-cod"><div>06-003216</div><div>Actualización: 04</div><div>1/1/2025</div><div>Página 1 de 1</div></div>
      <div class="mrc-tit"><div class="mrc-t1">TARJETA DE MARCACION</div><div class="mrc-t2">ITAGÜÍ</div></div>
      <div class="mrc-logo"><img src="vendor/marcacion-logo.png" alt=""></div></div>
    <div class="mrc-prod"><div><div class="mrc-lab azul">PRODUCTO</div>${caja("mrc-pn", d.prod)}</div><div><div class="mrc-lab">CÓDIGO SAP</div>${caja("mrc-sn", d.sku)}</div></div>
    <div class="mrc-red"><div class="mrc-4">${k4(d.etq, d.val)}${k4("CAJAS POR ESTIBA", trjN(d.cpe))}${k4("ESTIBAS", trjN(d.est))}${k4("TOTAL CAJAS", trjN(d.total))}</div>
      <div class="mrc-dim"><div class="mrc-diml">DIMENSIONES DEL LOTE:</div>${dim("ANCHO", trjN(d.ancho))}${dim("ALTO", trjN(d.alto))}${dim("LARGO", trjN(d.largo))}</div></div>
    <div class="mrc-red"><div class="mrc-dma"><span></span><div><span>Día</span><span>Mes</span><span>Año</span></div></div>
      ${fe("FECHA DE ENVASADO", d.fEnv || d.fProd)}${fe(d.lblRec || "FECHA DE RECIBO", d.fRec)}${fe("FECHA LIMITE DE DESPACHO", d.fLim)}${fe("FECHA DE VENCIMIENTO", d.fVen)}</div>
    <div class="mrc-firm"><div>Verificador</div><div class="mrc-nom">${h(trjMay(d.verif))}${d.chk === "ver" ? MRC_CHK : ""}</div><div>Rotador</div><div class="mrc-nom">${h(trjMay(d.rotad))}${d.chk === "rot" ? MRC_CHK : ""}</div></div>
    <div class="mrc-red mrc-venc"><span class="fit">${h(trjDma(d.fVen))}</span>${d.cont ? `<span class="mrc-cont">${h(d.cont)}</span>` : ""}</div>${d.pie ? mrcPie(d.pie) : ""}
  </div>`;
}
// Marcación de bodega: un módulo de la rotulación → su tarjeta
// Ancho 2 · alto 8 · largo = caras del módulo (Capacidad de bodega)
// Envasado = vencimiento − vida útil · fecha de marcación = el día en que se generó la marcación · rotador = quien la generó
function marcaDeModulo(it, rot) {
  const c = trjCat(it.sku), cpe = c ? trjEnt(c.cantEst) : null, est = trjNum(it.est), vida = c ? trjNum(c.vida) : null, t2 = trjT2(c);
  const ven = String(it.vence || "").slice(0, 10), fe = ven && vida ? trjMenos(ven, vida) : "";
  const o = (S.ocup || {})[String(it.m || "").toUpperCase()];
  const dia = rot ? String(rot.en || rot.fecha || "").slice(0, 10) : trjHoy();
  return { prod: trjMay(it.prod || (c && c.prod)), sku: it.sku || "", etq: "MODULO", val: it.m || "", cpe: cpe, est: est, total: cpe && est !== null ? Math.round(cpe * est) : "",
    ancho: 2, alto: 8, largo: o && o.caras ? o.caras : "", fEnv: fe, lblRec: "FECHA DE MARCACION", fRec: dia, fLim: ven && t2 !== null ? trjMenos(ven, t2) : "", fVen: ven,
    verif: "", rotad: rot ? rot.por : "" };
}

// =====================================================================
// RÓTULOS: la tarjeta de marcación de cada estiba de un producto (dimensiones 1 × 1 × 1)
//   · Rótulos bodega: imprimir o reimprimir (no registra nada); con lista para un solo PDF.
//   · Rótulos de entrada: igual, pero al imprimir registra la entrada (Entradas de producto).
// Envasado = vencimiento − vida útil · recibo = el día en que se imprime · límite = vencimiento − T2
// Verificador y Rotador van en blanco; arriba a la derecha de la hoja, la fecha y la hora de impresión.
// =====================================================================
function rtuEstado(entrada) {
  const k = entrada ? "rte" : "rtu";
  if (!S[k]) S[k] = { sku: "", vence: "", copias: "", n: "", cpe: "", total: "", fp: "", fr: "", fl: "", placa: "", verif: "", man: {} };
  return S[k];
}
function rtuCalcular(t) {
  const c = trjCat(t.sku), vida = c ? trjNum(c.vida) : null, cpe = c ? trjEnt(c.cantEst) : null, t2 = trjT2(c);
  const a = { c: c, ayuda: {}, falta: [] };
  a.cpe = t.man.cpe ? t.cpe : (cpe ? String(cpe) : "");
  a.ayuda.cpe = cpe ? "CANT X ESTIBAS DE LA HOJA SKU" : "";
  const cp = trjNum(a.cpe);
  a.total = t.man.total ? t.total : (cp !== null ? String(Math.round(cp)) : "");
  a.ayuda.total = cp !== null ? `${fm(cp)} CAJAS × 1 ESTIBA` : "";
  a.fp = t.man.fp ? t.fp : (t.vence && vida ? trjMenos(t.vence, vida) : "");
  a.ayuda.fp = vida ? `VENCIMIENTO − ${fm(vida)} DÍAS DE VIDA ÚTIL` : "";
  a.fr = t.man.fr ? t.fr : trjHoy(); a.ayuda.fr = "HOY (DÍA EN QUE SE IMPRIME)";
  a.fl = t.man.fl ? t.fl : (t.vence && t2 !== null ? trjMenos(t.vence, t2) : "");
  a.ayuda.fl = t2 !== null ? `VENCIMIENTO − ${fm(t2)} DÍAS DE T2` : "";
  if (c) { if (!vida) a.falta.push("VIDA ÚTIL"); if (!cpe) a.falta.push("CANT X ESTIBAS"); if (t2 === null) a.falta.push("DÍAS DE T2"); }
  return a;
}
// Los rótulos salen con Verificador y Rotador sin nombre; quién y cuándo se imprimió va en el sello de arriba a la derecha.
// Chulito: en Rotador si salió de Rótulos bodega (rerotulación), en Verificador si salió de Rótulos para T1.
// Sin producto sale el rótulo en blanco (para llenarlo a mano): solo lo que el usuario haya escrito
const rtuDatos = (t, a, val, entrada) => a.c
  ? { prod: trjMay(a.c.prod), sku: a.c.sku, etq: "ESTIBA #", val: val || 1, cpe: a.cpe, est: 1, total: a.total, ancho: 1, alto: 1, largo: 1,
      fEnv: a.fp, lblRec: "FECHA DE RECIBO", fRec: a.fr, fLim: a.fl, fVen: t.vence, verif: "", rotad: "", chk: entrada ? "ver" : "rot" }
  : { prod: "", sku: "", etq: "ESTIBA #", val: "", cpe: a.cpe, est: "", total: a.total, ancho: "", alto: "", largo: "",
      fEnv: a.fp, lblRec: "FECHA DE RECIBO", fRec: t.man.fr ? a.fr : "", fLim: a.fl, fVen: t.vence, verif: "", rotad: "", chk: entrada ? "ver" : "rot" };
// Vehículo de Rótulos para T1 (placa y verificador): se queda aunque cambie o se borre el producto (a veces
// vienen varios productos en el mismo vehículo). Se borra solo 10 minutos después del último uso, o con «OTRO VEHÍCULO».
const RTE_VH_MIN = 10;
function rteVh() { const v = ls.getJ("rteVh", null); if (!v || !v.hasta || Date.now() > v.hasta) { if (v) ls.del("rteVh"); return { placa: "", verif: "", hasta: 0 }; } return v; }
function rteVhPoner(c) { const v = Object.assign(rteVh(), c || {}); v.hasta = v.placa || v.verif ? Date.now() + RTE_VH_MIN * 60000 : 0; if (v.hasta) ls.setJ("rteVh", v); else ls.del("rteVh"); return v; }
// Códigos de los verificadores que este equipo ya usó con internet (para imprimirlos sin conexión). Solo los usados:
// la lista completa de códigos nunca se guarda en el equipo.
const codVerif = id => (ls.getJ("verifCod", {}) || {})[String(id || "")] || "";
function recordarCodVerif(id, cod) { if (!id || !cod) return; const m = ls.getJ("verifCod", {}) || {}; if (m[String(id)] !== cod) { m[String(id)] = cod; ls.setJ("verifCod", m); } }
// Placa como se guarda: solo letras y números, en mayúscula
const placaN = x => String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const placaOk = x => /^[A-Z0-9]{5,7}$/.test(x) && /[A-Z]/.test(x) && /[0-9]/.test(x);
// Reimprimir rótulos de una entrada de T1 de las últimas 24 horas: salen iguales (placa, código del verificador,
// conteo 7/35…) con la hora de la reimpresión. No registra otra entrada; queda anotado quién reimprimió.
const rangoRotulos = (txt, n) => {
  const out = new Set();
  String(txt || "").split(/[,;\s]+/).filter(Boolean).forEach(p => {
    const m = /^(\d+)(?:-(\d+))?$/.exec(p); if (!m) return;
    let a = +m[1], b = m[2] ? +m[2] : a; if (a > b) [a, b] = [b, a];
    for (let k = Math.max(1, a); k <= Math.min(n, b); k++) out.add(k);
  });
  return [...out].sort((x, y) => x - y);
};
async function reimprimirT1() {
  const c = abrirModal(`<h3>🔁 Reimprimir rótulos de T1</h3><p class="small muted">Entradas de las últimas 24 horas. Escoge la del rótulo malo: sale igual, con la hora de la reimpresión, y <b>no se registra otra entrada</b>.</p><div id="riL">${loader()}</div>
    <div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`, { wide: true });
  let lista;
  try { lista = await api("webEntradasReimprimir"); }
  catch (e) { $("#riL", c).innerHTML = `<div class="note bad small">${e.red || e.tarde ? "Sin internet: para reimprimir se necesita conexión (la lista de entradas está en el servidor)." : h(e.message)}</div>`; return; }
  if (!$("#riL", c)) return;
  const hora = iso => { try { return new Date(iso).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+/g, " "); } catch (e) { return ""; } };
  const pintarL = q => {
    const k = norm(q || "");
    const l = (lista || []).filter(x => !k || norm(`${x.sku} ${x.prod} ${x.placa}`).includes(k));
    $("#riR", c).innerHTML = l.length ? l.map(x => `<button type="button" class="ri-i" data-ri="${x.id}"><b>${h(x.sku)} · ${h(trjMay(x.prod))}</b>
      <span class="small">VENCE ${h(trjDmy(x.vence))} · ${fm(x.est)} ${x.est === 1 ? "ESTIBA" : "ESTIBAS"}${x.placa ? ` · PLACA ${h(x.placa)}` : ""}</span>
      <span class="small muted">${h(hora(x.en))} · ${h(x.por)}${x.reimp ? ` · reimpreso ${x.reimp} ${x.reimp === 1 ? "vez" : "veces"}` : ""}</span></button>`).join("")
      : `<div class="small muted">${(lista || []).length ? "Ninguna coincide." : "No hay entradas en las últimas 24 horas."}</div>`;
  };
  $("#riL", c).innerHTML = `<input type="search" id="riQ" placeholder="Buscar por SKU, nombre o placa…" autocomplete="off"><div class="ri-l" id="riR"></div>`;
  pintarL(""); $("#riQ", c).oninput = e => pintarL(e.target.value);
  $("#riR", c).onclick = e => {
    const b = e.target.closest("[data-ri]"); if (!b) return;
    const x = lista.find(y => String(y.id) === b.dataset.ri); if (!x) return;
    const n = Math.max(1, Math.min(200, Number(x.est) || 1));
    const c2 = abrirModal(`<h3>🔁 ${h(x.sku)} · ${h(trjMay(x.prod))}</h3><p class="small muted">Vence ${h(trjDmy(x.vence))} · ${fm(n)} ${n === 1 ? "estiba" : "estibas"}${x.placa ? ` · placa ${h(x.placa)}` : ""}. ¿Cuáles rótulos salen otra vez?</p>
      <div class="seg seg-sm" id="riM"><button type="button" data-m="uno" class="on">Algunos</button><button type="button" data-m="todos">Todos (1 a ${n})</button></div>
      <label class="field" id="riCw"><span>Números de rótulo (el de abajo a la derecha: 7/${n} es el 7)</span><input type="text" id="riC" inputmode="numeric" autocomplete="off" placeholder="Ej: 7 · o 3, 7-9"></label>
      <div class="note bad small hidden" id="riE"></div>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn trj-b-imp" id="riOk">REIMPRIMIR</button></div>`);
    let modo = "uno";
    $("#riM", c2).onclick = e2 => { const bb = e2.target.closest("[data-m]"); if (!bb) return; modo = bb.dataset.m; $$("#riM button", c2).forEach(z => z.classList.toggle("on", z === bb)); $("#riCw", c2).classList.toggle("hidden", modo === "todos"); };
    setTimeout(() => { const i = $("#riC", c2); if (i) i.focus(); }, 80);
    $("#riOk", c2).onclick = () => {
      const cuales = modo === "todos" ? Array.from({ length: n }, (_, k) => k + 1) : rangoRotulos($("#riC", c2).value, n);
      if (!cuales.length) { const er = $("#riE", c2); er.textContent = `Escribe el número del rótulo (de 1 a ${n}).`; er.classList.remove("hidden"); return; }
      const se = rtuSello(), cpe = x.cpe === null || x.cpe === undefined ? "" : String(x.cpe);
      const base = { prod: trjMay(x.prod), sku: x.sku, etq: "ESTIBA #", val: 1, cpe, est: 1, total: cpe, ancho: 1, alto: 1, largo: 1,
        fEnv: x.env || "", lblRec: "FECHA DE RECIBO", fRec: x.rec || "", fLim: x.lim || "", fVen: x.vence, verif: "", rotad: "", chk: "ver" };
      cerrarModal(true);
      trjImprimir(cuales.map(k => marcaHtml(Object.assign({}, base, { pie: { placa: x.placa || "", impreso: se, verif: x.verif || "" }, cont: `${k}/${n}` }))), "portrait", se);
      const txt = modo === "todos" ? `todos (1-${n})` : cuales.join(", ");
      api("webEntradaReimpresion", x.id, txt).catch(() => {});
      toast(`Reimprimiendo ${cuales.length === 1 ? `el rótulo ${cuales[0]}/${n}` : `${cuales.length} rótulos`}`, "ok", 3000);
    };
  };
}
VISTAS.rotulos = (el, p, vigente) => vistaRotulos(el, p, vigente, false);
VISTAS.rotentrada = (el, p, vigente) => vistaRotulos(el, p, vigente, true);
async function vistaRotulos(el, p, vigente, entrada) {
  await cargarCat();
  if (!vigente()) return;
  const t = rtuEstado(entrada), c0 = trjCat(t.sku), vista = entrada ? "rotentrada" : "rotulos";
  const CAMPOS = [
    { id: "rtV", k: "vence", l: "FECHA DE VENCIMIENTO", tipo: 'type="date"', user: true },
    // Cajas por estiba: automática (de la hoja Sku) pero a la vista, porque es la que más se cambia
    { id: "rtC", k: "cpe", l: "CAJAS POR ESTIBA", tipo: 'type="number" min="0" inputmode="numeric"', auto: true, vis: true, reinicia: ["total"] },
    entrada ? { id: "rtN", k: "n", l: "COPIAS", tipo: 'type="number" min="1" max="200" inputmode="numeric" placeholder="OBLIGATORIO"', user: true }
      : { id: "rtN", k: "copias", l: "COPIAS", tipo: 'type="number" min="1" max="50" inputmode="numeric" placeholder="OBLIGATORIO"', user: true },
    { id: "rtT", k: "total", l: "TOTAL CAJAS (POR ESTIBA)", tipo: 'type="number" min="0" inputmode="numeric"', auto: true },
    { id: "rtP", k: "fp", l: "FECHA DE ENVASADO", tipo: 'type="date"', auto: true },
    { id: "rtR", k: "fr", l: "FECHA DE RECIBO", tipo: 'type="date"', auto: true },
    { id: "rtL", k: "fl", l: "FECHA LÍMITE DE DESPACHO", tipo: 'type="date"', auto: true }
  ];
  // Visibles: producto, vencimiento, cajas por estiba y copias (en T1 una copia = una estiba). Lo demás va en «CAMBIAR DATOS AUTOMÁTICOS»
  const USUARIO = CAMPOS.filter(f => f.user || f.vis), AUTOS = CAMPOS.filter(f => !f.user && !f.vis);
  el.innerHTML = (entrada
    ? cab("RÓTULOS PARA T1", "Para el producto que entra a bodega: escoge el producto, la fecha de vencimiento, revisa las cajas por estiba y pon las copias (una por estiba). Al tocar IMPRIMIR Y REGISTRAR queda la entrada en «Entradas de producto» (Historial) (o «GUARDAR Y REGISTRAR» para imprimirlos después desde la lista, junto con otros) y salen tantos rótulos como estibas (todos con ESTIBA # 1 y, abajo a la derecha en pequeño, el conteo 1/35, 2/35…: en bodega se ve cuántas estibas llegaron de ese lote). La placa y el verificador se quedan para el siguiente producto del mismo vehículo y se borran solos 10 minutos después de usarlos (o con «OTRO VEHÍCULO»), con la fecha y la hora de impresión arriba a la derecha de la hoja y, debajo de la fecha grande, la placa, la hora de impresión y el código del verificador. Escribe la placa del vehículo y escoge el verificador. En la ventana de impresión no cambies las copias. Si un rótulo salió malo o borroso, usa «🔁 REIMPRIMIR»: sale igual y no registra otra entrada. En un equipo marcado como «Equipo T1» no aparece Rótulos bodega; Rótulos bodega se abre 8 minutos con el PIN de un rotador o un administrador.")
    : cab("RÓTULOS BODEGA", "Para imprimir o reimprimir rótulos (no registra entradas ni lleva nombre): escoge el producto, la fecha de vencimiento y las copias (obligatorio). Las cajas por estiba salen de la hoja Sku y se pueden cambiar ahí mismo; las fechas se calculan solas (envasado = vencimiento menos la vida útil, recibo = hoy); si quieres cambiar alguna, toca CAMBIAR DATOS AUTOMÁTICOS. IMPRIMIR saca este rótulo ya; GUARDAR lo deja en tu lista para generar al final un solo PDF con todos (hoja carta vertical).")) +
    `<div class="trj-wrap trj-v"><div class="card trj-form">
      <div class="trj-f trj-in">${campoAuto("rtPr", "NOMBRE O SKU", c0 ? `${c0.sku} · ${c0.prod}` : "")}</div>
      <div class="trj-aviso" id="rtAv"></div>
      <div class="trj-g">${trjCampo(CAMPOS[0])}<div class="trj-fila rt-fila">${USUARIO.slice(1).map(trjCampo).join("")}</div></div>
      <button type="button" class="trj-mas-b" id="rtMasB" aria-expanded="false" aria-controls="rtMas"></button>
      <div class="trj-mas hidden" id="rtMas"><div class="trj-g">${AUTOS.map(trjCampo).join("")}</div>
        <div class="small muted">DIMENSIONES DEL LOTE: ANCHO 1 · ALTO 1 · LARGO 1</div></div>
      ${entrada ? `<div class="rt-veh" id="rtVeh">
        <div class="rt-veh-cab"><span class="rt-veh-t">🚚 VEHÍCULO</span><button type="button" class="rt-veh-x hidden" id="rtVhX">🔄 CAMBIAR DE VEHÍCULO</button></div>
        <div class="trj-fila rt-t1">
          <label class="field trj-f trj-in"><span>PLACA</span><input type="text" id="rtPl" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123"><small class="trj-h" id="rtPlH"></small></label>
          <label class="field trj-f trj-in"><span>VERIFICADOR</span><span class="rt-sel"><select id="rtVf"><option value="">CARGANDO…</option></select></span><small class="trj-h" id="rtVfH"></small></label></div>
        <button type="button" class="rt-vf-add" id="rtVfAdd">＋ ¿NO ESTÁ EL VERIFICADOR? AGRÉGALO</button>
        <div class="rt-vh small" id="rtVh"></div></div>
      <div class="rt-falta hidden" id="rtFalta" role="alert"></div>
      <div class="trj-btns"><button class="btn trj-b-imp" id="rtImp">IMPRIMIR Y REGISTRAR</button><button class="btn trj-b-gua" id="rtOk">GUARDAR Y REGISTRAR</button><button class="btn trj-b-lim" id="rtNue">LIMPIAR</button></div>
      <button type="button" class="rt-reimp" id="rtReimp">🔁 REIMPRIMIR UN RÓTULO MALO O BORROSO <small>(sin registrar otra entrada)</small></button>
      <div class="trj-cola" id="rtCola"></div>`
      : `<div class="rt-falta hidden" id="rtFalta" role="alert"></div>
      <div class="trj-btns"><button class="btn trj-b-imp" id="rtImp">IMPRIMIR</button><button class="btn trj-b-gua" id="rtOk">GUARDAR</button><button class="btn trj-b-lim" id="rtNue">LIMPIAR</button></div>
      <div class="trj-cola" id="rtCola"></div>`}
    </div><div class="trj-prev-w"><div class="trj-prev" id="rtPrev"></div></div></div>`;
  let a = null, tPrev = 0;
  // Lo que falta para imprimir: cuadro de diálogo con lo que falta y botón «Aceptar» (después lleva al primer campo)
  const falta = (msg, foco) => {
    const lista = Array.isArray(msg) ? msg : [[msg, foco]];
    const c = abrirModal(`<div class="rt-dlg"><h3>⚠️ ${lista.length === 1 ? "Falta un dato" : `Faltan ${lista.length} datos`} para imprimir</h3>
      ${lista.length === 1 ? `<p>${h(lista[0][0])}</p>` : `<ul>${lista.map(x => `<li>${h(x[0])}</li>`).join("")}</ul>`}
      <div class="modal-actions"><button class="btn primary" id="rtDlgOk">Aceptar</button></div></div>`);
    const f = lista[0][1];
    $("#rtDlgOk", c).onclick = () => { cerrarModal(true); if (f) { f.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => f.focus(), 300); } };
    setTimeout(() => { const b = $("#rtDlgOk", c); if (b) b.focus(); }, 60);
  };
  el.addEventListener("input", () => { const b = $("#rtFalta", el); if (b) b.classList.add("hidden"); });
  el.addEventListener("change", e => { const b = $("#rtFalta", el); if (b && e.target.tagName === "SELECT") b.classList.add("hidden"); });
  const copias = () => Math.max(0, Math.min(50, trjEnt(t.copias) || 0));
  const cola = entrada
    // T1: cada guardado es una entrada ya registrada; al imprimir salen sus N rótulos numerados (1/N…) con la hora de impresión
    ? trjCola(el, { id: "rtCola", seccion: "ROTULOS_T1", orient: "portrait", nombre: "Rotulos_T1", sello: rtuSello, sinCopias: true, boton: "GUARDAR Y REGISTRAR",
        hojas: x => Math.max(1, Math.min(200, trjEnt(x.d.n) || 1)),
        paginas: (x, se) => { const n = Math.max(1, Math.min(200, trjEnt(x.d.n) || 1)); return Array.from({ length: n }, (_, k) => marcaHtml(Object.assign({}, x.d, { chk: "ver", pie: Object.assign({}, x.d.pie || {}, { impreso: se }), cont: `${k + 1}/${n}` }))); },
        etiqueta: x => `<b>${h(x.d.sku)} · ${h(x.d.prod)}</b><br><span class="small muted">VENCE ${h(trjDmy(x.d.fVen) || "—")}${x.d.pie && x.d.pie.placa ? ` · PLACA ${h(x.d.pie.placa)}` : ""} ${x.local ? "" : " · YA REGISTRADA"}</span>` })
    : trjCola(el, { id: "rtCola", seccion: "ROTULOS", orient: "portrait", nombre: "Rotulos", sello: rtuSello, pagina: x => marcaHtml(Object.assign({ chk: "rot" }, x.d)),
    etiqueta: x => `<b>${h(x.d.sku)} · ${h(x.d.prod)}</b><br><span class="small muted">ESTIBA #${h(x.d.val)} · VENCE ${h(trjDmy(x.d.fVen) || "—")}</span>` });
  const numN = () => { const n = trjEnt(t.n); return n && n > 0 ? Math.min(200, n) : 0; };
  // En T1 la vista previa ya trae el pie (el código del verificador sale al imprimir)
  const conPie = (d, cod, sello) => entrada ? Object.assign(d, { pie: { placa: placaN(rteVh().placa), impreso: sello || "", verif: cod || "" } }) : d;
  // En T1 el rótulo no se ve hasta que estén todos los datos (producto, vencimiento, copias, placa y verificador):
  // así nadie toma captura de un rótulo a medias y lo imprime sin registrar.
  const faltanT1 = () => {
    const vh = rteVh(), x = placaN(vh.placa), f = [];
    if (!a || !a.c) f.push("producto");
    if (!t.vence) f.push("fecha de vencimiento");
    if (!numN()) f.push("copias");
    if (!placaOk(x)) f.push("placa");
    if ((S.verifs || []).length && !vh.verif) f.push("verificador");
    return f;
  };
  const previa = () => {
    const n = entrada ? numN() : 0, pv = $("#rtPrev", el); if (!pv) return;
    trjPrevia(pv, marcaHtml(conPie(Object.assign(rtuDatos(t, a, 1, entrada), n ? { cont: `1/${n}` } : {}), rteVh().verif ? "••••" : "", "AL IMPRIMIR")));
    const f = entrada ? faltanT1() : [];
    if (f.length) {
      // Se quita lo que se pintó: la tapa no deja nada debajo que se pueda capturar
      pv.innerHTML = `<div class="rt-tapa"><div><b>🔒 Completa los datos para ver el rótulo</b><span>Falta: ${h(f.join(", "))}</span></div></div>`;
    }
  };
  const pintarMas = trjMas(el, "rtMasB", "rtMas", AUTOS, t, entrada ? "rteMas" : "rtuMas");
  let pintarChk = () => {};
  const pintar = desde => {
    a = rtuCalcular(t);
    trjMostrar(el, CAMPOS, t, a, desde);
    pintarMas();
    $("#rtAv", el).innerHTML = !a.c ? ""
      : a.falta.length ? `<div class="note warn small">${h(a.c.sku)} NO TIENE EN LA HOJA SKU: <b>${h(a.falta.join(", "))}</b>. TOCA «CAMBIAR DATOS AUTOMÁTICOS» Y ESCRÍBELO AHÍ${puede("administrador") ? ", O COMPLÉTALO EN PRODUCTOS (HOJA SKU)" : ""}.</div>` : "";
    clearTimeout(tPrev); tPrev = setTimeout(previa, desde ? 150 : 0);
    pintarChk();
  };
  autoSku($("#rtPr", el), c => {
    if (c.sku !== t.sku) { S[entrada ? "rte" : "rtu"] = null; Object.assign(t, rtuEstado(entrada), { sku: c.sku, man: {} }); S[entrada ? "rte" : "rtu"] = t; }
    pintar();
  }, { max: 20 });
  alLimpiar($("#rtPr", el), () => { t.sku = ""; pintar(); });
  trjEnlazar(el, CAMPOS, t, pintar);
  $("#rtNue", el).onclick = () => { S[entrada ? "rte" : "rtu"] = null; ir(vista); };
  // Sin producto: se imprime el rótulo en blanco (las copias que diga, o 1)
  const enBlanco = () => { const n = Math.max(1, Math.min(50, trjEnt(entrada ? t.n : t.copias) || 1)); toast(`Rótulo en blanco${n > 1 ? ` × ${n}` : ""}${entrada ? " (no se registra entrada)" : ""}`, "", 3000); const se = rtuSello(), pg = marcaHtml(conPie(rtuDatos(t, a, 0, entrada), "", se)); trjImprimir(Array.from({ length: n }, () => pg), "portrait", se); };
  const listo = () => {
    if (!a.c) { falta("Escoge el producto.", $("#rtPr", el)); return false; }
    if (!entrada && !copias()) { falta("Escribe cuántas copias.", $("#rtN", el)); return false; }
    if (!t.vence) toast("Ojo: no pusiste la fecha de vencimiento.", "warn", 3500);
    return true;
  };
  if (!entrada) {
    // Imprimir ya este rótulo (con sus copias)
    $("#rtImp", el).onclick = () => { if (!a.c) return enBlanco(); if (!listo()) return; const pg = marcaHtml(rtuDatos(t, a)); trjImprimir(Array.from({ length: copias() }, () => pg), "portrait", rtuSello()); };
    // Guardar en la lista del usuario (si después se escoge otro producto, el formulario empieza de nuevo)
    $("#rtOk", el).onclick = async () => {
      if (!listo()) return;
      const btn = $("#rtOk", el); ocupado(btn, true, "GUARDANDO…");
      try { await cola.agregar(rtuDatos(t, a), copias()); }
      catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); return; }
      ocupado(btn, false); toast("Rótulo guardado", "ok", 2000);
      t.copias = "";
      pintar();
    };
  } else {
    // Imprimir y registrar: un rótulo por estiba (N copias iguales; «ESTIBA #» siempre 1). Si hace poco se registró una igual, se pregunta.
    // ESTIBA # siempre 1; abajo en la esquina, en pequeño, el conteo 1/35, 2/35… (en bodega se ve cuántas estibas llegaron de ese lote)
    const imprimir = (n, cod) => { const se = rtuSello(); rteVhPoner(); trjImprimir(Array.from({ length: n }, (_, k) => marcaHtml(conPie(Object.assign(rtuDatos(t, a, 1, true), { cont: `${k + 1}/${n}` }), cod, se))), "portrait", se); };
    const pl = $("#rtPl", el), vf = $("#rtVf", el);
    const vh0 = rteVh(); pl.value = vh0.placa || "";
    const avisoPlaca = () => {
      const v = rteVh(), x = placaN(v.placa);
      $("#rtPlH", el).textContent = x && !placaOk(x) ? "REVISA LA PLACA (EJ: ABC123)" : "";
      const hh = v.hasta ? new Date(v.hasta).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s+/g, " ") : "";
      $("#rtVh", el).innerHTML = v.hasta ? `<span>La placa y el verificador se quedan para el siguiente producto del mismo vehículo · se borran solos a las <b>${h(hh)}</b> si no se usan.</span>` : "";
      $("#rtVhX", el).classList.toggle("hidden", !(pl.value || vf.value));
      $("#rtVeh", el).classList.toggle("rt-veh-on", !!(placaOk(x) && (vf.value || !(S.verifs || []).length)));
      pintarChk();
    };
    pl.addEventListener("input", () => { rteVhPoner({ placa: pl.value }); avisoPlaca(); clearTimeout(tPrev); tPrev = setTimeout(previa, 150); });
    pl.addEventListener("blur", () => { const x = placaN(pl.value); if (x) { pl.value = x; rteVhPoner({ placa: x }); } avisoPlaca(); });
    $("#rtVhX", el).onclick = () => {
      ls.del("rteVh"); pl.value = ""; vf.value = ""; avisoPlaca(); previa(); pl.focus();
      toast("Listo: escribe la placa del nuevo vehículo y escoge el verificador", "ok", 3000);
    };
    // Pasados los 10 minutos sin usarlos se borran también de la pantalla
    const reloj = setInterval(() => {
      if (S.vista !== vista || !document.body.contains(pl)) return clearInterval(reloj);
      if (!rteVh().hasta && (pl.value || vf.value)) { pl.value = ""; vf.value = ""; avisoPlaca(); previa(); toast("Placa y verificador borrados (10 minutos sin usar)", "", 3500); }
    }, 20000);
    const pintarVerifs = l => {
      S.verifs = Array.isArray(l) ? l : [];
      const vv = rteVh().verif;
      if (vv && !S.verifs.some(v => String(v.id) === String(vv))) rteVhPoner({ verif: "" });
      const sel = rteVh().verif;
      vf.innerHTML = (S.verifs.length ? `<option value="">ESCOGE…</option>` + S.verifs.map(v => `<option value="${h(v.id)}" ${String(v.id) === String(sel) ? "selected" : ""}>${h(trjMay(v.nombre))}</option>`).join("")
        : `<option value="">SIN VERIFICADORES</option>`) + `<option value="__nuevo">＋ AGREGAR VERIFICADOR…</option>`;
      $("#rtVfH", el).textContent = S.verifs.length ? "" : "TODAVÍA NO HAY: AGRÉGALO";
      avisoPlaca();
      if (a) previa();
    };
    // Verificador nuevo (si no está en la lista): queda escogido de una vez
    const agregarVerif = () => {
      const c = abrirModal(`<h3>＋ Agregar verificador</h3><p class="small muted">Escribe su nombre completo. Frecs le crea un código corto: en el rótulo sale el código, no el nombre.</p>
        <label class="field"><span>Nombre completo</span><input type="text" id="vnN" maxlength="80" autocomplete="off" placeholder="Ej: Carlos Pérez"></label>
        <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="vnOk">Agregar y escoger</button></div>`);
      const inp = $("#vnN", c); setTimeout(() => inp.focus(), 50);
      const ok = async () => {
        const n = inp.value.trim().replace(/\s+/g, " ");
        if (n.length < 3) { toast("Escribe el nombre completo.", "warn"); inp.focus(); return; }
        const b = $("#vnOk", c); ocupado(b, true);
        try {
          const r = await api("webVerifAgregar", n);
          ls.setJ("verifsLista", r.lista); rteVhPoner({ verif: String(r.id) }); pintarVerifs(r.lista);
          ocupado(b, false); cerrarModal(true); avisoPlaca(); previa(); toast(`${trjMay(n)} quedó escogido como verificador`, "ok", 3000);
        } catch (er) { ocupado(b, false); toast(er.red || er.tarde ? "Sin internet: para agregar un verificador se necesita conexión." : er.message, "bad", 6000); }
      };
      $("#vnOk", c).onclick = ok; inp.addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
    };
    $("#rtVfAdd", el).onclick = agregarVerif;
    vf.onchange = () => {
      if (vf.value === "__nuevo") { vf.value = rteVh().verif || ""; return agregarVerif(); }
      rteVhPoner({ verif: vf.value }); avisoPlaca(); previa();
    };
    if (!S.verifs) S.verifs = ls.getJ("verifsLista", null);
    if (S.verifs) pintarVerifs(S.verifs);
    api("webVerificadores").then(l => { ls.setJ("verifsLista", l); if (S.vista === vista) pintarVerifs(l); }).catch(() => { if (!S.verifs) pintarVerifs([]); });
    avisoPlaca();
    // Imprimir y registrar, o guardar y registrar (la entrada queda registrada ya; los rótulos salen después desde la lista)
    const registrar = async guardar => {
      if (!a.c && !guardar) return enBlanco();
      const n = numN(), vh = rteVh(), placa = placaN(vh.placa), fl = [];
      if (!a.c) fl.push(["Escoge el producto.", $("#rtPr", el)]);
      if (!t.vence) fl.push(["Escribe la fecha de vencimiento.", $("#rtV", el).parentNode.querySelector(".fecha-txt") || $("#rtV", el)]);
      if (!n) fl.push(["Escribe cuántas copias (una por estiba).", $("#rtN", el)]);
      if (!placaOk(placa)) fl.push([placa ? "Revisa la placa del vehículo (ej: ABC123)." : "Escribe la placa del vehículo (ej: ABC123).", pl]);
      if ((S.verifs || []).length && !vh.verif) fl.push(["Escoge el verificador.", vf]);
      if (fl.length) { falta(fl); return; }
      const cp = trjNum(a.cpe);
      // cpeSku: las cajas por estiba de la hoja Sku (si el rótulo trae otras, la entrada sale con estibado distinto)
      // cliente: código único de esta entrada (si se corta la conexión y se sube otra vez, no queda doble)
      const datos = { sku: a.c.sku, prod: trjMay(a.c.prod), pres: a.c.pres || "", vence: t.vence, env: a.fp, lim: a.fl, cpe: cp, cpeSku: trjEnt(a.c.cantEst), est: n, tot: cp !== null ? Math.round(cp * n) : null, placa: placa, verif: vh.verif || "",
        cliente: "E" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
      const btn = $(guardar ? "#rtOk" : "#rtImp", el); ocupado(btn, true, "REGISTRANDO…");
      const hacer = (cod, nueva) => { if (cod && vh.verif) recordarCodVerif(vh.verif, cod); return guardar ? guardarT1(n, cod, placa, nueva) : (nueva ? registrada(n, cod) : imprimir(n, cod)); };
      // Sin internet: se imprime (o se guarda) ya; la entrada queda en espera en el equipo con su hora real y sube sola
      // al volver la conexión. El código del verificador sale si este equipo ya lo conoce (lo usó antes con internet).
      const sinInternet = () => {
        const d2 = Object.assign({}, datos, { en: new Date().toISOString() }), cod = codVerif(vh.verif);
        const seguir = () => {
          encolar("webEntradaRegistrar", [d2, true], `Entrada ${datos.sku} · ${datos.prod} · ${n} ${n === 1 ? "estiba" : "estibas"} · vence ${trjDmy(datos.vence)} · placa ${placa}`);
          hacer(cod, true);
          if (vh.verif && !cod) toast("Sin internet y este equipo aún no conoce el código de ese verificador: el rótulo sale sin código (la entrada sí queda con el verificador).", "warn", 8000);
        };
        const antes = ls.getJ("cola", []).find(x => x.fn === "webEntradaRegistrar" && x.args[0] && x.args[0].sku === datos.sku && x.args[0].vence === datos.vence && Date.now() - Date.parse(x.args[0].en) < 30 * 60000);
        if (!antes) return seguir();
        const min = Math.max(1, Math.round((Date.now() - Date.parse(antes.args[0].en)) / 60000));
        const c = abrirModal(`<h3>¿Es otra entrada?</h3><p>Hace <b>${min} min</b>, en este equipo y sin internet, se registró este mismo producto con la misma fecha de vencimiento: <b>${h(datos.sku)} · ${h(datos.prod)}</b>, vence ${h(trjDmy(datos.vence))}, <b>${fm(antes.args[0].est)} estibas</b>.</p>
          <p class="small muted">Si es la misma (se dañó un rótulo o no salió), solo ${guardar ? "guárdala" : "reimprime"}: no se cuenta doble.</p>
          <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn" id="reSolo">${guardar ? "Solo guardar (sin registrar)" : "Solo reimprimir"}</button><button class="btn trj-b-imp" id="reOtra">Es otra entrada: registrar</button></div>`);
        $("#reSolo", c).onclick = () => { cerrarModal(true); hacer(cod, false); };
        $("#reOtra", c).onclick = () => { cerrarModal(true); seguir(); };
      };
      let r;
      try { r = await api("webEntradaRegistrar", datos, false); }
      catch (er) { ocupado(btn, false); if (er.red || er.tarde) return sinInternet(); toast(er.message, "bad", 6000); return; }
      ocupado(btn, false);
      if (r && r.repetida) {
        const x = r.repetida, min = Math.max(1, Math.round((x.horas || 0) * 60));
        const c = abrirModal(`<h3>¿Es otra entrada?</h3><p>Hace <b>${min} min</b> <b>${h(x.por)}</b> registró este mismo producto con la misma fecha de vencimiento: <b>${h(x.sku)} · ${h(x.prod)}</b>, vence ${h(trjDmy(x.vence))}, <b>${fm(x.est)} estibas</b>.</p>
          <p class="small muted">Si es la misma (se dañó un rótulo o no salió), solo reimprime: no se cuenta doble.</p>
          <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn" id="reSolo">${guardar ? "Solo guardar (sin registrar)" : "Solo reimprimir"}</button><button class="btn trj-b-imp" id="reOtra">Es otra entrada: registrar</button></div>`);
        $("#reSolo", c).onclick = () => { cerrarModal(true); hacer(r.verif, false); };
        $("#reOtra", c).onclick = async () => {
          const b2 = $("#reOtra", c); ocupado(b2, true);
          try { const r2 = await api("webEntradaRegistrar", datos, true); ocupado(b2, false); cerrarModal(true); hacer(r2 && r2.verif, true); }
          catch (er) {
            ocupado(b2, false);
            if (er.red || er.tarde) { cerrarModal(true); encolar("webEntradaRegistrar", [Object.assign({}, datos, { en: new Date().toISOString() }), true], `Entrada ${datos.sku} · ${datos.prod} · ${n} est. · vence ${trjDmy(datos.vence)} · placa ${placa}`); hacer(r.verif || codVerif(vh.verif), true); return; }
            toast(er.message, "bad", 6000);
          }
        };
        return;
      }
      hacer(r && r.verif, true);
    };
    $("#rtReimp", el).onclick = () => reimprimirT1();
    $("#rtImp", el).onclick = () => registrar(false);
    $("#rtOk", el).onclick = () => registrar(true);
    // Guardar en la lista: los datos del rótulo con la placa y el código del verificador; la hora de impresión se pone al imprimir
    const guardarT1 = async (n, cod, placa, nueva) => {
      const btn = $("#rtOk", el); ocupado(btn, true, "GUARDANDO…");
      try { await cola.agregar(Object.assign(rtuDatos(t, a, 1, true), { n: n, pie: { placa: placa, verif: cod || "" } }), 1); }
      catch (er) { ocupado(btn, false); toast(`${nueva ? "La entrada quedó registrada, pero no se pudo guardar el rótulo: " : ""}${er.message}`, "bad", 8000); return; }
      ocupado(btn, false); rteVhPoner();
      toast(nueva ? `Entrada registrada y guardada: ${n} ${n === 1 ? "rótulo" : "rótulos"} en la lista` : `Guardado en la lista: ${n} ${n === 1 ? "rótulo" : "rótulos"}`, "ok", 3500);
      if (nueva) { t.vence = ""; t.n = ""; t.man = {}; pintar(); }
    };
    const registrada = (n, cod) => {
      toast(`Entrada registrada: ${n} ${n === 1 ? "estiba" : "estibas"}`, "ok", 3000);
      imprimir(n, cod);
      t.vence = ""; t.n = ""; t.man = {};
      pintar();
    };
  }
  trjAlCambiarTamano(vista, previa);
  pintar();
  try { if (document.fonts) document.fonts.ready.then(() => { if (S.vista === vista) previa(); }); } catch (e) {}
}

// =====================================================================
// SEGUIMIENTO DE ROTACIÓN: productos que no salen (p. ej. bloqueados en SAP y que no se piden en facturación).
// Una tarjeta por producto (se abre y se cierra), pensada para mostrar a los administrativos y mandar por WhatsApp:
//   · semáforo, existencias, primer vencimiento, días en bodega y proyección (cuánto sobraría)
//   · por qué canal puede salir y hasta cuándo (barras de colores por canal)
//   · lotes del WMS con una sugerencia por lote (canal, carpa, negociación) y cantidades ajustables (marcadas ✎)
//   · historial de la bodega (foto diaria del WMS), entradas, motivo y lo que se pide
// Lo bloqueado por PNC FRESCURA no se tiene en cuenta. La proyección solo usa la bodega (sin KA ni PK).
// =====================================================================
const ROT_CAN = ["T1", "KA", "T2"];
const ROT_NIV = { mal: 0, warn: 1, ok: 2 };
const ROT_SEM = { mal: "🔴", warn: "🟠", ok: "🟢" };
const ROT_CARPA = 30;   // con 30 días o menos ya no sale por un canal normal: a carpa
const rotDias = (a, b) => Math.round((tV(b) - tV(a)) / 864e5);
const rotDmy = iso => trjDmy(iso) || "—";
const rotPct = (a, b) => a ? Math.round((b - a) / a * 100) : 0;
const esPncFrescura = i => /PNC\s*FRESCURA/i.test(String(i.est || ""));
const rotNum = n => fm(n < 10 ? Math.round(n * 10) / 10 : Math.round(n));
// Días mínimos de cada canal: la hoja Sku manda; si no tiene, lo que calcula Frecs con las reglas de canales
function canalMins(sku) {
  const c = trjCat(sku) || {}, f = (S.inv || []).find(i => i.s === sku && i.min) || {}, m = f.min || {};
  const v = (x, y) => { const n = trjNum(x); return n !== null ? n : (trjNum(y) !== null ? trjNum(y) : null); };
  return { T1: v(c.t1, m.T1), T2: v(trjT2(c), m.T2), KA: v(c.ka, m.KA) };
}
// Canales por producto (apartado «Canales de salida» de la hoja Sku): por cuáles sale (sin dato = por los tres)
// y, si se quiere, los días mínimos forzados de cada canal (p. ej. KA 120 preferido, 90 forzado).
S.skuCan = S.skuCan || ls.getJ("skuCanales", null);
async function cargarCanales(forzar) {
  if (S.skuCan && !forzar && S._skuCanT && Date.now() - S._skuCanT < 120000) return S.skuCan;
  try { S.skuCan = await api("webSkuCanales"); S._skuCanT = Date.now(); ls.setJ("skuCanales", S.skuCan); } catch (e) { S.skuCan = S.skuCan || {}; }
  return S.skuCan;
}
function canalCfg(sku) {
  const x = (S.skuCan || {})[sku] || {}, n = v => { const k = trjNum(v); return k !== null && k >= 0 ? k : null; };
  return { T1: x.T1 !== false, T2: x.T2 !== false, KA: x.KA !== false, f: { T1: n(x.fT1), T2: n(x.fT2), KA: n(x.fKA) }, hay: !!(S.skuCan || {})[sku], por: x.por || "", en: x.en || "" };
}
// Compatibilidad: «¿sale por KA?» ahora lo dice la hoja Sku
function saleKA(sku) { const c = canalCfg(sku); return { si: c.KA, como: "hoja Sku", cfg: c }; }
// Resumen corto: «T1 · T2 · KA (forzado 90 d)»
function canalTxt(sku, mins) {
  const c = canalCfg(sku), ks = ROT_CAN.filter(k => c[k]);
  if (!ks.length) return "Ningún canal";
  return ks.map(k => `${k}${mins && mins[k] !== null && mins[k] !== undefined ? ` ${mins[k]} d` : ""}${c.f[k] !== null && (!mins || mins[k] === null || c.f[k] < mins[k]) ? ` (forzado ${c.f[k]} d)` : ""}`).join(" · ") + (ks.length < 3 ? ` · no sale por ${ROT_CAN.filter(k => !c[k]).join(", ")}` : "");
}
// Canales de un vencimiento: hasta cuándo puede salir por cada uno (preferido) y, si hay, hasta cuándo forzado.
// «cfg» = canalCfg(sku); si llega true/false (versión vieja) se toma como «sale por KA».
function canalesDe(v, mins, hoy, cfg) {
  if (typeof cfg !== "object" || cfg === null) cfg = { T1: true, T2: true, KA: cfg !== false, f: {} };
  return ROT_CAN.map(k => {
    const m = mins[k], lim = v && m !== null && m !== undefined ? trjMenos(v, m) : "";
    const noAplica = !cfg[k];
    const fm0 = cfg.f ? cfg.f[k] : null, fmin = fm0 !== null && fm0 !== undefined && (m === null || m === undefined || fm0 < m) ? fm0 : null;
    const limF = v && fmin !== null ? trjMenos(v, fmin) : "";
    const falta = lim ? rotDias(hoy, lim) : null, faltaF = limF ? rotDias(hoy, limF) : null;
    const abierto = !noAplica && !!lim && falta >= 0, forzado = !noAplica && !abierto && !!limF && faltaF >= 0;
    return { k, min: m, lim, falta, noAplica, abierto, fmin, limF, faltaF, forzado, sale: abierto || forzado };
  });
}
// Barras por canal: verde = todavía puede salir por ese canal; gris = ya no; naranja = carpa (los últimos 30 días)
function canalesBarras(v, mins, hoy, ka, titulo) {
  if (!v) return "";
  const dTot = rotDias(hoy, v);
  if (dTot < 0) return `<div class="cb"><div class="cb-tit">${h(titulo || "Canales")}</div><div class="cb-venc">🛑 Venció el ${rotDmy(v)}: ya no sale por ningún canal.</div></div>`;
  const tot = Math.max(1, dTot), pct = x => Math.max(0, Math.min(100, x / tot * 100));
  const dd = n => `${n} ${n === 1 ? "día" : "días"}`;
  const fila = c => {
    const verde = c.noAplica ? 0 : pct(c.falta === null ? 0 : Math.max(0, c.falta)), amar = c.noAplica || c.faltaF === null ? 0 : Math.max(0, pct(Math.max(0, c.faltaF)) - verde);
    const fz = c.fmin !== null ? ` · forzado hasta el ${rotDmy(c.limF)}` : "";
    const txt = c.noAplica ? `No sale por ${h(c.k)}` : c.falta === null ? "Sin días mínimos"
      : c.abierto ? `hasta el <b>${rotDmy(c.lim)}</b> · ${dd(c.falta)}${fz}`
      : c.forzado ? `<b>forzado</b> hasta el <b>${rotDmy(c.limF)}</b> · ${dd(c.faltaF)}`
      : `cerró el ${rotDmy(c.limF || c.lim)}${c.fmin !== null ? " (forzado)" : ""}`;
    return `<div class="cb-r ${c.noAplica ? "cb-na" : c.abierto ? "cb-si" : c.forzado ? "cb-fz" : "cb-no"}"><span class="cb-k">${h(c.k)}<small>${c.min !== null ? `${c.min} d` : ""}${c.fmin !== null ? ` · F ${c.fmin}` : ""}</small></span>
      <div class="cb-t">${c.noAplica ? "" : `<i class="cb-ok" style="width:${verde}%"></i>${amar > 0 ? `<i class="cb-f" style="left:${verde}%;width:${amar}%"></i>` : ""}`}</div><span class="cb-x">${txt}</span></div>`;
  };
  const hayF = canalesDe(v, mins, hoy, ka).some(c => c.fmin !== null && !c.noAplica);
  const carpaIni = pct(dTot - ROT_CARPA);
  return `<div class="cb"><div class="cb-tit">${h(titulo || "Por dónde puede salir")}</div>
    <div class="cb-esc"><span>Hoy</span><span>Vence ${rotDmy(v)} · ${dTot} ${dTot === 1 ? "día" : "días"}</span></div>
    ${canalesDe(v, mins, hoy, ka).map(fila).join("")}
    <div class="cb-r cb-carpa"><span class="cb-k">Carpa<small>≤ ${ROT_CARPA} d</small></span><div class="cb-t"><i class="cb-cp" style="left:${carpaIni}%;width:${100 - carpaIni}%"></i></div><span class="cb-x">${dTot <= ROT_CARPA ? "<b>ya</b>" : `desde el ${rotDmy(trjMenos(v, ROT_CARPA))}`}</span></div>
    <div class="cb-ley"><span><i class="cb-l-ok"></i>puede salir</span>${hayF ? `<span><i class="cb-l-f"></i>forzado</span>` : ""}<span><i class="cb-l-no"></i>ya no</span><span><i class="cb-l-cp"></i>carpa</span></div></div>`;
}
// Ritmo de salida de la bodega (cajas por día): con 7 días o más de foto diaria
function rotRitmo(sku, rit) {
  const k = rit && rit.skus ? rit.skus[sku] : null;
  if (k && k.hd >= 7) return { r: k.hs / k.hd, fuente: `bodega, últimos ${k.hd} días`, dias: k.hd };
  return { r: null, fuente: "", dias: k ? k.hd : 0, desde: rit && rit.desde };
}
// Proyección por FEFO (solo bodega): cada lote sale en orden de vencimiento al ritmo de la bodega, hasta el último
// día en que puede salir por algún canal que le sirva. Lo que no alcanza, sobra.
function rotProyectar(lotes, ritmo, hoy) {
  const r = ritmo.r;
  if (r === null) return null;
  let t = 0, sale = 0;
  const sobran = [];
  lotes.filter(l => l.bod > 0).forEach(l => {
    const lims = l.canales.filter(k => !k.noAplica && (k.limF || k.lim)).map(k => k.limF || k.lim).sort((a, b) => tV(b) - tV(a));
    const fin = lims[0] || l.v, d = fin ? rotDias(hoy, fin) : 1e5;
    let va = 0;
    if (r > 0 && d > t) va = Math.min(l.bod, r * (d - t));
    t += r > 0 ? va / r : 0; sale += va;
    const sob = Math.round(l.bod - va);
    if (sob > 0) sobran.push({ v: l.v, c: sob, fin });
  });
  return { r, fuente: ritmo.fuente, dias: r > 0 ? Math.ceil(sale / r) : null, sobra: sobran.reduce((a, b) => a + b.c, 0), sobran };
}
// Todo lo de un producto (vigilado o candidato), con el inventario que ya tiene la página
function rotArmar(x, d) {
  const hoy = d.hoy, c = trjCat(x.sku) || { sku: x.sku, prod: x.sku };
  const filas = (S.inv || []).filter(i => i.s === x.sku && i.fis && !esPncFrescura(i));
  const f0 = filas[0] || (S.inv || []).find(i => i.s === x.sku) || null;
  const mins = canalMins(x.sku), ka = saleKA(x.sku), cfg = ka.cfg;
  const cpe = trjNum(c.cantEst) || (f0 && f0.cpe) || null, em = (f0 && f0.emp) || c.emp || "Cajas";
  const aj = (x.ajustes && x.ajustes.lotes) || {};
  const grupos = {};
  filas.forEach(i => {
    const k = i.v || "";
    const g = grupos[k] || (grupos[k] = { v: k, c: 0, e: 0, bodW: 0, mods: [], bloq: [], cand: [], items: [] });
    g.c += Number(i.c) || 0; g.e += Number(i.e) || 0; g.items.push(i);
    if (!i.esKA && !i.esPK) g.bodW += Number(i.c) || 0;
    if (!g.mods.includes(i.m)) g.mods.push(i.m);
    if (!i.disp) { const t = String(i.est || "BLOQUEADO").trim(); if (!g.bloq.includes(t)) g.bloq.push(t); if (i.cand && !g.cand.includes(i.cand)) g.cand.push(i.cand); }
  });
  const lotes = Object.values(grupos).sort((a, b) => tV(a.v) - tV(b.v)).map(g => {
    const a = aj[g.v] && aj[g.v].c !== undefined && aj[g.v].c !== null && aj[g.v].c !== "" ? Number(aj[g.v].c) : null;
    const ajustado = a !== null && isFinite(a) && a !== g.c, cajas = ajustado ? a : g.c;
    const dd = g.v ? rotDias(hoy, g.v) : null;
    const ent = (x.entradas || []).filter(e => e.vence === g.v).sort((p, q) => tV(p.rec) - tV(q.rec))[0];
    const carga = g.items.map(i => i.carga).filter(Boolean).sort()[0] || "";
    const env = g.v && trjNum(c.vida) ? trjMenos(g.v, trjNum(c.vida)) : "";
    return Object.assign(g, { cajasWms: g.c, cajas, ajustado, bod: g.c ? g.bodW * cajas / g.c : 0, est: cpe ? cajas / cpe : g.e, d: dd,
      ent: ent ? ent.rec : (carga ? carga.slice(0, 10) : ""), entFuente: ent ? "entrada" : (carga ? "wms" : ""), diasBod: ent ? rotDias(ent.rec, hoy) : (carga ? rotDias(carga.slice(0, 10), hoy) : null),
      edad: env ? rotDias(env, hoy) : null, canales: canalesDe(g.v, mins, hoy, cfg) });
  }).filter(l => l.cajas > 0 || l.ajustado);
  const total = lotes.reduce((s, l) => s + l.cajas, 0), bodega = lotes.reduce((s, l) => s + l.bod, 0), totEst = cpe ? total / cpe : lotes.reduce((s, l) => s + (l.est || 0), 0);
  const primero = lotes.find(l => l.cajas > 0 && l.v) || null;
  const ritmo = rotRitmo(x.sku, d.ritmos), proy = lotes.length ? rotProyectar(lotes, ritmo, hoy) : null;
  // Semáforo con el lote que vence primero y la proyección
  let nivel = "ok", estado = lotes.length ? "" : "Sin existencias en el WMS", consejo = "";
  if (primero) {
    const ab = primero.canales.filter(k => k.abierto), fz = primero.canales.filter(k => k.forzado);
    if (primero.d < 0) { nivel = "mal"; estado = `Vencido hace ${-primero.d} ${-primero.d === 1 ? "día" : "días"}`; }
    else if (primero.d <= ROT_CARPA) { nivel = "mal"; estado = `Vence en ${primero.d} días: es hora de carpa`; }
    else if (!ab.some(k => k.k !== "T2") && fz.length) { nivel = "mal"; estado = `Solo sale forzado por ${fz.map(k => k.k).join(", ")} · vence en ${primero.d} días`; }
    else if (!ab.length) { nivel = "mal"; estado = `Ya no cumple los días de ningún canal · vence en ${primero.d} días`; }
    else if (ab.every(k => k.k === "T2")) { nivel = "mal"; estado = `Solo le queda T2 · vence en ${primero.d} días`; }
    else if (primero.d <= 60 || ab.length < primero.canales.filter(k => !k.noAplica).length) { nivel = "warn"; estado = `Vence en ${primero.d} días`; }
    else estado = `Vence en ${primero.d} días`;
    if (primero.d >= 0 && primero.cajas < total) estado += ` · ${fm(primero.cajas)} de ${fm(total)} ${em.toLowerCase()}`;
    const cierra = ab.slice().sort((p, q) => p.falta - q.falta)[0];
    const fz1 = fz.slice().sort((p, q) => q.faltaF - p.faltaF)[0];
    consejo = ab.length ? `Puede salir por ${ab.map(k => k.k).join(", ")} · ${cierra.k} cierra en ${cierra.falta} ${cierra.falta === 1 ? "día" : "días"} (${rotDmy(cierra.lim)})${fz.length ? ` · forzado por ${fz.map(k => k.k).join(", ")}` : ""}`
      : fz1 ? `Ya pasó los días preferidos: forzado por ${fz1.k} hasta el ${rotDmy(fz1.limF)} (${fz1.faltaF} ${fz1.faltaF === 1 ? "día" : "días"})` : "Hay que gestionar una salida especial antes del vencimiento";
  }
  if (proy && proy.sobra > 0 && bodega > 0) { const sev = proy.sobra >= bodega * 0.2 ? "mal" : "warn"; if (ROT_NIV[sev] < ROT_NIV[nivel]) nivel = sev; }
  const hist = (x.hist || []).filter(p => p.bod !== null && p.bod !== undefined).map(p => ({ dia: p.dia, c: Number(p.bod) || 0 }));
  let quieto = null;
  if (hist.length > 1) { const u = hist[hist.length - 1].c; let k = hist.length - 1; while (k > 0 && hist[k - 1].c === u) k--; quieto = hist[k].dia; }
  const diasBod = lotes.reduce((m, l) => l.diasBod !== null && l.diasBod > m ? l.diasBod : m, -1);
  return { x, c, sku: x.sku, prod: trjMay(c.prod || (f0 && f0.p) || x.sku), emp: em, cpe, mins, ka, cfg, lotes, total, bodega, totEst, primero, nivel, estado, consejo,
    hist, quieto, diasBod: diasBod >= 0 ? diasBod : null, hayAjuste: lotes.some(l => l.ajustado), hoy, ritmo, proy, pnc: (S.inv || []).filter(i => i.s === x.sku && i.fis && esPncFrescura(i)).reduce((s, i) => s + (Number(i.c) || 0), 0) };
}
// Sugerencia para un lote: por dónde sacarlo, si va a carpa y si conviene negociar
function rotSugerencia(r, l) {
  const em = String(r.emp || "cajas").toLowerCase(), out = [];
  const ab = l.canales.filter(k => k.abierto), t1 = ab.find(k => k.k === "T1"), ka = ab.find(k => k.k === "KA"), t2 = ab.find(k => k.k === "T2");
  const fz = l.canales.filter(k => k.forzado), kaF = fz.find(k => k.k === "KA"), fzMej = ["T1", "KA", "T2"].map(k => fz.find(x => x.k === k)).find(Boolean);
  const dd = n => `${n} ${n === 1 ? "día" : "días"}`;
  const sob = r.proy ? (r.proy.sobran.find(s => s.v === l.v) || { c: 0 }).c : null;
  let urg = "ok";
  if (l.d === null) out.push({ ic: "❔", t: "Sin fecha de vencimiento en el WMS: revisar el lote antes de decidir." });
  else if (l.d < 0) { urg = "mal"; out.push({ ic: "🛑", t: `<b>Vencido</b> hace ${-l.d} días: separar, mantener bloqueado y reportarlo para la baja.` }); }
  else if (l.d <= ROT_CARPA) { urg = "mal"; out.push({ ic: "⛺", t: `<b>Moverlo a carpa ya</b>: le quedan ${l.d} días y con ${ROT_CARPA} o menos no sale por un canal normal. Gestionar una salida especial antes del ${rotDmy(l.v)}.` }); }
  else if (t1) {
    out.push({ ic: "✅", t: `<b>Sacarlo por T1</b> mientras se pueda: hasta el ${rotDmy(t1.lim)} (${t1.falta} días).${ka ? ` También por <b>KA</b> hasta el ${rotDmy(ka.lim)}${ka.fmin !== null ? ` (forzado hasta el ${rotDmy(ka.limF)})` : ""}.` : kaF ? ` Por <b>KA</b> solo forzado, hasta el ${rotDmy(kaF.limF)}.` : ""}` });
    if (t1.falta <= 15) { urg = "warn"; out.push({ ic: "⏰", t: `T1 cierra en ${t1.falta} días: dale prioridad en el consumo de T1 desde ya.` }); }
  } else if (ka) { urg = "warn"; out.push({ ic: "🟠", t: `<b>${l.canales.find(k => k.k === "T1" && !k.noAplica) ? "Ya no sale por T1. " : ""}Sacarlo por KA ya</b>: hasta el ${rotDmy(ka.lim)} (${ka.falta} días)${ka.fmin !== null ? `; forzado se puede hasta el ${rotDmy(ka.limF)}` : ""}.${fz.find(k => k.k === "T1") ? ` Por T1 todavía entra forzado hasta el ${rotDmy(fz.find(k => k.k === "T1").limF)}.` : ""}` }); }
  else if (fzMej) { urg = "mal"; out.push({ ic: "⚠️", t: `<b>Sacarlo forzado por ${fzMej.k} ya</b>: pasó los ${fzMej.min} días preferidos, pero forzado (${fzMej.fmin} días) sale hasta el ${rotDmy(fzMej.limF)} (${dd(fzMej.faltaF)}).${fz.length > 1 ? ` También forzado por ${fz.filter(k => k !== fzMej).map(k => `${k.k} hasta el ${rotDmy(k.limF)}`).join(", ")}.` : ""}${t2 ? ` Por T2 hasta el ${rotDmy(t2.lim)}.` : ""} Avisar para que lo prioricen.` }); }
  else if (t2) { urg = "mal"; out.push({ ic: "🔴", t: `<b>Salida urgente</b>: ya no sale por T1${l.canales.find(k => k.k === "KA" && !k.noAplica) ? " ni por KA" : ""} y solo le queda T2 hasta el ${rotDmy(t2.lim)} (${t2.falta} días). Por T2 no alcanza a salir: pedir que lo prioricen o negociar.` }); }
  else { urg = "mal"; out.push({ ic: "🔴", t: `Ya no cumple los días de ningún canal: gestionar una salida especial (o carpa) antes del ${rotDmy(l.v)}.` }); }
  const na = l.canales.filter(k => k.noAplica).map(k => k.k);
  if (na.length && l.d > ROT_CARPA) out.push({ ic: "🏬", t: `Este producto no sale por ${na.join(" ni por ")} (según la hoja Sku). Si no es así, cámbialo en «Canales de salida» del producto.` });
  // ¿Es mucho producto para el tiempo que le queda?
  const ult = ab.concat(fz).map(k => Object.assign({}, k, { falta: k.forzado || k.fmin !== null ? k.faltaF : k.falta, lim: k.forzado || k.fmin !== null ? k.limF : k.lim })).sort((p, q) => q.falta - p.falta)[0];
  const muchoSinRitmo = r.proy === null && ult && r.cpe && l.cajas >= 10 * r.cpe && ult.falta <= 45;
  if ((sob && sob > 0) || muchoSinRitmo) {
    if (urg === "ok") urg = "warn";
    out.push({ ic: "📣", t: sob ? `<b>Es mucho producto para el tiempo que le queda</b>: al ritmo de la bodega (${rotNum(r.proy.r)} ${h(em)}/día) sobrarían unas <b>${fm(sob)} ${h(em)}</b> de este lote. Proponer una <b>negociación</b> para venderlo rápido (descuento, combo o un cliente grande) antes del ${rotDmy(ult ? ult.lim : l.v)}.`
      : `<b>Son ${fm(l.cajas)} ${h(em)} (${fm(l.cajas / r.cpe)} estibas)</b> con ${ult.falta} días de canal: si no está saliendo, conviene iniciar una <b>negociación</b> para venderlo rápido.` });
  }
  if (l.bloq.length) out.push({ ic: "🔒", t: `Está bloqueado (${h(l.bloq.join(", "))}${l.cand.length ? ` · ${h(l.cand.join(", "))}` : ""}): mientras no lo liberen no sale por ningún canal.` });
  return { urg, items: out };
}
function rotSugTexto(r, l) {
  const s = rotSugerencia(r, l);
  return `${r.prod} (SKU ${r.sku}) · lote vence ${rotDmy(l.v)} · ${fm(l.cajas)} ${String(r.emp || "cajas").toLowerCase()}\n` + s.items.map(i => `${i.ic} ${i.t.replace(/<[^>]+>/g, "")}`).join("\n");
}
// Texto de la proyección
function rotProyHtml(r) {
  const em = String(r.emp || "cajas").toLowerCase(), p = r.proy;
  if (!r.lotes.length) return "";
  if (!p) {
    const faltan = Math.max(1, 7 - (r.ritmo.dias || 0));
    return `<div class="rtc-proy rtc-proy-nd"><b>📉 Proyección:</b> se calcula con lo que sale de la bodega (sin KA ni PK). Faltan unos ${faltan} ${faltan === 1 ? "día" : "días"} de foto diaria para tener el ritmo.</div>`;
  }
  const ritmo = p.r > 0 ? `La bodega saca unas <b>${rotNum(p.r)} ${h(em)} por día</b> (${h(p.fuente)})` : `<b>La bodega no lo está sacando</b> (${h(p.fuente)})`;
  const acaba = p.r > 0 && p.dias !== null ? `: al ritmo actual se acaba en unos <b>${fm(p.dias)} días</b>` : "";
  if (!p.sobra) return `<div class="rtc-proy rtc-proy-ok"><b>📉 Proyección:</b> ${ritmo}${acaba}. ✓ Alcanza a salir todo antes de que cierre su último canal.</div>`;
  return `<div class="rtc-proy rtc-proy-mal"><b>📉 Proyección:</b> ${ritmo}${acaba}. <b>Sobrarían unas ${fm(p.sobra)} ${h(em)}</b>${p.r > 0 ? "" : " (todo)"}: ${p.sobran.slice(0, 4).map(x => `${fm(x.c)} del lote que vence el ${rotDmy(x.v)}`).join(" · ")}${p.sobran.length > 4 ? "…" : ""}.</div>`;
}
// Gráfica de la bodega por día (con las entradas marcadas)
function rotGrafica(r) {
  const p = r.hist;
  if (p.length < 2) return `<div class="rtc-hist-v">El historial de la bodega empieza el ${rotDmy(p.length ? p[0].dia : r.hoy)}: cada noche se guarda cuánto hay. Con unos días ya se ve si el producto se mueve.</div>`;
  const W = 640, H = 96, pad = 6, xs = p.map(q => tV(q.dia)), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = p.map(q => q.c), y1 = Math.max(...ys, 1);
  const X = t => pad + (x1 > x0 ? (t - x0) / (x1 - x0) : 1) * (W - pad * 2), Y = v => H - pad - v / y1 * (H - pad * 2);
  const pts = p.map(q => `${X(tV(q.dia)).toFixed(1)},${Y(q.c).toFixed(1)}`).join(" ");
  const ent = (r.x.entradas || []).filter(e => tV(e.rec) >= x0 && tV(e.rec) <= x1);
  return `<svg class="rtc-svg" viewBox="0 0 ${W} ${H + 16}" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="${X(x0).toFixed(1)},${H - pad} ${pts} ${X(x1).toFixed(1)},${H - pad}" fill="rgba(29,63,207,.10)"/>
    <polyline points="${pts}" fill="none" stroke="#1d3fcf" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    ${ent.map(e => `<path d="M${X(tV(e.rec)).toFixed(1)} ${H - pad + 2} l-5 9 h10 z" fill="#0b8a4a"/>`).join("")}
    <text x="${pad}" y="${H + 14}" font-size="11" fill="#666">${h(rotDmy(p[0].dia))}</text><text x="${W - pad}" y="${H + 14}" font-size="11" fill="#666" text-anchor="end">${h(rotDmy(p[p.length - 1].dia))}</text>
  </svg>`;
}
// La hoja de un producto. o.ed: con cuadros para editar; o.img: para la imagen (completa, sin botones); o.abierta
function rotHoja(r, o) {
  o = o || {};
  const em = r.emp || "Cajas", sinV = !r.lotes.length, first = r.primero, abierta = o.img || o.ed || o.abierta;
  const kpi = (t, v, s, cls) => `<div class="rtc-k ${cls || ""}"><span class="rtc-kt">${t}</span><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const h0 = r.hist.length ? r.hist[0] : null, hU = r.hist.length ? r.hist[r.hist.length - 1] : null;
  const mov = r.hist.length > 1 ? (hU.c === h0.c ? `Bodega sin movimiento desde el ${rotDmy(r.quieto)} (${rotDias(r.quieto, r.hoy)} días)` : `La bodega ${hU.c < h0.c ? "bajó" : "subió"} de ${fm(h0.c)} a ${fm(hU.c)} ${h(em.toLowerCase())} desde el ${rotDmy(h0.dia)} (${rotPct(h0.c, hU.c) > 0 ? "+" : ""}${rotPct(h0.c, hU.c)} %)${r.quieto && r.quieto !== h0.dia && rotDias(r.quieto, r.hoy) >= 2 ? ` · quieta desde el ${rotDmy(r.quieto)}` : ""}`) : "";
  const lotesH = r.lotes.map((l, k) => {
    const sg = rotSugerencia(r, l);
    const bl = l.bloq.length ? `<span class="rtc-pill bad" title="${h(l.cand.join(" · "))}">${h(l.bloq.join(", "))}${l.cand.length ? ` · ${h(l.cand.join(", "))}` : ""}</span>` : `<span class="rtc-pill ok">Disponible</span>`;
    const can = l.canales.map(c2 => `<span class="rtc-can ${c2.noAplica ? "na" : c2.abierto ? "si" : "no"}" title="${c2.noAplica ? "No sale por KA" : c2.lim ? `${c2.falta >= 0 ? "Hasta" : "Cerró"} el ${rotDmy(c2.lim)} (mínimo ${c2.min} días)` : ""}">${h(c2.k)}</span>`).join("");
    const cant = o.ed ? `<input type="number" min="0" inputmode="numeric" class="rtc-in-c" data-lv="${h(l.v)}" value="${l.ajustado ? h(l.cajas) : ""}" placeholder="${h(fm(l.cajasWms))}">`
      : `<b>${fm(l.cajas)}</b>${l.ajustado ? ` <span class="rtc-aj" title="Ajustado a mano">✎</span><br><small class="rtc-wms">WMS: ${fm(l.cajasWms)}</small>` : ""}`;
    const sgBtn = o.img ? `<div class="rtc-sg-img rtc-sg-${sg.urg}">${sg.items.slice(0, 2).map(i => `${i.ic} ${i.t}`).join("<br>")}</div>`
      : `<button type="button" class="rtc-sg-b rtc-sg-${sg.urg}" data-sug="${k}" title="Ver la sugerencia para este lote">💡 ${sg.urg === "mal" ? "Urgente" : sg.urg === "warn" ? "Atención" : "Sugerencia"}</button>`;
    // En pantalla el botón de la sugerencia va debajo de la fecha (en el celular la tabla se corre de lado); en la imagen, su columna
    return `<tr><td data-l="Vence"><b>${h(rotDmy(l.v))}</b><br><small class="${l.d !== null && l.d <= ROT_CARPA ? "rtc-rojo" : ""}">${l.d === null ? "" : l.d < 0 ? `vencido (${-l.d} d)` : `${l.d} días`}</small>${o.img ? "" : `<div class="rtc-sg-w">${sgBtn}</div>`}</td>
      <td data-l="${h(em)}" class="num">${cant}</td><td data-l="Estibas" class="num">${l.est === null ? "—" : fm(l.est)}</td>
      <td data-l="Estado">${bl}</td><td data-l="Canales"><div class="rtc-cans">${can}</div></td>
      <td data-l="En bodega">${l.diasBod !== null ? `${l.diasBod} días<br><small>${l.entFuente === "entrada" ? "entró" : "cargado"} ${h(rotDmy(l.ent))}</small>` : l.edad !== null ? `<small>envasado hace ${l.edad} d</small>` : "—"}</td>
      ${o.img ? `<td data-l="Sugerencia" class="rtc-td-sg">${sgBtn}</td>` : ""}</tr>`;
  }).join("");
  const ent = (r.x.entradas || []).slice(0, 6);
  const txt = (t, v, id, ph) => o.ed ? `<label class="rtc-txt"><span>${t}</span><textarea id="${id}" maxlength="300" rows="2" placeholder="${h(ph)}">${h(v)}</textarea></label>`
    : v ? `<div class="rtc-nota"><span>${t}</span>${h(v)}</div>` : "";
  const proyCorta = !r.lotes.length ? "" : !r.proy ? "Sin ritmo aún" : r.proy.sobra ? `Sobrarían ${fm(r.proy.sobra)}` : "Alcanza";
  const cab = `<div class="rtc-cab" ${o.img ? "" : `data-tog="${h(r.sku)}" role="button" tabindex="0" aria-expanded="${abierta ? "true" : "false"}"`}><div class="rtc-sem">${ROT_SEM[r.nivel]}</div>
      <div class="rtc-tit"><div class="rtc-p">${h(r.prod)}</div><div class="rtc-s">SKU <b>${h(r.sku)}</b>${abierta ? "" : ` · ${h(r.estado)}${r.proy && r.proy.sobra ? ` · <span class="rtc-rojo">sobrarían ${fm(r.proy.sobra)}</span>` : ""}`}</div></div>
      <div class="rtc-tot"><b>${fm(r.total)}</b><span>${h(em.toLowerCase())}${r.totEst ? ` · ${fm(r.totEst)} est.` : ""}</span></div>${o.img ? "" : `<span class="rtc-chev">${abierta ? "▴" : "▾"}</span>`}</div>`;
  if (!abierta) return `<div class="rtc-hoja rtc-${r.nivel} rtc-cerrada" data-sku="${h(r.sku)}">${cab}</div>`;
  return `<div class="rtc-hoja rtc-${r.nivel}" data-sku="${h(r.sku)}">${cab}
    <div class="rtc-est rtc-est-${r.nivel}"><b>${h(r.estado)}</b>${r.consejo ? `<span>${h(r.consejo)}</span>` : ""}</div>
    ${sinV ? `<div class="rtc-vacio">No aparece en el WMS (sin contar PNC frescura): ya salió todo. Puedes quitarlo de la lista.</div>` : `
    <div class="rtc-ks">${kpi("Existencias", `${fm(r.total)} <small>${h(em.toLowerCase())}</small>`, `${r.totEst ? `${fm(r.totEst)} estibas · ` : ""}bodega ${fm(r.bodega)}`)}
      ${kpi("Vence primero", first ? rotDmy(first.v) : "—", first ? (first.d < 0 ? `vencido hace ${-first.d} días` : `faltan ${first.d} días`) : "", first && first.d <= ROT_CARPA ? "rojo" : first && first.d <= 60 ? "nar" : "")}
      ${kpi("En bodega", r.diasBod !== null ? `${r.diasBod} días` : "—", r.diasBod !== null ? "desde lo más viejo" : "")}
      ${kpi("Proyección", proyCorta, r.proy ? (r.proy.r > 0 ? `${rotNum(r.proy.r)}/día en bodega` : "la bodega no lo saca") : "se calcula con 7 días de foto", r.proy && r.proy.sobra ? "rojo" : "")}</div>
    ${first ? canalesBarras(first.v, r.mins, r.hoy, r.cfg, `Por dónde puede salir el lote que vence el ${rotDmy(first.v)}`) : ""}
    ${rotProyHtml(r)}
    <div class="rtc-st">Lotes en el WMS${r.pnc ? ` <span class="rtc-st-n">(sin ${fm(r.pnc)} ${h(em.toLowerCase())} bloqueadas por PNC frescura)</span>` : ""}</div>
    <div class="rtc-tab-w"><table class="rtc-tab"><thead><tr><th>Vence</th><th class="num">${h(em)}</th><th class="num">Estibas</th><th>Estado</th><th>Canales</th><th>En bodega</th>${o.img ? "<th>Sugerencia</th>" : ""}</tr></thead><tbody>${lotesH}</tbody></table></div>
    ${r.hayAjuste && !o.ed ? `<div class="rtc-pie-n">✎ Cantidad ajustada a mano para esta presentación; debajo, lo que dice el WMS.</div>` : ""}`}
    <div class="rtc-st">Historial de la bodega</div>
    <div class="rtc-hist">${rotGrafica(r)}${mov ? `<div class="rtc-mov">${mov}</div>` : ""}
      ${ent.length ? `<div class="rtc-ent">🚛 Entradas: ${ent.map(e => `<span>${h(rotDmy(e.rec))} · ${fm(e.est)} est. · vence ${h(rotDmy(e.vence))}</span>`).join("")}</div>` : `<div class="rtc-ent rtc-gris">🚛 Sin entradas registradas en Rótulos para T1 en el último año</div>`}</div>
    ${txt("Por qué no sale", r.x.motivo, "rotMot", "Ej: bloqueado en SAP porque no pasa rentas")}${txt("Qué se pide", r.x.pedido, "rotPed", "Ej: liberarlo para facturación antes del 20/12")}
    <div class="rtc-firma"><span>𝐹𝓇𝑒𝒸𝓈! · Seguimiento de rotación · ${h(rotDmy(r.hoy))}</span><span>Datos del WMS${r.x.editadoPor ? ` · editado por ${h(r.x.editadoPor)}` : ""}</span></div>
  </div>`;
}
// Resumen (primera imagen al compartir todos)
function rotResumen(rs, hoy) {
  return `<div class="rtc-hoja rtc-res"><div class="rtc-cab"><div class="rtc-sem">🐢</div><div class="rtc-tit"><div class="rtc-p">PRODUCTOS CON BAJA ROTACIÓN</div><div class="rtc-s">Bodega Itagüí · ${h(rotDmy(hoy))} · ${rs.length} ${rs.length === 1 ? "producto" : "productos"}</div></div></div>
    <table class="rtc-tab"><thead><tr><th></th><th>Producto</th><th class="num">Existencias</th><th>Vence primero</th><th>Canales que le quedan<br><small>(lote que vence primero)</small></th><th class="num">Sobrarían<br><small>(proyección)</small></th></tr></thead><tbody>
    ${rs.map(r => { const l = r.primero, ab = l ? l.canales.filter(k => k.abierto) : [];
      return `<tr><td>${ROT_SEM[r.nivel]}</td><td><b>${h(r.prod)}</b><br><small>SKU ${h(r.sku)}${r.x.motivo ? ` · ${h(r.x.motivo)}` : ""}</small></td><td class="num"><b>${fm(r.total)}</b><br><small>${r.totEst ? `${fm(r.totEst)} est.` : ""}</small></td>
        <td>${l ? `<b>${h(rotDmy(l.v))}</b><br><small>${l.d < 0 ? "vencido" : `${l.d} días`}</small>` : "—"}</td><td>${l ? (l.d <= ROT_CARPA ? `<span class="rtc-rojo">Carpa</span>` : ab.length ? ab.map(k => `<span class="rtc-can si">${h(k.k)}</span> <small>hasta ${h(rotDmy(k.lim))}</small>`).join("<br>") : `<span class="rtc-rojo">Ninguno</span>`) : "—"}</td>
        <td class="num">${!r.proy ? `<small>sin ritmo aún</small>` : r.proy.sobra ? `<span class="rtc-rojo">${fm(r.proy.sobra)}</span>` : `<span class="rtc-verde">0</span>`}</td></tr>`; }).join("")}</tbody></table>
    <div class="rtc-firma"><span>𝐹𝓇𝑒𝒸𝓈! · Seguimiento de rotación</span><span>🔴 urgente · 🟠 atención · 🟢 a tiempo</span></div></div>`;
}
// Imágenes para WhatsApp: una por hoja; en el celular se abre «Compartir», en el computador se descargan
async function rotImagenes(htmls, nombres) {
  await trjCargarLibs();
  const caja = document.createElement("div"); caja.className = "rtc-fuera"; caja.innerHTML = htmls.join("");
  document.body.appendChild(caja);
  try {
    try { if (document.fonts) await document.fonts.ready; } catch (e) {}
    const files = [];
    const hojas = $$(".rtc-hoja", caja);
    for (let k = 0; k < hojas.length; k++) {
      const cv = await window.html2canvas(hojas[k], { scale: 2, backgroundColor: "#ffffff", logging: false, windowWidth: 1200 });
      const blob = await new Promise(ok => cv.toBlob(ok, "image/png"));
      files.push(new File([blob], nombres[k], { type: "image/png" }));
    }
    return files;
  } finally { caja.remove(); }
}
async function rotCompartir(files, texto) {
  if (navigator.canShare && navigator.share && navigator.canShare({ files })) {
    try { await navigator.share({ files, text: texto }); return "compartido"; }
    catch (e) { if (e && e.name === "AbortError") return "cancelado"; }
  }
  files.forEach((f, k) => setTimeout(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }, k * 350));
  return "descargado";
}
// Ventana de la sugerencia de un lote (con KA a mano, copiar y marcar en consumo)
function rotModalSug(r, l, alCambiarKA) {
  const sg = rotSugerencia(r, l), puedeEd = puede("validador");
  const c = abrirModal(`<h3>💡 Sugerencia · lote que vence el ${h(rotDmy(l.v))}</h3>
    <p class="muted small">${h(r.prod)} · SKU ${h(r.sku)} · ${fm(l.cajas)} ${h(String(r.emp || "cajas").toLowerCase())}${l.est ? ` (${fm(l.est)} estibas)` : ""} · ${h(l.mods.join(", "))}</p>
    <div class="sg-l">${sg.items.map(i => `<div class="sg-i"><span class="sg-ic">${i.ic}</span><div>${i.t}</div></div>`).join("")}</div>
    ${canalesBarras(l.v, r.mins, r.hoy, r.cfg, "Canales de este lote")}
    <div class="sg-ka"><b>🏬 Canales (hoja Sku):</b> <span class="small muted">${h(canalTxt(r.sku, r.mins))}</span>
      ${puede("administrador") ? `<button class="btn sm" id="sgCan">✎ Cambiar canales</button>` : ""}</div>
    <div class="modal-actions"><button class="btn" data-x>Cerrar</button><button class="btn" id="sgCopiar">📋 Copiar</button>${typeof modalMarcar === "function" && l.mods.length ? `<button class="btn primary" id="sgMarcar">🚚 Marcar consumo</button>` : ""}</div>`);
  $("#sgCopiar", c).onclick = async () => { try { await navigator.clipboard.writeText(rotSugTexto(r, l)); toast("Sugerencia copiada: pégala en WhatsApp", "ok", 2500); } catch (e) { toast("No se pudo copiar.", "bad"); } };
  const mk = $("#sgMarcar", c); if (mk) mk.onclick = () => { const it = l.items.slice().sort((a, b) => (a.esOp - b.esOp) || cmpMod(a, b))[0]; cerrarModal(true); modalMarcar(r.sku, it.m, l.v); };
  const cn = $("#sgCan", c);
  if (cn) cn.onclick = () => { cerrarModal(true); modalCanales(r.sku, () => { if (alCambiarKA) alCambiarKA(); }); };
}
VISTAS.rotacion = async (el, p, vigente) => {
  const [, , d0] = await Promise.all([cargarCat(), cargarInv().catch(() => null), api("webRotacion")]);
  if (!vigente()) return;
  let d = d0, editando = "", verCand = 10;
  if (d.canales) { S.skuCan = d.canales; S._skuCanT = Date.now(); ls.setJ("skuCanales", S.skuCan); }
  const puedeEd = puede("validador");
  const abiertas = new Set(ls.getJ("rotAbiertas", []));
  const guardarAb = () => ls.setJ("rotAbiertas", [...abiertas]);
  const armar = () => d.lista.map(x => rotArmar(x, d)).sort((a, b) => ROT_NIV[a.nivel] - ROT_NIV[b.nivel] || ((a.primero ? a.primero.d : 1e6) - (b.primero ? b.primero.d : 1e6)));
  el.innerHTML = cab("🐢 Seguimiento de rotación", "Los productos que no están saliendo (p. ej. bloqueados en SAP). Toca una tarjeta para abrirla: cuánto hay, cuándo vence, por qué canal puede salir y hasta cuándo, cuánto sobraría al ritmo de la bodega y una sugerencia por lote (💡). No cuenta lo bloqueado por PNC frescura. La proyección mide solo lo que sale de la bodega (sin KA ni PK), con la foto diaria del WMS. «Compartir» arma la imagen para WhatsApp.",
      `<button class="btn sm" id="rotTog">Abrir todas</button><button class="btn primary" id="rotTodo">📤 Compartir todos</button>`) +
    (puedeEd ? `<div class="card rtc-add"><div class="rtc-add-f">${campoAuto("rotQ", "Agregar producto: nombre o SKU (ej: aguila light 269)")}</div></div>` : "") +
    `<div id="rotRes"></div><details class="card rtc-cand" id="rotCand"><summary></summary><div id="rotCandL"></div></details><div id="rotL" class="rtc-lista"></div>`;
  // Candidatos: con existencias, fuera de la lista y que conviene vigilar (primero lo que sobraría según la proyección)
  const candidatos = () => {
    const ya = new Set(d.lista.map(x => x.sku)), skus = [...new Set((S.inv || []).filter(i => i.fis && i.s && !esPncFrescura(i)).map(i => i.s))].filter(k => !ya.has(k));
    return skus.map(k => rotArmar({ sku: k, ajustes: {}, entradas: [], hist: [] }, d)).map(r => {
      const pr = r.proy, l = r.primero, mot = [];
      if (pr && pr.sobra > 0) mot.push(`sobrarían ${fm(pr.sobra)}`);
      if (pr && pr.r === 0 && r.bodega > 0) mot.push("la bodega no lo saca");
      if (l && l.d >= 0 && l.d <= 60 && l.cajas >= (r.cpe || 1)) mot.push(l.d <= ROT_CARPA ? `carpa: vence en ${l.d} días` : `vence en ${l.d} días`);
      if (l && l.d >= 0 && l.d > ROT_CARPA && l.canales.filter(k => k.abierto).every(k => k.k === "T2") && l.canales.some(k => k.abierto)) mot.push("solo le queda T2");
      if (l && l.d < 0) mot.push("tiene vencido");
      return Object.assign(r, { mot, puntos: (pr ? pr.sobra : 0) + (pr && pr.r === 0 ? r.bodega * 0.5 : 0) + (l && l.d <= 60 ? Math.max(0, 60 - l.d) * 10 : 0) });
    }).filter(r => r.mot.length && r.total > 0).sort((a, b) => b.puntos - a.puntos || ROT_NIV[a.nivel] - ROT_NIV[b.nivel]);
  };
  const pintarCand = () => {
    const cs = candidatos(), box = $("#rotCand", el);
    box.classList.toggle("hidden", !puedeEd || !cs.length);
    if (!cs.length) return;
    $("summary", box).innerHTML = `💡 <b>Candidatos para vigilar</b> <span class="sec-n">${cs.length}</span> <span class="small muted">productos que podrían quedarse sin salir</span>`;
    const em = r => String(r.emp || "cajas").toLowerCase();
    $("#rotCandL", el).innerHTML = `<div class="small muted rtc-cand-a">Según la proyección (lo que sale de la bodega, saliendo por FEFO hasta que cierre su último canal), los que vencen pronto, los que solo pueden salir por T2 y los que la bodega no está sacando. Toca «＋ Vigilar» para agregarlo.${d.ritmos && Object.values(d.ritmos.skus || {}).some(k => k.hd >= 7) ? "" : " <b>Ojo:</b> mientras no haya 7 días de foto de la bodega, la proyección no se calcula y los candidatos salen solo por fecha."}</div>
      <div class="rtc-cand-l">${cs.slice(0, verCand).map(r => { const l = r.primero, pr = r.proy;
        return `<div class="rtc-cand-i"><span class="rtc-cand-s">${ROT_SEM[r.nivel]}</span><div class="rtc-cand-d"><b>${h(r.prod)}</b> <span class="small muted">SKU ${h(r.sku)}</span>
          <div class="small">${fm(r.total)} ${h(em(r))}${r.totEst ? ` · ${fm(r.totEst)} est.` : ""}${l ? ` · vence primero ${h(rotDmy(l.v))} (${l.d < 0 ? "vencido" : l.d + " d"})` : ""}</div>
          <div class="small">${pr ? (pr.r > 0 ? `Bodega saca ~${rotNum(pr.r)}/día` : "La bodega no lo saca") : "Sin ritmo todavía"}</div>
          <div class="rtc-cand-m">${r.mot.map(m => `<span>${h(m)}</span>`).join("")}</div></div>
          <button class="btn sm primary" data-vig="${h(r.sku)}">＋ Vigilar</button></div>`; }).join("")}</div>
      ${cs.length > verCand ? `<button class="btn sm" id="rotCandMas">Ver ${Math.min(10, cs.length - verCand)} más</button>` : ""}`;
  };
  $("#rotCand", el).open = !d.lista.length;
  $("#rotCand", el).onclick = async e => {
    if (e.target.closest("#rotCandMas")) { verCand += 10; pintarCand(); return; }
    const b = e.target.closest("[data-vig]"); if (!b) return;
    ocupado(b, true, "…");
    try { d = await api("webRotacionAgregar", b.dataset.vig); abiertas.add(b.dataset.vig); guardarAb(); toast("Agregado al seguimiento", "ok", 2000); pintar(); }
    catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
  };
  let rsAct = [];
  const pintar = () => {
    pintarCand();
    const rs = rsAct = armar(), n = { mal: 0, warn: 0, ok: 0 };
    rs.forEach(r => n[r.nivel]++);
    const sob = rs.reduce((a, r) => a + (r.proy ? r.proy.sobra : 0), 0);
    $("#rotRes", el).innerHTML = rs.length ? `<div class="rtc-resumen"><span><b>${rs.length}</b> ${rs.length === 1 ? "producto vigilado" : "productos vigilados"}</span><span>🔴 <b>${n.mal}</b> urgentes</span><span>🟠 <b>${n.warn}</b> en atención</span><span>🟢 <b>${n.ok}</b> a tiempo</span>${sob ? `<span>📉 sobrarían <b>${fm(sob)}</b> cajas en total</span>` : ""}</div>` : "";
    $("#rotTodo", el).disabled = !rs.length;
    $("#rotTog", el).classList.toggle("hidden", !rs.length);
    $("#rotTog", el).textContent = rs.length && rs.every(r => abiertas.has(r.sku)) ? "Cerrar todas" : "Abrir todas";
    $("#rotL", el).innerHTML = rs.length ? rs.map(r => { const ab = abiertas.has(r.sku) || editando === r.sku;
      return `<div class="rtc-item">
        ${ab ? `<div class="rtc-bar">${editando === r.sku ? `<button class="btn primary sm" data-r="guardar" data-s="${h(r.sku)}">Guardar</button><button class="btn sm" data-r="cancelar">Cancelar</button><span class="small muted">Cantidad vacía = la del WMS</span>`
          : `<button class="btn sm primary" data-r="compartir" data-s="${h(r.sku)}">📤 Compartir</button>${puedeEd ? `<button class="btn sm" data-r="editar" data-s="${h(r.sku)}">✎ Editar</button><button class="btn sm del" data-r="quitar" data-s="${h(r.sku)}" title="Quitar de la lista">${ICO_DEL}</button>` : ""}`}</div>` : ""}
        ${rotHoja(r, { ed: editando === r.sku, abierta: ab })}</div>`; }).join("")
      : vacio(puedeEd ? "Todavía no hay productos en la lista. Escribe arriba el nombre o el SKU del producto que no está saliendo, o escoge uno de los candidatos." : "Todavía no hay productos en la lista.", "🐢");
  };
  if (puedeEd) {
    autoSku($("#rotQ", el), async c => {
      const inp = $("#rotQ", el);
      if (d.lista.some(x => x.sku === c.sku)) { toast(`${c.sku} ya está en la lista.`, "warn"); inp.value = ""; return; }
      try { d = await api("webRotacionAgregar", c.sku); abiertas.add(c.sku); guardarAb(); toast(`${c.sku} · ${c.prod} agregado`, "ok", 2500); inp.value = ""; pintar(); }
      catch (er) { toast(er.message, "bad", 6000); }
    }, { max: 20 });
  }
  const nombreImg = r => `Rotacion_${r.sku}_${String(r.prod).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40)}_${d.hoy.replace(/-/g, "")}.png`;
  const compartir = async (rs, b, conResumen) => {
    ocupado(b, true, "ARMANDO…");
    try {
      const htmls = (conResumen ? [rotResumen(rs, d.hoy)] : []).concat(rs.map(r => rotHoja(r, { img: true })));
      const nombres = (conResumen ? [`Rotacion_resumen_${d.hoy.replace(/-/g, "")}.png`] : []).concat(rs.map(nombreImg));
      const files = await rotImagenes(htmls, nombres);
      const txt = rs.length === 1 ? `${rs[0].prod} (SKU ${rs[0].sku}): ${rs[0].estado}` : `Productos con baja rotación · ${rotDmy(d.hoy)}`;
      const r = await rotCompartir(files, txt);
      if (r === "descargado") toast(files.length === 1 ? "Imagen descargada: adjúntala en WhatsApp" : `${files.length} imágenes descargadas: adjúntalas en WhatsApp`, "ok", 5000);
    } catch (er) { toast(er.message || "No se pudo armar la imagen.", "bad", 6000); }
    ocupado(b, false);
  };
  $("#rotTodo", el).onclick = e => { const rs = armar(); if (rs.length) compartir(rs, e.currentTarget, true); };
  $("#rotTog", el).onclick = () => { const todas = rsAct.every(r => abiertas.has(r.sku)); rsAct.forEach(r => todas ? abiertas.delete(r.sku) : abiertas.add(r.sku)); guardarAb(); pintar(); };
  const alternar = sku => { if (editando === sku) return; abiertas.has(sku) ? abiertas.delete(sku) : abiertas.add(sku); guardarAb(); pintar(); };
  $("#rotL", el).addEventListener("keydown", e => { const t = e.target.closest("[data-tog]"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); alternar(t.dataset.tog); } });
  $("#rotL", el).onclick = async e => {
    const sg = e.target.closest("[data-sug]");
    if (sg) { const sku = sg.closest("[data-sku]").dataset.sku, r = rsAct.find(x => x.sku === sku); if (r) rotModalSug(r, r.lotes[+sg.dataset.sug], pintar); return; }
    const tg = e.target.closest("[data-tog]"); if (tg) return alternar(tg.dataset.tog);
    const b = e.target.closest("[data-r]"); if (!b) return;
    const a = b.dataset.r, sku = b.dataset.s, r = sku && rsAct.find(x => x.sku === sku);
    if (a === "compartir" && r) return compartir([r], b, false);
    if (a === "editar") { editando = sku; pintar(); const t = $("#rotMot", el); if (t) t.focus(); return; }
    if (a === "cancelar") { editando = ""; pintar(); return; }
    if (a === "quitar" && r) {
      if (!(await confirmar("Quitar de la lista", `¿Quitar <b>${h(r.sku)} · ${h(r.prod)}</b> del seguimiento? Se borran el motivo, lo que se pide y los ajustes; el historial diario queda guardado por si lo vuelves a agregar.`, "Quitar", true))) return;
      try { d = await api("webRotacionQuitar", sku); abiertas.delete(sku); guardarAb(); toast("Quitado de la lista", "ok"); pintar(); } catch (er) { toast(er.message, "bad", 6000); }
      return;
    }
    if (a === "guardar" && r) {
      const lotes = {};
      $$(".rtc-in-c", el).forEach(i => { const v = String(i.value).trim(); if (v !== "" && isFinite(Number(v)) && Number(v) >= 0) lotes[i.dataset.lv] = { c: Math.round(Number(v)) }; });
      const datos = { motivo: ($("#rotMot", el) || {}).value || "", pedido: ($("#rotPed", el) || {}).value || "", ajustes: { lotes } };
      ocupado(b, true, "GUARDANDO…");
      try { d = await api("webRotacionGuardar", sku, datos); editando = ""; toast("Guardado", "ok", 2000); pintar(); }
      catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
    }
  };
  pintar();
};

// =====================================================================
// ¿POR QUÉ CANAL SALE? El usuario escoge el producto y escribe una fecha de vencimiento: Frecs dice por qué canales
// puede salir (días mínimos de la hoja Sku), si ya es hora de carpa y dónde está ese lote en la bodega.
// En los módulos de fila (A, B, C, D1–D13 y D26–D42), con varios lotes en el mismo módulo, mira la fecha de ingreso
// (carga en el WMS): lo que entró después queda adelante y tapa lo de atrás. Avisa si el lote buscado está tapado
// por una fecha más larga del mismo producto (daña FEFO). En B10, B37 y C8, que pueden tener productos distintos,
// avisa también si lo tapa otro producto. En los demás módulos solo da la información del producto buscado.
// =====================================================================
const MOD_FILA = m => { const x = /^([A-Z]+)(\d+)$/.exec(String(m || "").toUpperCase()); if (!x) return false; const n = +x[2];
  return x[1] === "A" || x[1] === "B" || x[1] === "C" || (x[1] === "D" && ((n >= 1 && n <= 13) || (n >= 26 && n <= 42))); };
const MOD_MIXTOS = new Set(["B10", "B37", "C8"]);
function tapadoEn(lote) {
  const m = String(lote.m).toUpperCase();
  if (!MOD_FILA(m)) return null;
  const otros = (S.inv || []).filter(i => i.fis && String(i.m).toUpperCase() === m && i !== lote && !(i.s === lote.s && i.v === lote.v && i.carga === lote.carga));
  if (!otros.length) return { solo: true };
  const despues = otros.filter(i => i.carga && lote.carga && i.carga > lote.carga);
  const mismos = despues.filter(i => i.s === lote.s && i.v && lote.v && tV(i.v) > tV(lote.v));
  const ajenos = MOD_MIXTOS.has(m) ? despues.filter(i => i.s !== lote.s) : [];
  const antes = otros.filter(i => i.carga && lote.carga && i.carga < lote.carga && (i.s === lote.s || MOD_MIXTOS.has(m)));
  return { mismos, ajenos, adelante: !despues.filter(i => i.s === lote.s || MOD_MIXTOS.has(m)).length, antes };
}
// ---------- Auditoría bodega ----------
// Por zona (A, B, C…), módulo por módulo en orden (B1, B2… B10). El aplicativo tiene la fecha de la parte de ATRÁS
// del módulo (por donde se actualiza: la fecha corta). El rotador pasa por el FRENTE y anota la fecha que ve ahí.
// Si al frente hay una fecha más larga, la línea está TAPANDO la fecha corta de atrás (riesgo FEFO).
// Lo del aplicativo se puede corregir y se puede agregar otra referencia si al frente hay otro producto.
// Se guarda sola en el servidor (y en el equipo si no hay internet) para seguirla después.
const AUD_DIAS_CRIT = 30;
const audZona = m => { const x = /^([A-Z]+)(\d+)$/.exec(String(m || "").toUpperCase()); return x ? x[1] : ""; };
const audNum = m => { const x = /(\d+)$/.exec(String(m || "")); return x ? +x[1] : 0; };
const audKey = () => Math.random().toString(36).slice(2, 9);
// Auditoría «como un turno»: zona GENERAL = la auditoría abarca los módulos (A, B, C…) que se vayan escogiendo
const audZonas = a => [...new Set((a.lineas || []).map(l => audZona(l.m)).filter(Boolean))].sort(ordenMod);
const audNombre = a => a.zona === "GENERAL" ? `Auditoría del ${fechaCorta(a.creada_en || audAhora())}` : `Zona ${a.zona}${a.rango ? ` (${a.rango})` : ""}`;
const audPorZona = a => audZonas(a).map(z => Object.assign({}, a, { zona: z, rango: "", lineas: a.lineas.filter(l => audZona(l.m) === z) }));
const audDmy = v => v ? rotDmy(v) : "—";
const audAhora = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };
const audDias = n => `${n} ${Math.abs(n) === 1 ? "día" : "días"}`;
// Cada módulo con su color (borde y nombre) para no confundir una tarjeta con la de al lado
const AUD_COL = ["#4c7cf0", "#a259e6", "#14a3a3", "#e8710a", "#d6336c", "#2f9e44"];
const audColor = m => AUD_COL[audNum(m) % AUD_COL.length];
// Estado de una línea: pend (sin revisar), ok (sin tapar), tapa (al frente fecha más larga), corta (al frente más corta),
// no (no está), extra (otra referencia al frente, no está en el aplicativo)
function audEstado(l) {
  if (l.no) return "no";
  if (!l.fv || l.conf === false) return "pend";
  if (l.extra) return "extra";
  if (!l.sv) return "ok";
  return l.fv > l.sv ? "tapa" : l.fv < l.sv ? "corta" : "ok";
}
const AUD_EST_TXT = { pend: "Sin revisar", ok: "Sin tapar", tapa: "Tapado", corta: "Al frente más corta", no: "No está", extra: "Otra referencia al frente" };
const audChip = l => { const e = audEstado(l); return e === "tapa" ? `Tapado +${audDias(rotDias(l.sv, l.fv))}` : AUD_EST_TXT[e]; };
// Arma las líneas de una zona: un renglón por módulo + SKU con la fecha más corta del aplicativo (la de atrás)
function audArmar(zona, desde, hasta) {
  const g = new Map();
  (S.inv || []).filter(i => i.fis && i.v && audZona(i.m) === zona).forEach(i => {
    const n = audNum(i.m); if ((desde && n < desde) || (hasta && n > hasta)) return;
    const m = String(i.m).toUpperCase(), k = `${m}|${i.s}`;
    // Clave fija por módulo + SKU: si dos personas abren la misma zona a la vez no se duplica
    const x = g.get(k) || { k: `${m}~${i.s}`.replace(/[^A-Z0-9~]/gi, ""), m, s: i.s, p: i.p, sv: i.v, fechas: [], se: 0, est: "", fv: "", no: false, extra: false, nota: "" };
    if (i.v < x.sv) x.sv = i.v;
    if (!x.fechas.includes(i.v)) x.fechas.push(i.v);
    x.se += Number(i.e) || 0; if (i.est && i.est !== "DISPONIBLE") x.est = i.est; g.set(k, x);
  });
  const l = [...g.values()];
  l.forEach(x => { x.se = Math.round(x.se * 100) / 100; x.fechas.sort(); x.sv0 = x.sv; });
  return l.sort((a, b) => ordenMod(a.m, b.m) || String(a.sv).localeCompare(String(b.sv)) || String(a.s).localeCompare(String(b.s)));
}
// Qué tan urgente es sacar la fecha de atrás de un módulo tapado: días para vencer y si todavía sale por T1
function audUrgencia(l) {
  const hoy = trjHoy(), d = rotDias(hoy, l.sv), mins = canalMins(l.s), t1 = mins.T1;
  const limT1 = t1 !== null && t1 !== undefined ? trjMenos(l.sv, t1) : "", fT1 = limT1 ? rotDias(hoy, limT1) : null;
  let txt = `vence en ${audDias(d)}`, nivel = 0;
  if (d < 0) { txt = "ya venció"; nivel = 3; }
  else if (d <= AUD_DIAS_CRIT) { txt += " (carpa)"; nivel = 3; }
  else if (fT1 !== null && fT1 < 0) { txt += " · ya no sale por T1"; nivel = 2; }
  else if (fT1 !== null && fT1 <= 15) { txt += ` · T1 cierra en ${audDias(fT1)}`; nivel = 2; }
  return { d, txt, nivel };
}
// Análisis: resultado por línea y puntos críticos por módulo
function audAnalizar(a) {
  const hoy = trjHoy(), L = a.lineas || [], mods = [...new Set(L.map(l => l.m))].sort(ordenMod);
  const r = { mods: [], tot: L.length, rev: 0, ok: 0, tapa: 0, corta: 0, no: 0, extra: 0, pend: 0, editadas: 0, crit: [], difs: [], tapados: [] };
  mods.forEach(m => {
    const ls_ = L.filter(l => l.m === m), cr = [];
    ls_.forEach(l => {
      const e = audEstado(l); r[e]++; if (e !== "pend") r.rev++;
      if (!l.extra && l.sv !== l.sv0) r.editadas++;
      if (e !== "ok" && e !== "pend") r.difs.push({ l, e, dd: e === "tapa" || e === "corta" ? rotDias(l.sv, l.fv) : null });
      if (e === "tapa") {
        const u = audUrgencia(l); r.tapados.push({ l, u, dd: rotDias(l.sv, l.fv) });
        cr.push({ t: u.nivel >= 2 ? "venc" : "tapa", txt: `Tapado: atrás ${audDmy(l.sv)} (aplicativo), al frente ${audDmy(l.fv)} · +${audDias(rotDias(l.sv, l.fv))} · la de atrás ${u.txt} (${trjMay(l.p)})` });
      }
      if (e === "corta") cr.push({ t: "corta", txt: `Al frente hay una fecha más corta (${audDmy(l.fv)}) que la del aplicativo (${audDmy(l.sv)}): revisar la actualización (${trjMay(l.p)})` });
      const fv = l.no ? "" : l.fv;
      if (fv && rotDias(hoy, fv) < 0) cr.push({ t: "venc", txt: `Al frente hay producto vencido: ${trjMay(l.p)} venció el ${audDmy(fv)}` });
      else if (fv && rotDias(hoy, fv) <= AUD_DIAS_CRIT) cr.push({ t: "corta", txt: `Al frente, fecha corta: ${trjMay(l.p)} vence el ${audDmy(fv)} (${audDias(rotDias(hoy, fv))}): carpa` });
    });
    // El aplicativo tiene varias fechas en el módulo
    const fechas = [...new Set(ls_.filter(l => !l.extra).flatMap(l => l.fechas || [l.sv]).filter(Boolean))].sort();
    const skus = [...new Set(ls_.filter(l => !l.no).map(l => l.s))];
    if (fechas.length > 1) cr.push({ t: "varias", txt: `El aplicativo tiene ${fechas.length} fechas en el módulo: ${fechas.map(audDmy).join(", ")}${skus.length > 1 ? ` (${skus.length} referencias${MOD_MIXTOS.has(m) ? ", módulo mixto" : ""})` : ""}` });
    const pend = ls_.filter(l => audEstado(l) === "pend").length;
    r.mods.push({ m, n: ls_.length, pend, cr });
    cr.forEach(c => r.crit.push(Object.assign({ m }, c)));
  });
  r.tapados.sort((x, y) => y.u.nivel - x.u.nivel || x.u.d - y.u.d);
  r.modsRev = r.mods.filter(x => !x.pend).length;
  r.modsTap = new Set(r.tapados.map(x => x.l.m)).size;
  r.pct = r.rev ? Math.round(r.ok / r.rev * 100) : 0;
  return r;
}
// Resultado para el informe: ✓ bien / ✗ corregir (FEFO o separar productos) / ⚠ no está / … sin revisar
function audRes(l) {
  const e = audEstado(l);
  if (e === "ok") return { e, ic: "✓", txt: "Bien · misma fecha", cumple: true };
  if (e === "corta") return { e, ic: "✓", txt: "Bien · al frente más corta", cumple: true };
  if (e === "tapa") return { e, ic: "✗", txt: `Corregir FEFO (+${audDias(rotDias(l.sv, l.fv))})`, cumple: false };
  if (e === "extra") return { e, ic: "✗", txt: "Separar productos", cumple: false };
  if (e === "no") return { e, ic: "⚠", txt: "No está en el módulo", cumple: null };
  return { e, ic: "…", txt: "Sin revisar", cumple: null };
}
// Estadísticas de una auditoría (o de varias juntas)
function audStats(lineas) {
  const L = lineas || [], r = { tot: L.length, rev: 0, cumplen: 0, noCumplen: 0, fefo: 0, separar: 0, no: 0, pend: 0, misma: 0, corta: 0, mods: 0, modsMal: 0 };
  L.forEach(l => { const x = audRes(l); if (x.e !== "pend") r.rev++; if (x.cumple === true) r.cumplen++; if (x.cumple === false) r.noCumplen++;
    if (x.e === "tapa") r.fefo++; if (x.e === "extra") r.separar++; if (x.e === "no") r.no++; if (x.e === "pend") r.pend++; if (x.e === "ok") r.misma++; if (x.e === "corta") r.corta++; });
  const mods = [...new Set(L.map(l => l.m))]; r.mods = mods.length;
  r.modsMal = mods.filter(m => L.some(l => l.m === m && audRes(l).cumple === false)).length;
  r.pct = r.cumplen + r.noCumplen ? Math.round(r.cumplen / (r.cumplen + r.noCumplen) * 100) : 0;
  return r;
}
const audOrden = L => (L || []).slice().sort((x, y) => ordenMod(x.m, y.m) || (x.extra ? 1 : 0) - (y.extra ? 1 : 0) || String(x.sv || "").localeCompare(String(y.sv || "")) || String(x.s).localeCompare(String(y.s)));
const audAuditores = a => { const n = [...new Set((a.lineas || []).filter(l => l.por && audEstado(l) !== "pend").map(l => l.por))]; return n.length ? n : [a.creada_por].filter(Boolean); };
function audTexto(a) {
  const s = audStats(a.lineas), f = [];
  f.push(`🧾 AUDITORÍA BODEGA · ZONA ${a.zona}${a.rango ? ` (${a.rango})` : ""}`);
  f.push(`${fechaCorta(a.creada_en || audAhora())} · Auditó: ${audAuditores(a).join(", ")}${a.estado === "CERRADA" ? (a.cancelada ? " · cancelada" : " · cerrada") : ""}`);
  f.push("");
  audOrden(a.lineas).forEach(l => { const x = audRes(l); f.push(`${x.ic} ${l.m} · ${l.s} ${trjMay(l.p)} · atrás ${audDmy(l.sv)} · frente ${l.no ? "no está" : audDmy(l.fv)} · ${x.txt}${l.nota ? ` · ${l.nota}` : ""}`); });
  f.push("", `📊 Revisadas ${s.rev}/${s.tot} · ✓ Cumplen ${s.cumplen} · ✗ No cumplen ${s.noCumplen} (corregir FEFO ${s.fefo}, separar productos ${s.separar}) · No está ${s.no} · Sin revisar ${s.pend} · Cumplimiento ${s.pct}%`);
  return f.join("\n");
}
function audStatsHtml(s) {
  const k = (n, t, cls) => `<div class="aud-k ${cls || ""}"><b>${n}</b><span>${t}</span></div>`;
  return `<div class="aud-ks">${k(`${s.rev}/${s.tot}`, "revisadas")}${k(s.cumplen, "✓ cumplen", "ok")}${k(s.noCumplen, "✗ no cumplen", s.noCumplen ? "mal" : "")}${k(s.fefo, "corregir FEFO", s.fefo ? "mal" : "")}${k(s.separar, "separar productos", s.separar ? "warn" : "")}${k(s.no, "no está", s.no ? "warn" : "")}${k(s.pend, "sin revisar")}${k(`${s.pct}%`, "cumplimiento", s.pct >= 90 ? "ok" : s.pct >= 70 ? "warn" : "mal")}</div>
    <p class="small">${s.mods} módulos auditados · ${s.modsMal} con algo por corregir · ${s.misma} con la misma fecha adelante y atrás · ${s.corta} con la de adelante más corta.</p>`;
}
// Informe (en pantalla y como imagen para WhatsApp): tabla en orden ascendente y estadísticas al final
function audInformeHtml(a, img) {
  const s = audStats(a.lineas);
  return `<div class="${img ? "rtc-hoja " : ""}aud-inf">
    <div class="aud-inf-cab"><div><b>🧾 Auditoría bodega · Zona ${h(a.zona)}${a.rango ? ` <small>(${h(a.rango)})</small>` : ""}</b>
      <div class="small">${h(fechaCorta(a.creada_en || audAhora()))} · Auditó: <b>${h(audAuditores(a).join(", "))}</b>${a.estado === "CERRADA" ? (a.cancelada ? ` · cancelada por ${h(a.cancelada_por || "")}` : ` · cerrada por ${h(a.cerrada_por || "")}`) : " · abierta"}</div>
      <div class="small aud-inf-ay">Atrás = fecha del aplicativo · Adelante = la que tiene el módulo al frente</div></div><span class="aud-logo">Frecs!</span></div>
    <div class="aud-tab-w"><table class="aud-tab"><thead><tr><th>Módulo</th><th>Producto</th><th>Atrás (aplicativo)</th><th>Adelante</th><th>Resultado</th></tr></thead><tbody>
      ${audOrden(a.lineas).map(l => { const x = audRes(l); return `<tr class="aud-t-${x.e}"><td><b>${h(l.m)}</b></td><td>${h(l.s)} · ${h(trjMay(l.p))}${l.nota ? `<div class="aud-nota">${h(l.nota)}</div>` : ""}</td><td><b>${l.extra ? "—" : audDmy(l.sv)}</b></td><td>${l.no ? "No está" : audDmy(l.fv)}</td><td><span class="aud-ic aud-ic-${x.cumple === true ? "si" : x.cumple === false ? "no" : "nd"}">${x.ic}</span> ${h(x.txt)}</td></tr>`; }).join("")}
    </tbody></table></div>
    <h4>📊 Estadísticas</h4>${audStatsHtml(s)}</div>`;
}
// Informe completo: todas las zonas escogidas en una sola tabla (orden ascendente) con las estadísticas al final
function audInformeGeneralHtml(auds, titulo, sub) {
  const L = auds.flatMap(a => a.lineas || []), T = audStats(L), quien = [...new Set(auds.flatMap(audAuditores))];
  return `<div class="aud-inf">
    <div class="aud-inf-cab"><div><b>🧾 ${h(titulo || "Informe completo de auditoría bodega")}</b>${sub ? `<div class="small">${sub}</div>` : ""}
      <div class="small">Módulos: <b>${h(auds.map(a => a.zona + (a.rango ? ` (${a.rango})` : "")).join(", ") || "—")}</b> · Auditaron: <b>${h(quien.join(", ") || "—")}</b></div>
      <div class="small aud-inf-ay">Atrás = fecha del aplicativo · Adelante = la que tiene el módulo al frente</div></div><span class="aud-logo">Frecs!</span></div>
    <div class="aud-tab-w"><table class="aud-tab"><thead><tr><th>Módulo</th><th>Producto</th><th>Atrás (aplicativo)</th><th>Adelante</th><th>Resultado</th></tr></thead><tbody>
      ${audOrden(L).map(l => { const x = audRes(l); return `<tr class="aud-t-${x.e}"><td><b>${h(l.m)}</b></td><td>${h(l.s)} · ${h(trjMay(l.p))}${l.nota ? `<div class="aud-nota">${h(l.nota)}</div>` : ""}</td><td><b>${l.extra ? "—" : audDmy(l.sv)}</b></td><td>${l.no ? "No está" : audDmy(l.fv)}</td><td><span class="aud-ic aud-ic-${x.cumple === true ? "si" : x.cumple === false ? "no" : "nd"}">${x.ic}</span> ${h(x.txt)}</td></tr>`; }).join("")}
    </tbody></table></div>
    <h4>📊 Estadísticas generales</h4>${audStatsHtml(T)}
    ${auds.length > 1 ? `<h4>Por módulo</h4><div class="aud-tab-w"><table class="aud-tab aud-tab-z"><thead><tr><th>Módulo</th><th>Revisadas</th><th>✓ Cumplen</th><th>Corregir FEFO</th><th>Separar</th><th>No está</th><th>Sin revisar</th><th>Cumplimiento</th></tr></thead><tbody>
      ${auds.map(a => { const z = audStats(a.lineas); return `<tr><td><b>${h(a.zona)}${a.rango ? ` (${h(a.rango)})` : ""}</b></td><td>${z.rev}/${z.tot}</td><td>${z.cumplen}</td><td>${z.fefo}</td><td>${z.separar}</td><td>${z.no}</td><td>${z.pend}</td><td><b>${z.pct}%</b></td></tr>`; }).join("")}
      <tr class="aud-tot"><td><b>TOTAL</b></td><td>${T.rev}/${T.tot}</td><td>${T.cumplen}</td><td>${T.fefo}</td><td>${T.separar}</td><td>${T.no}</td><td>${T.pend}</td><td><b>${T.pct}%</b></td></tr></tbody></table></div>` : ""}
  </div>`;
}
function audTextoGeneral(auds, titulo) {
  const L = auds.flatMap(a => a.lineas || []), T = audStats(L), f = [];
  f.push(`🧾 ${(titulo || "Informe completo · auditoría bodega").toUpperCase()}`);
  f.push(`Módulos: ${auds.map(a => a.zona + (a.rango ? ` (${a.rango})` : "")).join(", ")} · Auditaron: ${[...new Set(auds.flatMap(audAuditores))].join(", ")}`, "");
  audOrden(L).forEach(l => { const x = audRes(l); f.push(`${x.ic} ${l.m} · ${l.s} ${trjMay(l.p)} · atrás ${audDmy(l.sv)} · frente ${l.no ? "no está" : audDmy(l.fv)} · ${x.txt}`); });
  f.push("", `📊 Revisadas ${T.rev}/${T.tot} · ✓ Cumplen ${T.cumplen} · ✗ No cumplen ${T.noCumplen} (corregir FEFO ${T.fefo}, separar productos ${T.separar}) · No está ${T.no} · Sin revisar ${T.pend} · Cumplimiento ${T.pct}%`);
  return f.join("\n");
}
// PDF (una auditoría o el informe general de varias zonas): tabla por zona, estadísticas y quién auditó
async function audPdf(auds, general, titulo, nombreArch) {
  await trjCargarLibs();
  const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "letter", orientation: "portrait", compress: true });
  const W = 215.9, M = 10, H = 279.4, ancho = W - 2 * M, cols = [17, 72, 24, 22, 60.9], tit = ["Módulo", "Producto", "Atrás (aplic.)", "Adelante", "Resultado"];
  let y = M;
  const nueva = () => { pdf.addPage(); y = M; };
  const sitio = h_ => { if (y + h_ > H - 14) { nueva(); return true; } return false; };
  const corta = (t, w) => { t = String(t || ""); while (t.length > 1 && pdf.getTextWidth(t) > w - 2) t = t.slice(0, -2) + "…"; return t; };
  const cabTabla = () => { pdf.setFillColor(29, 63, 207); pdf.rect(M, y, ancho, 6.5, "F"); pdf.setTextColor(255); pdf.setFont("helvetica", "bold"); pdf.setFontSize(8.5);
    let x = M; tit.forEach((t, i) => { pdf.text(t, x + 1.5, y + 4.4); x += cols[i]; }); y += 6.5; pdf.setTextColor(20); };
  const icono = (tipo, x, yy) => {
    if (tipo === "si") { pdf.setDrawColor(26, 140, 80); pdf.setLineWidth(0.6); pdf.line(x, yy - 1.2, x + 1.2, yy); pdf.line(x + 1.2, yy, x + 3.2, yy - 2.8); }
    else if (tipo === "no") { pdf.setDrawColor(200, 40, 30); pdf.setLineWidth(0.6); pdf.line(x, yy - 2.8, x + 2.8, yy); pdf.line(x + 2.8, yy - 2.8, x, yy); }
    else { pdf.setFillColor(150, 150, 150); pdf.circle(x + 1.4, yy - 1.4, 0.8, "F"); }
  };
  const statsLinea = s => `Revisadas ${s.rev}/${s.tot}  ·  Cumplen ${s.cumplen}  ·  No cumplen ${s.noCumplen} (corregir FEFO ${s.fefo}, separar productos ${s.separar})  ·  No está ${s.no}  ·  Sin revisar ${s.pend}  ·  Cumplimiento ${s.pct}%`;
  // Portada / encabezado
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(15); pdf.setTextColor(20);
  pdf.text(titulo ? titulo : general ? "Informe general de auditoría bodega" : `Auditoría bodega · Zona ${auds[0].zona}${auds[0].rango ? ` (${auds[0].rango})` : ""}`, M, y + 5);
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(9); pdf.setTextColor(90);
  pdf.text(`Generado el ${new Date().toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" })} por ${S.usuario ? S.usuario.nombre : ""} · Frecs!`, M, y + 10);
  pdf.text("Atrás = fecha del aplicativo (parte trasera del módulo) · Adelante = la fecha que tiene el módulo al frente", M, y + 14);
  y += 19;
  if (general) { pdf.setTextColor(20); pdf.text(`Módulos: ${auds.map(a => a.zona + (a.rango ? ` (${a.rango})` : "")).join(", ")}`, M, y); y += 6; }
  auds.forEach(a => {
    const s = audStats(a.lineas);
    sitio(24);
    pdf.setFillColor(236, 239, 243); pdf.rect(M, y, ancho, 11, "F");
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(20);
    pdf.text(`Módulo ${a.zona}${a.rango ? ` (${a.rango})` : ""}`, M + 2, y + 4.6);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(8.5); pdf.setTextColor(60);
    pdf.text(corta(`${fechaCorta(a.creada_en || "")} · Auditó: ${audAuditores(a).join(", ")} · ${a.estado === "ABIERTA" ? "abierta" : a.cancelada ? "cancelada" : "cerrada"}`, ancho - 4), M + 2, y + 9);
    y += 13; cabTabla();
    pdf.setFontSize(8.5);
    audOrden(a.lineas).forEach((l, i) => {
      if (sitio(6)) cabTabla();
      const x0 = M, r = audRes(l), mal = r.cumple === false;
      if (mal) { pdf.setFillColor(253, 232, 230); pdf.rect(x0, y, ancho, 6, "F"); } else if (i % 2) { pdf.setFillColor(247, 248, 250); pdf.rect(x0, y, ancho, 6, "F"); }
      pdf.setTextColor(20); let x = x0;
      pdf.setFont("helvetica", "bold"); pdf.text(l.m, x + 1.5, y + 4.2); x += cols[0];
      pdf.setFont("helvetica", "normal"); pdf.text(corta(`${l.s} · ${trjMay(l.p)}${l.nota ? ` (${l.nota})` : ""}`, cols[1]), x + 1.5, y + 4.2); x += cols[1];
      pdf.setFont("helvetica", "bold"); pdf.text(l.extra ? "—" : audDmy(l.sv), x + 1.5, y + 4.2); x += cols[2];
      pdf.setFont("helvetica", "normal"); pdf.text(l.no ? "No está" : audDmy(l.fv), x + 1.5, y + 4.2); x += cols[3];
      icono(r.cumple === true ? "si" : r.cumple === false ? "no" : "nd", x + 1.5, y + 4.4);
      if (mal) pdf.setTextColor(170, 30, 20); pdf.text(corta(r.txt, cols[4] - 5), x + 6, y + 4.2); pdf.setTextColor(20);
      pdf.setDrawColor(225); pdf.setLineWidth(0.1); pdf.line(x0, y + 6, x0 + ancho, y + 6);
      y += 6;
    });
    sitio(12); y += 2;
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(8.5); pdf.setTextColor(20);
    pdf.splitTextToSize(statsLinea(s), ancho).forEach(t => { pdf.text(t, M, y + 3.5); y += 4.2; });
    y += 5;
  });
  // Resumen general por zona
  if (general && auds.length > 1) {
    const T = audStats(auds.flatMap(a => a.lineas || [])), c2 = [30, 22, 22, 26, 26, 20, 24, 25.9], t2 = ["Módulo", "Revisadas", "Cumplen", "Corregir FEFO", "Separar prod.", "No está", "Sin revisar", "Cumplimiento"];
    sitio(30 + auds.length * 6);
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(12); pdf.setTextColor(20); pdf.text("Resumen por módulo", M, y + 4); y += 7;
    const fila = (v, neg, fondo) => { if (fondo) { pdf.setFillColor(...fondo); pdf.rect(M, y, ancho, 6, "F"); } pdf.setFont("helvetica", neg ? "bold" : "normal"); pdf.setFontSize(8.5); let x = M; v.forEach((t, i) => { pdf.text(String(t), x + 1.5, y + 4.2); x += c2[i]; }); y += 6; };
    pdf.setTextColor(255); fila(t2, true, [29, 63, 207]); pdf.setTextColor(20);
    auds.forEach((a, i) => { const s = audStats(a.lineas); fila([a.zona + (a.rango ? ` (${a.rango})` : ""), `${s.rev}/${s.tot}`, s.cumplen, s.fefo, s.separar, s.no, s.pend, `${s.pct}%`], false, i % 2 ? [247, 248, 250] : null); });
    fila(["TOTAL", `${T.rev}/${T.tot}`, T.cumplen, T.fefo, T.separar, T.no, T.pend, `${T.pct}%`], true, [236, 239, 243]);
    y += 3;
    const quien = [...new Set(auds.flatMap(audAuditores))];
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(9); pdf.text(`Auditaron: ${quien.join(", ")}`, M, y + 4);
  }
  const n = pdf.getNumberOfPages();
  for (let i = 1; i <= n; i++) { pdf.setPage(i); pdf.setFont("helvetica", "normal"); pdf.setFontSize(8); pdf.setTextColor(140); pdf.text(`Frecs! · Auditoría bodega · página ${i} de ${n}`, W - M, H - 6, { align: "right" }); }
  const nombre = nombreArch || (general ? `Auditoria_general_${trjHoy()}.pdf` : `Auditoria_${auds[0].zona}_${trjHoy()}.pdf`);
  return new File([pdf.output("blob")], nombre, { type: "application/pdf" });
}
VISTAS.auditoria = async (el, p, vigente) => {
  await Promise.all([cargarCat(), cargarInv()]);
  if (!vigente()) return;
  let lista = null, a = null, tGuardar = 0, guardando = false, estadoG = "", soloPend = false;
  // Varias personas en la misma auditoría: se mandan solo las líneas cambiadas y cada 12 s se traen las de los demás
  const sucio = new Set(), quitados = new Set();
  const abierta = () => a && a.estado === "ABIERTA";
  const marcar = l => { delete l._nuevo; l.por = S.usuario.nombre; l.en = audAhora(); sucio.add(l.k); };
  // Copia en el equipo con lo que falta por subir (por si se va el internet)
  const borrador = () => { if (a) ls.setJ("audBorrador", Object.assign({}, a, { _pend: [...sucio], _quit: [...quitados] })); };
  const bor = ls.getJ("audBorrador", null);
  const zonas = () => { const z = {}; (S.inv || []).filter(i => i.fis).forEach(i => { const k = audZona(i.m); if (k) (z[k] = z[k] || new Set()).add(String(i.m).toUpperCase()); }); return Object.keys(z).sort(ordenMod).map(k => ({ z: k, n: z[k].size })); };
  // ---- Inicio: auditoría en curso, crear una nueva (como iniciar turno) e historial
  let zAb = new Set();
  const inicio = async () => {
    a = null;
    el.innerHTML = `<div class="sec-h"><h2>🧾 Auditoría bodega</h2></div>
      <div id="audAb"></div>
      <div class="card aud-nueva"><button type="button" class="btn primary aud-crear" id="audCrear">＋ Crear auditoría</button>
        <p class="small muted">Como iniciar un turno: al crearla queda abierta y adentro escoges qué módulos auditar (A, B, C…). Frecs trae la fecha del aplicativo (la de <b>atrás</b>) y tú anotas la que tiene el módulo <b>adelante</b>. Otros pueden ayudar en la misma auditoría.</p></div>
      ${bor && (!bor.id || (bor._pend || []).length) && bor.estado === "ABIERTA" ? `<div class="card aud-bor"><b>📝 Cambios sin subir</b><p class="small muted">Quedaron guardados en este equipo porque no había internet.</p><button class="btn primary sm" id="audBor">Subirlos y seguir</button></div>` : ""}
      <div class="card"><h3>Historial</h3><div id="audL">${loader()}</div></div>`;
    $("#audCrear", el).onclick = () => crear();
    $("#audBor", el) && ($("#audBor", el).onclick = async () => {
      if (bor.id) { try { return abrirAud(await api("webAuditoria", bor.id)); } catch (e) {} }
      abrirAud(bor); (bor._pend || []).forEach(k => sucio.add(k)); guardar(true);
    });
    try { lista = await api("webAuditorias"); } catch (e) { if (vigente() && $("#audL", el)) $("#audL", el).innerHTML = `<div class="small muted">${e.red ? "Sin conexión: no se pudo traer el historial." : h(e.message)}</div>`; return; }
    if (!vigente() || !$("#audL", el)) return;
    pintarLista();
  };
  const enCurso = () => (lista || []).filter(x => x.estado === "ABIERTA" && !x.cancelada);
  const pintarLista = () => {
    if (!$("#audL", el)) return;
    const ab = enCurso(), abEl = $("#audAb", el);
    if (abEl) abEl.innerHTML = ab.map(x => { const rs = x.resumen || {};
      return `<div class="card aud-curso"><div><b>🟡 Auditoría en curso</b><div class="small">${h(audNombre(x))} · creada por ${h(x.creada_por)}${rs.tot ? ` · ${rs.rev}/${rs.tot} revisadas` : ""}${x.editada_por ? ` · última edición: ${h(x.editada_por)}` : ""}</div></div>
        <button type="button" class="btn primary" data-id="${x.id}">Continuar</button></div>`; }).join("");
    if (abEl) abEl.onclick = async e => { const b = e.target.closest("[data-id]"); if (!b) return; try { abrirAud(await api("webAuditoria", Number(b.dataset.id))); } catch (er) { toast(er.message, "bad", 5000); } };
    $("#audL", el).innerHTML = lista.length ? lista.map(x => { const rs = x.resumen || {};
      return `<div class="aud-it"><button type="button" class="aud-it-ab" data-id="${x.id}"><span class="aud-it-z">${x.zona === "GENERAL" ? "🧾" : h(x.zona)}</span><span class="aud-it-t"><b>${h(audNombre(x))} · ${x.cancelada ? "❌ cancelada" : x.estado === "ABIERTA" ? "🟡 abierta" : "✅ cerrada"}</b>
        <small>${h(fechaCorta(x.creada_en))} · ${h(x.creada_por)}${x.estado === "ABIERTA" && x.editada_por && x.editada_por !== x.creada_por ? ` · última edición: ${h(x.editada_por)}` : ""}${rs.tot ? ` · ${rs.rev}/${rs.tot} revisadas · ${rs.pct || 0}% cumplimiento · ${rs.tapa || 0} por corregir FEFO` : ""}</small></span></button>
        <button type="button" class="aud-it-del" data-del="${x.id}" title="Eliminar del historial" aria-label="Eliminar auditoría">🗑</button></div>`; }).join("")
      : `<div class="small muted">Todavía no hay auditorías.</div>`;
    $("#audL", el).onclick = async e => {
      const d = e.target.closest("[data-del]");
      if (d) {
        const x = lista.find(y => String(y.id) === d.dataset.del); if (!x) return;
        if (!(await confirmar("¿Eliminar esta auditoría?", `${audNombre(x)} (${x.creada_por}). Sale del historial y de los informes.${x.estado === "ABIERTA" && !x.cancelada ? " Como está abierta, también queda cancelada para todos." : ""}`, "Eliminar", true))) return;
        try { lista = await api("webAuditoriaEliminar", x.id); toast("Auditoría eliminada", "ok"); pintarLista(); }
        catch (er) { toast(er.red || er.tarde ? "Se necesita internet para eliminar." : er.message, "bad", 6000); }
        return;
      }
      const b = e.target.closest("[data-id]"); if (!b) return;
      try { const x = await api("webAuditoria", Number(b.dataset.id)); abrirAud(x, x.estado !== "ABIERTA"); } catch (er) { toast(er.message, "bad", 5000); }
    };
  };
  // Crear auditoría (como iniciar turno). Si ya hay una abierta, se ofrece seguir esa.
  const crear = async () => {
    const ab = enCurso()[0];
    if (ab) {
      const c = abrirModal(`<h3>Ya hay una auditoría abierta</h3><p class="muted">${h(audNombre(ab))}, creada por ${h(ab.creada_por)}${ab.resumen && ab.resumen.tot ? ` · lleva ${ab.resumen.rev}/${ab.resumen.tot} revisadas` : ""}. Lo normal es seguir esa (pueden trabajar varios a la vez).</p>
        <div class="modal-actions"><button class="btn" id="anNueva">Crear otra</button><button class="btn primary" id="anSeguir">Seguir la abierta</button></div>`);
      $("#anSeguir", c).onclick = () => { cerrarModal(true); api("webAuditoria", ab.id).then(x => abrirAud(x)).catch(er => toast(er.message, "bad")); };
      $("#anNueva", c).onclick = () => { cerrarModal(true); empezar(); };
      return;
    }
    if (!(await confirmar("¿Crear una auditoría?", "Queda abierta para ti y para quien quiera ayudar. Adentro escoges qué módulos auditar.", "Crear auditoría"))) return;
    empezar();
  };
  const empezar = () => {
    abrirAud({ id: null, zona: "GENERAL", rango: "", estado: "ABIERTA", lineas: [], creada_por: S.usuario.nombre, creada_en: audAhora() });
    guardar(true);
  };
  // ---- Guardar (solo, unos segundos después de cada cambio)
  const marcarG = t => { estadoG = t; const e = $("#audG", el); if (e) e.textContent = t; };
  const guardar = async ya => {
    if (!abierta()) return;
    borrador();
    clearTimeout(tGuardar);
    if (!ya) { marcarG("Guardando…"); tGuardar = setTimeout(() => guardar(true), 2500); return; }
    if (guardando) { tGuardar = setTimeout(() => guardar(true), 1500); return; }
    guardando = true;
    const st = audStats(a.lineas), resumen = { tot: st.tot, rev: st.rev, pct: st.pct, tapa: st.fefo, separar: st.separar, cumplen: st.cumplen, difs: st.noCumplen };
    const env = [...sucio], qu = [...quitados];
    try {
      if (!a.id) {
        const x = await api("webAuditoriaGuardar", 0, a.zona, a.rango || "", a.lineas.map(l => { const y = Object.assign({}, l); delete y._nuevo; return y; }), resumen, false);
        a.id = x.id; a.creada_en = x.creada_en || a.creada_en; a.ver = x.ver; sucio.clear(); quitados.clear();
      } else if (env.length || qu.length) {
        env.forEach(k => sucio.delete(k)); qu.forEach(k => quitados.delete(k));
        const x = await api("webAuditoriaLineas", a.id, a.lineas.filter(l => env.includes(l.k)), qu, resumen);
        fusionar(x);
      }
      borrador();
      marcarG(`✓ Guardado ${new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}`);
    } catch (e) {
      env.forEach(k => sucio.add(k)); qu.forEach(k => quitados.add(k));
      marcarG(e.red || e.tarde ? "📴 Sin internet: guardado en este equipo" : "⚠️ " + e.message);
      if (/ya está (cerrada|cancelada)|ya no está abierta/.test(e.message || "")) traer(true);
    }
    finally { guardando = false; }
  };
  // Mezcla lo del servidor (lo que hicieron los demás) con lo que esta persona aún no ha subido
  const firma = l => [l.k, l.m, l.s, l.sv, l.fv, l.no ? 1 : 0, l.nota || "", l.por || ""].join("|");
  const fusionar = x => {
    if (!x || !a) return;
    const antes = new Map(a.lineas.map(l => [l.k, l])), estAntes = a.estado;
    if (Array.isArray(x.lineas)) {
      const nuevas = x.lineas.filter(r => !quitados.has(r.k)).map(r => sucio.has(r.k) && antes.has(r.k) ? antes.get(r.k) : Object.assign({}, r, { _ed: antes.has(r.k) ? antes.get(r.k)._ed : false }));
      const est = new Set(nuevas.map(l => l.k));
      a.lineas.forEach(l => { if (sucio.has(l.k) && !est.has(l.k)) nuevas.push(l); });
      a.lineas = nuevas;
    }
    ["estado", "ver", "editada_por", "editada_en", "cerrada_por", "cancelada", "cancelada_por"].forEach(k => { if (x[k] !== undefined) a[k] = x[k]; });
    if (a.estado !== estAntes) { toast(a.cancelada ? `${a.cancelada_por || "Alguien"} canceló esta auditoría` : `${a.cerrada_por || "Alguien"} cerró esta auditoría`, "warn", 5000); ls.del("audBorrador"); return pintar(); }
    // Repinta solo los módulos que cambiaron (y no el que se está escribiendo)
    const cambio = new Set();
    a.lineas.forEach(l => { const o = antes.get(l.k); if (!o || firma(o) !== firma(l)) cambio.add(l.m); });
    antes.forEach((o, k) => { if (!a.lineas.some(l => l.k === k)) cambio.add(o.m); });
    if (!cambio.size) return;
    let todo = false;
    cambio.forEach(m => { if (!refMod(m)) todo = true; });
    if (todo) pintar(); else barra();
    const ult = $("#audU", el); if (ult) ult.innerHTML = ultTxt();
  };
  const traer = async forzar => {
    if (!a || !a.id || guardando || (!forzar && (sucio.size || quitados.size))) return;
    try { const x = await api("webAuditoria", a.id); if (a && a.id === x.id && !guardando && (forzar || x.ver !== a.ver)) fusionar(x); } catch (e) {}
  };
  clearInterval(S.audPoll);
  S.audPoll = setInterval(() => { if (!vigente()) return clearInterval(S.audPoll); if (abierta() && document.visibilityState === "visible") traer(); }, 12000);
  const ultTxt = () => a && a.editada_por ? `Última edición: <b>${h(a.editada_por)}</b>${a.editada_en ? ` · ${h(fechaCorta(a.editada_en))}` : ""}` : "";
  // ---- Pantalla de la auditoría
  // ---- Lista: una fila por producto. Izquierda: módulo, producto y fecha del aplicativo. Derecha: la fecha que tiene al frente.
  const resTxt = l => { const x = audRes(l); return x.e === "pend" ? "" : `${x.ic} ${x.txt}`; };
  const lineaHtml = (l, cerr, primera) => {
    const e = audEstado(l), ed = !l.extra && l.sv !== l.sv0, r = resTxt(l);
    return `<div class="aud-r aud-e-${e}" data-k="${l.k}">
      <div class="aud-r-mod"><b>${h(l.m)}</b>${primera && !cerr ? `<button type="button" class="aud-r-add" data-add="${h(l.m)}" title="Otro producto al frente de ${h(l.m)}" aria-label="Agregar otro producto en ${h(l.m)}">＋</button>` : ""}</div>
      <div class="aud-r-der">
        ${cerr ? `<div class="aud-r-v">${l.no ? "NO ESTÁ" : audDmy(l.fv)}</div>`
          : l.no ? `<div class="aud-r-v">NO ESTÁ</div>`
          : `<input type="date" data-f="fv" value="${h(l.fv || "")}" aria-label="Fecha al frente de ${h(l.m)}">${l.extra ? `<span></span>` : `<button type="button" class="aud-r-b" data-a="igual" title="Misma fecha del aplicativo">=</button>`}<button type="button" class="aud-r-b aud-r-ok ${l.fv && l.conf !== false ? "on" : ""}" data-a="ok" title="Listo: pasar a la siguiente" ${l.fv ? "" : "disabled"}>✓</button>`}
        ${cerr ? "" : `<button type="button" class="aud-r-b" data-a="mas" title="Más opciones" aria-label="Más opciones">⋯</button>`}
      </div>
      <div class="aud-r-prod">${h(l.s)} · ${h(trjMay(l.p || ""))}</div>
      <div class="aud-r-f">${l.extra ? `<span class="muted">No está en el aplicativo</span>` : `<span class="aud-r-atras">Atrás</span> <b>${audDmy(l.sv)}</b>${ed ? ` <span class="aud-ed">✎</span>` : ""}`}</div>
      <div class="aud-r-res">${r ? h(r) : ""}</div>
      ${l.nota ? `<div class="aud-r-nota">📝 ${h(l.nota)}</div>` : ""}
    </div>`;
  };
  const modHtml = (m, cerr, an) => {
    const ls_ = a.lineas.filter(l => l.m === m), x = an.mods.find(y => y.m === m) || { cr: [], pend: 0 };
    if (soloPend && !x.pend && !cerr) return "";
    return `<div class="aud-m ${x.pend ? "" : "aud-m-ok"}" data-m="${h(m)}">${ls_.map((l, i) => lineaHtml(l, cerr, i === 0)).join("")}</div>`;
  };
  // Más opciones de una fila: no está, corregir la fecha del aplicativo, nota, borrar lo anotado, quitar
  const opciones = l => {
    const c = abrirModal(`<h3>${h(l.m)} · ${h(l.s)} ${h(trjMay(l.p || ""))}</h3>
      <div class="aud-op">
        ${l.no ? `<button type="button" class="btn" data-o="si">↩ Sí está (deshacer «No está»)</button>` : l.extra ? "" : `<button type="button" class="btn" data-o="no">✗ No está en el módulo</button>`}
        ${l.fv || l.no ? `<button type="button" class="btn" data-o="borrar">🧹 Borrar lo anotado</button>` : ""}
        ${l.extra ? `<button type="button" class="btn aud-cancel" data-o="quitar">🗑 Quitar este producto</button>` : ""}
      </div>
      ${l.extra ? "" : `<label class="field"><span>Fecha del aplicativo (atrás) — corrígela si está mal</span><input type="date" id="aoSv" value="${h(l.sv || "")}"></label>${l.sv !== l.sv0 ? `<p class="small muted">Estaba ${audDmy(l.sv0)} en el aplicativo.</p>` : ""}`}
      <label class="field"><span>Nota (opcional)</span><input type="text" id="aoN" maxlength="120" value="${h(l.nota || "")}"></label>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="aoOk">Guardar</button></div>`);
    const listo = () => { marcar(l); cerrarModal(true); refrescar(l.k); guardar(); };
    $(".aud-op", c).onclick = async e => {
      const b = e.target.closest("[data-o]"); if (!b) return;
      const o = b.dataset.o;
      if (o === "no") { l.no = true; l.fv = ""; l.conf = true; return listo(); }
      if (o === "si") { l.no = false; return listo(); }
      if (o === "borrar") { l.no = false; l.fv = ""; return listo(); }
      if (o === "quitar") { cerrarModal(true); if (!(await confirmar("¿Quitar este producto?", "Se quita la línea que se agregó a mano.", "Quitar", true))) return; a.lineas = a.lineas.filter(x => x !== l); sucio.delete(l.k); quitados.add(l.k); pintar(); return guardar(); }
    };
    $("#aoOk", c).onclick = () => { const sv = $("#aoSv", c); if (sv && sv.value) l.sv = sv.value; l.nota = $("#aoN", c).value.trim(); listo(); };
  };
  const zonasTodas = () => [...new Set([...(zonas().map(x => x.z)), ...audZonas(a)])].sort(ordenMod);
  const zonaInfo = z => {
    const L = a.lineas.filter(l => audZona(l.m) === z), st = audStats(L), inv = (zonas().find(x => x.z === z) || {}).n || 0;
    return { L, st, n: L.length ? new Set(L.map(l => l.m)).size : inv, empezada: L.length > 0, completa: L.length > 0 && !st.pend };
  };
  const zonaCab = (z, cerr) => {
    const x = zonaInfo(z), ab = zAb.has(z);
    return `<button type="button" class="aud-zh" data-zt="${h(z)}" aria-expanded="${ab}"><b class="aud-zh-l">${h(z)}</b>
      <span class="aud-zh-t"><b>Módulo ${h(z)}</b><small>${x.n} ${x.n === 1 ? "posición" : "posiciones"}${x.empezada ? ` · ${x.st.rev} de ${x.st.tot} productos revisados${x.st.noCumplen ? ` · <span class="aud-mal">${x.st.noCumplen} por corregir</span>` : ""}` : cerr ? " · no se auditó" : " · sin empezar"}</small></span>
      <span class="aud-zh-e">${x.completa ? "✅" : x.empezada ? "🟡" : ""}</span><span class="aud-zh-f">${ab ? "▴" : "▾"}</span></button>`;
  };
  const zonaHtml = (z, cerr, an) => {
    const x = zonaInfo(z), ab = zAb.has(z);
    if (cerr && !x.empezada) return "";
    const mods = [...new Set(x.L.map(l => l.m))].sort(ordenMod);
    return `<div class="aud-zb ${x.completa ? "aud-zb-ok" : ""} ${ab ? "on" : ""}" data-zb="${h(z)}">${zonaCab(z, cerr)}
      ${ab ? `<div class="aud-zc"><div class="aud-cols"><span>MÓDULO · PRODUCTO · FECHA (APLICATIVO)</span><span>FECHA ADELANTE</span></div>
        <div class="aud-ms">${mods.map(m => modHtml(m, cerr, an)).join("") || `<div class="small muted">Sin producto en el aplicativo.</div>`}</div>
        ${cerr ? "" : `<button type="button" class="aud-add-mod" data-addmod="${h(z)}">＋ Posición que no aparece en ${h(z)}</button>`}</div>` : ""}</div>`;
  };
  const pintar = () => {
    const cerr = !abierta(), an = audAnalizar(a), y = window.scrollY;
    el.innerHTML = `<div class="sec-h aud-cab"><h2>🧾 ${h(audNombre(a))}</h2><button class="btn sm" id="audVolver">← Auditorías</button></div>
      <div class="aud-bar"><div class="aud-prog"><i style="width:${an.tot ? Math.round(an.rev / an.tot * 100) : 0}%"></i></div>
        <div class="aud-bar-t"><span>${barTxt(an)}</span><button type="button" class="aud-bar-tog" id="audTog" aria-expanded="${barAb}" title="${barAb ? "Menos" : "Más"}">${barAb ? "▴" : "▾"}</button></div>
        <div class="aud-bar-b"><button class="btn sm primary" id="audInf">📊 Informe</button>${cerr ? "" : `<button class="btn sm" id="audMod">＋ Añadir</button><button class="btn sm aud-cancel" id="audCan">🗑 Cancelar</button>`}</div>
        <div class="aud-bar-mas ${barAb ? "" : "hidden"}">
          <div class="small muted" id="audG">${cerr ? (a.cancelada ? `❌ Cancelada por ${h(a.cancelada_por || "")}` : `Cerrada por ${h(a.cerrada_por || "")}`) : h(estadoG)}</div>
          ${cerr ? "" : `<label class="check small"><input type="checkbox" id="audSP" ${soloPend ? "checked" : ""}> Solo posiciones sin revisar</label>
          <div class="aud-equipo small">👥 Otros pueden ayudar: que abran Auditoría bodega y toquen «Continuar». <span id="audU">${ultTxt()}</span></div>`}
        </div></div>
      ${cerr ? "" : `<p class="small muted aud-ay">Toca un módulo para abrirlo y auditar sus posiciones. Puedes hacer uno, varios o todos.</p>`}
      <div class="aud-zl">${zonasTodas().map(z => zonaHtml(z, cerr, an)).join("") || `<div class="small muted">No hay módulos.</div>`}</div>`;
    window.scrollTo(0, y);
  };
  // Abrir o cerrar un módulo (A, B…). La primera vez trae sus posiciones del aplicativo.
  const togZona = z => {
    if (zAb.has(z)) zAb.delete(z);
    else {
      zAb.add(z);
      if (abierta() && !a.lineas.some(l => audZona(l.m) === z)) {
        const nuevas = audArmar(z).filter(l => !a.lineas.some(x => x.k === l.k));
        if (!nuevas.length) toast(`El módulo ${z} no tiene producto en el aplicativo.`, "warn", 3500);
        nuevas.forEach(l => { l._nuevo = true; a.lineas.push(l); sucio.add(l.k); });
        if (nuevas.length) guardar();
      }
    }
    if (a.id) ls.setJ("audZAb_" + a.id, [...zAb]);
    const bloque = el.querySelector(`.aud-zb[data-zb="${CSS.escape(z)}"]`);
    if (bloque) { const t = document.createElement("div"); t.innerHTML = zonaHtml(z, !abierta(), audAnalizar(a)); const n = t.firstElementChild; if (n) { bloque.replaceWith(n); mejorarFechas(n); if (zAb.has(z)) n.scrollIntoView({ block: "start", behavior: "smooth" }); } } else pintar();
    barra();
  };
  const abrirAud = (x, verInf) => {
    a = x; a.lineas = (a.lineas || []).map(l => Object.assign({ k: audKey() }, l));
    sucio.clear(); quitados.clear();
    zAb = new Set(a.id ? ls.getJ("audZAb_" + a.id, []) : []);
    if (a.zona !== "GENERAL" && !zAb.size) audZonas(a).forEach(z => zAb.add(z));
    // Cambios de este equipo que no se alcanzaron a subir (sin internet): se recuperan y se suben
    const b = ls.getJ("audBorrador", null);
    if (b && a.id && b.id === a.id && a.estado === "ABIERTA" && ((b._pend || []).length || (b._quit || []).length)) {
      (b._pend || []).forEach(k => { const lb = (b.lineas || []).find(l => l.k === k); if (!lb) return; const i = a.lineas.findIndex(l => l.k === k); if (i >= 0) a.lineas[i] = lb; else a.lineas.push(lb); sucio.add(k); });
      (b._quit || []).forEach(k => { a.lineas = a.lineas.filter(l => l.k !== k); quitados.add(k); });
      if (sucio.size || quitados.size) setTimeout(() => guardar(true), 300);
    }
    estadoG = a.id ? "" : "Sin guardar todavía";
    pintar(); if (verInf) informe();
  };
  const linea = k => a.lineas.find(l => l.k === k);
  const sigFrente = k => setTimeout(() => {
    const ls_ = $$(".aud-r", el), i = ls_.findIndex(x => x.dataset.k === k);
    const sig = ls_.slice(i + 1).find(x => x.classList.contains("aud-e-pend"));
    const t = sig && sig.querySelector(".fecha-txt"); if (t) { t.scrollIntoView({ block: "center", behavior: "smooth" }); t.focus({ preventScroll: true }); }
  }, 60);
  // Repinta un módulo (para no perder el foco ni el scroll); false si no estaba en pantalla
  let repintando = false;
  const refMod = m => {
    if (repintando) return true;
    const card = el.querySelector(`.aud-m[data-m="${CSS.escape(m)}"]`);
    if (!card || !card.isConnected) return !zAb.has(audZona(m)) && zonasTodas().includes(audZona(m));
    // Si alguien está escribiendo en este módulo, se le devuelve el cursor (y lo que llevaba escrito) al mismo campo
    const act = document.activeElement, enCard = act && card.contains(act) && /INPUT|TEXTAREA/.test(act.tagName);
    const foco = enCard ? { k: (act.closest("[data-k]") || {}).dataset ? act.closest("[data-k]").dataset.k : "", sel: act.dataset.f ? `[data-f="${act.dataset.f}"]` : act.classList.contains("fecha-txt") ? ".fecha-txt" : "", v: act.value, i: act.selectionStart } : null;
    repintando = true;
    try {
      const t = document.createElement("div"); t.innerHTML = modHtml(m, !abierta(), audAnalizar(a));
      const nuevo = t.firstElementChild; if (nuevo) { card.replaceWith(nuevo); mejorarFechas(nuevo); } else card.remove();
      if (foco && foco.k && foco.sel && nuevo) {
        const f = nuevo.querySelector(`.aud-r[data-k="${foco.k}"] ${foco.sel}`);
        if (f) { if (f.value !== foco.v && foco.sel !== '[data-f="fv"]') f.value = foco.v; f.focus({ preventScroll: true }); try { f.setSelectionRange(foco.i, foco.i); } catch (e) {} }
      }
      return true;
    } catch (e) { return false; }
    finally { repintando = false; }
  };
  const refrescar = (k, todo) => {
    if (todo) return pintar();
    const l = linea(k); if (!l) return pintar();
    if (!refMod(l.m)) return pintar();
    barra();
  };
  let barAb = !!ls.getJ("audBarAb", false);
  const barTxt = an => { const st = audStats(a.lineas), zs = audZonas(a); return zs.length ? `Módulos ${zs.join(", ")} · <b>${st.rev}/${st.tot}</b> productos revisados${st.noCumplen ? ` · <b class="aud-mal">${st.noCumplen}</b> por corregir` : ""}` : "Escoge un módulo para empezar"; };
  const barra = () => {
    const an = audAnalizar(a);
    const bt = $(".aud-bar-t span", el), pr = $(".aud-prog i", el);
    if (bt) bt.innerHTML = barTxt(an);
    $$(".aud-zh", el).forEach(b => { const z = b.dataset.zt, x = zonaInfo(z), t = document.createElement("div"); t.innerHTML = zonaCab(z, !abierta()); const n = t.firstElementChild; b.replaceWith(n); const blq = n.closest(".aud-zb"); if (blq) blq.classList.toggle("aud-zb-ok", x.completa); });
    if (pr) pr.style.width = `${an.tot ? Math.round(an.rev / an.tot * 100) : 0}%`;
  };
  const agregar = m => {
    const c = abrirModal(`<h3>＋ Otra referencia al frente de ${h(m)}</h3><p class="small muted">Cuando al frente hay un producto que no está en el aplicativo (modularon o tapan con otra referencia).</p>
      <label class="field"><span>Producto (nombre o SKU)</span><input type="text" id="aaP" placeholder="Nombre o SKU"></label>
      <label class="field"><span>Fecha que ves al frente</span><input type="date" id="aaV"></label>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="aaOk">Agregar</button></div>`);
    let cat = null;
    autoSku($("#aaP", c), x => { cat = x; $("#aaP", c).value = `${x.sku} · ${trjMay(x.prod)}`; }, { max: 20 });
    setTimeout(() => $("#aaP", c).focus(), 60);
    $("#aaOk", c).onclick = () => {
      if (!cat) { toast("Escoge el producto de la lista.", "warn"); return; }
      const v = $("#aaV", c).value;
      if (!v) { toast("Escribe la fecha que ves al frente.", "warn"); return; }
      const nl = { k: audKey(), m, s: cat.sku, p: cat.prod, sv: "", fechas: [], se: null, sv0: "", est: "", fv: v, no: false, extra: true, nota: "" };
      nl.conf = true; a.lineas.push(nl); marcar(nl);
      cerrarModal(true); pintar(); guardar();
    };
  };
  const agregarModulo = zona => {
    const c = abrirModal(`<h3>＋ Posición que no aparece</h3><p class="small muted">Posiciones que en el aplicativo están vacías pero tienen producto.</p>
      <label class="field"><span>Posición</span><input type="text" id="amM" maxlength="8" autocapitalize="characters" placeholder="${h(zona || audZonas(a)[0] || "B")}15" value="${h(zona || "")}"></label>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="amOk">Seguir</button></div>`);
    setTimeout(() => $("#amM", c).focus(), 60);
    $("#amOk", c).onclick = () => {
      const m = $("#amM", c).value.toUpperCase().replace(/\s+/g, "");
      if (!/^[A-Z]+\d+$/.test(m)) { toast("Escribe la posición, por ejemplo B15.", "warn"); return; }
      zAb.add(audZona(m)); if (a.id) ls.setJ("audZAb_" + a.id, [...zAb]);
      cerrarModal(true); setTimeout(() => agregar(m), 120);
    };
  };
  const informe = () => {
    const c = abrirModal(`${audInformeGeneralHtml(audPorZona(a), audNombre(a), `${a.estado === "ABIERTA" ? "Abierta" : a.cancelada ? "Cancelada" : "Cerrada"} · creada por ${h(a.creada_por || "")}`)}
      <div class="modal-actions"><button class="btn" data-x>Cerrar</button><button class="btn" id="aiCop">📋 Copiar texto</button><button class="btn" id="aiImg">📤 Imagen</button><button class="btn" id="aiPdf">📄 PDF</button>${abierta() ? `<button class="btn primary" id="aiFin">✅ Cerrar auditoría</button>` : ""}</div>`, { wide: true });
    $("#aiCop", c).onclick = async () => { try { await navigator.clipboard.writeText(audTextoGeneral(audPorZona(a), audNombre(a))); toast("Informe copiado: pégalo en WhatsApp", "ok", 2500); } catch (e) { toast("No se pudo copiar.", "bad"); } };
    $("#aiImg", c).onclick = async () => {
      const b = $("#aiImg", c); ocupado(b, true);
      try { const f = await rotImagenes([audInformeGeneralHtml(audPorZona(a), audNombre(a)).replace('class="aud-inf"', 'class="rtc-hoja aud-inf"')], [`Auditoria_${trjHoy()}.png`]); ocupado(b, false); const r = await rotCompartir(f, `Auditoría bodega`); if (r === "descargado") toast("Imagen descargada", "ok"); }
      catch (e) { ocupado(b, false); toast(e.message || "No se pudo crear la imagen.", "bad"); }
    };
    $("#aiPdf", c).onclick = async () => {
      const b = $("#aiPdf", c); ocupado(b, true);
      try { const f = await audPdf(audPorZona(a), true, `Informe de auditoría bodega · ${audNombre(a)}`, `Auditoria_${trjHoy()}.pdf`); ocupado(b, false); const r = await rotCompartir([f], `Auditoría bodega`); if (r === "descargado") toast("PDF descargado", "ok"); }
      catch (e) { ocupado(b, false); toast(e.message || "No se pudo crear el PDF.", "bad"); }
    };
    const fin = $("#aiFin", c);
    if (fin) fin.onclick = async () => {
      const an = audAnalizar(a);
      if (an.pend) { cerrarModal(true); if (!(await confirmar("¿Cerrar la auditoría?", `Quedan ${an.pend} ${an.pend === 1 ? "línea" : "líneas"} sin revisar. Después de cerrarla ya no se puede editar.`, "Cerrar igual"))) return; }
      else { cerrarModal(true); if (!(await confirmar("¿Cerrar la auditoría?", "Después de cerrarla ya no se puede editar; el informe queda guardado.", "Cerrar auditoría"))) return; }
      try {
        await guardar(true);
        if (!a.id || sucio.size || quitados.size) throw new Error("No se pudieron subir los últimos cambios. Revisa la conexión e inténtalo otra vez.");
        const st = audStats(a.lineas);
        const x = await api("webAuditoriaEstado", a.id, "cerrar", { tot: st.tot, rev: st.rev, pct: st.pct, tapa: st.fefo, separar: st.separar, cumplen: st.cumplen, difs: st.noCumplen });
        ["estado", "ver", "cerrada_por"].forEach(k => a[k] = x[k]); ls.del("audBorrador");
        toast("Auditoría cerrada", "ok"); pintar(); informe();
      } catch (e) { toast(e.red || e.tarde ? "Se necesita internet para cerrar la auditoría." : e.message, "bad", 6000); }
    };
  };
  // ---- Eventos
  el.onclick = async e => {
    if (!a) return;
    if (e.target.id === "audVolver") { clearTimeout(tGuardar); if (abierta() && (sucio.size || quitados.size)) guardar(true); return inicio(); }
    if (e.target.id === "audInf") return informe();
    if (e.target.closest && e.target.closest("#audTog")) {
      barAb = !barAb; ls.setJ("audBarAb", barAb);
      const m = $(".aud-bar-mas", el), t = $("#audTog", el); if (m) m.classList.toggle("hidden", !barAb); if (t) { t.textContent = barAb ? "▴" : "▾"; t.setAttribute("aria-expanded", barAb); }
      return;
    }
    if (e.target.id === "audMod") return agregarModulo();
    const zt = e.target.closest("[data-zt]"); if (zt) return togZona(zt.dataset.zt);
    const am = e.target.closest("[data-addmod]"); if (am) return agregarModulo(am.dataset.addmod);
    if (e.target.id === "audCan") {
      if (!(await confirmar("¿Cancelar esta auditoría?", "Deja de estar abierta para todos y queda en el historial como cancelada. No se puede deshacer.", "Cancelar auditoría", true))) return;
      if (!a.id) { ls.del("audBorrador"); toast("Auditoría cancelada", "ok"); return inicio(); }
      try { clearTimeout(tGuardar); await api("webAuditoriaEstado", a.id, "cancelar", null); ls.del("audBorrador"); toast("Auditoría cancelada", "ok"); inicio(); }
      catch (er) { toast(er.red || er.tarde ? "Se necesita internet para cancelar la auditoría." : er.message, "bad", 6000); }
      return;
    }
    const ad = e.target.closest("[data-add]"); if (ad) return agregar(ad.dataset.add);
    const b = e.target.closest("[data-a]"); if (!b) return;
    const l = linea(b.closest("[data-k]").dataset.k); if (!l) return;
    const ac = b.dataset.a;
    if (ac === "mas") return opciones(l);
    if (ac === "ed") { l._ed = !l._ed; return refrescar(l.k); }
    if (ac === "quitar") { if (!(await confirmar("¿Quitar este producto?", "Se quita la línea que se agregó a mano.", "Quitar", true))) return; a.lineas = a.lineas.filter(x => x !== l); sucio.delete(l.k); quitados.add(l.k); pintar(); return guardar(); }
    if (ac === "igual") { l.fv = l.sv; l.no = false; l.conf = true; marcar(l); refrescar(l.k); guardar(); return sigFrente(l.k); }
    if (ac === "ok") { if (!l.fv) return; l.conf = true; marcar(l); refrescar(l.k); guardar(); return sigFrente(l.k); }
    else if (ac === "no") { l.no = true; }
    else if (ac === "si") { l.no = false; }
    else if (ac === "orig") { l.sv = l.sv0; }
    marcar(l); refrescar(l.k); guardar();
  };
  el.onchange = e => {
    if (!a) return;
    if (e.target.id === "audSP") { soloPend = e.target.checked; return pintar(); }
    const f = e.target.dataset && e.target.dataset.f; if (!f) return;
    const l = linea(e.target.closest("[data-k]").dataset.k); if (!l) return;
    l[f] = e.target.value; if (f === "fv") l.conf = false; marcar(l);
    if (f === "nota") return guardar();
    // Mientras se escribe la fecha (dd/mm/aa todavía puede seguir a dd/mm/aaaa) no se repinta ni se salta de fila:
    // se espera a que estén los 8 dígitos o a que salga del campo
    const tx = e.target.parentNode && e.target.parentNode.querySelector(".fecha-txt");
    if (f === "fv" && tx && document.activeElement === tx && tx.value.replace(/\D/g, "").length < 8) {
      if (!tx._esperando) { tx._esperando = () => { tx._esperando = null; refrescar(l.k); guardar(); }; tx.addEventListener("blur", tx._esperando, { once: true }); }
      return;
    }
    if (tx && tx._esperando) { tx.removeEventListener("blur", tx._esperando); tx._esperando = null; }
    // Al poner la fecha encontrada, si las estibas están vacías se asume lo del aplicativo
    refrescar(l.k); guardar();
    // Después de la fecha al frente, el cursor pasa a la siguiente línea sin revisar
    // Ya no pasa sola: queda esperando el ✓ (o Enter)
    if (f === "fv" && l.fv) setTimeout(() => { const b = el.querySelector(`.aud-r[data-k="${l.k}"] [data-a="ok"]`); if (b) b.classList.add("pulso"); }, 30);
  };
  el.onkeydown = e => {
    if (e.key !== "Enter" || !a || !e.target.classList || !e.target.classList.contains("fecha-txt")) return;
    const r = e.target.closest(".aud-r"); if (!r) return; e.preventDefault(); e.target.blur();
    setTimeout(() => { const b = el.querySelector(`.aud-r[data-k="${r.dataset.k}"] [data-a="ok"]`); if (b && !b.disabled) b.click(); }, 60);
  };
  el.oninput = e => { if (a && e.target.dataset && e.target.dataset.f === "nota") { const l = linea(e.target.closest("[data-k]").dataset.k); if (l) { l.nota = e.target.value; marcar(l); guardar(); } } };
  if (p && p.id) { try { const x = await api("webAuditoria", Number(p.id)); return abrirAud(x, x.estado !== "ABIERTA"); } catch (e) {} }
  inicio();
};
VISTAS.canalfecha = async (el, p, vigente) => {
  await Promise.all([cargarCat(), cargarInv().catch(() => null)]);
  if (!vigente()) return;
  cargarCanales(true).then(() => { if (vigente() && st.sku && st.v) pintar(); });
  const st = S.canalF || (S.canalF = { sku: "", v: "" });
  el.innerHTML = cab("🧭 ¿Por qué canal sale?", "Escoge el producto y escribe la fecha de vencimiento. Frecs dice por qué canales puede salir y hasta cuándo (días mínimos de la hoja Sku), si ya es hora de moverlo a carpa (30 días o menos) y dónde está ese lote. En los módulos A, B, C, D1–D13 y D26–D42 avisa si el lote está tapado por una fecha más larga que entró después; en B10, B37 y C8, también si lo tapa otro producto.") +
    `<div class="card cf-f"><div class="cf-campos">${campoAuto("cfP", "Nombre o SKU (ej: aguila light 269)", st.sku ? `${st.sku} · ${(trjCat(st.sku) || {}).prod || ""}` : "")}
      <label class="field"><span>Fecha de vencimiento</span><input type="date" id="cfV" value="${h(st.v)}"></label></div>
      <div id="cfLotes" class="cf-lotes"></div></div><div id="cfR"></div>`;
  const lotesDe = sku => {
    const g = {};
    (S.inv || []).filter(i => i.s === sku && i.fis && i.v).forEach(i => { (g[i.v] = g[i.v] || { v: i.v, c: 0 }).c += Number(i.c) || 0; });
    return Object.values(g).sort((a, b) => tV(a.v) - tV(b.v));
  };
  const pintarLotes = () => {
    const ls2 = st.sku ? lotesDe(st.sku) : [];
    $("#cfLotes", el).innerHTML = ls2.length ? `<span class="small muted">Fechas en el WMS:</span> ${ls2.map(x => `<button type="button" class="chip-f ${x.v === st.v ? "on" : ""}" data-fv="${h(x.v)}">${h(rotDmy(x.v))} <small>${fm(x.c)}</small></button>`).join("")}` : (st.sku ? `<span class="small muted">Este producto no tiene existencias en el WMS: igual puedes escribir una fecha.</span>` : "");
  };
  const pintar = () => {
    pintarLotes();
    const box = $("#cfR", el);
    if (!st.sku) { box.innerHTML = vacio("Escoge el producto para empezar.", "🧭"); return; }
    if (!st.v) { box.innerHTML = vacio("Escribe la fecha de vencimiento (o toca una de las fechas del WMS).", "📅"); return; }
    const c = trjCat(st.sku) || {}, hoy = trjHoy(), d = rotDias(hoy, st.v), mins = canalMins(st.sku), cfg = canalCfg(st.sku);
    const can = canalesDe(st.v, mins, hoy, cfg), ab = can.filter(k => k.abierto), fz = can.filter(k => k.forzado);
    // Veredicto
    let cls = "ok", ic = "✅", t = "", sub = "";
    if (d < 0) { cls = "mal"; ic = "🛑"; t = `Vencido hace ${-d} ${-d === 1 ? "día" : "días"}`; sub = "No sale por ningún canal: separar, mantener bloqueado y reportarlo."; }
    else if (d <= ROT_CARPA) { cls = "mal"; ic = "⛺"; t = `Es hora de moverlo a carpa`; sub = `Le quedan ${d} ${d === 1 ? "día" : "días"} (con ${ROT_CARPA} o menos ya no sale por un canal normal). Gestionar una salida especial antes del ${rotDmy(st.v)}.`; }
    else if (!ab.some(k => k.k !== "T2") && fz.length) { const f1 = fz.slice().sort((a, b) => b.faltaF - a.faltaF)[0]; cls = "mal"; ic = "⚠️"; t = `Solo sale forzado por ${fz.map(k => k.k).join(", ")}`;
      sub = `Ya pasó los días preferidos. Forzado, ${f1.k} lo recibe hasta el ${rotDmy(f1.limF)} (${f1.faltaF} ${f1.faltaF === 1 ? "día" : "días"}): sacarlo ya.${ab.length ? ` Por T2 hasta el ${rotDmy(ab[0].lim)}.` : ""}`; }
    else if (!ab.length) { cls = "mal"; ic = "🔴"; t = "No sale por ningún canal"; sub = `Le quedan ${d} días y no cumple los días mínimos de ningún canal: gestionar una salida especial o carpa.`; }
    else if (ab.every(k => k.k === "T2")) { cls = "mal"; ic = "🔴"; t = "Solo puede salir por T2"; sub = `Hasta el ${rotDmy(ab[0].lim)} (${ab[0].falta} días). Por T2 no alcanza: pedir salida urgente o negociar.`; }
    else { const cierra = ab.slice().sort((a, b) => a.falta - b.falta)[0]; cls = ab.some(k => k.k === "T1") ? (cierra.falta <= 15 ? "warn" : "ok") : "warn"; ic = cls === "ok" ? "✅" : "🟠";
      t = `Sale por ${ab.map(k => k.k).join(", ")}${fz.length ? ` (forzado por ${fz.map(k => k.k).join(", ")})` : ""}`;
      sub = `${ab.some(k => k.k === "T1") ? "Dale prioridad a T1" : can.find(k => k.k === "T1" && !k.noAplica) ? `Ya no sale por T1: sácalo por ${ab.filter(k => k.k !== "T2")[0] ? ab.filter(k => k.k !== "T2")[0].k : "KA"}` : `No sale por T1 (hoja Sku): sácalo por ${ab[0].k}`} · ${cierra.k} cierra en ${cierra.falta} ${cierra.falta === 1 ? "día" : "días"} (${rotDmy(cierra.lim)}).`; }
    // Dónde está ese lote
    const lotes = (S.inv || []).filter(i => i.s === st.sku && i.fis && i.v === st.v).sort(cmpMod);
    const fila = i => {
      const tp = tapadoEn(i), tags = [];
      if (tp && !tp.solo) {
        tp.mismos.forEach(o => tags.push(`<div class="cf-tap mal">⚠️ <b>Tapado por una fecha más larga</b>: vence ${h(rotDmy(o.v))} (${fm(o.c)}) · entró el ${h(rotDmy((o.carga || "").slice(0, 10)))}, después de este lote. Daña FEFO.</div>`));
        tp.ajenos.forEach(o => tags.push(`<div class="cf-tap mal">⚠️ <b>Tapado por otro producto</b>: ${h(o.s)} · ${h(o.p)} (vence ${h(rotDmy(o.v))}) · entró el ${h(rotDmy((o.carga || "").slice(0, 10)))}.</div>`));
        if (!tags.length) tags.push(tp.adelante ? `<div class="cf-tap ok">✓ Está adelante: es lo último que entró${MOD_MIXTOS.has(String(i.m).toUpperCase()) ? "" : " de este producto"} en el módulo.</div>` : `<div class="cf-tap ok">✓ Lo que tiene adelante es del mismo producto con fecha igual o más corta: no daña FEFO.</div>`);
      }
      return `<div class="cf-mod"><div class="cf-mod-c">${modChip(i.m)}<div><b>${qty(i.e, i.c, i.u, i.emp)}</b><div class="small muted">${i.disp ? "Disponible" : h(i.est)}${i.cand ? ` · candado ${h(i.cand)}` : ""}${i.carga ? ` · entró el ${h(rotDmy(i.carga.slice(0, 10)))}` : ""}${i.esKA ? " · zona KA" : i.esPK ? " · picking / PREV" : ""}</div></div></div>${tags.join("")}</div>`;
    };
    const otros = lotesDe(st.sku).filter(x => x.v !== st.v);
    box.innerHTML = `<div class="cf-ver cf-${cls}"><div class="cf-ic">${ic}</div><div><div class="cf-t">${h(t)}</div><div class="cf-s">${h(sub)}</div>
        <div class="cf-p">${h(trjMay(c.prod || st.sku))} · SKU ${h(st.sku)} · vence ${h(rotDmy(st.v))} · ${d < 0 ? "vencido" : `${d} días`}</div></div></div>
      <div class="card cf-card">${canalesBarras(st.v, mins, hoy, cfg, "Canales (días mínimos de la hoja Sku)")}
        <div class="small muted cf-ka">🏬 Sale por: ${h(canalTxt(st.sku, mins))}.${puede("administrador") ? ` <a href="#" id="cfCan">Cambiar</a>` : ""}</div></div>
      <div class="card cf-card"><h3 class="cf-h">📍 Dónde está ese lote</h3>${lotes.length ? lotes.map(fila).join("") : `<div class="small muted">No hay producto con esa fecha en el WMS.${otros.length ? ` Fechas que sí hay: ${otros.map(x => rotDmy(x.v)).join(", ")}.` : ""}</div>`}</div>`;
  };
  el.addEventListener("click", e => { if (e.target.id === "cfCan") { e.preventDefault(); modalCanales(st.sku, pintar); } });
  autoSku($("#cfP", el), c => { st.sku = c.sku; pintar(); }, { max: 20 });
  $("#cfV", el).addEventListener("change", e => { st.v = e.target.value || ""; pintar(); });
  $("#cfLotes", el).onclick = e => { const b = e.target.closest("[data-fv]"); if (!b) return; st.v = b.dataset.fv; const i = $("#cfV", el); i.value = st.v; const tx = i.parentNode.querySelector(".fecha-txt"); if (tx) tx.value = rotDmy(st.v); pintar(); };
  pintar();
};

// =====================================================================
// VERIFICADORES: cada uno con un código corto al azar (4 letras/números). En «Rótulos para T1» se escoge
// el verificador y en el rótulo sale solo su código. Código → nombre: solo quien tenga el permiso
// (lo da el administrador aquí) y cada consulta queda registrada.
// =====================================================================
VISTAS.verificadores = async (el, p, vigente) => {
  let d = await api("webVerifAdmin");
  if (!vigente()) return;
  const yo = S.usuario ? S.usuario.nombre : "";
  const pintar = x => {
    d = x || d;
    const act = d.lista.filter(v => v.activo), ina = d.lista.filter(v => !v.activo), conPerm = d.usuarios.filter(u => u.permiso);
    const fila = v => `<div class="vf-i ${v.activo ? "" : "vf-ina"}"><div class="vf-n"><b>${h(v.nombre)}</b><span class="small muted">${v.rotulos ? `${fm(v.rotulos)} ${v.rotulos === 1 ? "rótulo" : "rótulos"} en T1` : "Sin rótulos todavía"} · agregado ${h(fechaDMY(v.creado))}${v.creadoPor ? ` por ${h(v.creadoPor)}` : ""}</span></div>
      <span class="vf-cod" title="${d.verCodigos ? "Código que sale en el rótulo" : "Solo lo ve quien tiene el permiso de consultar códigos"}">${d.verCodigos ? h(v.codigo) : "🔒"}</span>
      <button class="btn sm ${v.activo ? "" : "primary"}" data-act="${v.id}" data-on="${v.activo ? "" : "1"}">${v.activo ? "Desactivar" : "Activar"}</button></div>`;
    el.innerHTML = cab("🪪 Verificadores", "Los verificadores que se escogen en «Rótulos para T1». Cada uno tiene un código corto al azar: en el rótulo sale el código, no el nombre. Para saber de quién es un código se usa «Consultar verificador» (en Tarjetas), y solo lo ven las personas que tú escojas abajo. Desactivar no borra: el código se puede seguir consultando para los rótulos viejos.") +
      `<div class="vf-g"><div class="card vf-c"><h3 class="vf-t">Agregar verificador</h3>
        <div class="vf-nuevo"><label class="field"><span>Nombre completo</span><input type="text" id="vfN" maxlength="80" autocomplete="off" placeholder="Ej: Carlos Pérez"></label><button class="btn primary" id="vfOk">Agregar</button></div>
        <div class="small muted">El código se crea solo y no se repite nunca.</div></div>
      <div class="card vf-c"><h3 class="vf-t">Activos <span class="sec-n">${act.length}</span></h3>${act.length ? `<div class="vf-l">${act.map(fila).join("")}</div>` : `<div class="small muted">Todavía no hay verificadores. Mientras no haya, «Rótulos para T1» deja registrar sin escoger.</div>`}
        ${ina.length ? `<details class="vf-ina-d"><summary>Desactivados (${ina.length})</summary><div class="vf-l">${ina.map(fila).join("")}</div></details>` : ""}</div>
      <div class="card vf-c"><h3 class="vf-t">Quién puede consultar los códigos <span class="sec-n">${conPerm.length}</span></h3>
        <div class="small muted" style="margin-bottom:8px">Marca solo a las personas de confianza. Les sale «Consultar verificador» en el menú.</div>
        <div class="vf-us">${d.usuarios.map(u => `<label class="check vf-u"><input type="checkbox" data-perm="${h(u.nombre)}" ${u.permiso ? "checked" : ""}><span><b>${h(u.nombre)}</b> <span class="small muted">· ${h(rolTxt(u.rol))}${u.nombre === yo ? " · tú" : ""}</span></span></label>`).join("")}</div></div></div>`;
    const nuevo = async () => {
      const n = $("#vfN", el).value.trim();
      if (n.length < 3) { toast("Escribe el nombre del verificador.", "warn"); $("#vfN", el).focus(); return; }
      const b = $("#vfOk", el); ocupado(b, true, "AGREGANDO…");
      try { pintar(await api("webVerifCrear", n)); S.verifs = null; toast(`${n} agregado`, "ok"); }
      catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
    };
    $("#vfOk", el).onclick = nuevo;
    $("#vfN", el).addEventListener("keydown", e => { if (e.key === "Enter") nuevo(); });
  };
  el.onclick = async e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const v = d.lista.find(x => String(x.id) === b.dataset.act), on = b.dataset.on === "1";
    if (!on && !(await confirmar("Desactivar verificador", `¿Desactivar a <b>${h(v.nombre)}</b>? Ya no sale para escoger en «Rótulos para T1». Su código se puede seguir consultando.`, "Desactivar", true))) return;
    try { pintar(await api("webVerifActivo", v.id, on)); S.verifs = null; toast(on ? `${v.nombre} activo de nuevo` : `${v.nombre} desactivado`, "ok"); } catch (er) { toast(er.message, "bad", 6000); }
  };
  el.onchange = async e => {
    const c = e.target.closest("[data-perm]"); if (!c) return;
    const n = c.dataset.perm, on = c.checked;
    try {
      pintar(await api("webVerifPermiso", n, on));
      toast(on ? `${n} ya puede consultar códigos` : `${n} ya no puede consultar códigos`, "ok", 3000);
      if (n === yo) cargarVerCod();
    } catch (er) { c.checked = !on; toast(er.message, "bad", 6000); }
  };
  pintar(d);
};

// Consultar verificador: código del rótulo → nombre (solo con permiso; queda registrada)
VISTAS.verifcodigo = async (el, p, vigente) => {
  el.innerHTML = cab("🔎 Consultar verificador", "Escribe el código que sale en el rótulo (VERIFICADOR: ····) para saber quién verificó. La consulta queda registrada con tu nombre.") +
    `<div class="card vc-c"><div class="vc-f"><label class="field"><span>Código del rótulo</span><input type="text" id="vcQ" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ej: K7Q2"></label><button class="btn primary" id="vcB">Consultar</button></div><div id="vcR"></div></div>
    <details class="card vc-log" id="vcLog"><summary>Últimas consultas</summary><div id="vcL" class="small muted">…</div></details>`;
  const q = $("#vcQ", el);
  const log = async () => {
    try {
      const l = await api("webVerifConsultas");
      $("#vcL", el).innerHTML = l.length ? `<table class="tabla resp"><thead><tr><th>Cuándo</th><th>Código</th><th>Quién consultó</th></tr></thead><tbody>${l.map(x => `<tr><td data-l="Cuándo">${h(fechaCorta(x.en))}</td><td data-l="Código"><b class="vf-cod">${h(x.codigo)}</b>${x.hallado ? "" : ` <span class="pill warn">No existe</span>`}</td><td data-l="Quién">${h(x.por)}</td></tr>`).join("")}</tbody></table>` : "Nadie ha consultado todavía.";
    } catch (er) { $("#vcL", el).innerHTML = errBox(er); }
  };
  const consultar = async () => {
    const c = q.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!c) { toast("Escribe el código.", "warn"); q.focus(); return; }
    q.value = c;
    const b = $("#vcB", el); ocupado(b, true, "BUSCANDO…");
    try {
      const r = await api("webVerifConsultar", c);
      $("#vcR", el).innerHTML = !r.hallado ? `<div class="note warn">No hay ningún verificador con el código <b>${h(r.codigo)}</b>. Revisa que esté bien escrito (los códigos no usan 0, O, 1, I, 2, Z, 5, S, 8 ni B).</div>`
        : `<div class="vc-res"><div class="vc-nom"><span class="vf-cod">${h(r.codigo)}</span><b>${h(r.nombre)}</b>${r.activo ? "" : ` <span class="pill">Desactivado</span>`}</div>
          ${r.entradas.length ? `<div class="small muted" style="margin:8px 0 4px">Últimas entradas que verificó (Rótulos para T1)</div><table class="tabla resp"><thead><tr><th>Cuándo</th><th>Producto</th><th>Vence</th><th>Estibas</th><th>Placa</th><th>Imprimió</th></tr></thead><tbody>
            ${r.entradas.map(x => `<tr><td data-l="Cuándo">${h(fechaCorta(x.en))}</td><td data-l="Producto">${skuTxt(x.sku, x.prod)}</td><td data-l="Vence">${h(fechaDMY(x.vence))}</td><td data-l="Estibas">${fm(x.est)}</td><td data-l="Placa">${h(x.placa || "—")}</td><td data-l="Imprimió">${h(x.por)}</td></tr>`).join("")}</tbody></table>` : `<div class="small muted" style="margin-top:6px">Todavía no tiene entradas registradas.</div>`}</div>`;
      if ($("#vcLog", el).open) log();
    } catch (er) { $("#vcR", el).innerHTML = errBox(er); }
    ocupado(b, false);
  };
  $("#vcB", el).onclick = consultar;
  q.addEventListener("keydown", e => { if (e.key === "Enter") consultar(); });
  $("#vcLog", el).addEventListener("toggle", () => { if ($("#vcLog", el).open) log(); });
  q.focus();
};

// =====================================================================
// ENTRADAS DE PRODUCTO: lo que se registró al imprimir en «Rótulos de entrada»
//   · Historial (por día): verde con ✓ cuando el WMS ya lo tiene (mismo SKU y vencimiento).
//   · Alertas: entró con menos de 90 días para vencer; solo rotador / administrador la marca revisada.
//   · Pendientes en el WMS: aún no aparece; en rojo después de 8 horas.
// =====================================================================
// Pestañas: arriba Historial y Pendientes en el WMS; abajo las novedades: Fecha corta (menos de 90 días) y Estibado distinto
const ENT_TABS = { HIST: "HISTORIAL", PEND: "PENDIENTES WMS", ALER: "FECHA CORTA", ESTB: "ESTIBADO" };
const horaDe = en => { const m = /\s(\d{2}):(\d{2})/.exec(en || ""); if (!m) return ""; let hh = +m[1]; const ap = hh >= 12 ? "p. m." : "a. m."; hh = hh % 12 || 12; return `${hh}:${m[2]} ${ap}`; };
// Novedades sin revisar (para el número del menú): fecha corta + estibado distinto
const entNovedades = d => (d.alertas || []).length + (d.estibado || []).filter(x => !x.revisadaPor && !x.alerta).length;
VISTAS.entradas = async (el, p, vigente) => {
  let dia = p.dia || trjHoy(), tab = ENT_TABS[p.tab] ? p.tab : (ENT_TABS[ls.get("entTab", "HIST")] ? ls.get("entTab", "HIST") : "HIST");
  let d = await api("webEntradas", dia);
  if (!vigente()) return;
  const yo = S.usuario ? S.usuario.nombre : "";
  const poner = x => { d = x; S.entAlertas = entNovedades(d); if (S.usuario) pintarNav(); pintar(); };
  S.entAlertas = entNovedades(d); if (S.usuario) pintarNav();
  el.innerHTML = cab("🚛 Entradas de producto", "Lo que se registró al imprimir en «Rótulos para T1». Toca una entrada para ver todo. Colores: rojo claro = entró con menos de 90 días para vencer; amarillo = estibado distinto al de la hoja Sku; azul claro = ya revisada (la revisa un rotador o administrador).",
      vistaPermitida("rotentrada") ? `<button class="btn primary" data-ir="rotentrada">📥 Rótulos para T1</button>` : "") +
    `<div class="epr-tabs"><div class="seg seg-sm" id="enT1"></div><div class="seg seg-sm" id="enT2"></div></div><div id="enC"></div>`;
  // Cada entrada: cerrada, el producto y las estibas; abierta, lo demás (al final la hora y quién)
  const fila = x => {
    const anul = x.estado === "ANULADA", puedeAn = !anul && (x.por === yo || puede("validador"));
    const nov = !anul && (x.alerta || x.estDif), rev = nov && !!x.revisadaPor;
    const col = anul ? "anul" : rev ? "rev" : x.alerta ? "corta" : x.estDif ? "estb" : "";
    const ab = abierto("epr", String(x.id));
    const marca = anul ? `<span class="epr-mk">ANULADA</span>` : x.wms ? `<span class="epr-mk ok" title="Ya está en el WMS">✓ WMS</span>` : x.horas >= 8 ? `<span class="epr-mk bad">${fm(Math.floor(x.horas))} H SIN WMS</span>` : "";
    const revBtn = nov && !rev && puede("validador") ? `<button class="btn sm epr-b-rev" data-rev="${h(x.id)}">✔ Marcar revisada</button>` : "";
    return `<article class="epr-row plegable ${col} ${ab ? "abierto" : ""}">
      <div class="pl-cab epr-cab" data-plegar="epr|${h(x.id)}" role="button" tabindex="0" aria-expanded="${ab}">
        <div class="epr-n">${skuTxt(x.sku, x.prod)}</div><div class="epr-est"><b>${fm(x.est)}</b> est.</div>${marca}<span class="pl-flecha" aria-hidden="true">▾</span></div>
      <div class="pl-cuerpo epr-det">
        <div class="epr-g"><span><small>VENCE</small><b>${h(trjDmy(x.vence))}</b><em>${fm(x.dias)} días al entrar</em></span>
          <span><small>ESTIBADO</small><b>${x.cpe ? fm(x.cpe) : "—"}</b><em>${x.estDif ? `Sku dice ${fm(x.cpeSku)}` : "cajas x estiba"}</em></span><span><small>TOTAL</small><b>${x.tot ? fm(x.tot) : "—"}</b><em>cajas</em></span></div>
        ${x.alerta && !anul ? `<div class="epr-nov">⚠️ Entró con ${fm(x.dias)} días para vencer (menos de 90)</div>` : ""}
        ${x.estDif && !anul ? `<div class="epr-nov">📦 Estibado distinto: ${fm(x.cpe)} cajas por estiba (en Sku: ${fm(x.cpeSku)})</div>` : ""}
        ${rev ? `<div class="epr-nov rev">✔ Revisada por <b>${h(x.revisadaPor)}</b> · ${h(x.revisadaEn)}${x.nota ? ` · 📝 ${h(x.nota)}` : ""}</div>` : ""}
        ${!anul ? `<div class="small">${x.wms ? `✓ En el WMS desde ${h(x.wmsEn)}${x.wmsEst !== null && x.wmsEst !== undefined && Number(x.wmsEst) !== Number(x.est) ? ` · allá dice ${fm(x.wmsEst)} estibas de ese vencimiento` : ""}` : `⏳ Todavía no aparece en el WMS${x.horas >= 8 ? ` (${fm(Math.floor(x.horas))} horas)` : ""}`}</div>` : `<div class="small">Anulada por ${h(x.anuladaPor)} · ${h(x.motivo)}</div>`}
        ${revBtn || puedeAn ? `<div class="row epr-acc">${revBtn}${puedeAn ? `<button class="btn sm b-rojo" data-an="${h(x.id)}">Anular</button>` : ""}</div>` : ""}
        <div class="epr-quien">${h(fechaDMY(x.dia))} · ${h(horaDe(x.en))} · T${h(x.turno)} · ${h(trjMay(x.por))}${x.placa ? ` · PLACA ${h(x.placa)}` : ""}${x.verif ? ` · VERIFICADOR ${h(x.verif)}` : ""}</div>
      </div></article>`;
  };
  const lista = (l, vacioTxt, emo) => l.length ? `<div class="epr-l">${l.map(fila).join("")}</div>` : vacio(vacioTxt, emo);
  const pintar = () => {
    const nAl = (d.cortas || d.alertas).filter(x => !x.revisadaPor).length, nEs = (d.estibado || []).filter(x => !x.revisadaPor).length;
    const n = { HIST: d.lista.filter(x => x.estado === "ACTIVA").length, PEND: d.pendientes.length, ALER: nAl, ESTB: nEs };
    const bt = k => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${ENT_TABS[k]} <span class="sec-n ${k !== "HIST" && n[k] ? "bad" : ""}">${n[k]}</span></button>`;
    $("#enT1", el).innerHTML = bt("HIST") + bt("PEND");
    $("#enT2", el).innerHTML = bt("ALER") + bt("ESTB");
    let html = "";
    if (tab === "HIST") {
      // Las anuladas van aparte, al final, y solo si se piden
      const act = d.lista.filter(x => x.estado === "ACTIVA"), anuladas = d.lista.filter(x => x.estado !== "ACTIVA");
      html = `<div class="epr-dia"><button class="btn sm" data-dmov="-1" aria-label="Día anterior">◀</button><label class="field"><span>DÍA</span><input type="date" id="enD" value="${h(d.dia)}"></label><button class="btn sm" data-dmov="1" aria-label="Día siguiente" ${d.dia >= trjHoy() ? "disabled" : ""}>▶</button>${d.dia !== trjHoy() ? `<button class="btn sm" data-dhoy>HOY</button>` : ""}</div>
        ${act.length ? `<div class="small muted epr-res">${act.length} ${act.length === 1 ? "entrada" : "entradas"} · ${fm(act.reduce((a, x) => a + (x.est || 0), 0))} estibas · ${act.filter(x => x.wms).length} en el WMS</div>` : ""}
        ${lista(act, d.lista.length ? "Ese día solo hay entradas anuladas." : "No hubo entradas ese día.", "🚛")}
        ${anuladas.length ? `<button type="button" class="btn sm ghost epr-anul-b" data-veran>${verAnul ? "Ocultar" : "Ver"} ${anuladas.length} ${anuladas.length === 1 ? "anulada" : "anuladas"}</button>${verAnul ? `<div class="epr-l">${anuladas.map(fila).join("")}</div>` : ""}` : ""}`;
    } else if (tab === "PEND") {
      html = lista(d.pendientes, "Todo lo que entró ya aparece en el WMS.", "✅");
    } else if (tab === "ALER") {
      html = lista(d.cortas || d.alertas, "Nada entró con menos de 90 días para vencer.", "✅");
    } else {
      html = lista(d.estibado || [], "Todo entró con el estibado de la hoja Sku.", "✅");
    }
    $("#enC", el).innerHTML = html;
    const di = $("#enD", el); if (di) di.onchange = () => { if (di.value) ir("entradas", { dia: di.value, tab: "HIST" }); };
  };
  let verAnul = false;
  const todas = () => d.lista.concat(d.alertas || [], d.cortas || [], d.estibado || [], d.pendientes);
  el.onclick = async e => {
    const ti = e.target.closest(".epr-tabs [data-t]"); if (ti) { tab = ti.dataset.t; ls.set("entTab", tab); pintar(); return; }
    if (e.target.closest("[data-veran]")) { verAnul = !verAnul; pintar(); return; }
    const go = e.target.closest("[data-ir]"); if (go) return ir(go.dataset.ir);
    const mv = e.target.closest("[data-dmov]"); if (mv) return ir("entradas", { dia: trjMenos(d.dia, -Number(mv.dataset.dmov)), tab: "HIST" });
    if (e.target.closest("[data-dhoy]")) return ir("entradas", { dia: trjHoy(), tab: "HIST" });
    const an = e.target.closest("[data-an]");
    if (an) {
      const x = todas().find(y => String(y.id) === an.dataset.an); if (!x) return;
      const c = abrirModal(`<h3>Anular entrada</h3><p>${skuTxt(x.sku, x.prod)} · vence ${h(trjDmy(x.vence))} · <b>${fm(x.est)} estibas</b></p>
        <label class="field"><span>Motivo</span><input type="text" id="anM" maxlength="200" placeholder="Ej: reimpresión, error en la fecha" list="anML"><datalist id="anML"><option>Reimpresión</option><option>Error en la fecha</option><option>Error en el producto</option><option>Error en la cantidad</option></datalist></label>
        <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn danger" id="anOk">Anular</button></div>`);
      $("#anOk", c).onclick = async () => {
        const b = $("#anOk", c); ocupado(b, true);
        try { const r = await api("webEntradaAnular", x.id, $("#anM", c).value.trim()); ocupado(b, false); cerrarModal(true); toast("Entrada anulada", "ok"); if (r.dia === d.dia) poner(r); else poner(await api("webEntradas", d.dia)); }
        catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
      };
      setTimeout(() => $("#anM", c).focus(), 60);
      return;
    }
    const rv = e.target.closest("[data-rev]");
    if (rv) {
      const x = todas().find(y => String(y.id) === rv.dataset.rev); if (!x) return;
      const que = [x.alerta ? `entró con ${fm(x.dias)} días para vencer` : "", x.estDif ? `estibado de ${fm(x.cpe)} (Sku: ${fm(x.cpeSku)})` : ""].filter(Boolean).join(" · ");
      const c = abrirModal(`<h3>Marcar revisada</h3><p>${skuTxt(x.sku, x.prod)} · vence ${h(trjDmy(x.vence))} · ${fm(x.est)} estibas</p><p class="small muted">${h(que)}</p>
        <label class="field"><span>Nota (opcional)</span><input type="text" id="rvN" maxlength="300" placeholder="Ej: sale por T1, se habló con calidad"></label>
        <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn b-verde" id="rvOk">✔ Revisada</button></div>`);
      $("#rvOk", c).onclick = async () => {
        const b = $("#rvOk", c); ocupado(b, true);
        try { const r = await api("webEntradaRevisar", x.id, $("#rvN", c).value.trim()); ocupado(b, false); cerrarModal(true); toast("Revisada", "ok"); poner(r.dia === d.dia ? r : Object.assign({}, d, { alertas: r.alertas, cortas: r.cortas, estibado: r.estibado, pendientes: r.pendientes })); }
        catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
      };
      return;
    }
  };
  pintar();
};

VISTAS.repgen = async (el, p, vigente) => {
  const d = await api("webReportes");
  if (!vigente()) return;
  guardarRep(d.lista);
  let lis = d.lista, filtro = ls.get("repFiltro", "PEND"), mios = ls.get("repMios", esVerif() ? "1" : "") === "1";
  const yo = norm(S.usuario ? S.usuario.nombre : "");
  el.innerHTML = cab("📣 Reportes generados", "Módulos reportados vacíos o con conflicto. Quien tenga rol rotador o administrador lo pone en el WMS y lo marca como completado. Si una sincronización posterior ya lo muestra corregido en el WMS, se cierra solo. Se ven los pendientes y lo de los últimos 30 días.") +
    `<div class="lista-tools"><div class="seg" id="rgF"></div><label class="toggle"><input type="checkbox" id="rgM" ${mios ? "checked" : ""}> Solo los míos</label></div><div id="rgL"></div>`;
  const fecha = t => h(fechaCorta(t));
  const tarjeta = r => {
    const pend = r.estado === "PENDIENTE", mio = norm(r.por) === yo;
    const cierre = r.estado === "COMPLETADO" ? (r.cierre === "WMS" ? `<div class="rep-cierre ok">🔄 Solucionado al sincronizar el WMS · ${fecha(r.cerroEn)}</div>` : `<div class="rep-cierre ok">✅ Completado por <b>${h(r.cerroPor)}</b> · ${fecha(r.cerroEn)}</div>`)
      : r.estado === "ANULADO" ? `<div class="rep-cierre muted">✖ Anulado por ${h(r.cerroPor)} · ${fecha(r.cerroEn)}</div>` : "";
    return `<article class="card rep-card ${r.tipo === "VACIO" ? "t-v" : "t-c"} ${pend ? "pend" : "cerrado"}">
      <div class="row sb"><span class="row" style="gap:8px">${modChip(r.m)}<span class="pill ${r.tipo === "VACIO" ? "rv-p" : "rc-p"}">${r.tipo === "VACIO" ? "⬜ Vacío" : "⚠️ Conflicto"}</span></span>
        <span class="pill ${pend ? "warn" : r.estado === "ANULADO" ? "" : "ok"}">${pend ? "Pendiente" : r.estado === "ANULADO" ? "Anulado" : "Completado"}</span></div>
      <div class="rep-l"><span class="small muted">El aplicativo decía:</span> ${r.skuSis ? `${skuTxt(r.skuSis, r.prodSis)}` : h(r.prodSis || "—")}${r.detSis ? `<div class="small muted">${h(r.detSis)}</div>` : ""}</div>
      ${r.tipo === "CONFLICTO" ? `<div class="rep-l rep-enc"><span class="small muted">Encontró:</span> ${skuTxt(r.skuEnc, r.prodEnc)}</div>` : ""}
      ${r.nota ? `<div class="rep-l small">📝 ${h(r.nota)}</div>` : ""}
      <div class="rep-quien">📣 Reportado por <b>${h(r.por)}</b> · ${fecha(r.en)}</div>
      ${cierre}
      ${pend && (d.puedeCompletar || mio) ? `<div class="rep-acc">${mio || d.puedeCompletar ? `<button class="btn sm b-rojo" data-an="${h(r.id)}">Anular</button>` : ""}${d.puedeCompletar ? `<button class="btn sm b-verde" data-ok="${h(r.id)}">✔ Marcar completado</button>` : ""}</div>` : ""}
    </article>`;
  };
  const pintar = () => {
    const base = lis.filter(r => !mios || norm(r.por) === yo);
    const n = { PEND: base.filter(r => r.estado === "PENDIENTE").length, COMP: base.filter(r => r.estado !== "PENDIENTE").length, ALL: base.length };
    $("#rgF", el).innerHTML = [["PEND", "Pendientes"], ["COMP", "Cerrados"], ["ALL", "Todos"]].map(([k, t]) => `<button data-f="${k}" class="${filtro === k ? "on" : ""}">${t} <span class="sec-n">${n[k]}</span></button>`).join("");
    const f = base.filter(r => filtro === "ALL" || (filtro === "PEND" ? r.estado === "PENDIENTE" : r.estado !== "PENDIENTE"));
    $("#rgL", el).innerHTML = f.length ? `<div class="grid tarjetas">${f.map(tarjeta).join("")}</div>` : vacio(filtro === "PEND" ? "No hay reportes pendientes." : "No hay reportes.", "✅");
  };
  const cerrar = async (id, accion) => {
    const r = lis.find(x => String(x.id) === String(id)); if (!r) return;
    const ok = accion === "completar"
      ? await confirmar("Marcar completado", `¿Ya quedó <b>${h(r.m)}</b> ${r.tipo === "VACIO" ? "en cero" : "corregido"} en el WMS?`, "Sí, completado")
      : await confirmar("Anular reporte", `¿Anular el reporte de <b>${h(r.m)}</b>? Úsalo solo si se reportó por error.`, "Anular", true);
    if (!ok) return;
    try { const x = await api("webReporteCerrar", r.id, accion); lis = x.lista; guardarRep(lis); toast(accion === "completar" ? "Marcado como completado" : "Reporte anulado", "ok"); pintar(); }
    catch (er) { toast(er.message, "bad", 6000); }
  };
  $("#rgM", el).onchange = e => { mios = e.target.checked; ls.set("repMios", mios ? "1" : "0"); pintar(); };
  el.onclick = e => {
    const f = e.target.closest("#rgF [data-f]"); if (f) { filtro = f.dataset.f; ls.set("repFiltro", filtro); pintar(); return; }
    const c = e.target.closest("[data-ok]"); if (c) return cerrar(c.dataset.ok, "completar");
    const a = e.target.closest("[data-an]"); if (a) return cerrar(a.dataset.an, "anular");
  };
  pintar();
};

// =====================================================================
// ROTULAR (turno de la noche): módulos completos que se marcan con su información
// Cada rotulación tiene fecha y turno; los módulos van en el orden en que se agregan,
// con producto, SKU, vencimiento y estibas (las calcula el sistema; se pueden corregir)
// y dos marcas: 🖨️ impreso y 🏷️ rotulado. Se guarda en Supabase (rot_*).
// =====================================================================
const HOR_T = { 1: "10 p.m. – 6 a.m.", 2: "6 a.m. – 2 p.m.", 3: "2 p.m. – 10 p.m." };
VISTAS.rotular = async (el, p, vigente) => {
  if (p.id) return vistaRotulo(el, p.id, vigente);
  const lis = await api("webRotListar");
  if (!vigente()) return;
  el.innerHTML = cab("🗂️ Marcación bodegas", "El turno de la noche marca los módulos completos. Crea una marcación con tu turno y agrega cada módulo (el sistema trae el producto, el vencimiento y las estibas, que puedes corregir). Al terminar, «PDF marcación» arma la tarjeta de marcación de cada módulo en hoja carta vertical, con tu nombre en «Rotador». La marcación queda en curso hasta que se cierre el turno o se abra otra; cerrada se puede ver e imprimir, pero ya no se le agregan módulos.",
      `<button class="btn primary" data-a="nueva">＋ Nueva marcación</button>`) +
    (lis.length ? `<div class="grid tarjetas">${lis.map(r => `<article class="card rot-card ${r.cerrada ? "cerrada" : ""}" data-id="${r.id}" role="button" tabindex="0">
        <div class="row sb" style="flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap"><span class="turno-num sm">T${h(r.turno)}</span><b style="font-size:16px">${h(fechaDMY(r.fecha))}</b></div>
          <span class="pill ${r.cerrada ? "" : "warn"}">${r.cerrada ? "Cerrada" : "En curso"}</span></div>
        <div class="hc-l">👤 Generada por <b>${h(r.por)}</b>${r.en ? ` · ${h(horaDe(r.en))}` : ""}</div>
        <div class="hc-chips"><span class="chip">📦 <b>${fm(r.n)}</b> módulos</span></div></article>`).join("")}</div>` : vacio("Todavía no hay marcaciones. Toca «＋ Nueva marcación».", "🗂️"));
  el.onclick = e => {
    if (e.target.closest("[data-a=nueva]")) return modalNuevaRot();
    const c = e.target.closest(".rot-card[data-id]"); if (c) ir("rotular", { id: +c.dataset.id });
  };
};
function modalNuevaRot() {
  let num = typeof turnoPorHora === "function" ? turnoPorHora() : 1;
  const c = abrirModal(`<h3>Nueva marcación</h3><p class="muted small">¿De qué turno es? (la marcación que esté en curso se cierra)</p>
    <div class="num-pick" id="rnT">${[1, 2, 3].map(n => `<button type="button" data-n="${n}" class="${n === num ? "on" : ""}"><b>${n}</b><span>${h(HOR_T[n])}</span></button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="rnOk">Crear</button></div>`);
  $("#rnT", c).onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; num = +b.dataset.n; $$("#rnT button", c).forEach(x => x.classList.toggle("on", x === b)); };
  $("#rnOk", c).onclick = async () => {
    const btn = $("#rnOk", c); ocupado(btn, true);
    try { const r = await api("webRotCrear", num); ocupado(btn, false); cerrarModal(true); toast(`Marcación del turno ${num} creada`, "ok"); ir("rotular", { id: r.id }); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
  };
}

// Estibas a rotular por defecto: las configuradas en Capacidad de bodega = caras del módulo × 8 (se rotula retornable)
const rotCap = m => { const o = (S.ocup || {})[String(m || "").toUpperCase()]; return o && o.caras ? o.caras * 8 : null; };
// Lo que el sistema sabe de un producto en un módulo: estibas (suma de sus lotes) y el vencimiento más próximo
function rotDatos(x, sku) {
  const ls2 = x.lotes.filter(l => l.s === sku);
  const v = ls2.map(l => l.v).filter(y => y).sort()[0] || "";
  return { sku: sku, prod: (ls2[0] || {}).p || "", vence: v, est: ls2.reduce((a, l) => a + (l.e || 0), 0) };
}

async function vistaRotulo(el, id, vigente) {
  const [r, inv] = await Promise.all([api("webRotVer", id), cargarInv(), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  let rot = r, form = null;   // form: { m, sku, prod, vence, est, estSis, x }
  const mods = modulosConProducto(inv);
  const fila = (it, k) => `<div class="rot-row" data-id="${it.id}">
      <span class="rot-k">${k + 1}</span>
      <div class="rot-info"><div class="rot-l1">${modChip(it.m)} <b class="rot-est">${it.est === null || it.est === undefined ? "—" : fm(it.est)} est.</b>${it.estSis !== null && it.estSis !== undefined && Number(it.est) !== Number(it.estSis) ? ` <span class="small muted" title="Lo que calculó el sistema">(sistema ${fm(it.estSis)})</span>` : ""}</div>
        <div class="rot-l2">${it.sku ? skuTxt(it.sku, it.prod) : `<span class="muted">${h(it.prod || "Sin producto")}</span>`}</div>
        <div class="rot-l3">Vence <b>${it.vence ? h(fechaDMY(it.vence)) : "—"}</b>${it.vence ? ` · ${diasA(it.vence)}` : ""}${it.rotulado ? ` · <b class="rot-ok">✓ ROTULADO</b>` : ""}</div></div>
      ${rot.cerrada ? "" : `<div class="rot-acc"><div class="rot-ed"><button class="btn sm icon" data-ed title="Corregir" aria-label="Corregir">✎</button><button class="btn sm icon del" data-q title="Quitar" aria-label="Quitar">${ICO_DEL}</button></div></div>`}</div>`;
  const pintarLista = () => {
    const its = rot.items;
    $("#roL", el).innerHTML = its.length ? `<div class="row sb rot-tit"><h3 style="margin:0">Módulos <span class="sec-n">${its.length}</span></h3></div>
      <div class="rot-lista">${its.map(fila).join("")}</div>` : vacio(rot.cerrada ? "Esta marcación se cerró sin módulos." : "Agrega el primer módulo a marcar.", "📦");
  };
  // Formulario: el módulo, el producto que hay ahí, el vencimiento y las estibas (calculadas, editables)
  const pintarForm = () => {
    const f = $("#roF", el);
    if (!form) { f.innerHTML = ""; f.classList.add("hidden"); $("#roB", el).classList.remove("hidden"); return; }
    $("#roB", el).classList.add("hidden"); f.classList.remove("hidden");
    const skus = form.x ? [...new Set(form.x.lotes.map(l => l.s))] : [];
    f.innerHTML = `<div class="row sb"><h3 style="margin:0">📍 ${modChip(form.m)}</h3><button type="button" class="link" data-cancel>Cambiar módulo</button></div>
      ${skus.length > 1 ? `<div class="small muted" style="margin-top:8px">En este módulo hay ${skus.length} productos: escoge cuál vas a rotular</div><div class="seg seg-sm rot-skus">${skus.map(s => { const d = rotDatos(form.x, s); return `<button type="button" data-sku="${h(s)}" class="${s === form.sku ? "on" : ""}">${h(s)} · ${h(d.prod)}</button>`; }).join("")}</div>` : ""}
      ${!form.x ? `<div class="note warn" style="margin-top:8px">El aplicativo no tiene producto en ${h(form.m)}: escoge el producto.</div>` : ""}
      <div style="margin-top:10px">${campoAuto("roP", "Producto: nombre o SKU", form.sku ? `${form.sku} · ${form.prod}` : "")}</div>
      <div class="grid2 rot-campos"><label class="field"><span>Vencimiento</span><input type="date" id="roV" value="${h(form.vence)}"></label>
        <label class="field"><span>Estibas${rotCap(form.m) !== null ? ` <span class="muted small">(capacidad: ${fm(rotCap(form.m) / 8)} caras × 8)</span>` : ""}${form.estSis !== null ? ` <span class="muted small">(sistema: ${fm(form.estSis)})</span>` : ""}</span><input type="text" inputmode="decimal" id="roE" value="${form.est === null ? "" : h(form.est)}" placeholder="—"></label></div>
      <div class="fin-acc"><button type="button" class="btn sm b-rojo" data-cancel>✖ Cancelar</button><button type="button" class="btn b-verde" id="roOk">＋ Agregar a la lista</button></div>`;
    autoSku($("#roP", f), c => { form.sku = c.sku; form.prod = c.prod; if (form.x && form.x.lotes.some(l => l.s === c.sku)) { const d = rotDatos(form.x, c.sku); form.vence = d.vence; form.est = d.est; form.estSis = d.est; } if (rotCap(form.m) !== null) form.est = rotCap(form.m); pintarForm(); });
  };
  const elegirModulo = (m, x) => {
    form = { m: m, x: x || null, sku: "", prod: "", vence: "", est: null, estSis: null };
    if (x) {
      // el producto con más estibas del módulo
      const skus = [...new Set(x.lotes.map(l => l.s))].map(s => rotDatos(x, s)).sort((a, b) => b.est - a.est);
      Object.assign(form, skus[0], { estSis: skus[0].est });
    }
    if (rotCap(m) !== null) form.est = rotCap(m);
    pintarForm();
  };
  el.innerHTML = `<div class="vh"><div><h1>🗂️ Marcación · T${h(rot.turno)} · ${h(fechaDMY(rot.fecha))} <span class="pill ${rot.cerrada ? "" : "warn"}" style="vertical-align:middle">${rot.cerrada ? "Cerrada" : "En curso"}</span></h1><div class="sub">Generada por <b>${h(rot.por)}</b>${rot.en ? ` · ${h(horaDe(rot.en))}` : ""}${rot.cerrada ? " · ya no se le agregan módulos (se cerró el turno o se abrió otra marcación)" : ""}</div></div>
      <div class="tools mrc-tools"><button class="btn sm mrc-volver" data-volver title="Volver a las marcaciones" aria-label="Volver a las marcaciones">←</button>${window.FRECS_WEB ? `<button class="btn sm mrc-gen" data-mrc="pdf" title="Tarjeta de marcación de cada módulo, carta vertical">Generar PDF</button><button class="btn sm mrc-imp" data-mrc="imp" title="Imprimir las tarjetas de marcación">Imprimir marcación</button>` : ""}${botonesPDF("ROTULACION", "Lista de la marcación", rot.id)}${window.FRECS_WEB ? `<button class="btn sm ic-only" data-jpg="ROTULACION" data-id="${h(rot.id)}" title="Descargar foto" aria-label="Descargar foto de la rotulación"><span class="ic">🖼️</span></button>` : ""}<button class="btn sm icon del" data-elim title="Quitar esta rotulación" aria-label="Quitar esta rotulación">${ICO_DEL}</button></div></div>
    <section class="card rot-agregar ${rot.cerrada ? "hidden" : ""}"><div id="roB"><h3 style="margin-top:0">＋ Agregar módulo</h3><div class="rep-busca"><input type="search" id="roQ" placeholder="Módulo (ej: B12)" autocomplete="off" autocapitalize="characters" enterkeyhint="done"></div><div id="roN"></div></div>
      <div id="roF" class="hidden"></div></section>
    <section id="roL"></section>`;
  // Si lo escrito no coincide con ningún módulo con producto, se avisa ahí mismo (sin error) y se puede usar igual
  const sinMod = t => { $("#roN", el).innerHTML = t ? `<div class="note warn rot-nomod">«${h(limpiarMod(t))}» no tiene producto en el aplicativo. Revisa el nombre o <button type="button" class="link" data-usar="${h(limpiarMod(t))}">agrégalo de todas formas</button>.</div>` : ""; };
  autoModulo($("#roQ", el), mods, x => { sinMod(""); elegirModulo(x.m, x); }, { sinCoincidencia: sinMod,
    alEnter: () => { const t = limpiarMod($("#roQ", el).value.trim()), x = mods.find(y => y.m === t); if (x) { $("#roQ", el).value = ""; elegirModulo(t, x); } else if (t) sinMod(t); } });
  const guardar = async obj => { rot = await api("webRotItem", rot.id, obj); pintarLista(); };
  el.onclick = async e => {
    if (e.target.closest("[data-volver]")) return ir("rotular");
    const mrc = e.target.closest("[data-mrc]");
    if (mrc) {
      if (!rot.items.length) { toast("Agrega primero los módulos.", "warn"); return; }
      const htmls = rot.items.map(it => marcaHtml(marcaDeModulo(it, rot)));
      if (mrc.dataset.mrc === "imp") return trjImprimir(htmls, "portrait");
      ocupado(mrc, true, "Armando…");
      try { await trjPdf(htmls, "portrait", `Marcacion_T${rot.turno}_${String(rot.fecha || "").replace(/-/g, "")}.pdf`); }
      catch (er) { toast(er.message || "No se pudo armar el PDF.", "bad", 6000); }
      ocupado(mrc, false);
      return;
    }
    if (e.target.closest("[data-elim]")) {
      if (!(await confirmar("Quitar rotulación", `¿Quitar la rotulación del turno ${h(rot.turno)} del ${h(fechaDMY(rot.fecha))} con ${rot.items.length} módulos?`, "Quitar", true))) return;
      try { await api("webRotEliminar", rot.id); toast("Rotulación quitada", "ok"); ir("rotular"); } catch (er) { toast(er.message, "bad"); }
      return;
    }
    if (e.target.closest("[data-cancel]")) { form = null; pintarForm(); $("#roQ", el).focus(); return; }
    const us = e.target.closest("[data-usar]"); if (us) { $("#roQ", el).value = ""; $("#roN", el).innerHTML = ""; elegirModulo(us.dataset.usar, null); return; }
    const s = e.target.closest(".rot-skus [data-sku]");
    if (s && form) { Object.assign(form, rotDatos(form.x, s.dataset.sku)); form.estSis = form.est; if (rotCap(form.m) !== null) form.est = rotCap(form.m); pintarForm(); return; }
    if (e.target.closest("#roOk") && form) {
      const v = $("#roV", el).value, est = $("#roE", el).value.trim().replace(",", ".");
      if (!form.sku) { toast("Escoge el producto.", "warn"); $("#roP", el).focus(); return; }
      if (est !== "" && !(Number(est) >= 0)) { toast("Escribe las estibas con números.", "warn"); return; }
      const btn = $("#roOk", el); ocupado(btn, true);
      try { await guardar({ m: form.m, sku: form.sku, prod: form.prod, vence: v, est: est, estSis: form.estSis === null ? "" : form.estSis }); toast(`${form.m} agregado`, "ok", 2000); form = null; pintarForm(); }
      catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
      return;
    }
    const t = e.target.closest("[data-todos]");
    if (t) {
      const campo = t.dataset.todos, ids = rot.items.filter(i => !i[campo]).map(i => i.id);
      try { rot = await api("webRotMarcar", rot.id, ids, campo, true); pintarLista(); toast(campo === "impreso" ? "Todos marcados como impresos" : "Todos marcados como rotulados", "ok"); } catch (er) { toast(er.message, "bad"); }
      return;
    }
    const row = e.target.closest(".rot-row[data-id]"); if (!row) return;
    const it = rot.items.find(i => String(i.id) === row.dataset.id); if (!it) return;
    if (e.target.closest("[data-q]")) {
      if (!(await confirmar("Quitar módulo", `¿Quitar <b>${h(it.m)}</b> de la rotulación?`, "Quitar", true))) return;
      try { rot = await api("webRotQuitar", rot.id, it.id); pintarLista(); } catch (er) { toast(er.message, "bad"); }
      return;
    }
    if (e.target.closest("[data-ed]")) return modalRotItem(rot, it, async obj => { await guardar(obj); });
  };
  el.onchange = async e => {
    const mk = e.target.closest("[data-mk]"); if (!mk) return;
    const row = mk.closest(".rot-row[data-id]"), v = mk.checked;
    mk.closest(".rot-chk").classList.toggle("on", v);
    if (mk.dataset.mk === "impreso") row.classList.toggle("impreso", v);
    try { rot = await api("webRotMarcar", rot.id, [+row.dataset.id], mk.dataset.mk, v); pintarLista(); }
    catch (er) { mk.checked = !v; mk.closest(".rot-chk").classList.toggle("on", !v); toast(er.message, "bad"); }
  };
  pintarLista();
}
// Días que faltan para vencer (texto corto)
function diasA(v) {
  const d = Math.round((tV(v) - tV(new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10))) / 864e5);
  return d < 0 ? `vencido hace ${-d} d` : `${d} d`;
}
function modalRotItem(rot, it, alGuardar) {
  let prod = { sku: it.sku, prod: it.prod };
  const c = abrirModal(`<h3>Corregir ${modChip(it.m)}</h3>
    ${campoAuto("reP", "Producto: nombre o SKU", it.sku ? `${it.sku} · ${it.prod}` : "")}
    <div class="grid2 rot-campos"><label class="field"><span>Vencimiento</span><input type="date" id="reV" value="${h(it.vence)}"></label>
      <label class="field"><span>Estibas${it.estSis !== null && it.estSis !== undefined ? ` <span class="muted small">(sistema: ${fm(it.estSis)})</span>` : ""}</span><input type="text" inputmode="decimal" id="reE" value="${it.est === null || it.est === undefined ? "" : h(it.est)}"></label></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="reOk">Guardar</button></div>`);
  autoSku($("#reP", c), x => { prod = { sku: x.sku, prod: x.prod }; });
  $("#reOk", c).onclick = async () => {
    const est = $("#reE", c).value.trim().replace(",", ".");
    if (est !== "" && !(Number(est) >= 0)) return toast("Escribe las estibas con números.", "warn");
    const btn = $("#reOk", c); ocupado(btn, true);
    try { await alGuardar({ id: it.id, m: it.m, sku: prod.sku, prod: prod.prod, vence: $("#reV", c).value, est: est }); ocupado(btn, false); cerrarModal(true); toast("Corregido", "ok"); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
  };
}

// =====================================================================
// ACTUALIZACIÓN DE BODEGA: qué sección o módulo lleva más tiempo sin actualizarse en el WMS
// Son 3 turnos y no alcanza a actualizarse todo en cada uno: el que entra mira lo más reciente
// y sigue con lo que lleva más tiempo. Cada módulo toma la hora de su última actualización en el
// WMS (la más reciente de sus lotes) y usa la misma escala que «Act:»:
// 🟢 menos de 8 h · 🟡 8 a 16 h · 🟠 16 a 24 h · 🔴 más de 24 h.
// Los módulos vacíos no cuentan (el WMS no trae fecha para ellos).
// =====================================================================
const ACT_NIV = [
  { k: "v", t: "Menos de 8 h", max: 8 },
  { k: "a", t: "8 a 16 h", max: 16 },
  { k: "n", t: "16 a 24 h", max: 24 },
  { k: "r", t: "Más de 24 h", max: Infinity }
];
const ACT_EMO = { v: "🟢", a: "🟡", n: "🟠", r: "🔴", x: "⚪" };
const nivelAct = hrs => hrs === null ? "x" : ACT_NIV.find(n => hrs < n.max).k;
const haceTxt = hrs => {
  if (hrs === null) return "sin fecha";
  const m = Math.round(hrs * 60), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60);
  return d > 0 ? `hace ${d}d ${hh}h` : hh > 0 ? `hace ${hh}h ${m % 60}m` : `hace ${m % 60}m`;
};
// Un módulo por fila: su última actualización (la más reciente de sus lotes con producto)
function modulosActualizacion(inv) {
  const ahora = Date.now(), mods = {};
  inv.forEach(i => {
    if (!i.fis) return;
    const x = mods[i.m] = mods[i.m] || { m: i.m, sec: seccionMod(i.m), t: null, lotes: 0, prods: new Set() };
    x.lotes++; x.prods.add(i.p);
    const t = i.act ? new Date(i.act).getTime() : NaN;
    if (!isNaN(t) && (x.t === null || t > x.t)) x.t = t;
  });
  return Object.values(mods).map(x => { const hrs = x.t === null ? null : Math.max(0, (ahora - x.t) / 36e5); return Object.assign(x, { hrs: hrs, niv: nivelAct(hrs), prods: [...x.prods] }); });
}
// Secciones: la más urgente es la que tiene el módulo con más tiempo sin actualizar
function seccionesActualizacion(mods) {
  const g = {};
  mods.forEach(x => (g[x.sec] = g[x.sec] || { sec: x.sec, mods: [] }).mods.push(x));
  return Object.values(g).map(s => {
    s.mods.sort(cmpMod);
    const con = s.mods.filter(x => x.hrs !== null);
    s.viejo = con.reduce((a, x) => (!a || x.hrs > a.hrs ? x : a), null);
    s.nuevo = con.reduce((a, x) => (!a || x.hrs < a.hrs ? x : a), null);
    s.cuenta = { v: 0, a: 0, n: 0, r: 0, x: 0 }; s.mods.forEach(x => s.cuenta[x.niv]++);
    s.niv = s.viejo ? s.viejo.niv : "x";
    s.al = s.mods.length ? Math.round((s.cuenta.v + s.cuenta.a + s.cuenta.n) / s.mods.length * 100) : 0;   // % actualizado en las últimas 24 h
    return s;
  }).sort((a, b) => (b.viejo ? b.viejo.hrs : -1) - (a.viejo ? a.viejo.hrs : -1));
}
VISTAS.actualizacion = async (el, p, vigente) => {
  const inv = await cargarInv();
  if (!vigente()) return;
  const mods = modulosActualizacion(inv), secs = seccionesActualizacion(mods);
  let modo = ls.get("actModo", "sec"), q = "", nivF = "";
  const recSec = secs.slice().filter(s => s.nuevo).sort((a, b) => a.nuevo.hrs - b.nuevo.hrs)[0];
  const sig = secs.filter(s => s.viejo && s.niv !== "v").slice(0, 3);
  el.innerHTML = cab("🕒 Actualización de bodega", "Qué sección o módulo lleva más tiempo sin actualizarse en el WMS. Cada módulo toma la hora de su última actualización. El que entra al turno sigue con lo que lleva más tiempo (arriba). Los datos son los de la última sincronización (⟳); los módulos vacíos no cuentan.") +
    `<div class="act-res">
      <div class="card act-k"><div class="act-kt">✅ Lo más reciente</div>${recSec ? `<div class="act-kv">${h(nombreSeccion(recSec.sec))}</div><div class="small">${ACT_EMO[recSec.nuevo.niv]} ${h(recSec.nuevo.m)} · ${h(haceTxt(recSec.nuevo.hrs))}</div>` : `<div class="muted">—</div>`}</div>
      <div class="card act-k act-sig"><div class="act-kt">👉 Debería actualizarse</div>${sig.length ? sig.map((s, k) => `<button type="button" class="act-sig-b ${k === 0 ? "uno" : ""}" data-sec="${h(s.sec)}"><b>${h(nombreSeccion(s.sec))}</b> <span class="small">${ACT_EMO[s.niv]} ${h(haceTxt(s.viejo.hrs))} · ${s.cuenta.r + s.cuenta.n + s.cuenta.a} de ${s.mods.length} pendientes</span></button>`).join("") : `<div class="small">Todo está al día (menos de 8 h).</div>`}</div>
    </div>
    <div class="act-ley">${ACT_NIV.map(n => `<span class="act-chip ${n.k}" data-niv="${n.k}">${ACT_EMO[n.k]} ${n.t} <b>${mods.filter(x => x.niv === n.k).length}</b></span>`).join("")}</div>
    <div class="lista-tools"><div class="seg" id="acM"><button data-m="sec">Por secciones</button><button data-m="mod">Por módulos</button></div>
      <input type="search" id="acQ" placeholder="Buscar sección o módulo (ej: B, B12)" autocomplete="off"><span class="count" id="acC"></span></div>
    <div id="acL"></div>`;
  const modChipAct = x => `<span class="act-m ${x.niv}" title="${h(x.prods.join(" / "))}"><b>${h(x.m)}</b><span>${h(haceTxt(x.hrs).replace("hace ", ""))}</span></span>`;
  const pintar = () => {
    $$("#acM button", el).forEach(b => b.classList.toggle("on", b.dataset.m === modo));
    $$(".act-chip", el).forEach(c => c.classList.toggle("on", c.dataset.niv === nivF));
    const nq = norm(q).replace(/\s+/g, "");
    if (modo === "sec") {
      const f = secs.filter(s => (!nq || norm(s.sec + nombreSeccion(s.sec)).replace(/\s+/g, "").includes(nq) || s.mods.some(x => norm(x.m).startsWith(nq))) && (!nivF || s.cuenta[nivF]));
      $("#acC", el).textContent = `${f.length} secciones`;
      $("#acL", el).innerHTML = f.length ? `<div class="act-secs">${f.map(s => {
        const ab = abierto("acts", s.sec);
        const ms = s.mods.filter(x => !nivF || x.niv === nivF);
        return `<article class="card plegable act-sec n-${s.niv} ${ab ? "abierto" : ""}" data-sec="${h(s.sec)}">
          <div class="pl-cab" data-plegar="acts|${h(s.sec)}" role="button" tabindex="0" aria-expanded="${ab}">
            <div class="act-st"><div class="act-sn">${ACT_EMO[s.niv]} ${h(nombreSeccion(s.sec))} <span class="sec-n">${s.mods.length}</span></div>
              <div class="small">Más viejo: <b>${s.viejo ? `${h(s.viejo.m)} · ${h(haceTxt(s.viejo.hrs))}` : "—"}</b> · Más reciente: <b>${s.nuevo ? `${h(s.nuevo.m)} · ${h(haceTxt(s.nuevo.hrs))}` : "—"}</b></div>
              <div class="act-cnt">${["v", "a", "n", "r"].filter(k => s.cuenta[k]).map(k => `<span class="act-mini ${k}">${ACT_EMO[k]} ${s.cuenta[k]}</span>`).join("")}</div>
              <div class="act-bar" title="Actualizado en las últimas 24 h: ${s.al}%">${["v", "a", "n", "r", "x"].map(k => s.cuenta[k] ? `<i class="${k}" style="flex:${s.cuenta[k]}"></i>` : "").join("")}</div></div>
            <span class="pl-flecha" aria-hidden="true">▾</span></div>
          <div class="pl-cuerpo"><div class="act-mods">${ms.map(modChipAct).join("") || `<span class="muted small">Nada con ese filtro.</span>`}</div></div></article>`;
      }).join("")}</div>` : vacio("Nada coincide.", "🔎");
    } else {
      const f = mods.filter(x => (!nq || norm(x.m).replace(/\s+/g, "").startsWith(nq) || norm(x.sec).startsWith(nq)) && (!nivF || x.niv === nivF))
        .sort((a, b) => (b.hrs === null ? -1 : b.hrs) - (a.hrs === null ? -1 : a.hrs));
      $("#acC", el).textContent = `${f.length} módulos`;
      $("#acL", el).innerHTML = f.length ? `<div class="act-lista">${f.map(x => `<div class="act-row ${x.niv}"><span class="act-m ${x.niv}"><b>${h(x.m)}</b></span>
        <div class="act-rt"><b>${ACT_EMO[x.niv]} ${h(haceTxt(x.hrs))}</b><div class="small muted">${h(nombreSeccion(x.sec))} · ${h(x.prods.join(" / "))}</div></div></div>`).join("")}</div>` : vacio("Nada coincide.", "🔎");
    }
  };
  $("#acM", el).onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; modo = b.dataset.m; ls.set("actModo", modo); pintar(); };
  $("#acQ", el).oninput = e => { q = e.target.value.trim(); pintar(); };
  el.onclick = e => {
    const c = e.target.closest(".act-chip[data-niv]"); if (c) { nivF = nivF === c.dataset.niv ? "" : c.dataset.niv; pintar(); return; }
    const s = e.target.closest(".act-sig-b[data-sec]");
    if (s) { modo = "sec"; S.abiertos.acts = S.abiertos.acts || {}; S.abiertos.acts[s.dataset.sec] = true; q = ""; $("#acQ", el).value = ""; nivF = ""; pintar(); const a = $(`.act-sec[data-sec="${s.dataset.sec}"]`, el); if (a) a.scrollIntoView({ behavior: "smooth", block: "start" }); }
  };
  pintar();
};

// =====================================================================
// MÓDULOS EN CONSUMO POR CANAL
// El verificador, el rotador o el administrador marcan de qué módulo se está cargando un producto
// para T1, T2 o KA (un módulo puede estar en varios canales). Si la fecha no cumple los días
// mínimos del canal se avisa y se puede marcar igual (queda «forzado»). La marca se quita a mano
// o sola cuando, al sincronizar, ese producto ya no está en el módulo. Todos los roles la ven.
// =====================================================================
const puedeMarcar = () => !!S.usuario && ["verificador", "validador", "administrador"].includes(S.usuario.rol);
// S.marcas: [id, sku, producto, módulo, canal, forzado, días, mínimo, por, en, nota]
// v = fecha de vencimiento del lote marcado ("" en las marcas viejas: valen para todo el producto en el módulo)
const marcaObj = r => ({ id: r[0], sku: r[1], prod: r[2], m: r[3], canal: r[4], forzado: !!r[5], dias: r[6], min: r[7], por: r[8], en: r[9], nota: r[10] || "", v: r[11] || "" });
// Lotes con marca forzada: salen en «Disponible» (y en el canal marcado) aunque no cumplan o estén bloqueados
const forzadoEn = (i, canal) => typeof marcasDe === "function" && marcasDe(i.s, i.m, i.v).some(x => x.forzado && (!canal || x.canal === canal));
const marcasTodas = () => (S.marcas || []).map(marcaObj);
// Con v (fecha del lote): solo la marca de ese lote; sin v: todas las del producto en el módulo
const marcasDe = (sku, m, v) => marcasTodas().filter(x => x.sku === String(sku) && x.m === String(m) && (!v || !x.v || x.v === String(v).slice(0, 10))).sort((a, b) => a.canal.localeCompare(b.canal));
function guardarMarcas(lista) { S.marcas = Array.isArray(lista) ? lista : []; ls.setJ("marcas", S.marcas); if (S.usuario) pintarNav(); }
// Etiquetas para las tarjetas
function tagsMarcas(sku, m, v) {
  return marcasDe(sku, m, v).map(x => `<span class="tag t-cons" title="Marcado por ${h(x.por)} · ${h(fechaCorta(x.en))}${x.v ? ` · lote que vence ${h(fechaDMY(x.v))}` : ""}">🚚 Consumo ${h(CANALES[x.canal] || x.canal)} · @${h(x.por)}</span>${x.forzado ? `<span class="tag t-forz" title="La fecha no cumple los días mínimos de ${h(x.canal)}${x.nota ? " · Nota: " + h(x.nota) : ""}">⚠️ Forzado ${h(x.canal)}${x.nota ? ` · 📝 ${h(x.nota.length > 60 ? x.nota.slice(0, 58) + "…" : x.nota)}` : ""}</span>` : ""}`);
}
const botonMarcar = i => puedeMarcar() && i.fis ? `<button type="button" class="btn sm mc-btn" data-marcar="${h(i.s)}|${h(i.m)}|${h(i.v || "")}" title="Marcar este producto (este lote) en consumo">🚚 ${marcasDe(i.s, i.m, i.v).length ? "Marcado" : "Marcar"}</button>` : "";
// Ventana: escoger el canal (o quitar el que ya está)
// Marca solo el lote tocado (producto + fecha de vencimiento) en el módulo; sin fecha, el que vence primero
function modalMarcar(sku, m, v) {
  const lotes = (S.inv || []).filter(i => i.s === sku && i.m === m && i.fis && (!v || i.v === v));
  if (!lotes.length) return toast("Ese producto ya no está en el módulo.", "warn");
  const i = lotes.slice().sort((a, b) => a.d - b.d)[0];   // el que vence primero manda
  const tot = lotes.reduce((a, x) => ({ e: a.e + x.e, c: a.c + x.c, u: a.u + x.u }), { e: 0, c: 0, u: 0 });
  const pintar = () => {
    const ya = marcasDe(sku, m, i.v);
    return `<h3>🚚 Módulo en consumo</h3><div class="mc-info">${modChip(m)} <b>${skuTxt(sku, i.p)}</b><div class="small">${qty(tot.e, tot.c, tot.u)} · lote que vence <b>${h(i.vf)}</b> (${i.d === 9999 ? "sin fecha" : i.d + " días"})${!i.disp ? ` · <span class="pill bad">BLOQ</span>` : ""}</div></div>
      <p class="small muted">¿Para qué canal se está cargando de este módulo? Puede estar en varios.</p>
      <div class="mc-cans">${["T1", "T2", "KA"].map(c => { const mk = ya.find(x => x.canal === c), ok = cumpleCanal(i, c), mn = (i.min || {})[c];
        return `<div class="mc-can ${mk ? "on" : ""} ${ok ? "si" : "no"}"><div><b>${h(CANALES[c])}</b><div class="small">${ok ? `✅ Cumple (mínimo ${h(mn)} días)` : `⛔ No cumple${!i.disp ? " (bloqueado)" : ` · mínimo ${h(mn)} días`}`}</div>
          ${mk ? `<div class="small">Marcado por <b>${h(mk.por)}</b> · ${h(fechaCorta(mk.en))}${mk.forzado ? ` <span class="tag t-forz">⚠️ Forzado</span>` : ""}</div>${mk.nota ? `<div class="small">📝 ${h(mk.nota)}</div>` : ""}` : ""}</div>
          ${mk ? `<button class="btn sm del" data-q="${h(mk.id)}">Quitar</button>` : `<button class="btn sm ${ok ? "primary" : "warn"}" data-c="${c}">Marcar</button>`}</div>`; }).join("")}</div>
      <div class="modal-actions"><button class="btn" data-x>Cerrar</button></div>`;
  };
  const c = abrirModal(pintar());
  // Al volver a pintar la ventana, «Cerrar» necesita su acción otra vez
  const repintarModal = () => { c.innerHTML = pintar(); c.querySelectorAll("[data-x]").forEach(b => b.onclick = () => cerrarModal()); };
  c.onclick = async e => {
    const b = e.target.closest("[data-c],[data-q]"); if (!b || b.disabled) return;
    if (b.dataset.q) {
      b.disabled = true;
      try { guardarMarcas(await api("webMarcaQuitar", b.dataset.q)); toast("Se quitó de consumo", "ok"); repintarModal(); repintar(); } catch (er) { b.disabled = false; toast(er.message, "bad", 6000); }
      return;
    }
    const canal = b.dataset.c;
    if (!cumpleCanal(i, canal)) cerrarModal(true);
    if (b.isConnected) b.disabled = true;
    const hecho = await marcarCanal(sku, m, canal, i);
    if (hecho) { if (c.isConnected) repintarModal(); repintar(); }
    else if (b.isConnected) b.disabled = false;
  };
}
// Marca un módulo en consumo para un canal con la validación de siempre: si la fecha no cumple los días
// mínimos (o está bloqueado) avisa y deja marcarlo forzado, con una nota opcional. i = el lote que manda
// (el que vence primero). Devuelve true si quedó marcado.
// Vigilante FEFO: lotes más viejos del mismo producto que cumplen el canal y no se están tomando
// (fuera de KA / PREV, sin reporte de vacío y sin marca para ese canal)
function fefoMasViejos(sku, m, canal, i) {
  if (!i.v) return [];
  return (S.inv || []).filter(x => x.s === sku && x.fis && x.v && tV(x.v) < tV(i.v) && !(x.m === m && x.v === i.v) && !x.esOp && cumpleCanal(x, canal)
      && !repVacio(x.m) && !marcasDe(x.s, x.m, x.v).some(k => k.canal === canal))
    .sort((a, b) => tV(a.v) - tV(b.v) || cmpMod(a, b));
}
// Pregunta qué hacer cuando hay producto más viejo: { accion: "otro", x } | { accion: "igual", nota } | null
function confirmarFefo(sku, m, canal, i, viejos) {
  return new Promise(res => {
    const lis = viejos.slice(0, 4);
    const c = abrirModal(`<h3>🔁 Hay producto más viejo (FEFO)</h3>
      <p class="muted">${modChip(m)} ${skuTxt(sku, i.p)} vence el <b>${h(i.vf)}</b>, pero hay lotes que vencen antes y también cumplen ${h(CANALES[canal])}:</p>
      <div class="ff-l">${lis.map((x, k) => `<div class="ff-i">${modChip(x.m)}<div class="ff-d"><b>Vence ${h(x.vf)}</b> · ${x.d} días<div class="small">${qty(x.e, x.c, x.u, x.emp)}</div></div><button type="button" class="btn sm primary" data-ff="${k}">Marcar este</button></div>`).join("")}</div>
      ${viejos.length > lis.length ? `<div class="small muted">Y ${viejos.length - lis.length} más.</div>` : ""}
      <label class="field"><span>Si igual vas a sacar de ${h(m)}: ¿por qué? (opcional)</span><textarea id="ffN" rows="2" maxlength="300" placeholder="Ej.: el otro está tapado, lo pidió el supervisor…"></textarea></label>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn warn" id="ffIgual">Marcar ${h(m)} igual</button></div>`, { onClose: () => res(null) });
    c.querySelectorAll("[data-ff]").forEach(b => b.onclick = () => { modalOnClose = null; cerrarModal(true); res({ accion: "otro", x: lis[+b.dataset.ff] }); });
    $("#ffIgual", c).onclick = () => { const nota = $("#ffN", c).value.trim(); modalOnClose = null; cerrarModal(true); res({ accion: "igual", nota: nota }); };
  });
}
async function marcarCanal(sku, m, canal, i, sinFefo) {
  const ok = cumpleCanal(i, canal), mn = (i.min || {})[canal];
  let nota = "";
  // FEFO: si cumple el canal pero hay un lote más viejo que también cumple y nadie lo está tomando, se avisa
  if (ok && !sinFefo) {
    const viejos = fefoMasViejos(sku, m, canal, i);
    if (viejos.length) {
      const r = await confirmarFefo(sku, m, canal, i, viejos);
      if (!r) return false;
      if (r.accion === "otro") return marcarCanal(sku, r.x.m, canal, r.x, true);
      nota = r.nota ? `FEFO: ${r.nota}` : "FEFO: había un lote más viejo";
    }
  }
  if (!ok) {
    const motivo = !i.disp ? "está <b>bloqueado</b> en el WMS" : `vence en <b>${i.d === 9999 ? "?" : i.d} días</b> y ${h(CANALES[canal])} pide <b>${h(mn)}</b>`;
    const r = await confirmarForzado(`⛔ No está disponible para ${CANALES[canal]}`, `${h(m)} · ${skuTxt(sku, i.p)} ${motivo}.<br><br>¿Marcarlo de todas formas? Quedará con la etiqueta <b>⚠️ Marcado forzado</b>.`);
    if (!r) return false;
    nota = r.nota;
  }
  try {
    guardarMarcas(await api("webMarcaPoner", { sku: sku, producto: i.p, modulo: m, vence: i.v || "", canal: canal, forzado: !ok, dias: i.d === 9999 ? "" : String(i.d), minimo: mn === undefined ? "" : String(mn), nota: nota }));
    toast(`${m} en consumo para ${CANALES[canal]}${ok ? "" : " (forzado)"}${sinFefo ? " · el lote más viejo" : ""}`, ok ? "ok" : "warn", 3500);
    return true;
  } catch (er) { toast(er.message, "bad", 6000); return false; }
}
// Confirmación del marcado forzado con nota opcional: resuelve { nota } o null si cancela
function confirmarForzado(titulo, texto) {
  return new Promise(res => {
    const c = abrirModal(`<h3>${h(titulo)}</h3><p class="muted">${texto}</p>
      <label class="field"><span>Nota (opcional): por qué se marca forzado</span><textarea id="mfN" rows="2" maxlength="300" placeholder="Ej.: lo pidió el supervisor, cliente lo acepta…"></textarea></label>
      <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn danger" id="mfOk">Marcar forzado</button></div>`, { onClose: () => res(null) });
    $("#mfOk", c).onclick = () => { const nota = $("#mfN", c).value.trim(); modalOnClose = null; cerrarModal(true); res({ nota: nota }); };
  });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-marcar]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const [s, m, v] = b.dataset.marcar.split("|"); modalMarcar(s, m, v || ""); }, true);

// Sección «Módulos en consumo»: las marcas activas con lo que hay hoy en el módulo y su última actualización
VISTAS.enconsumo = async (el, p, vigente) => {
  const [inv] = await Promise.all([cargarInv(), api("webMarcas").then(guardarMarcas).catch(() => null)]);
  if (!vigente()) return;
  let canal = ls.get("mcCanal", "") , q = "";
  el.innerHTML = cab("🚚 Módulos en consumo", "De qué módulo se está cargando cada producto y para qué canal. Los marca el verificador, el rotador o el administrador; se quitan a mano, al reportar el módulo vacío o solos cuando el producto sale del módulo. Arriba, los que llevan más tiempo sin actualizarse en el WMS.") +
    `<div class="lista-tools"><div class="seg" id="mcF"><button data-c="">Todos</button>${["T1", "T2", "KA"].map(c => `<button data-c="${c}">${h(CANALES[c])}</button>`).join("")}</div>
      <input type="search" id="mcQ" placeholder="Buscar SKU, producto o módulo…" autocomplete="off"><span class="count" id="mcC"></span></div><div id="mcL"></div>`;
  const pintar = () => {
    $$("#mcF button", el).forEach(b => b.classList.toggle("on", b.dataset.c === canal));
    const nq = norm(q).split(/\s+/).filter(x => x);
    const lis = marcasTodas().filter(x => (!canal || x.canal === canal) && (!nq.length || coincide(norm(`${x.sku} ${x.prod} ${x.m}`), nq) > 0)).map(x => {
      const lotes = inv.filter(i => i.s === x.sku && i.m === x.m && i.fis && (!x.v || i.v === x.v));
      const t = lotes.reduce((a, i) => { const tt = i.act ? new Date(i.act).getTime() : NaN; return isNaN(tt) ? a : Math.max(a, tt); }, 0);
      const hrs = t ? Math.max(0, (Date.now() - t) / 36e5) : null;
      return Object.assign(x, { lotes: lotes, hrs: hrs, niv: nivelAct(hrs), tot: lotes.reduce((a, i) => ({ e: a.e + i.e, c: a.c + i.c, u: a.u + i.u }), { e: 0, c: 0, u: 0 }), vf: lotes[0] ? lotes[0].vf : "", d: lotes.length ? Math.min(...lotes.map(i => i.d)) : null, vida: lotes[0] ? lotes[0].vida : "sin" });
    }).sort((a, b) => (b.hrs === null ? -1 : b.hrs) - (a.hrs === null ? -1 : a.hrs));
    $("#mcC", el).textContent = `${lis.length} módulos`;
    // Por familia (PET, Lata, Retornable, TW, Barril, otros), como la entrega; dentro, lo que lleva más tiempo sin actualizarse primero
    const tarjeta = x => `<article class="card inv mc-card v-${h(x.vida)}">
        <div class="row sb"><span class="mod-l">${modChip(x.m)}<span class="pill mc-canal">${h(CANALES[x.canal])}</span>${x.forzado ? `<span class="tag t-forz">⚠️ Forzado</span>` : ""}</span>${puedeMarcar() ? `<button class="btn sm del" data-quitar="${h(x.id)}" title="Quitar de consumo">Quitar</button>` : ""}</div>
        <div class="prod">${skuTxt(x.sku, x.prod)}</div>
        ${x.lotes.length ? `${qty(x.tot.e, x.tot.c, x.tot.u)}<div class="vence">Vence <b>${h(x.vf)}</b>${x.d !== null && x.d !== 9999 ? ` · ${x.d} días` : ""}</div>` : `<div class="muted small">El WMS ya no muestra el producto aquí (se quita en la próxima sincronización).</div>`}
        <div class="mc-act act-${h(x.niv)}">${ACT_EMO[x.niv]} Actualizado en el WMS ${h(haceTxt(x.hrs))}</div>
        <div class="small muted">Marcado por <b>${h(x.por)}</b> · ${h(fechaCorta(x.en))}${x.forzado && x.min !== null ? ` · tenía ${h(x.dias)} d (pide ${h(x.min)})` : ""}</div>${x.nota ? `<div class="small">📝 ${h(x.nota)}</div>` : ""}
        <div class="row"><button class="btn sm" data-sku="${h(x.sku)}">📡 Ver stock</button>${vistaPermitida("repvacio") ? `<button class="btn sm" data-vacio="${h(x.m)}" title="Reportar ${h(x.m)} como vacío (se quita de consumo)">⬜ Reportar vacío</button>` : ""}</div></article>`;
    const fams = {};
    lis.forEach(x => { const f = famDe(x.sku, x.prod); (fams[f] = fams[f] || []).push(x); });
    const orden = Object.keys(fams).sort((a, b) => rangoPres(a) - rangoPres(b) || a.localeCompare(b));
    $("#mcL", el).innerHTML = lis.length ? orden.map(f => `<h3 class="mc-fam">${h(NOMBRE_PRES[f] || f)} <span class="sec-n">${fams[f].length}</span></h3><div class="grid">${fams[f].map(tarjeta).join("")}</div>`).join("")
      : vacio(marcasTodas().length ? "Nada coincide." : "No hay módulos marcados en consumo. Se marcan con «🚚 Marcar» en Stock o Por módulo. Al reportar un módulo vacío se quita de aquí.", "🚚");
  };
  $("#mcF", el).onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; canal = b.dataset.c; ls.set("mcCanal", canal); pintar(); };
  $("#mcQ", el).oninput = e => { q = e.target.value.trim(); pintar(); };
  el.onclick = async e => {
    const s = e.target.closest("[data-sku]"); if (s) return ir("stock", { sku: s.dataset.sku });
    // ⬜ Reportar vacío desde aquí: el reporte quita el módulo de consumo (todas sus marcas)
    const v = e.target.closest("[data-vacio]");
    if (v) {
      const m = v.dataset.vacio;
      if (!(await confirmar("Reportar vacío", `¿Reportar <b>${h(m)}</b> como <b>vacío</b>? Se quita de módulos en consumo.`, "Sí, reportar"))) return;
      v.disabled = true;
      try {
        const lotes = inv.filter(i => i.m === m && i.fis);
        const r = await api("webReporteCrear", [Object.assign({ tipo: "VACIO", modulo: m, nota: "Desde módulos en consumo" }, typeof sistemaDe === "function" ? sistemaDe(lotes) : {})]);
        guardarRep(r.lista); if (typeof avisoGuardado === "function") avisoGuardado(r, `${m} reportado vacío`); else toast(`${m} reportado vacío`, "ok");
        guardarMarcas(await api("webMarcas")); pintar();
      } catch (er) { v.disabled = false; toast(er.message, "bad", 6000); }
      return;
    }
    const b = e.target.closest("[data-quitar]"); if (!b) return;
    const x = marcasTodas().find(y => y.id === b.dataset.quitar); if (!x) return;
    if (!(await confirmar("Quitar de consumo", `¿Quitar ${h(x.m)} · ${skuTxt(x.sku, x.prod)} de consumo para ${h(CANALES[x.canal])}?`, "Quitar", true))) return;
    try { guardarMarcas(await api("webMarcaQuitar", x.id)); toast("Se quitó de consumo", "ok"); pintar(); } catch (er) { toast(er.message, "bad", 6000); }
  };
  pintar();
};

// =====================================================================
// ⚠️ FECHA LARGA TAPANDO FECHA CORTA (secciones A, B, C, D e I)
// En un módulo de bodega puede haber el mismo producto con dos fechas (cada una con sus estibas).
// Si la fecha más larga se cargó DESPUÉS que la corta, lo más probable es que quedó adelante y la tapa.
// Solo cuenta lo DISPONIBLE: lo bloqueado va aparte (se pone en otro módulo cercano), así que no tapa.
// Otro producto distinto en el módulo tampoco se toma como tapado.
// Niveles: «probable» (la larga se cargó después) · «posible» (no se sabe el orden de carga) ·
// «adelante» (la corta se cargó de última: debería estar adelante; igual se avisa que hay 2 fechas).
// =====================================================================
const SECC_TAPADO = /^[ABCDI]\d+$/;
// «2026-10-15 06:56:09.691432+00» o ISO → milisegundos (0 si no se puede leer)
const tCarga = s => { if (!s) return 0; let x = String(s).trim().replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"); const t = Date.parse(x); return isNaN(t) ? 0 : t; };
function tapadoDe(sku, m) {
  if (!SECC_TAPADO.test(String(m || ""))) return null;
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.m === String(m) && i.fis && i.disp && i.v && (i.e > 0 || i.c > 0));
  const g = {};
  l.forEach(i => { const x = g[i.v] = g[i.v] || { v: i.v, vf: i.vf, e: 0, c: 0, t: 0 }; x.e += i.e || 0; x.c += i.c || 0; x.t = Math.max(x.t, tCarga(i.carga)); });
  const fechas = Object.values(g).sort((a, b) => tV(a.v) - tV(b.v));
  if (fechas.length < 2) return null;
  const corto = fechas[0], largos = fechas.slice(1);
  const tapan = largos.filter(x => x.t && corto.t && x.t > corto.t + 60000);
  const nivel = tapan.length ? "probable" : (!corto.t || largos.some(x => !x.t)) ? "posible" : "adelante";
  return { corto, largos, tapan, nivel, fechas };
}
const cantFecha = x => x.e > 0 ? `${fm(Math.round(x.e * 10) / 10)} est.` : `${fm(x.c)} cj`;
// Etiquetas para la tarjeta de un lote
function tagsTapado(i) {
  const t = i.fis && i.disp ? tapadoDe(i.s, i.m) : null;
  if (!t) return [];
  const otras = t.fechas.filter(x => x.v !== i.v).map(x => `${x.vf} (${cantFecha(x)})`).join(", ");
  if (i.v === t.corto.v) {
    const txt = t.nivel === "probable" ? `⚠️ Probablemente tapada por fecha larga: ${otras}`
      : t.nivel === "posible" ? `⚠️ 2 fechas en el módulo: puede estar tapada (${otras})`
      : `ℹ️ 2 fechas en el módulo: esta se cargó de última, debería estar adelante (${otras})`;
    return [`<span class="tag ${t.nivel === "adelante" ? "t-tap2" : "t-tap"}" title="Misma referencia con otra fecha en ${h(i.m)}. Lo bloqueado no cuenta (va aparte).">${h(txt)}</span>`];
  }
  const tapa = t.tapan.some(x => x.v === i.v);
  return [`<span class="tag t-tap2" title="En ${h(i.m)} también hay fecha más corta de este producto">🔁 Fecha más corta en el módulo: ${h(t.corto.vf)} (${h(cantFecha(t.corto))})${tapa ? " · probablemente la tapa" : ""}</span>`];
}

// =====================================================================
// AJUSTES SIN WMS (cuando el WMS está caído)
// Se trabaja con la última sincronización y se anota a mano lo que cambió:
//   · ➖ Saqué: cuántas estibas o cajas se sacaron de un producto en un módulo (primero el lote que vence antes)
//   · 📥 Guardé: un producto que se guardó en un módulo (vacío o reemplazando lo que había)
// Todo se ve al momento en Stock, Por módulo, FEFO, Pocos, PDF y el bot. Al sincronizar con el WMS
// se reemplaza por lo real y los ajustes dejan de contar. Se pueden deshacer antes de sincronizar.
// Lo hacen verificador, OPM, rotador y administrador.
// =====================================================================
const puedeAjustar = () => !!S.usuario && ["verificador", "opm", "validador", "administrador"].includes(S.usuario.rol);
// S.ajustes: [id, tipo, módulo, sku, producto, cant, unidad, vence, reemplazo, por, en, fijar_a]
const ajusteObj = r => ({ id: r[0], tipo: r[1], m: r[2], sku: r[3], prod: r[4], cant: Number(r[5]), un: r[6], vence: r[7], reemp: !!r[8], por: r[9], en: r[10], fijar: r[11] === null || r[11] === undefined ? null : Number(r[11]) });
const ajustesTodos = () => (S.ajustes || []).map(ajusteObj);
const ajustesDe = (sku, m) => ajustesTodos().filter(x => x.m === String(m) && (!sku || x.sku === String(sku)));
const unTxt = (n, un) => `${fm(n)} ${un === "cj" ? (n === 1 ? "caja" : "cajas") : (n === 1 ? "estiba" : "estibas")}`;
const cantAj = x => x.fijar === 0 ? `el producto (había ${unTxt(Math.round(x.cant * 10) / 10, x.un)})` : unTxt(x.fijar !== null ? x.fijar : x.cant, x.un);
const queAj = x => x.fijar === 0 ? "🗑️ Quitaron" : x.fijar !== null ? "✏️ Corrigieron a" : x.tipo === "SACAR" ? "➖ Sacaron" : (x.reemp ? "🔄 Reemplazaron con" : "📥 Guardaron");
// Puesto FEFO de ese producto en ese módulo (lo disponible en bodega, sin KA / PREV ni módulos reportados vacíos)
function posFefo(sku, m) {
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.fis && i.disp && !i.esOp && !repVacio(i.m)).sort(ordConsumo);
  const k = l.findIndex(i => i.m === String(m));
  return { n: k + 1, de: l.length, primero: l[0] || null };
}
const fefoTxt = (sku, m) => { const p = posFefo(sku, m); if (!p.n) return ""; return p.n === 1 ? `🥇 ${m} es el 1º en FEFO` : `#${p.n} de ${p.de} en FEFO · primero sale ${p.primero.m} (vence ${p.primero.vf})`; };
function guardarAjustes(l) { S.ajustes = Array.isArray(l) ? l : []; ls.setJ("ajustes", S.ajustes); }
// Etiquetas en las tarjetas
function tagsAjuste(sku, m) {
  const l = ajustesDe(sku, m);
  if (!l.length) return [];
  const p = posFefo(sku, m);
  return l.map(x => `<span class="tag t-aj" title="Anotado sin WMS · ${h(fechaCorta(x.en))}">${x.tipo === "PONER" ? "📥 Guardado sin WMS" : `${queAj(x)} ${h(cantAj(x))}`} · @${h(x.por)}</span>`)
    .concat(p.n ? [p.n === 1 ? `<span class="tag t-fefo1">🥇 1º en FEFO</span>` : `<span class="tag t-aj" title="Primero sale ${h(p.primero.m)} (vence ${h(p.primero.vf)})">#${p.n} de ${p.de} en FEFO · primero ${h(p.primero.m)}</span>`] : []);
}
// Botones de la tarjeta (cortos): ➖ Saqué (quien ajusta) · ✏️ Corregir y 🗑️ Quitar (rotador / administrador)
const botonSacar = i => !i.fis ? "" : (puedeAjustar() ? `<button type="button" class="btn sm aj-btn" data-sacar="${h(i.s)}|${h(i.m)}" title="Saqué de este módulo">➖ Saqué</button>` : "") +
  (puede("validador") ? `<button type="button" class="btn sm aj-btn" data-fijar="${h(i.s)}|${h(i.m)}" title="Corregir la cantidad que hay">✏️ Corregir</button><button type="button" class="btn sm aj-btn del" data-borrar="${h(i.s)}|${h(i.m)}" title="Quitar este producto del módulo">🗑️ Quitar</button>` : "");
// En Por módulo: añadir otro producto (quien ajusta) o reemplazar lo que hay (rotador / administrador)
const botonPoner = (m, conProducto) => (puedeAjustar() ? `<button class="btn sm aj-btn" data-poner="${h(m)}">📥 ${conProducto ? "Añadir otro producto" : "Guardé producto aquí"}</button>` : "") +
  (conProducto && puede("validador") ? `<button class="btn sm aj-btn" data-reemplazar="${h(m)}">🔄 Reemplazar producto</button>` : "");
// Después de un ajuste: inventario fresco y la pantalla de nuevo
async function trasAjuste(l, msj, sku, m) {
  guardarAjustes(l);
  try { await cargarInv(true); } catch (e) {}
  // Lo nuevo: si es el primero en FEFO o no
  if (sku && m) { const t = fefoTxt(sku, m); if (t) msj += " · " + t; }
  toast(msj, "ok", 9000);
  if (S.usuario) pintarNav();
  repintar();
}
// Lista de ajustes (con deshacer)
const filaAjuste = (x, conMod) => `<div class="aj-f"><div><b>${queAj(x)} ${h(cantAj(x))}</b>${conMod ? ` en ${modChip(x.m)}` : ""} · ${skuTxt(x.sku, x.prod)}${x.tipo === "PONER" && x.vence ? ` · vence ${h(fechaDMY(x.vence))}` : ""}${x.reemp ? ` <span class="small muted">(reemplazó lo que había)</span>` : ""}
    <div class="small muted">@${h(x.por)} · ${h(fechaCorta(x.en))}</div></div>${puedeAjustar() ? `<button class="btn sm" data-desh="${h(x.id)}">↩︎ Deshacer</button>` : ""}</div>`;
async function deshacerAjuste(id, btn) {
  const x = ajustesTodos().find(a => a.id === String(id)); if (!x) return;
  if (!(await confirmar("Deshacer", `¿Deshacer «${queAj(x).replace(/^\S+ /, "").toLowerCase()} ${h(cantAj(x))}» en ${h(x.m)}?`, "Deshacer", true))) return;
  if (btn && btn.isConnected) btn.disabled = true;
  try { await trasAjuste(await api("webAjusteDeshacer", id), "Ajuste deshecho"); }
  catch (er) { if (btn && btn.isConnected) btn.disabled = false; toast(er.message, "bad", 6000); }
}
// ➖ Saqué de este módulo
function modalSacar(sku, m) {
  const lotes = (S.inv || []).filter(i => i.s === sku && i.m === m && i.fis);
  if (!lotes.length) return toast("Ese producto ya no está en el módulo.", "warn");
  const i = lotes.slice().sort((a, b) => a.d - b.d)[0];
  const tot = lotes.reduce((a, x) => ({ e: a.e + x.e, c: a.c + x.c, u: a.u + x.u }), { e: 0, c: 0, u: 0 });
  let un = "est";
  const c = abrirModal(`<h3>➖ Saqué de ${modChip(m)}</h3><div class="mc-info"><b>${skuTxt(sku, i.p)}</b><div class="small">Hay: ${qty(tot.e, tot.c, tot.u)} · vence <b>${h(i.vf)}</b></div></div>
    <p class="small muted">Se descuenta de lo que trajo la última sincronización (primero el lote que vence antes). Cuando el WMS vuelva y se sincronice, manda lo del WMS.</p>
    <div class="aj-cant"><label class="field"><span>¿Cuánto sacaste?</span><input type="text" inputmode="decimal" id="ajC" placeholder="0" autocomplete="off"></label>
      <div class="seg seg-sm" id="ajU"><button type="button" data-u="est" class="on">Estibas</button><button type="button" data-u="cj">Cajas</button></div></div>
    <div class="small"><button type="button" class="link" data-todo>Saqué todo (queda vacío)</button></div>
    ${ajustesDe(sku, m).length ? `<div class="aj-lista"><div class="small muted">Ya anotado aquí:</div>${ajustesDe(sku, m).map(x => filaAjuste(x)).join("")}</div>` : ""}
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="ajOk">➖ Descontar</button></div>`);
  setTimeout(() => { const x = $("#ajC", c); if (x) x.focus(); }, 80);
  c.onclick = async e => {
    const u = e.target.closest("[data-u]"); if (u) { un = u.dataset.u; $$("#ajU button", c).forEach(b => b.classList.toggle("on", b === u)); return; }
    if (e.target.closest("[data-todo]")) { const cpe = i.cpe > 1 ? i.cpe : 0; un = cpe ? "cj" : "est"; $$("#ajU button", c).forEach(b => b.classList.toggle("on", b.dataset.u === un)); $("#ajC", c).value = String(un === "cj" ? tot.c : tot.e); return; }
    const d = e.target.closest("[data-desh]"); if (d) { cerrarModal(true); return deshacerAjuste(d.dataset.desh); }
    if (!e.target.closest("#ajOk")) return;
    const v = $("#ajC", c).value.trim().replace(",", ".");
    if (!(Number(v) > 0)) { toast("Escribe cuánto sacaste.", "warn"); $("#ajC", c).focus(); return; }
    const btn = $("#ajOk", c); ocupado(btn, true);
    try { const l = await api("webAjusteSacar", { modulo: m, sku: sku, cant: v, unidad: un }); ocupado(btn, false); cerrarModal(true); await trasAjuste(l, `${m}: se descontaron ${fm(Number(v))} ${un === "cj" ? "cajas" : "estibas"}`, sku, m); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
}
// 📥 Guardé un producto en un módulo (desde cualquier pantalla: si no se sabe el módulo, se escribe)
async function modalPoner(m0, sku0, reemp0) {
  const puedeReemp = puede("validador");
  await Promise.all([cargarCat().catch(() => null), cargarInv().catch(() => null)]);
  let m = m0 ? limpiarMod(m0) : "", prod = null, un = "est";
  if (sku0) { const c0 = (S.cat || []).find(x => x.sku === String(sku0)); if (c0) prod = { sku: c0.sku, prod: c0.prod }; }
  const infoMod = () => {
    if (!m) return `<p class="small muted">Escribe el módulo donde guardaste el producto (aunque esté vacío).</p>`;
    const hay = (S.inv || []).filter(i => i.m === m && i.fis), skus = [...new Set(hay.map(i => i.s))];
    return hay.length ? `<div class="mc-info small">En ${modChip(m)}, según la última sincronización, hay: ${skus.map(s => { const l2 = hay.filter(i => i.s === s); return `<div>${skuTxt(s, l2[0].p)} · ${fm(l2.reduce((a, i) => a + i.e, 0))} est</div>`; }).join("")}</div>
      ${puedeReemp ? `<label class="toggle aj-reemp"><input type="checkbox" id="ajR" ${reemp0 ? "checked" : ""}> Reemplaza lo que había (lo de antes ya no está en ${h(m)})</label>` : `<p class="small muted">Se añade junto a lo que ya hay. Quitar o reemplazar lo hace el rotador.</p>`}`
      : `<p class="small muted">${modChip(m)} está vacío según la última sincronización.</p>`;
  };
  const c = abrirModal(`<h3>${reemp0 ? "🔄 Reemplazar producto" : "📥 Guardé producto"}</h3>
    <label class="field"><span>Módulo</span><input type="search" id="ajM" value="${h(m)}" placeholder="Ej: B12" autocapitalize="characters" autocomplete="off"></label>
    <div id="ajH">${infoMod()}</div>
    <div style="margin-top:10px">${campoAuto("ajP", "Nombre o SKU", prod ? `${prod.sku} · ${prod.prod}` : "")}</div>
    <div class="grid2 rot-campos"><label class="field"><span>Vencimiento</span><input type="date" id="ajV"></label>
      <div class="aj-cant"><label class="field"><span>Cantidad</span><input type="text" inputmode="decimal" id="ajC" placeholder="0" autocomplete="off"></label>
      <div class="seg seg-sm" id="ajU"><button type="button" data-u="est" class="on">Estibas</button><button type="button" data-u="cj">Cajas</button></div></div></div>
    <p class="small muted">Se ve al momento en todo el aplicativo. Cuando el WMS vuelva y se sincronice, manda lo del WMS.</p>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="ajOk">📥 Guardar</button></div>`);
  const inM = $("#ajM", c);
  const ponerMod = v => { m = limpiarMod(v || ""); $("#ajH", c).innerHTML = infoMod(); };
  autoModulo(inM, modulosConProducto(S.inv || []), x => ponerMod(x.m), { primero: false, dejar: true, alEnter: () => ponerMod(inM.value) });
  inM.addEventListener("change", () => ponerMod(inM.value));
  inM.addEventListener("blur", () => setTimeout(() => { if (limpiarMod(inM.value) !== m) ponerMod(inM.value); }, 150));
  autoSku($("#ajP", c), x => { prod = x; });
  if (!m) setTimeout(() => inM.focus(), 80);
  c.onclick = async e => {
    const u = e.target.closest("[data-u]"); if (u) { un = u.dataset.u; $$("#ajU button", c).forEach(b => b.classList.toggle("on", b === u)); return; }
    if (!e.target.closest("#ajOk")) return;
    if (limpiarMod(inM.value) !== m) ponerMod(inM.value);
    const v = $("#ajC", c).value.trim().replace(",", "."), venc = $("#ajV", c).value, r = $("#ajR", c);
    if (!m) { toast("Escribe el módulo.", "warn"); inM.focus(); return; }
    if (!prod) { toast("Escoge el producto.", "warn"); $("#ajP", c).focus(); return; }
    if (!venc) { toast("Escribe el vencimiento.", "warn"); return; }
    if (!(Number(v) > 0)) { toast("Escribe la cantidad.", "warn"); $("#ajC", c).focus(); return; }
    const btn = $("#ajOk", c); ocupado(btn, true);
    try { const l = await api("webAjustePoner", { modulo: m, sku: prod.sku, cant: v, unidad: un, vence: venc, reemplazar: !!(r && r.checked) }); ocupado(btn, false); cerrarModal(true); await trasAjuste(l, `${m}: ${prod.sku} guardado`, prod.sku, m); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
}
// Botón arriba (en todas las pantallas) para verificador, OPM, rotador y administrador
function pintarFabAj() {
  const b = $("#ajFab"); if (!b) return;
  if (!b.onclick) b.onclick = () => modalPoner(S.vista === "modulo" ? (S.params || {}).mod || "" : "", S.vista === "stock" ? (S.params || {}).sku || ls.get("ultSku", "") : "");
  b.classList.toggle("hidden", !puedeAjustar());
}
// ✏️ Corregir la cantidad que hay (rotador o administrador)
function modalFijar(sku, m) {
  const lotes = (S.inv || []).filter(i => i.s === sku && i.m === m && i.fis);
  if (!lotes.length) return toast("Ese producto ya no está en el módulo.", "warn");
  const i = lotes.slice().sort((a, b) => a.d - b.d)[0];
  const tot = lotes.reduce((a, x) => ({ e: a.e + x.e, c: a.c + x.c, u: a.u + x.u }), { e: 0, c: 0, u: 0 });
  const eq = Math.round(lotes.reduce((a, x) => a + (x.cpe > 1 ? x.c / x.cpe : x.e), 0) * 10) / 10;
  let un = "est";
  const c = abrirModal(`<h3>✏️ Corregir cantidad en ${modChip(m)}</h3><div class="mc-info"><b>${skuTxt(sku, i.p)}</b><div class="small">El aplicativo dice: ${qty(tot.e, tot.c, tot.u)} · vence <b>${h(i.vf)}</b></div></div>
    <p class="small muted">Escribe lo que hay de verdad en el módulo. Si es menos se descuenta (primero lo que vence antes); si es más se suma al lote que vence primero.</p>
    <div class="aj-cant"><label class="field"><span>¿Cuánto hay?</span><input type="text" inputmode="decimal" id="ajC" value="${h(String(eq))}" autocomplete="off"></label>
      <div class="seg seg-sm" id="ajU"><button type="button" data-u="est" class="on">Estibas</button><button type="button" data-u="cj">Cajas</button></div></div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="ajOk">✏️ Guardar</button></div>`);
  setTimeout(() => { const x = $("#ajC", c); if (x) { x.focus(); x.select(); } }, 80);
  c.onclick = async e => {
    const u = e.target.closest("[data-u]"); if (u) { un = u.dataset.u; $$("#ajU button", c).forEach(b => b.classList.toggle("on", b === u)); $("#ajC", c).value = String(un === "cj" ? tot.c : eq); return; }
    if (!e.target.closest("#ajOk")) return;
    const v = $("#ajC", c).value.trim().replace(",", ".");
    if (v === "" || !(Number(v) >= 0)) { toast("Escribe la cantidad con números.", "warn"); $("#ajC", c).focus(); return; }
    const btn = $("#ajOk", c); ocupado(btn, true);
    try { const l = await api("webAjusteFijar", { modulo: m, sku: sku, cant: v, unidad: un }); ocupado(btn, false); cerrarModal(true); await trasAjuste(l, `${m}: ahora ${unTxt(Number(v), un)}`, sku, m); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
}
// 🗑️ Quitar el producto del módulo (rotador / administrador): queda en 0; se puede deshacer
async function quitarProducto(sku, m) {
  const lotes = (S.inv || []).filter(i => i.s === sku && i.m === m && i.fis); if (!lotes.length) return toast("Ese producto ya no está en el módulo.", "warn");
  const tot = lotes.reduce((a, x) => ({ e: a.e + x.e, c: a.c + x.c, u: a.u + x.u }), { e: 0, c: 0, u: 0 });
  if (!(await confirmar("🗑️ Quitar producto", `¿Quitar <b>${skuTxt(sku, lotes[0].p)}</b> de <b>${h(m)}</b>?<br><span class="small">Tiene ${qty(tot.e, tot.c, tot.u)}. Queda en 0 (se puede deshacer en Inicio). Para poner otro usa «📥 Añadir» o «🔄 Reemplazar».</span>`, "Quitar", true))) return;
  try { await trasAjuste(await api("webAjusteFijar", { modulo: m, sku: sku, cant: "0", unidad: "cj" }), `${sku} quitado de ${m}`); }
  catch (er) { toast(er.message, "bad", 7000); }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sacar],[data-poner],[data-desh],[data-fijar],[data-borrar],[data-reemplazar]"); if (!b || b.closest(".modal-card")) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.borrar) { const [s, m] = b.dataset.borrar.split("|"); quitarProducto(s, m); }
  else if (b.dataset.reemplazar) modalPoner(b.dataset.reemplazar, "", true);
  else if (b.dataset.fijar) { const [s, m] = b.dataset.fijar.split("|"); modalFijar(s, m); }
  else if (b.dataset.sacar) { const [s, m] = b.dataset.sacar.split("|"); modalSacar(s, m); }
  else if (b.dataset.poner) modalPoner(b.dataset.poner);
  else deshacerAjuste(b.dataset.desh, b);
}, true);
// ---------- 🔒 Bloquear un módulo sin WMS (rotador / administrador) ----------
// S.bloqueos: [id, módulo, sku, motivo, candado, fecha, por, en, nota]
const bloqueoObj = r => ({ id: r[0], m: r[1], sku: r[2], motivo: r[3], cand: r[4], fecha: r[5], por: r[6], en: r[7], nota: r[8] });
const bloqueosTodos = () => (S.bloqueos || []).map(bloqueoObj);
function guardarBloqueos(l) { S.bloqueos = Array.isArray(l) ? l : []; ls.setJ("bloqueos", S.bloqueos); }
const botonBloquear = (m, conProducto) => conProducto && puede("validador") ? `<button class="btn sm aj-btn del" data-bloquear="${h(m)}">🔒 Bloquear módulo</button>` : "";
const filaBloqueo = x => `<div class="aj-f"><div><b>🔒 Bloquearon ${modChip(x.m)}</b>${x.sku ? ` · ${h(x.sku)}` : ""} · <b>${h(x.motivo)}</b>${x.cand ? ` · 🔑 ${h(x.cand)}` : ""} · desde ${h(fechaDMY(x.fecha))}${x.nota ? ` · ${h(x.nota)}` : ""}
    <div class="small muted">@${h(x.por)} · ${h(fechaCorta(x.en))}</div></div>${puede("validador") ? `<button class="btn sm" data-desbloq="${h(x.id)}">🔓 Desbloquear</button>` : ""}</div>`;
async function modalBloquear(m) {
  await cargarInv().catch(() => null);
  const hay = (S.inv || []).filter(i => i.m === m && i.fis), skus = [...new Set(hay.map(i => i.s))];
  if (!hay.length) return toast(`${m} no tiene producto para bloquear.`, "warn");
  let mot = "PNC CALIDAD";
  const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  const c = abrirModal(`<h3>🔒 Bloquear ${modChip(m)}</h3>
    ${skus.length > 1 ? `<label class="field"><span>¿Qué se bloquea?</span><select id="blS"><option value="">Todo el módulo (${skus.length} productos)</option>${skus.map(s => `<option value="${h(s)}">${h(s)} · ${h(hay.find(i => i.s === s).p)}</option>`).join("")}</select></label>`
      : `<div class="mc-info small">${skuTxt(skus[0], hay[0].p)}</div>`}
    <div class="field"><span>Motivo</span><div class="seg seg-sm" id="blM"><button type="button" data-m="PNC CALIDAD" class="on">PNC calidad</button><button type="button" data-m="PRUEBA DE TRANSPORTE">Prueba de transporte</button><button type="button" data-m="OTRO">Otro</button></div></div>
    <label class="field hidden" id="blOW"><span>¿Cuál?</span><input type="text" id="blO" maxlength="60" placeholder="Ej: golpeado, en revisión"></label>
    <div class="grid2 rot-campos"><label class="field"><span>Fecha del bloqueo</span><input type="date" id="blF" value="${hoy}"></label>
      <label class="field"><span>Candados</span><input type="text" id="blC" maxlength="120" placeholder="Ej: E79, E80" autocomplete="off"></label></div>
    <label class="field"><span>Nota (opcional)</span><input type="text" id="blN" maxlength="300" autocomplete="off"></label>
    <p class="small muted">Queda bloqueado en todo el aplicativo (no cuenta como disponible ni entra al FEFO). Cuando el WMS vuelva y se sincronice, manda lo del WMS.</p>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn danger" id="blOk">🔒 Bloquear</button></div>`);
  c.onclick = async e => {
    const b = e.target.closest("#blM [data-m]"); if (b) { mot = b.dataset.m; $$("#blM button", c).forEach(x => x.classList.toggle("on", x === b)); $("#blOW", c).classList.toggle("hidden", mot !== "OTRO"); if (mot === "OTRO") $("#blO", c).focus(); return; }
    if (!e.target.closest("#blOk")) return;
    const f = $("#blF", c).value, o = $("#blO", c).value.trim(), sk = $("#blS", c) ? $("#blS", c).value : "";
    if (!f) return toast("Escribe la fecha del bloqueo.", "warn");
    if (mot === "OTRO" && !o) { toast("Escribe el motivo.", "warn"); $("#blO", c).focus(); return; }
    const btn = $("#blOk", c); ocupado(btn, true);
    try {
      guardarBloqueos(await api("webBloquear", { modulo: m, sku: sk, motivo: mot, otro: o, candado: $("#blC", c).value.trim(), fecha: f, nota: $("#blN", c).value.trim() }));
      ocupado(btn, false); cerrarModal(true);
      try { await cargarInv(true); } catch (x) {}
      toast(`${m} bloqueado (${mot === "OTRO" ? o.toUpperCase() : mot})`, "ok", 6000); repintar();
    } catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
}
async function desbloquear(id, btn) {
  const x = bloqueosTodos().find(b => b.id === String(id)); if (!x) return;
  if (!(await confirmar("Desbloquear", `¿Desbloquear ${h(x.m)}${x.sku ? ` (${h(x.sku)})` : ""}? Vuelve a como estaba antes del bloqueo.`, "Desbloquear"))) return;
  if (btn && btn.isConnected) btn.disabled = true;
  try { guardarBloqueos(await api("webDesbloquear", id)); try { await cargarInv(true); } catch (e) {} toast(`${x.m} desbloqueado`, "ok"); repintar(); }
  catch (er) { if (btn && btn.isConnected) btn.disabled = false; toast(er.message, "bad", 6000); }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-bloquear],[data-desbloq]"); if (!b || b.closest(".modal-card")) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.bloquear) modalBloquear(b.dataset.bloquear); else desbloquear(b.dataset.desbloq, b);
}, true);
// Aviso en Inicio: lo anotado a mano desde la última sincronización (ajustes y bloqueos)
function avisoAjustes(box) {
  if (!box) return;
  const l = ajustesTodos(), bl = bloqueosTodos(), n = l.length + bl.length;
  box.innerHTML = n ? `<section class="card aj-aviso plegable ${abierto("inicio", "aj") ? "abierto" : ""}"><div class="pl-cab" data-plegar="inicio|aj" role="button" tabindex="0"><b>✍️ Anotado sin WMS</b> <span class="nav-n">${n}</span><span class="small muted">cambios a mano desde la última sincronización · al sincronizar manda el WMS</span><span class="pl-flecha" aria-hidden="true">▾</span></div>
    <div class="pl-cuerpo">${bl.map(filaBloqueo).join("")}${l.map(x => filaAjuste(x, true)).join("")}</div></section>` : "";
}

// =====================================================================
// ✍️ ACTUALIZAR MÓDULOS (rotador / administrador)
// Se escribe la sección (B, KA, PREV, M…) y salen sus módulos en orden (B1, B2, B3…), también los vacíos.
// En cada uno: ✏️ Corregir y 🗑️ Quitar cada producto, 📥 Añadir producto, 🔒 Bloquear y ✅ Está bien.
// Semáforo: 🟢 ya se revisó desde la última sincronización (alguien lo corrigió, quitó, bloqueó, añadió o
// marcó «Está bien») · 🔴 falta. Así el rotador ve cuáles le faltan.
// =====================================================================
// S.revisiones: [módulo, por, en]
function guardarRevisiones(l) { S.revisiones = Array.isArray(l) ? l : []; ls.setJ("revisiones", S.revisiones); }
const seccionDe = m => String(m || "").replace(/\d.*$/, "");
const ordenMod = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
// Quién y cuándo lo revisó (lo último): marca «Está bien», ajuste o bloqueo
function revisionDe(m) {
  const l = [];
  (S.revisiones || []).filter(r => r[0] === m).forEach(r => l.push({ por: r[1], en: r[2], que: "✅ Está bien" }));
  ajustesDe("", m).forEach(x => l.push({ por: x.por, en: x.en, que: `${queAj(x)} ${x.sku}` }));
  bloqueosTodos().filter(x => x.m === m).forEach(x => l.push({ por: x.por, en: x.en, que: `🔒 Bloqueado (${x.motivo})` }));
  return l.sort((a, b) => (b.en || "").localeCompare(a.en || ""))[0] || null;
}
VISTAS.actualizar = async (el, p, vigente) => {
  const [inv, vac] = await Promise.all([cargarInv(), api("webVacios").catch(() => [])]);
  if (!vigente()) return;
  let sec = (p.sec !== undefined ? p.sec : ls.get("amSec", "")).toUpperCase(), solo = ls.get("amSolo", ""), modo = ls.get("amModo", "") === "1";
  // Todos los módulos conocidos: con producto, vacíos (mapa de bodega) y los anotados a mano
  const todos = [...new Set([].concat(inv.map(i => i.m), (vac || []).map(v => v.m), Object.keys(S.ocup || {}), ajustesTodos().map(x => x.m)))].filter(Boolean);
  const secciones = [...new Set(todos.map(seccionDe))].filter(Boolean).sort(ordenMod);
  el.innerHTML = cab("✍️ Actualizar módulos", "Escribe la sección y revisa módulo por módulo: corrige, quita, bloquea, añade producto o marca «✅ Está bien». El semáforo dice cuáles faltan desde la última sincronización.") +
    `<div class="lista-tools"><input type="search" id="acS" placeholder="Sección (ej: B, KA, PREV)" value="${h(sec)}" autocapitalize="characters" autocomplete="off" list="acSL"><datalist id="acSL">${secciones.map(s => `<option value="${h(s)}">`).join("")}</datalist>
      <div class="seg seg-sm" id="acF"><button data-f="" class="${solo ? "" : "on"}">Todos</button><button data-f="1" class="${solo ? "on" : ""}">🔴 Solo los que faltan</button></div>
      <label class="sw-fila ac-modo" title="Mientras actualizas: lo que falta gira en rojo; al corregir o decir «Está bien» se pone verde"><span><b>Estoy actualizando</b></span><span class="sw"><input type="checkbox" id="acModo" ${modo ? "checked" : ""}><i></i></span></label></div>
    <div id="reA"></div><div id="acP"></div><div id="acL"></div>`;
  avisoReaplicar($("#reA", el));
  const pintar = () => {
    if (!sec) { $("#acP", el).innerHTML = ""; $("#acL", el).innerHTML = `<div class="ac-secs">${secciones.map(s => `<button class="btn sm" data-sec="${h(s)}">${h(s)}</button>`).join("")}</div>`; return; }
    const conDig = /\d/.test(sec);
    const mods = todos.filter(m => conDig ? m.startsWith(sec) : seccionDe(m) === sec).sort(ordenMod);
    const filas = mods.map(m => ({ m: m, lotes: (S.inv || []).filter(i => i.m === m && i.fis), rev: revisionDe(m) }));
    const hechos = filas.filter(f => f.rev).length;
    $("#acP", el).innerHTML = mods.length ? `<div class="card ac-prog"><b>${hechos} de ${mods.length}</b> módulos revisados en ${h(sec)} <span class="small muted">· desde la última sincronización</span><div class="bar"><i style="width:${Math.round(hechos / mods.length * 100)}%"></i></div></div>` : "";
    const vis = solo ? filas.filter(f => !f.rev) : filas;
    $("#acL", el).innerHTML = !mods.length ? vacio(`No hay módulos en la sección «${h(sec)}».`, "🔎")
      : !vis.length ? vacio(`Todos los módulos de ${h(sec)} están revisados.`, "✅")
      : `<div class="ac-lista">${vis.map(f => {
        const bloq = f.lotes.some(i => !i.disp), skus = [...new Set(f.lotes.map(i => i.s))];
        const prods = skus.map(s => { const l = f.lotes.filter(i => i.s === s), i0 = l.slice().sort((a, b) => a.d - b.d)[0], t = l.reduce((a, x) => ({ e: a.e + x.e, c: a.c + x.c, u: a.u + x.u }), { e: 0, c: 0, u: 0 });
          // Solo lo que interesa: estibas (si no hay, cajas; si no, unidades) y la fecha
          const cant = t.e > 0 ? `Estibas: <b>${fm(t.e)}</b>` : t.c > 0 ? `Cajas: <b>${fm(t.c)}</b>` : `Unidades: <b>${fm(t.u)}</b>`;
          return `<div class="ac-prod"><div><b>${skuTxt(s, i0.p)}</b>${!i0.disp ? ` <span class="pill bad">BLOQ · ${h(i0.est)}</span>` : ""}<div class="ac-cant"><div>${cant}</div><div>Fecha de vencimiento: <b>${h(i0.vf)}</b></div>${i0.cand ? `<div class="small">🔑 Candado: ${h(i0.cand)}</div>` : ""}</div></div>
            <div class="ac-acc"><button class="btn sm aj-btn" data-fijar="${h(s)}|${h(f.m)}">✏️ Corregir</button><button class="btn sm aj-btn del" data-borrar="${h(s)}|${h(f.m)}">🗑️ Quitar</button></div></div>`; }).join("");
        return `<article class="card act-mod ${f.rev ? "ok" : "falta"} ${f.lotes.length ? "" : "vacio"} ${modo ? "modo" : ""}" data-mod="${h(f.m)}">
          <div class="ac-cab"><span class="ac-sem" title="${f.rev ? "Revisado" : "Falta revisar"}">${f.rev ? "🟢" : "🔴"}</span>${modChip(f.m)}${bloq ? ` <span class="pill bad">🔒 Bloqueado</span>` : ""}${(() => { const rp = repDe(f.m); return (rp.v ? ` <span class="tag t-rv" title="Reportado ${h(fechaCorta(rp.v.en))}">🟠 Reportado vacío · @${h(rp.v.por)}</span>` : "") + (rp.c ? ` <span class="tag t-rc" title="Encontraron ${h(rp.c.skuEnc || "")} ${h(rp.c.prodEnc || "")}">⚠️ Conflicto reportado · @${h(rp.c.por)}${rp.c.skuEnc ? ` · encontraron ${h(rp.c.skuEnc)}` : ""}</span>` : ""); })()}
            <span class="small muted ac-quien">${f.rev ? `${h(f.rev.que)} · @${h(f.rev.por)} ${h(fechaCorta(f.rev.en))}` : "Falta revisar"}</span></div>
          ${f.lotes.length ? prods : `<div class="small muted ac-vacio">📭 Vacío</div>`}
          <div class="ac-acc ac-macc">${(S.revisiones || []).some(r => r[0] === f.m) ? `<button class="btn sm" data-revquitar="${h(f.m)}">↩︎ Quitar ✅</button>` : `<button class="btn sm ac-okb" data-revok="${h(f.m)}">✅ ${f.lotes.length ? "Está bien" : "Está vacío"}</button>`}
            <button class="btn sm aj-btn" data-poner="${h(f.m)}">📥 Añadir producto</button>${f.lotes.length ? `<button class="btn sm aj-btn del" data-bloquear="${h(f.m)}">🔒 Bloquear</button>` : ""}</div></article>`;
      }).join("")}</div>`;
  };
  $("#acS", el).oninput = e => { sec = e.target.value.trim().toUpperCase(); ls.set("amSec", sec); S.params = Object.assign({}, S.params, { sec: sec }); pintar(); };
  $("#acModo", el).onchange = e => { modo = e.target.checked; ls.set("amModo", modo ? "1" : ""); pintar(); };
  $("#acF", el).onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; solo = b.dataset.f; ls.set("amSolo", solo); $$("#acF button", el).forEach(x => x.classList.toggle("on", x === b)); pintar(); };
  el.onclick = async e => {
    const s = e.target.closest("[data-sec]"); if (s) { sec = s.dataset.sec; $("#acS", el).value = sec; ls.set("amSec", sec); S.params = Object.assign({}, S.params, { sec: sec }); pintar(); return; }
    const ok = e.target.closest("[data-revok],[data-revquitar]"); if (!ok) return;
    const m = ok.dataset.revok || ok.dataset.revquitar; ok.disabled = true;
    try { guardarRevisiones(await api("webRevision", m, !!ok.dataset.revok)); toast(ok.dataset.revok ? `${m} revisado ✅` : `${m}: se quitó la marca`, "ok", 2500); pintar(); }
    catch (er) { ok.disabled = false; toast(er.message, "bad", 6000); }
  };
  pintar();
};
// Desde Por módulo (módulo vacío): ir a Actualizar con su sección
document.addEventListener("click", e => { const b = e.target.closest("[data-ir-act]"); if (!b) return; e.preventDefault(); ls.set("amSec", seccionDe(b.dataset.irAct)); ir("actualizar", { sec: seccionDe(b.dataset.irAct) }); });

// =====================================================================
// ♻️ VOLVER A APLICAR LO ANOTADO A MANO (rotador / administrador)
// Si se sincronizó y el WMS todavía no tenía lo que se anotó a mano, eso deja de contar pero queda
// guardado. Aquí se ve la lista (lo que el WMS ya tiene sale desmarcado) y se vuelve a aplicar sobre
// los datos nuevos, en el mismo orden y a nombre de quien lo anotó. Lo que no se escoge se descarta.
// =====================================================================
// r = { base, ajustes: [id, tipo, módulo, sku, producto, cant, unidad, vence, reemplazo, fijar_a, por, en, ahora, ya],
//       bloqueos: [id, módulo, sku, motivo, candado, fecha, nota, por, en, ya], revisiones: [módulo, por, en] }
S.reapl = null;
const reaplN = r => r ? r.ajustes.length + r.bloqueos.length + r.revisiones.length : 0;
async function cargarReapl(forzar) {
  if (!puede("validador")) return null;
  if (S.reapl && !forzar && Date.now() - S.reapl.t < 60000) return S.reapl.r;
  const r = await api("webReaplicarLista");
  S.reapl = { r: r, t: Date.now() };
  return r;
}
async function avisoReaplicar(box) {
  if (!box || !puede("validador")) return;
  let r; try { r = await cargarReapl(); } catch (e) { return; }
  if (!box.isConnected) return;
  const n = r ? r.ajustes.length + r.bloqueos.length : 0;
  box.innerHTML = reaplN(r) ? `<section class="card re-aviso"><div><b>♻️ Lo anotado a mano antes de sincronizar</b> <span class="nav-n">${n || r.revisiones.length}</span>
      <div class="small muted">${n ? `${n} cambio${n > 1 ? "s" : ""} a mano` : ""}${n && r.revisiones.length ? " y " : ""}${r.revisiones.length ? `${r.revisiones.length} módulo${r.revisiones.length > 1 ? "s" : ""} revisado${r.revisiones.length > 1 ? "s" : ""}` : ""} de la sincronización del ${h(fechaCorta(r.base))}. Se sincronizó y ahora manda el WMS: si el WMS todavía no los tiene, vuelve a aplicarlos.</div></div>
      <button class="btn primary sm" data-reaplicar>♻️ Revisar y volver a aplicar</button></section>` : "";
}
function filaReapl(x, k) {
  let t;
  if (k === "b") t = `🔒 Bloquear ${modChip(x[1])}${x[2] ? ` · <span class="sku">${h(x[2])}</span>` : ""} · <b>${h(x[3])}</b>${x[4] ? ` · 🔑 ${h(x[4])}` : ""} · ${h(fechaDMY(x[5]))}`;
  else {
    const f = x[9] === null || x[9] === undefined ? null : Number(x[9]), un = x[6], ahora = Math.round(Number(x[12]) * 10) / 10;
    const ah = `<span class="small muted">(el WMS dice ${unTxt(ahora, un)})</span>`;
    t = f === 0 ? `🗑️ Quitar de ${modChip(x[2])} · ${skuTxt(x[3], x[4])} ${ah}`
      : f !== null ? `✏️ Dejar ${modChip(x[2])} en <b>${unTxt(f, un)}</b> · ${skuTxt(x[3], x[4])} ${ah}`
      : x[1] === "PONER" ? `${x[8] ? "🔄 Reemplazar con" : "📥 Guardar"} <b>${unTxt(Number(x[5]), un)}</b> en ${modChip(x[2])} · ${skuTxt(x[3], x[4])} · vence ${h(fechaDMY(x[7]))}`
      : `➖ Sacar <b>${unTxt(Number(x[5]), un)}</b> de ${modChip(x[2])} · ${skuTxt(x[3], x[4])} ${ah}`;
  }
  const ya = k === "b" ? x[9] : x[13], por = k === "b" ? x[7] : x[10], en = k === "b" ? x[8] : x[11];
  return `<label class="re-f ${ya ? "ya" : ""}"><input type="checkbox" data-re="${k}" value="${h(x[0])}" ${ya ? "" : "checked"}>
    <span>${t}${ya ? ` <span class="tag t-cumple">✔ El WMS ya lo tiene</span>` : ""}<span class="small muted re-por">@${h(por)} · ${h(fechaCorta(en))}</span></span></label>`;
}
async function modalReaplicar() {
  let r;
  try { r = await cargarReapl(true); } catch (e) { toast(e.message, "bad", 6000); return; }
  if (!reaplN(r)) { toast("No queda nada anotado a mano por volver a aplicar", "ok"); avisoReaplicar($("#reI")); avisoReaplicar($("#reA")); return; }
  // Todo en el orden en que se anotó
  const l = r.ajustes.map(x => ({ k: "a", x: x, en: x[11] })).concat(r.bloqueos.map(x => ({ k: "b", x: x, en: x[8] }))).sort((a, b) => a.en.localeCompare(b.en));
  const c = abrirModal(`<h3>♻️ Volver a aplicar lo anotado a mano</h3>
    <p class="small muted">Lo anotado sobre la sincronización del ${h(fechaCorta(r.base))}. Se vuelve a aplicar sobre lo que trajo el WMS ahora, en el mismo orden y a nombre de quien lo anotó.
      <b>Desmarca lo que ya pasaron al WMS</b> (lo que el WMS ya muestra sale desmarcado). Lo que no marques se descarta y no vuelve a salir.</p>
    <div id="reW">${l.length ? `<div class="re-tools"><button class="btn sm" data-todo="1">Marcar todo</button><button class="btn sm" data-todo="">Nada</button></div>
    <div class="re-lista">${l.map(o => filaReapl(o.x, o.k)).join("")}</div>` : ""}
    ${r.revisiones.length ? `<label class="re-f re-rev"><input type="checkbox" id="reRev" checked><span>✅ Volver a marcar como revisados <b>${r.revisiones.length}</b> módulo${r.revisiones.length > 1 ? "s" : ""} <span class="small muted re-por">${r.revisiones.slice(0, 12).map(v => h(v[0])).join(", ")}${r.revisiones.length > 12 ? "…" : ""}</span></span></label>` : ""}</div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn danger" id="reNo">Descartar todo</button><button class="btn primary" id="reOk">♻️ Volver a aplicar</button></div>`, { wide: true });
  const cuenta = () => { const n = $$("[data-re]:checked", c).length + ($("#reRev", c) && $("#reRev", c).checked ? 1 : 0); $("#reOk", c).disabled = !n; $("#reOk", c).textContent = `♻️ Volver a aplicar${n ? ` (${$$("[data-re]:checked", c).length})` : ""}`; };
  // «Quitar» y luego «Guardar» el mismo producto en el mismo módulo van juntos (marcar uno marca el otro)
  const par = {};
  r.ajustes.forEach(x => { if (Number(x[9]) === 0 && x[9] !== null) { const p = r.ajustes.find(y => y[1] === "PONER" && y[9] === null && y[2] === x[2] && y[3] === x[3] && y[11] > x[11]); if (p) { par[x[0]] = p[0]; par[p[0]] = x[0]; } } });
  $("#reW", c).onchange = e => {
    const i = e.target; if (i.dataset && i.dataset.re === "a" && par[i.value]) { const o = $(`[data-re="a"][value="${par[i.value]}"]`, c); if (o) o.checked = i.checked; }
    cuenta();
  };
  $$("[data-todo]", c).forEach(b => b.onclick = () => { $$("[data-re]", c).forEach(i => i.checked = !!b.dataset.todo); cuenta(); });
  cuenta();
  const enviar = async (btn, todo) => {
    const sel = todo ? { ajustes: [], bloqueos: [], revisiones: false } : {
      ajustes: $$('[data-re="a"]:checked', c).map(i => i.value), bloqueos: $$('[data-re="b"]:checked', c).map(i => i.value),
      revisiones: !!($("#reRev", c) && $("#reRev", c).checked) };
    ocupado(btn, true, todo ? "Descartando…" : "Aplicando…");
    try {
      const v = await api("webReaplicar", sel);
      guardarAjustes(v.ajustes_l); guardarBloqueos(v.bloqueos_l); guardarRevisiones(v.revisiones_l); S.reapl = null;
      try { await cargarInv(true); } catch (e) {}
      ocupado(btn, false); cerrarModal(true);
      if (S.usuario) pintarNav();
      repintar();
      if (todo) { toast("Se descartó lo anotado a mano: manda el WMS", "ok", 5000); return; }
      const partes = [v.aplicados ? `${v.aplicados} cambio${v.aplicados > 1 ? "s" : ""}` : "", v.bloqueos ? `${v.bloqueos} bloqueo${v.bloqueos > 1 ? "s" : ""}` : "", v.revisiones ? `${v.revisiones} módulo${v.revisiones > 1 ? "s" : ""} revisado${v.revisiones > 1 ? "s" : ""}` : ""].filter(Boolean);
      abrirModal(`<div class="sync-res ${v.errores.length ? "rev" : "ok"}"><div class="sync-ic">${v.errores.length ? "⚠️" : "♻️"}</div><h3>${partes.length ? "Se volvió a aplicar" : "No se aplicó nada"}</h3>
        ${partes.length ? `<p>${partes.join(" · ")}</p>` : ""}${v.ya ? `<p class="small muted">${v.ya} ya estaba${v.ya > 1 ? "n" : ""} así en el WMS (no se tocó).</p>` : ""}
        ${v.errores.length ? `<div class="note warn" style="text-align:left"><b>No se pudo${v.errores.length > 1 ? ` (${v.errores.length})` : ""}:</b>${v.errores.map(e => `<div class="small">${modChip(e[0])} ${e[1] ? `<span class="sku">${h(e[1])}</span> ` : ""}${h(e[2])}: ${h(e[3])}</div>`).join("")}<div class="small muted" style="margin-top:6px">Hazlo a mano en ✍️ Actualizar módulos.</div></div>` : ""}
        <div class="modal-actions"><button class="btn primary" data-x>Aceptar</button></div></div>`);
    } catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
  $("#reOk", c).onclick = () => enviar($("#reOk", c), false);
  $("#reNo", c).onclick = async () => {
    if (!(await confirmar("Descartar todo", "Se queda lo que trajo el WMS y lo anotado a mano no vuelve a salir. ¿Seguro?", "Descartar todo", true))) { modalReaplicar(); return; }
    enviar(null, true);
  };
}
document.addEventListener("click", e => { const b = e.target.closest("[data-reaplicar]"); if (!b) return; e.preventDefault(); if (modalAbierto()) cerrarModal(true); modalReaplicar(); });
// Antes de sincronizar: si hay cambios a mano, avisar que el WMS los reemplaza
async function avisarAntesDeSincronizar() {
  const n = ajustesTodos().length + bloqueosTodos().length;
  if (!n) return true;
  return confirmar("Hay cambios a mano", `Hay <b>${n}</b> cambio${n > 1 ? "s" : ""} anotado${n > 1 ? "s" : ""} a mano (✍️ Anotado sin WMS). Al sincronizar manda el WMS: si todavía no los pasaron al WMS, dejarán de verse.<br><br>
    Quedan guardados y luego se pueden volver a aplicar con <b>♻️ Volver a aplicar</b> (en Inicio). ¿Sincronizar de todas formas?`, "Sí, sincronizar", true);
}

// =====================================================================
// 🔊 LECTURA EN VOZ ALTA (switch en el perfil de cada persona)
// Al consultar un producto (Stock por SKU) o un módulo (Por módulo) la app dice en voz alta cuál
// es el módulo de consumo marcado o, si no hay ninguno, de cuál debería salir (el primero en FEFO).
// Usa la voz en español del celular o del computador (speechSynthesis): sin costo y sin internet.
// Solo habla cuando la persona consulta (no cuando la pantalla se actualiza sola).
// =====================================================================
const vozDisponible = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
const vozOn = () => !!(S.usuario && S.usuario.prefs && S.usuario.prefs.voz === true) && vozDisponible();
// Avisos por voz (encendidos por defecto): aunque la lectura completa esté apagada, en Stock por SKU se avisa
// cuando el módulo de consumo de un retornable o PET tiene observación o una fecha larga tapando la corta
const vozAvisoOn = () => !!S.usuario && !(S.usuario.prefs && S.usuario.prefs.vozAvisos === false) && vozDisponible();
// Último toque o tecla: la voz solo sale por una acción de la persona (no por una actualización sola)
S.ultToque = 0;
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => { S.ultToque = Date.now(); }, true));
// «I16» → «I 16», «KA12» → «KA 12» (la voz lo lee mejor)
const modVoz = m => String(m || "").replace(/^([A-Za-z]+)\s*(\d+)/, "$1 $2");
// Nombre para decir: sin lo que va desde «X 24», con las abreviaturas dichas completas («TW» → twist-off,
// «NR» → no retornable, «RB» → retornable, «BRR» → barril, «2.0L» → 2 litros) y el empaque según el X del
// nombre: X6 → «sixpack», X4 → «fourpack», X1 → «por uno», el resto → «por 30 unidades»
const ABREV_VOZ = [[/\bclub col\b/gi, "club colombia"], [/\btw\b/gi, "twist-off"], [/\bnr\b/gi, "no retornable"], [/\b(rb|rn)\b/gi, "retornable"],
  [/\bbrrl?\b/gi, "barril"], [/\bbot\b/gi, "botella"]];
function nombreVoz(p) {
  let t = String(p || "").replace(/\s*x\s*\d{1,3}(?!\d).*$/i, "");
  t = t.replace(/(\d+)(?:[.,](\d+))?\s*l\b/gi, (a, e, d) => { const dec = d && +d ? "," + d : ""; return `${e}${dec} ${e === "1" && !dec ? "litro" : "litros"}`; });
  t = t.replace(/(\d)\s*cc\b/gi, "$1 cc");
  ABREV_VOZ.forEach(([re, x]) => { t = t.replace(re, x); });
  return t.toLowerCase().replace(/\s+/g, " ").trim();
}
function unidadesVoz(p) {
  const m = String(p || "").match(/x\s*(\d{1,3})(?!\d)/ig);
  if (!m) return "";
  const n = parseInt(m[m.length - 1].replace(/\D/g, ""), 10);
  return n === 6 ? "sixpack" : n === 4 ? "fourpack" : n === 1 ? "por uno" : `por ${n} unidades`;
}
const prodVoz = p => { const u = unidadesVoz(p); return nombreVoz(p) + (u ? (/pack$/.test(u) ? ", " : " ") + u : ""); };
// Observaciones del WMS del producto en ese módulo: «Ojo, mal rotuladas.»
// (y si es PNC cuarentena, que solo sale por T1)
function obsVoz(sku, m) {
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.m === String(m) && i.fis);
  const os = [...new Set(l.filter(i => i.obs).map(i => String(i.obs).replace(/\s+/g, " ").trim()).filter(Boolean))];
  return (l.some(esCuar) ? " Ojo, es PNC cuarentena: solo sale por T1." : "") +
    os.slice(0, 2).map(o => ` Ojo, ${o.substring(0, 140).replace(/[.\s]+$/, "").toLowerCase()}.`).join("");
}
// Quién lo marcó y para qué canal: «por Juan, para T1» · «por Juan, para T1 y T2» · «por Juan, para T1, y por Ana, para T2»
const quienVoz = x => String(x.por || "alguien").replace(/^@/, "");
function porVoz(l) {
  const g = {};
  l.forEach(x => (g[quienVoz(x)] = g[quienVoz(x)] || []).push(x.canal));
  return Object.keys(g).map(q => `por ${q}, para ${listaVoz(g[q])}`).join(", y ");
}
let vozVoz = null;
function vozElegir() {
  if (vozVoz || !vozDisponible()) return vozVoz;
  const vs = speechSynthesis.getVoices();
  vozVoz = vs.find(v => /^es[-_]CO/i.test(v.lang)) || vs.find(v => /^es[-_](419|MX|US)/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
  return vozVoz;
}
if (vozDisponible()) speechSynthesis.onvoiceschanged = () => { vozVoz = null; vozElegir(); };
// Dice el texto. clave: lo que se consultó (si la pantalla se repinta sola con lo mismo, no se repite)
function hablar(texto, clave, forzar, aviso) {
  if (!texto || !vozDisponible()) return;
  S.vozTxt = texto;
  if (!forzar) {
    if (!vozOn() && !(aviso && vozAvisoOn())) return;
    const reciente = Date.now() - S.ultToque < 4000;
    if (!reciente && clave === S.vozClave) return;
    if (!reciente && document.hidden) return;
  }
  S.vozClave = clave;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    const v = vozElegir(); if (v) u.voice = v;
    u.lang = v ? v.lang : "es-CO"; u.rate = 1; u.pitch = 1;
    speechSynthesis.speak(u);
  } catch (e) { /* sin voz en este equipo */ }
}
const botonVoz = () => vozOn() ? `<button type="button" class="btn sm voz-btn" data-voz-rep title="Volver a escuchar" aria-label="Volver a escuchar">🔊</button>` : "";
document.addEventListener("click", e => { if (e.target.closest("[data-voz-rep]")) { e.preventDefault(); hablar(S.vozTxt, S.vozClave, true); } });

// El primero en FEFO de un producto (lo disponible en bodega, sin KA / PREV ni reportados vacíos; con canal, lo que cumple)
function primeroFefo(sku, canal) {
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.fis && dispEn(i, canal) && !i.esOp && !repVacio(i.m) && (!canal || cumpleCanal(i, canal)));
  return l.sort((a, b) => (canal === "T2" && reempPrimero(a, b)) || ordConsumoC(canal)(a, b))[0] || null;
}
const marcasProd = sku => typeof marcasTodas === "function" ? marcasTodas().filter(x => x.sku === String(sku)) : [];
const listaVoz = l => l.length <= 1 ? l.join("") : l.slice(0, -1).join(", ") + " y " + l[l.length - 1];

// Cómo se dice: «el I 16, en el pasillo I», «vence el 19 de diciembre de 2026», «fefo» como una palabra
const MESES_VOZ = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fechaVoz = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ""); return m ? `${+m[3]} de ${MESES_VOZ[+m[2] - 1]} de ${m[1]}` : ""; };
function lugarVoz(m) {
  const sec = String(m || "").replace(/\d.*$/, "").toUpperCase();
  if (sec === "M") return "en la carpa";
  if (sec === "KA") return "en la zona KA";
  if (sec === "PREV") return "en picking preventa";
  if (/^[A-Z]$/.test(sec)) return `en el pasillo ${sec}`;
  return sec ? `en la zona ${sec}` : "";
}
const ubicVoz = m => `el ${modVoz(m)}${lugarVoz(m) ? ", " + lugarVoz(m) : ""}`;
// Lo que vence primero de ese producto en ese módulo
function venceVoz(sku, m) {
  const l = (S.inv || []).filter(i => i.s === String(sku) && i.m === String(m) && i.fis && i.v).sort((a, b) => tV(a.v) - tV(b.v));
  const f = l.length ? fechaVoz(l[0].v) : "";
  return f ? `Vence el ${f}.` : "";
}
// Si en ese módulo hay 2 fechas del mismo producto: cuáles y si la larga probablemente tapa la corta
function tapadoVoz(sku, m) {
  const t = typeof tapadoDe === "function" ? tapadoDe(sku, m) : null;
  if (!t) return "";
  const cant = x => x.e > 0 ? `${Math.round(x.e * 10) / 10} ${Math.round(x.e) === 1 ? "estiba" : "estibas"}` : `${x.c} cajas`;
  const fs = t.fechas.map(x => `${fechaVoz(x.v)}, con ${cant(x)}`);
  const n = ["", "", "dos", "tres", "cuatro"][t.fechas.length] || String(t.fechas.length);
  return ` Ojo: en el ${modVoz(m)} hay ${n} fechas de este producto: ${listaVoz(fs)}. ` + (t.nivel === "probable" ? "La fecha larga se cargó después: probablemente está tapando la fecha corta."
    : t.nivel === "posible" ? "Posiblemente la fecha larga está tapando la corta." : "La fecha corta se cargó de última: debería estar adelante.");
}

// Stock por SKU: el módulo de consumo marcado (quién lo marcó, para qué canal, dónde está y cuándo vence)
// o, si no hay, el que debería ser según fefo; y lo que diga la observación del WMS
// Aviso corto (lectura completa apagada): solo retornable o PET, y solo si su módulo de consumo
// (el marcado o, si no hay, el primero en fefo) tiene observación o 2 fechas con la larga tapando la corta
function avisoStock(sku, prod, canal) {
  const fam = famDe(sku, prod);
  if (fam !== "RETORNABLE" && fam !== "PET") return "";
  const mk = [...new Set(marcasProd(sku).filter(x => (S.inv || []).some(i => i.s === x.sku && i.m === x.m && i.fis)).map(x => x.m))];
  const p = mk.length ? null : primeroFefo(sku, canal);
  const mods = mk.length ? mk : p ? [p.m] : [];
  const partes = mods.map(m => {
    const obs = obsVoz(sku, m), t = typeof tapadoDe === "function" ? tapadoDe(sku, m) : null;
    const tap = t && (t.nivel === "probable" || t.nivel === "posible") ? tapadoVoz(sku, m) : "";
    return obs || tap ? `${mk.length ? "Módulo de consumo" : "Según fefo, el de consumo es"} ${ubicVoz(m)}.${obs}${tap}` : "";
  }).filter(Boolean);
  return partes.length ? `${prodVoz(prod)}. ${partes.join(" ")}` : "";
}
function vozStock(sku, prod, filtro) {
  const canal = CANALES[filtro] ? filtro : "";
  if (!vozOn()) {
    const av = vozAvisoOn() ? avisoStock(sku, prod, canal) : "";
    if (av) hablar(av.replace(/\s+/g, " ").trim(), `aviso|${sku}|${filtro}`, false, true); else S.vozTxt = "";
    return;
  }
  const mk = marcasProd(sku).filter(x => (S.inv || []).some(i => i.s === x.sku && i.m === x.m && i.fis));
  let t = prodVoz(prod) + ". ";
  if (mk.length) {
    const porMod = {};
    mk.forEach(x => (porMod[x.m] = porMod[x.m] || []).push(x));
    const mods = Object.keys(porMod);
    const info = m => `${venceVoz(sku, m)}${obsVoz(sku, m)}${tapadoVoz(sku, m)}`;
    t += mods.length === 1 ? `Hay un módulo de consumo marcado ${porVoz(porMod[mods[0]])}: ${ubicVoz(mods[0])}. ${info(mods[0])}`
      : `Hay ${mods.length} módulos de consumo marcados. ` + mods.map(m => `${ubicVoz(m)}, marcado ${porVoz(porMod[m])}. ${info(m)}`).join(" ");
  } else {
    const p = primeroFefo(sku, canal);
    const md = p && typeof enModulacion === "function" ? enModulacion(sku, p.v) : null;
    const modu = md && md.primero === p.m ? ` Ojo: se están llenando ${md.mods.length} módulos con la misma fecha; este fue el primero en ingresar al WMS. Confirma cuál se empezó primero y márcalo.` : "";
    t += p ? `No hay módulo de consumo marcado. Según fefo, ${canal ? `para ${canal} ` : ""}el de consumo debería ser ${ubicVoz(p.m)}. ${venceVoz(sku, p.m)}${modu}${obsVoz(sku, p.m)}${tapadoVoz(sku, p.m)}`
      : `No hay ${canal ? `nada que cumpla ${canal}` : "producto disponible"} en bodega.`;
  }
  hablar(t.replace(/\s+/g, " ").trim(), `stock|${sku}|${filtro}`);
}

// Por módulo: si este módulo está marcado en consumo; si no, el de consumo marcado o el que debería ser según fefo.
// De cada producto se dice también lo que tenga este módulo: 2 fechas (tapado) y la observación del WMS.
function vozModulo(q, lis) {
  if (!vozOn()) { S.vozTxt = ""; return; }
  const skus = [...new Set((lis || []).map(i => i.s))];
  const cab = `Módulo ${modVoz(q)}${lugarVoz(q) ? ", " + lugarVoz(q) : ""}. `;
  if (!skus.length) { hablar(cab + "Está vacío.", `mod|${q}`); return; }
  const frases = skus.slice(0, 3).map(s => {
    const f = fraseMod(s);
    return f.txt + (f.mod === q ? "" : tapadoVoz(s, q) + obsVoz(s, q));
  });
  hablar((cab + frases.join(" ") + (skus.length > 3 ? ` Y ${skus.length - 3} productos más.` : "")).replace(/\s+/g, " ").trim(), `mod|${q}`);
  // txt: lo que se dice · mod: el módulo del que se dijo la fecha, el tapado y la observación
  function fraseMod(s) {
    const pre = prodVoz((lis.find(i => i.s === s) || {}).p) + ": ";
    const info = m => `${venceVoz(s, m)}${obsVoz(s, m)}${tapadoVoz(s, m)}`;
    const aqui = typeof marcasDe === "function" ? marcasDe(s, q) : [];
    if (aqui.length) return { mod: q, txt: `${pre}este es el módulo de consumo, marcado ${porVoz(aqui)}. ${info(q)}` };
    const mk = marcasProd(s).filter(x => x.m !== q && (S.inv || []).some(i => i.s === s && i.m === x.m && i.fis));
    if (mk.length) {
      const porMod = {}; mk.forEach(x => (porMod[x.m] = porMod[x.m] || []).push(x));
      const otros = Object.keys(porMod);
      return { mod: otros[0], txt: `${pre}no es el de consumo. ${otros.length > 1 ? "Los módulos de consumo son" : "El módulo de consumo es"} ${listaVoz(otros.map(m => `${ubicVoz(m)}, marcado ${porVoz(porMod[m])}`))}. ${info(otros[0])}` };
    }
    const p = primeroFefo(s);
    if (!p) return { mod: "", txt: `${pre}no hay producto disponible en bodega.` };
    return p.m === q ? { mod: q, txt: `${pre}no hay módulo de consumo marcado. Según fefo, este debería ser el de consumo. ${info(q)}` }
      : { mod: p.m, txt: `${pre}no hay módulo de consumo marcado. Según fefo, el de consumo debería ser ${ubicVoz(p.m)}. ${info(p.m)}` };
  }
}

// El SKU en grupos, como se dice: 12026 → «12, 0, 26» (doce, cero, veintiséis) · 2222 → «22, 22» · 365 → «3, 65».
// Un grupo que empieza en cero se dice cifra por cifra (06 → «0, 6»)
function skuVoz(sku) {
  const d = String(sku || "").replace(/\D/g, "");
  const tam = d.length === 5 ? [2, 1, 2] : d.length === 4 ? [2, 2] : d.length === 3 ? [1, 2] : d.length <= 2 ? [d.length] : Array(Math.ceil(d.length / 2)).fill(2);
  const g = []; let k = 0;
  tam.forEach(n => { const x = d.slice(k, k + n); k += n; if (!x) return; if (x.length > 1 && x[0] === "0") g.push(...x.split("")); else g.push(String(+x)); });
  return g.join(", ");
}
// Información de producto: nombre, el SKU en grupos y el estibado con su empaque
// «Pony malta go 2 litros, sixpack. Su S K U es: 3, 6, 5, 9. Su estibado es 60 sixpacks por estiba.»
function vozProducto(c) {
  if (!vozOn() || !c) { S.vozTxt = ""; return; }
  const n = String(c.cantEst || "").trim().replace(".", ",");
  const emp = String(c.empE || c.emp || "cajas").toLowerCase();
  let t = `${prodVoz(c.prod)}. Su S K U es: ${skuVoz(c.sku)}.`;
  if (/^\d+(,\d+)?$/.test(n)) t += ` Su estibado es ${n} ${emp} por estiba.`;
  hablar(t, `prod|${c.sku}`);
}

// =====================================================================
// 🔔 NOTIFICACIONES AL CELULAR (switch en el perfil, por cada equipo)
// Llegan aunque la app esté cerrada: ⬜ cuando alguien reporta un módulo vacío y ⏳ una vez al día
// con los lotes que llegaron a su límite para bloquearlos. En iPhone solo funciona con la app
// instalada en la pantalla de inicio (Compartir → Agregar a inicio).
// =====================================================================
const pushPosible = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const esIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const instalada = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const b64aBytes = b => { const s = atob((b + "===".slice((b.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function pushActual() {
  if (!pushPosible()) return null;
  try { const reg = await navigator.serviceWorker.getRegistration(); return reg ? await reg.pushManager.getSubscription() : null; } catch (e) { return null; }
}
async function pushPrender() {
  if (!pushPosible()) throw new Error(esIos() && !instalada() ? "En iPhone, primero instala la app: Compartir → Agregar a inicio, y ábrela desde ahí." : "Este navegador no recibe notificaciones.");
  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") throw new Error("El celular no dio permiso para las notificaciones. Actívalo en los ajustes del navegador para esta página.");
  const reg = await navigator.serviceWorker.ready;
  const clave = await api("webPushClave");
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(clave) });
  await api("webPushSuscribir", sub.toJSON());
  return sub;
}
async function pushApagar() {
  const sub = await pushActual();
  if (!sub) return;
  try { await api("webPushQuitar", sub.endpoint); } catch (e) { /* igual se quita de este equipo */ }
  await sub.unsubscribe().catch(() => {});
}
// La fila del perfil
async function pintarPush(box) {
  if (!box) return;
  const sub = await pushActual();
  const nota = !pushPosible() ? (esIos() && !instalada() ? "En iPhone: instala la app (Compartir → Agregar a inicio) y ábrela desde ahí para prenderlas." : "Este navegador no las recibe.") : "";
  box.innerHTML = `<label class="sw-fila"><span><b>🔔 Notificaciones en este equipo</b><br><span class="small muted">⬜ Módulo reportado vacío (al momento) · ⏳ lotes que llegaron a su límite para bloquear (6 a. m.)${nota ? `<br><b>${h(nota)}</b>` : ""}</span>
    ${sub ? `<br><button type="button" class="link" id="pfNp">Enviar una de prueba</button>` : ""}</span>
    <span class="sw"><input type="checkbox" id="pfN" ${sub ? "checked" : ""} ${pushPosible() ? "" : "disabled"}><i></i></span></label>`;
  const ch = $("#pfN", box);
  ch.onchange = async () => {
    const v = ch.checked; ch.disabled = true;
    try { if (v) { await pushPrender(); toast("🔔 Notificaciones prendidas en este equipo", "ok", 3500); } else { await pushApagar(); toast("Notificaciones apagadas en este equipo", "ok", 3000); } }
    catch (e) { toast(e.message, "bad", 8000); }
    if (box.isConnected) pintarPush(box);
  };
  const pr = $("#pfNp", box);
  if (pr) pr.onclick = async () => { pr.disabled = true; try { await api("webPushProbar"); toast("Enviada: debería llegarte en unos segundos", "ok", 4000); } catch (e) { toast(e.message, "bad", 7000); } pr.disabled = false; };
}
// Al tocar una notificación se abre la sección que dice (?ir=repgen · ?ir=fechas); si la app ya estaba
// abierta, el service worker le avisa y se cambia de sección ahí mismo
function vistaInicial() {
  let v = "";
  try { const q = new URLSearchParams(location.search); v = q.get("ir") || ""; if (v) history.replaceState(null, "", location.pathname + location.hash); } catch (e) { v = ""; }
  if (v && VISTAS[v] && (typeof vistaPermitida !== "function" || vistaPermitida(v))) return v;
  // Verificador y OPM no tienen Inicio: arrancan siempre en Stock por SKU
  if (S.usuario && ROLES_VERIF.has(S.usuario.rol) && vistaPermitida("stock")) return "stock";
  return ls.get("vista", "inicio");
}
if (typeof navigator !== "undefined" && navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", e => {
  const v = e.data && e.data.ir;
  if (v && S.usuario && VISTAS[v] && (typeof vistaPermitida !== "function" || vistaPermitida(v))) ir(v);
});

// =====================================================================
// ADMINISTRACIÓN (solo administrador; el servidor también lo revisa)
// =====================================================================
VISTAS.usuarios = async (el, p, vigente) => {
  const lis = await api("webUsuarios");
  if (!vigente()) return;
  const pintar = lis2 => {
    el.innerHTML = cab("👥 Usuarios y PIN", "Quién entra al dashboard y qué puede hacer. En «Sesión» se ve quién tiene la sesión abierta (dura 7 días desde la última vez que usó la app) y en cuántos equipos; «Cerrar sesión» lo obliga a ingresar de nuevo con su PIN.", `<button class="btn primary" data-a="nuevo">＋ Nuevo usuario</button>`) +
      `<div class="note ayuda">Roles: <b>verificador</b> solo ve Stock, Información de producto y Por módulo, y reporta módulos vacíos o con conflicto · <b>opm</b> igual que el verificador y además ve prioridades, tapacódigos y reempaques; es el que surte PK (T2), T1 o KA y usa el switch 🚦 de canal · <b>lector</b> solo consulta · <b>rotador</b> abre y cierra turnos, valida, hace la entrega, la conciliación y limbo · <b>administrador</b> además maneja usuarios, la hoja Sku, los canales, la lista de consumo y la alerta de pocos.</div>
      <table class="tabla resp"><thead><tr><th>Nombre</th><th>Rol</th><th>Estado</th><th>Sesión</th><th>Último acceso</th><th>Creado</th><th></th></tr></thead><tbody>
      ${lis2.map(u => `<tr><td data-l="Nombre"><b>${h(u.nombre)}</b></td><td data-l="Rol">${h(rolTxt(u.rol))}</td><td data-l="Estado">${u.activo ? `<span class="pill ok">Activo</span>` : `<span class="pill bad">Inactivo</span>`}</td>
        <td data-l="Sesión">${sesionTxt(u)}</td>
        <td data-l="Último acceso">${h(fechaCorta(u.ultimo) || "—")}</td><td data-l="Creado" class="small">${h(fechaCorta(u.creado))} · ${h(u.creadoPor)}</td>
        <td class="acc">${u.sesiones ? `<button class="btn sm" data-a="cerrar" data-n="${h(u.nombre)}" title="Cerrar sus sesiones: tendrá que ingresar de nuevo con su PIN">Cerrar sesión</button> ` : ""}<button class="btn sm" data-a="editar" data-n="${h(u.nombre)}">Editar</button> <button class="btn sm del" data-a="borrar" data-n="${h(u.nombre)}">${ICO_DEL}</button></td></tr>`).join("")}</tbody></table>`;
    el.onclick = async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "nuevo") return modalUsuario(null, pintar);
      const u = lis2.find(x => x.nombre === b.dataset.n);
      if (b.dataset.a === "editar") return modalUsuario(u, pintar);
      if (b.dataset.a === "cerrar") {
        const yo = S.usuario && S.usuario.nombre === u.nombre;
        if (!(await confirmar("Cerrar sesión", `¿Cerrar la sesión de <b>${h(u.nombre)}</b> en ${u.sesiones === 1 ? "su equipo" : `sus ${u.sesiones} equipos`}? Tendrá que ingresar de nuevo con su nombre y PIN.${yo ? "<br><br>Es tu usuario: se cierran tus otros equipos, este no." : ""}`, "Cerrar sesión", true))) return;
        try { pintar(await api("webUsuarioCerrarSesiones", u.nombre)); toast(`Sesión de ${u.nombre} cerrada`, "ok"); } catch (er) { toast(er.message, "bad", 6000); }
        return;
      }
      if (b.dataset.a === "borrar") {
        if (!(await confirmar("Borrar usuario", `¿Borrar a <b>${h(u.nombre)}</b>? Ya no podrá entrar.`, "Borrar", true))) return;
        try { pintar(await api("webUsuarioEliminar", u.nombre)); toast("Usuario borrado", "ok"); } catch (er) { toast(er.message, "bad", 6000); }
      }
    };
  };
  pintar(lis);
};
// Sesiones abiertas de un usuario: «En uso» si la usó en los últimos 15 minutos
function sesionTxt(u) {
  if (!u.sesiones) return `<span class="muted">—</span>`;
  const min = u.min === null || u.min === undefined ? null : Number(u.min);
  const uso = min !== null && min < 15 ? `<span class="pill ok">🟢 En uso</span>` : `<span class="pill">Abierta</span>`;
  return `${uso} <span class="small muted">${u.sesiones === 1 ? "1 equipo" : `${u.sesiones} equipos`}${u.usado ? ` · usó ${h(fechaCorta(u.usado))}` : ""}</span>`;
}
function modalUsuario(u, alGuardar) {
  const c = abrirModal(`<h3>${u ? "Editar usuario" : "Nuevo usuario"}</h3>
    <label class="field"><span>Nombre</span><input type="text" id="uN" maxlength="40" value="${h(u ? u.nombre : "")}"></label>
    <label class="field"><span>Rol</span><select id="uR">${ROL_LISTA.map(r => `<option value="${r}" ${u && u.rol === r ? "selected" : (!u && r === "validador" ? "selected" : "")}>${rolTxt(r)}</option>`).join("")}</select></label>
    <label class="field"><span>PIN (4 a 8 números)${u ? " · déjalo vacío para no cambiarlo" : ""}</span><input type="password" inputmode="numeric" id="uP" maxlength="8"></label>
    <label class="check"><input type="checkbox" id="uA" ${!u || u.activo ? "checked" : ""}><span>Activo (puede entrar)</span></label>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="uOk">Guardar</button></div>`);
  $("#uOk", c).onclick = async () => {
    const obj = { nombreOriginal: u ? u.nombre : "", nombre: $("#uN", c).value.trim(), rol: $("#uR", c).value, pin: $("#uP", c).value.trim(), activo: $("#uA", c).checked };
    const btn = $("#uOk", c); ocupado(btn, true);
    try { const lis = await api("webUsuarioGuardar", obj); ocupado(btn, false); cerrarModal(true); toast("Usuario guardado", "ok"); alGuardar(lis); }
    catch (e) { ocupado(btn, false); toast(e.message, "bad", 6000); }
  };
}

// ---------- Productos (hoja Sku) ----------
const SKU_CAMPOS_UI = [
  ["sku", "SKU", "numeric"], ["prod", "Producto"], ["pres", "Presentación"], ["cub", "Cubicaje"], ["piso", "Piso"], ["plancha", "Plancha"], ["cantEst", "Cant x estiba", "numeric"],
  ["ctx", "Contexto (palabras para buscar)"], ["minimo", "Mínimo de estibas (pocos)", "decimal"], ["t1", "Días mínimos T1", "numeric"], ["t2", "Días mínimos T2", "numeric"], ["ka", "Días mínimos KA", "numeric"], ["estCara", "Estibas por cara", "numeric"], ["vida", "Vida útil (días)", "numeric"], ["emp", "Empaque (en qué se cuenta la estiba)"], ["fac", "Factor cajas (unidades por caja o bandeja)", "numeric"]
];
const EMPAQUES_UI = ["Sixpacks", "Fourpacks", "Cajas", "Bandejas", "Barriles"];
VISTAS.skus = async (el, p, vigente) => {
  await Promise.all([cargarCat(true), cargarCanales(true)]);
  if (!vigente()) return;
  el.innerHTML = cab("🗃️ Productos (hoja Sku)", "Añadir, editar y borrar productos. Mínimo, T1, T2, KA y estibas por cara vacíos = regla general. Con el chulito ✓ se marca el producto como revisado cuando ya está actualizada toda su información (queda quién y cuándo).", `<button class="btn primary" data-a="nuevo">＋ Nuevo producto</button>`) +
    `<div class="lista-tools"><input type="search" id="skQ" placeholder="Filtrar por SKU o nombre…"><span class="count" id="skC"></span></div><div class="seg seg-sm sk-rev" id="skF"></div><div id="skR"></div>`;
  let filtro = ls.get("skRev", "");
  const pintar = () => {
    const q = $("#skQ", el).value.trim();
    const base = q ? buscarCat(q, 400) : S.cat.slice().sort(cmpSku);
    const nRev = base.filter(c => c.rev).length;
    $("#skF", el).innerHTML = [["", `Todos <b>${base.length}</b>`], ["no", `Sin revisar <b>${base.length - nRev}</b>`], ["si", `✓ Revisados <b>${nRev}</b>`]].map(([k, t]) => `<button type="button" data-rf="${k}" class="${filtro === k ? "on" : ""}">${t}</button>`).join("");
    const lis = filtro === "si" ? base.filter(c => c.rev) : filtro === "no" ? base.filter(c => !c.rev) : base;
    $("#skC", el).textContent = `${lis.length} productos`;
    const v = x => x === null || x === undefined || x === "" ? `<span class="muted">—</span>` : h(x);
    // Filas desplegables (colores intercalados): cerradas solo SKU, nombre y presentación
    $("#skR", el).innerHTML = `<div class="pf-lista">${lis.slice(0, 300).map(c => filaProducto(c, { grupo: "sk", todo: true, editar: true, borrar: true, revisar: true })).join("")}</div>${lis.length > 300 ? `<p class="small muted">Se muestran 300 de ${lis.length}: escribe para filtrar.</p>` : ""}`;
  };
  $("#skQ", el).oninput = pintar;
  el.onclick = async e => {
    const rf = e.target.closest("[data-rf]"); if (rf) { filtro = rf.dataset.rf; ls.set("skRev", filtro); pintar(); return; }
    // ✓ Revisado: se marca o se quita al tocar el chulito
    const rv = e.target.closest("[data-rev]");
    if (rv) {
      const c = S.cat.find(x => x.sku === rv.dataset.rev); if (!c) return;
      const on = !c.rev, antes = c.rev;
      c.rev = on ? `${S.usuario.nombre} · ahora` : ""; pintar();
      try { S.cat = await api("webSkuRevisado", c.sku, on); ls.setJ("cat", S.cat); toast(on ? `✓ ${c.sku} revisado` : `${c.sku}: se quitó el revisado`, "ok", 2500); }
      catch (er) { c.rev = antes; toast(er.message, "bad", 6000); }
      pintar(); return;
    }
    const ed = e.target.closest("[data-ed]"); if (ed) return modalSku(S.cat.find(x => x.sku === ed.dataset.ed), pintar);
    const bo = e.target.closest("[data-bo]");
    const b = bo ? { dataset: { a: "borrar", sku: bo.dataset.bo } } : e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "nuevo") return modalSku(null, pintar);
    const c = S.cat.find(x => x.sku === b.dataset.sku);
    if (b.dataset.a === "editar") return modalSku(c, pintar);
    if (b.dataset.a === "borrar") {
      if (!(await confirmar("Borrar producto", `¿Borrar ${skuTxt(c.sku, c.prod)} de la hoja Sku?`, "Borrar", true))) return;
      try { S.cat = await api("webSkuEliminar", c.sku); ls.setJ("cat", S.cat); toast("Producto borrado", "ok"); pintar(); } catch (er) { toast(er.message, "bad", 6000); }
    }
  };
  pintar();
};
// «Canales de salida» (hoja Sku): por cuál canal sale y días mínimos forzados de cada uno
function canalesForm(sku, c) {
  const cf = canalCfg(sku), mins = { T1: c ? trjNum(c.t1) : null, T2: c ? trjNum(c.t2) : null, KA: c ? trjNum(c.ka) : null };
  const ef = sku ? canalMins(sku) : mins;
  return `<div class="msk-g msk-can"><div class="msk-t">Canales de salida</div>
    <div class="can-g">${ROT_CAN.map(k => `<div class="can-r"><label class="can-ch"><input type="checkbox" data-can="${k}" ${cf[k] ? "checked" : ""}><b>${k}</b></label>
      <span class="small muted can-min">mín. ${ef[k] !== null && ef[k] !== undefined ? `${ef[k]} d` : "—"}</span>
      <label class="can-f"><span>Forzado</span><input type="text" inputmode="numeric" maxlength="3" data-canf="${k}" value="${cf.f[k] !== null ? cf.f[k] : ""}" placeholder="días"></label></div>`).join("")}</div>
    <p class="small muted can-ay">Desmarca los canales por donde no sale. «Forzado» (opcional): los días mínimos con los que se acepta forzadamente (p. ej. KA 120 preferido, 90 forzado). Vacío = sin forzado.${cf.por ? ` Último cambio: ${h(cf.por)} · ${h(cf.en)}.` : ""}</p></div>`;
}
function canalesLeer(m) {
  const fila = {}, cf0 = canalCfg(($("[data-k=sku]", m) || {}).value || "");
  let error = "";
  ROT_CAN.forEach(k => {
    fila[k] = $(`[data-can="${k}"]`, m).checked;
    const t = $(`[data-canf="${k}"]`, m).value.trim(), n = t === "" ? null : Number(t.replace(",", "."));
    if (t !== "" && (!isFinite(n) || n < 0 || n > 720)) error = `Los días forzados de ${k} deben ser un número entre 0 y 720.`;
    fila["f" + k] = n === null ? null : Math.round(n);
  });
  if (!ROT_CAN.some(k => fila[k])) error = "Escoge al menos un canal de salida.";
  const cambio = ROT_CAN.some(k => fila[k] !== cf0[k] || fila["f" + k] !== cf0.f[k]);
  return { fila, cambio, error, todos: ROT_CAN.every(k => fila[k] && fila["f" + k] === null) };
}
// Ventana corta para cambiar solo los canales (desde rotación o «¿Por qué canal sale?»)
function modalCanales(sku, alGuardar) {
  const c = trjCat(sku) || { sku };
  const m = abrirModal(`<div class="m-sku"><h3>🏬 Canales · ${h(skuTxt(sku, c.prod || ""))}</h3><input type="hidden" data-k="sku" value="${h(sku)}">
    ${canalesForm(sku, c)}<div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="cnOk">Guardar</button></div></div>`);
  $("#cnOk", m).onclick = async () => {
    const can = canalesLeer(m); if (can.error) { toast(can.error, "bad", 6000); return; }
    if (!can.cambio) { cerrarModal(true); return; }
    const btn = $("#cnOk", m); ocupado(btn, true);
    try { S.skuCan = await api("webSkuCanalesGuardar", [Object.assign({ sku }, can.fila)]); S._skuCanT = Date.now(); ls.setJ("skuCanales", S.skuCan); ocupado(btn, false); cerrarModal(true); toast("Canales guardados", "ok"); if (alGuardar) alGuardar(); }
    catch (e) { ocupado(btn, false); toast(e.message, "bad", 6000); }
  };
}
// Grupos de la ventana de edición (más compacta: etiquetas y cuadros pequeños)
const SKU_GRUPOS = [["Producto", ["sku", "prod", "pres", "ctx"]], ["Estiba", ["cub", "piso", "plancha", "cantEst", "emp", "fac", "estCara"]], ["Reglas", ["vida", "minimo", "t1", "t2", "ka"]]];
function modalSku(c, alGuardar) {
  const campo = k => { const [, t, im] = SKU_CAMPOS_UI.find(x => x[0] === k);
    if (k === "emp") { const v = (c && c.emp) || (c && c.empE) || "", ops = EMPAQUES_UI.includes(v) || !v ? EMPAQUES_UI : EMPAQUES_UI.concat(v);
      return `<label class="field"><span>${h(t)}</span><select data-k="emp"><option value="">Según el nombre</option>${ops.map(o => `<option ${o === v ? "selected" : ""}>${h(o)}</option>`).join("")}</select></label>`; }
    return `<label class="field ${k === "prod" || k === "ctx" ? "ancho" : ""}"><span>${h(t)}</span><input type="text" ${im ? `inputmode="${im}"` : ""} data-k="${k}" value="${h(c && c[k] !== null && c[k] !== undefined ? c[k] : "")}"></label>`; };
  const m = abrirModal(`<div class="m-sku"><h3>${c ? `✎ ${h(c.sku)}` : "Nuevo producto"}</h3>
    ${SKU_GRUPOS.map(([g, ks]) => `<div class="msk-g"><div class="msk-t">${g}</div><div class="msk-c">${ks.map(campo).join("")}</div></div>`).join("")}
    ${canalesForm(c ? c.sku : "", c)}
    <label class="check sk-revc"><input type="checkbox" id="skRv" ${c && c.rev ? "checked" : ""}><span><b>✓ Revisado</b>: ya está actualizada toda la información de este producto${c && c.rev ? `<br><span class="sub">${h(c.rev)}</span>` : ""}</span></label>
    <p class="small muted" style="margin:6px 0 0">Empaque: con qué se cuenta «Cant x estiba» y cómo lo dice la voz (X6 = sixpacks, X4 = fourpacks, retornables = cajas, Pony = bandejas, barril = barriles). Vida útil: días que dura desde la producción hasta vencer (para la fecha de envasado). Mínimo, T1, T2, KA y estibas por cara vacíos = regla general.</p>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="skOk">Guardar</button></div></div>`);
  $("#skOk", m).onclick = async () => {
    const obj = {}; $$("[data-k]", m).forEach(i => obj[i.dataset.k] = i.value.trim());
    obj.rev = $("#skRv", m).checked;
    const btn = $("#skOk", m); ocupado(btn, true);
    const can = canalesLeer(m), sku = obj.sku || (c && c.sku);
    if (can.error) { toast(can.error, "bad", 6000); return; }
    try {
      S.cat = await api("webSkuGuardar", c ? c.sku : "", obj); ls.setJ("cat", S.cat);
      if (can.cambio || (!c && !can.todos)) { S.skuCan = await api("webSkuCanalesGuardar", [Object.assign({ sku }, can.fila)]); S._skuCanT = Date.now(); ls.setJ("skuCanales", S.skuCan); }
      ocupado(btn, false); cerrarModal(true); toast("Producto guardado", "ok"); alGuardar();
    }
    catch (e) { ocupado(btn, false); toast(e.message, "bad", 6000); }
  };
}

// ---------- Capacidad de bodega (módulos que existen en físico) ----------
const nombreSeccion = k => ({ M: "Carpa (M)", KA: "KA", PREV: "Picking preventa", H: "Módulos H", BARRILES: "Barriles" }[k] || (/^[A-Z]$/.test(k) ? "Pasillo " + k : k));
VISTAS.capacidad = async (el, p, vigente) => {
  let d = await api("webCapacidad");
  if (!vigente()) return;
  const admin = puede("administrador");
  el.innerHTML = cab("🧱 Capacidad de bodega", "Los módulos que existen en físico. Con esta lista se cruzan huecos, módulos vacíos, organizar, consumo y la capacidad de cada módulo. Caras = frentes del módulo. Estibas por cara vacío = la del producto (columna Est/cara de Sku) o 8.",
      admin ? `<button class="btn primary" data-a="nuevo">＋ Nuevo módulo</button>` : "") +
    `<div class="lista-tools"><input type="search" id="cpQ" placeholder="Buscar módulo (B12, KA, M…)"><button class="btn sm" data-a="todas">Abrir todas</button><button class="btn sm" data-a="ninguna">Cerrar todas</button><span class="count" id="cpC"></span></div>
    <div id="cpR"></div><div id="cpF"></div>`;
  const pintar = () => {
    const q = norm($("#cpQ", el).value).replace(/\s+/g, "");
    const lis = q ? d.mods.filter(x => norm(x.m).replace(/\s+/g, "").includes(q)) : d.mods;
    $("#cpC", el).textContent = `${d.total} módulos · ${fm(d.caras)} caras${q ? ` · ${lis.length} coinciden` : ""}`;
    const secs = {};
    lis.forEach(x => (secs[x.sec] = secs[x.sec] || []).push(x));
    const orden = Object.keys(secs).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const v = (x, t) => x ? h(x) : `<span class="muted small">${t}</span>`;
    $("#cpR", el).innerHTML = lis.length ? `<div class="cap-lista">${orden.map(s => {
      const it = secs[s], ab = !!q || abierto("cap", s), caras = it.reduce((a, x) => a + x.caras, 0);
      return `<section class="card plegable cap-card ${ab ? "abierto" : ""}"><div class="pl-cab" data-plegar="cap|${h(s)}" role="button" tabindex="0" aria-expanded="${ab}">
        <h3>${h(nombreSeccion(s))} <span class="sec-n">${it.length} módulos · ${fm(caras)} caras</span></h3><span class="pl-flecha" aria-hidden="true">▾</span></div>
        <div class="pl-cuerpo"><table class="tabla resp"><thead><tr><th>Módulo</th><th class="num">Caras</th><th class="num">Estibas por cara</th><th class="num">Ubicaciones con producto</th><th>WMS</th>${admin ? "<th></th>" : ""}</tr></thead><tbody>
        ${it.map(x => `<tr><td data-l="Módulo">${modChip(x.m)}</td><td data-l="Caras" class="num"><b>${x.caras}</b></td><td data-l="Estibas por cara" class="num">${v(x.cap, "del producto u 8")}</td>
          <td data-l="Con producto" class="num">${v(x.ubic, "vacío")}</td><td data-l="WMS">${x.enWms ? "✓" : `<span class="cap-no">⚠️ no está en el WMS</span>`}</td>
          ${admin ? `<td class="acc"><button class="btn sm" data-a="editar" data-m="${h(x.m)}">Editar</button> <button class="btn sm del" data-a="borrar" data-m="${h(x.m)}" aria-label="Quitar ${h(x.m)}">${ICO_DEL}</button></td>` : ""}</tr>`).join("")}
        </tbody></table></div></section>`; }).join("")}</div>`
      : vacio(q ? "Ningún módulo coincide con la búsqueda." : "Todavía no hay módulos. Agrega los que existen en físico.", "🧱");
    const f = q ? d.faltan.filter(x => norm(x.m).replace(/\s+/g, "").includes(q)) : d.faltan;
    $("#cpF", el).innerHTML = f.length ? `<details class="card cap-faltan" ${q ? "open" : ""}><summary>📡 Módulos del WMS que no están en la lista (${f.length})</summary>
      <p class="muted small ayuda">No se cruzan en huecos, vacíos ni organizar. ${admin ? "Si existen en físico, tócalos para agregarlos." : ""}</p>
      <div class="cap-faltan-lista">${f.map(x => admin ? `<button class="btn sm" data-a="agregar" data-m="${h(x.m)}">＋ ${h(x.m)}${x.ubic ? ` <span class="muted small">· ${x.ubic} con producto</span>` : ""}</button>`
        : `<span class="mod-chip">${h(x.m)}</span>`).join("")}</div></details>` : "";
  };
  const guardado = nd => { d = nd; pintar(); };
  $("#cpQ", el).oninput = pintar;
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "todas" || a === "ninguna") { S.abiertos.cap = {}; if (a === "todas") d.mods.forEach(x => { S.abiertos.cap[x.sec] = true; }); pintar(); return; }
    if (!admin) return;
    if (a === "nuevo") return modalCapacidad(null, "", guardado);
    if (a === "agregar") return modalCapacidad(null, b.dataset.m, guardado);
    const x = d.mods.find(y => y.m === b.dataset.m); if (!x) return;
    if (a === "editar") return modalCapacidad(x, "", guardado);
    if (a === "borrar") {
      const aviso = x.ubic ? ` Tiene ${x.ubic} ubicación(es) con producto: dejará de contar en huecos y capacidad.` : "";
      if (!(await confirmar("Quitar módulo", `¿Quitar ${modChip(x.m)} de la capacidad de bodega?${h(aviso)}`, "Quitar", true))) return;
      try { guardado(await api("webCapacidadEliminar", x.m)); toast(`Módulo ${x.m} quitado`, "ok"); } catch (er) { toast(er.message, "bad", 6000); }
    }
  };
  pintar();
};
function modalCapacidad(x, sugerido, alGuardar) {
  const m = abrirModal(`<h3>${x ? `Editar módulo ${h(x.m)}` : "Nuevo módulo"}</h3>
    <div class="grid2" style="gap:0 14px">
      <label class="field"><span>Módulo</span><input type="text" id="cmM" autocapitalize="characters" placeholder="B12, KA3, M4…" value="${h(x ? x.m : sugerido || "")}"></label>
      <label class="field"><span>Caras</span><input type="text" inputmode="numeric" id="cmC" placeholder="Ej.: 4" value="${h(x ? x.caras : "")}"></label>
      <label class="field"><span>Estibas por cara (opcional)</span><input type="text" inputmode="numeric" id="cmE" placeholder="Vacío = la del producto u 8" value="${h(x && x.cap ? x.cap : "")}"></label>
    </div>
    <p class="muted small">Caras = cuántos frentes tiene el módulo. Capacidad del módulo = caras × estibas por cara.</p>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="cmOk">Guardar</button></div>`);
  const ok = async () => {
    const btn = $("#cmOk", m); ocupado(btn, true);
    try {
      const d = await api("webCapacidadGuardar", x ? x.m : "", { modulo: $("#cmM", m).value.trim(), caras: $("#cmC", m).value.trim(), cap: $("#cmE", m).value.trim() });
      ocupado(btn, false); cerrarModal(true); toast("Módulo guardado", "ok"); alGuardar(d);
    } catch (e) { ocupado(btn, false); toast(e.message, "bad", 6000); }
  };
  $("#cmOk", m).onclick = ok;
  $$("input", m).forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") ok(); }));
  setTimeout(() => $(x ? "#cmC" : (sugerido ? "#cmC" : "#cmM"), m).focus(), 50);
}

// ---------- Canales (días mínimos por defecto) ----------
VISTAS.canales = async (el, p, vigente) => {
  const d = await api("webCanales");
  if (!vigente()) return;
  const admin = puede("administrador");
  let filas = d.reglas.map(r => Object.assign({}, r));
  const pintar = () => {
    el.innerHTML = cab("🚦 Canales (días mínimos)", "Reglas por defecto. Si un SKU tiene su propio valor en la hoja Sku (columnas T1, T2, KA), ese manda.",
        admin ? `<button class="btn" data-a="add">＋ Regla</button><button class="btn primary" data-a="guardar">Guardar</button>` : "") +
      `<div class="note ayuda">Orden de prioridad: <b>columna del SKU</b> → la primera regla <b>Familia/Contiene</b> que coincida → la regla <b>General</b> del canal. «Familia» compara con la <b>presentación de la hoja Sku</b> (PET, Lata, Retornable, TW, Barril); si el SKU no la tiene, se deduce del nombre y solo al final se usa la familia del WMS. «Contiene» busca la palabra en el nombre del producto. Mínimo de estibas para «pocos» sin valor en Sku: <b>${d.defecto}</b>.</div>
      <datalist id="presL">${PRES_ORDEN.map(x => `<option value="${x}">`).join("")}</datalist><table class="tabla resp"><thead><tr><th>Canal</th><th>Tipo</th><th>Valor</th><th class="num">Días mínimos</th><th>Nota</th><th></th></tr></thead><tbody>
      ${filas.map((r, k) => admin ? `<tr data-k="${k}"><td data-l="Canal"><select data-f="canal">${["T1", "T2", "KA"].map(c => `<option ${c === r.canal ? "selected" : ""}>${c}</option>`).join("")}</select></td>
        <td data-l="Tipo"><select data-f="tipo">${["General", "Familia", "Contiene"].map(c => `<option ${norm(c) === norm(r.tipo) ? "selected" : ""}>${c}</option>`).join("")}</select></td>
        <td data-l="Valor"><input type="text" data-f="valor" value="${h(r.valor)}" list="presL" placeholder="${norm(r.tipo) === "familia" ? "PET, LATA, RETORNABLE, TW, BARRIL" : ""}" style="text-align:left;max-width:none"></td><td data-l="Días" class="num"><input type="text" inputmode="numeric" data-f="dias" value="${h(r.dias)}"></td>
        <td data-l="Nota"><input type="text" data-f="nota" value="${h(r.nota)}" style="text-align:left;max-width:none"></td><td class="acc"><button class="btn sm del" data-a="del" data-k="${k}">${ICO_DEL}</button></td></tr>`
        : `<tr><td data-l="Canal"><b>${h(r.canal)}</b></td><td data-l="Tipo">${h(r.tipo)}</td><td data-l="Valor">${h(r.valor || "—")}</td><td data-l="Días" class="num"><b>${h(r.dias)}</b></td><td data-l="Nota" class="small">${h(r.nota)}</td><td></td></tr>`).join("")}</tbody></table>`;
  };
  el.oninput = el.onchange = e => { const tr = e.target.closest("tr[data-k]"); if (tr && e.target.dataset.f) filas[+tr.dataset.k][e.target.dataset.f] = e.target.value; };
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "add") return modalReglaCanal(filas, async nuevas => {
      const r = await api("webCanalesGuardar", nuevas); filas = r.reglas.map(x => Object.assign({}, x));
      toast("Regla añadida. El inventario se recalcula con las reglas nuevas.", "ok", 6000); S.inv = null; pintar();
    });
    else if (b.dataset.a === "del") { filas.splice(+b.dataset.k, 1); pintar(); }
    else if (b.dataset.a === "guardar") {
      try { const r = await api("webCanalesGuardar", filas); filas = r.reglas.map(x => Object.assign({}, x)); toast("Canales guardados. El inventario se recalcula con las reglas nuevas.", "ok", 6000); S.inv = null; pintar(); }
      catch (er) { toast(er.message, "bad", 7000); }
    }
  };
  pintar();
};

// Nueva regla de canal: una ventana pide los datos; se pone junto a las demás de su canal y se guarda de una vez
function modalReglaCanal(filas, alGuardar) {
  let canal = "KA", tipo = "Familia";
  const m = abrirModal(`<h3>＋ Nueva regla de canal</h3>
    <div class="field"><span>Canal</span><div class="seg seg-sm" id="rcC">${["T1", "T2", "KA"].map(c => `<button type="button" data-c="${c}" class="${c === canal ? "on" : ""}">${h(CANALES[c] || c)}</button>`).join("")}</div></div>
    <div class="field"><span>Tipo</span><div class="seg seg-sm" id="rcT">${[["Familia", "Familia (presentación)"], ["Contiene", "El nombre contiene"], ["General", "General"]].map(([t, l]) => `<button type="button" data-t="${t}" class="${t === tipo ? "on" : ""}">${l}</button>`).join("")}</div></div>
    <label class="field" id="rcVW"><span id="rcVL">Familia</span><input type="text" id="rcV" list="presLM" autocomplete="off" placeholder="PET, LATA, RETORNABLE, TW, BARRIL"><datalist id="presLM">${PRES_ORDEN.map(x => `<option value="${x}">`).join("")}</datalist></label>
    <div class="grid2" style="gap:0 14px"><label class="field"><span>Días mínimos</span><input type="text" inputmode="numeric" id="rcD" placeholder="Ej.: 45" autocomplete="off"></label>
      <label class="field"><span>Nota (opcional)</span><input type="text" id="rcN" autocomplete="off"></label></div>
    <p class="small muted" id="rcA"></p>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="rcOk">＋ Añadir regla</button></div>`);
  const ayuda = () => {
    $("#rcVW", m).classList.toggle("hidden", tipo === "General");
    $("#rcVL", m).textContent = tipo === "Familia" ? "Familia" : "Palabra del nombre";
    $("#rcV", m).placeholder = tipo === "Familia" ? "PET, LATA, RETORNABLE, TW, BARRIL" : "Ej.: PONY, MALTA, 330";
    const ya = filas.find(r => r.canal === canal && norm(r.tipo) === "general");
    $("#rcA", m).innerHTML = tipo === "General" ? (ya ? `${h(CANALES[canal] || canal)} ya tiene regla General (${h(ya.dias)} días): se cambia por esta.` : "La regla General aplica a todo lo que no tenga otra regla.")
      : `Se pone con las demás reglas de ${h(CANALES[canal] || canal)}. Si un producto coincide con varias, manda la que esté más arriba.`;
  };
  ayuda();
  m.onclick = async e => {
    const c = e.target.closest("#rcC [data-c]"); if (c) { canal = c.dataset.c; $$("#rcC button", m).forEach(x => x.classList.toggle("on", x === c)); ayuda(); return; }
    const t = e.target.closest("#rcT [data-t]"); if (t) { tipo = t.dataset.t; $$("#rcT button", m).forEach(x => x.classList.toggle("on", x === t)); ayuda(); return; }
    if (!e.target.closest("#rcOk")) return;
    const valor = $("#rcV", m).value.trim(), dias = $("#rcD", m).value.trim(), nota = $("#rcN", m).value.trim();
    if (tipo !== "General" && !valor) { toast(tipo === "Familia" ? "Escribe la familia." : "Escribe la palabra.", "warn"); $("#rcV", m).focus(); return; }
    if (!/^\d{1,4}$/.test(dias)) { toast("Escribe los días mínimos con números.", "warn"); $("#rcD", m).focus(); return; }
    const nueva = { canal: canal, tipo: tipo, valor: tipo === "General" ? "" : valor, dias: dias, nota: nota };
    let nuevas = filas.map(r => Object.assign({}, r));
    if (tipo === "General") {
      const k = nuevas.findIndex(r => r.canal === canal && norm(r.tipo) === "general");
      if (k >= 0) nuevas[k] = nueva; else nuevas.push(nueva);
    } else {
      // Junto a las demás reglas de su canal (la General aplica solo si ninguna otra coincide)
      let k = -1; nuevas.forEach((r, i) => { if (r.canal === canal) k = i; });
      if (k >= 0) nuevas.splice(k + 1, 0, nueva); else nuevas.push(nueva);
    }
    const btn = $("#rcOk", m); ocupado(btn, true);
    try { await alGuardar(nuevas); ocupado(btn, false); cerrarModal(true); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 7000); }
  };
  setTimeout(() => $("#rcV", m).focus(), 60);
}

// ---------- Lista de consumo (Pony gasto): agregar, ver, cambiar el módulo, volver a automático y quitar ----------
// Lista de consumo (solo el administrador): qué productos salen en Pony, con qué nombre, en qué orden y de qué módulo se consumen
VISTAS.consumolista = async (el, p, vigente) => {
  let [lis] = await Promise.all([api("webConsumo"), cargarCat().catch(() => null)]);
  if (!vigente()) return;
  const lugar = x => { const l = x.locs.filter(y => y.sel)[0];
    if (!l) return `<span class="muted small">${x.estado === "sin_fisico" ? "Sin existencias" : x.estado === "solo_operativa" ? "Solo en KA / PREV" : "Sin módulo disponible"}</span>`;
    return `${modChip(l.m)} <span class="small muted">FEFO ${l.fefo || "?"} · vence ${h(l.vf)}</span>`; };
  const catNom = sku => ((S.cat || []).find(c => c.sku === sku) || {}).prod || "";
  const pintar = () => {
    $("#clL", el).innerHTML = lis.length ? `<div class="cl-lista">${lis.map((x, k) => `<div class="cl-f" data-sku="${h(x.sku)}">
        <div class="cl-ord"><span class="cl-n">${k + 1}</span><button class="btn sm icon" data-a="sube" ${k ? "" : "disabled"} title="Subir" aria-label="Subir ${h(x.sku)}">▲</button><button class="btn sm icon" data-a="baja" ${k < lis.length - 1 ? "" : "disabled"} title="Bajar" aria-label="Bajar ${h(x.sku)}">▼</button></div>
        <div class="cl-d"><label class="cl-nom"><span class="sku">${h(x.sku)}</span><input type="text" value="${h(x.nom)}" data-nom="${h(x.sku)}" maxlength="120" aria-label="Nombre que sale en Pony"></label>
          ${catNom(x.sku) && catNom(x.sku) !== x.nom ? `<div class="small muted">En la hoja Sku: ${h(catNom(x.sku))}</div>` : ""}
          <div class="cl-m">${lugar(x)} ${x.modo === "manual" ? `<span class="pill mano-p">✋ A mano</span>` : `<span class="small muted">⚙️ Automático</span>`}${x.unico ? ` <span class="pill unico-p">⚠️ Único módulo</span>` : ""}</div></div>
        <div class="cl-acc"><button class="btn sm" data-a="mod">Cambiar módulo</button>${x.modo === "manual" ? `<button class="btn sm" data-a="auto">Automático</button>` : ""}<button class="btn sm del" data-a="del" title="Quitar de la lista" aria-label="Quitar ${h(x.sku)} de la lista">${ICO_DEL}</button></div></div>`).join("")}</div>`
      : vacio("La lista de consumo está vacía. Agrega un producto arriba.", "🛒");
  };
  const recargar = async () => { lis = await api("webConsumo"); if (vigente()) pintar(); };
  el.innerHTML = cab("🥤 Lista de consumo", "Lo que sale en Consumo / Pony gasto. Agrega productos, cambia el nombre con el que se muestran (vacío = el de la hoja Sku), el orden (▲ ▼), el módulo a consumir o quítalos. Pony solo muestra la lista.", `<button class="btn sm" data-a="ver">Ver Pony →</button>`) +
    `<div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">＋ Agregar producto</h3><div style="max-width:520px">${campoAuto("clA", "Nombre o SKU")}</div></div><div id="clL"></div>`;
  pintar();
  autoSku($("#clA", el), async c => {
    try { await api("webConsumoAgregar", c.sku); toast(`${c.prod} añadido a la lista de consumo`, "ok"); await recargar(); } catch (e) { toast(e.message, "bad", 6000); }
  }, { limpiar: true });
  // Nombre: se guarda al salir del cuadro (o con Enter)
  // (#view se reusa en todas las pantallas: onchange / onkeydown, no addEventListener, para no acumular)
  el.onchange = async e => {
    const i = e.target.closest("[data-nom]"); if (!i || i.dataset.ocupado) return;
    const x = lis.find(y => y.sku === i.dataset.nom); if (!x || i.value.trim() === x.nom) return;
    i.dataset.ocupado = "1"; i.readOnly = true;
    try { x.nom = await api("webConsumoNombre", x.sku, i.value.trim()); i.value = x.nom; toast(`Nombre de ${x.sku}: ${x.nom}`, "ok"); } catch (er) { toast(er.message, "bad", 6000); i.value = x.nom; }
    delete i.dataset.ocupado; i.readOnly = false;
  };
  el.onkeydown = e => { if (e.key === "Enter" && e.target.closest("[data-nom]")) e.target.blur(); };
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "ver") return ir("consumo");
    const f = b.closest("[data-sku]"); const x = f && lis.find(y => y.sku === f.dataset.sku); if (!x) return;
    const k = lis.indexOf(x);
    if (b.dataset.a === "sube" || b.dataset.a === "baja") {
      const j = b.dataset.a === "sube" ? k - 1 : k + 1; if (j < 0 || j >= lis.length) return;
      [lis[k], lis[j]] = [lis[j], lis[k]]; pintar();
      try { await api("webConsumoOrden", lis.map(y => y.sku)); } catch (er) { toast(er.message, "bad", 6000); await recargar(); }
    } else if (b.dataset.a === "del") {
      if (!(await confirmar("Quitar de consumo", `¿Quitar ${skuTxt(x.sku, x.nom)} de la lista de consumo?`, "Quitar", true))) return;
      try { await api("webConsumoEliminar", x.sku); toast("Producto quitado de la lista", "ok"); await recargar(); } catch (er) { toast(er.message, "bad"); }
    } else if (b.dataset.a === "auto") {
      try { await api("webConsumoElegir", x.sku, ""); toast("Volvió al cálculo automático", "ok"); await recargar(); } catch (er) { toast(er.message, "bad"); }
    } else if (b.dataset.a === "mod") modalModuloConsumo(x);
  };
};
function modalModuloConsumo(x) {
  const ops = x.locs.filter(l => l.disp && !l.esOp);
  if (!ops.length) return toast("No hay módulos disponibles de este producto en bodega (KA y PREV no cuentan).", "warn", 6000);
  const m = abrirModal(`<h3>Módulo a consumir</h3><p class="small">${skuTxt(x.sku, x.nom)}</p>
    <p class="small muted">En orden FEFO. El elegido a mano se resalta en Consumo pero se queda en su puesto.</p>
    <div class="cl-ops">${ops.map(l => `<label class="cl-op ${l.sel ? "on" : ""}"><input type="radio" name="clM" value="${h(l.m)}" ${l.sel ? "checked" : ""}><span class="fefo-n">${l.fefo}</span>${modChip(l.m)} <span class="small">${qty(l.e, l.c, l.u)} · vence <b>${h(l.vf)}</b>${l.lleno === false ? " · incompleto" : ""}${l.prio ? " · 🚨" : ""}</span>${l.m === x.auto ? ` <span class="pill">automático</span>` : ""}</label>`).join("")}</div>
    <div class="modal-actions"><button class="btn" data-x>Cancelar</button><button class="btn primary" id="clOk">Guardar</button></div>`);
  $$(".cl-op input", m).forEach(i => i.onchange = () => $$(".cl-op", m).forEach(o => o.classList.toggle("on", $("input", o).checked)));
  $("#clOk", m).onclick = async () => {
    const r = $("input[name=clM]:checked", m); if (!r) return toast("Escoge un módulo", "warn");
    const btn = $("#clOk", m); ocupado(btn, true);
    // Escoger el mismo que da el cálculo automático = volver a automático
    try { await api("webConsumoElegir", x.sku, r.value === x.auto ? "" : r.value); ocupado(btn, false); cerrarModal(true); toast(`Módulo ${r.value} para consumo`, "ok"); ir("consumolista"); }
    catch (er) { ocupado(btn, false); toast(er.message, "bad", 6000); }
  };
}

// ---------- Alerta de pocos: productos vigilados ----------
// Se escogen los productos a vigilar. La página avisa (Inicio, menú, Pocos y al sincronizar) cuando a uno
// le queda UN SOLO MÓDULO en bodega (o 1 estiba o menos), o ya no hay. Con 2 módulos o más no sale.
// Cuenta lo disponible, sin KA ni PREV y sin los módulos reportados como vacíos.
function estadoVigilado(sku) {
  const c = (S.cat || []).find(x => x.sku === sku);
  const disp = (S.inv || []).filter(i => i.s === sku && i.fis && i.disp && !i.esOp && !repVacio(i.m));
  const porMod = {};
  disp.forEach(i => { const m = porMod[i.m] = porMod[i.m] || { m: i.m, e: 0, c: 0, u: 0, vf: i.vf, d: i.d }; m.e += i.e; m.c += i.c; m.u += i.u; if (i.d < m.d) { m.d = i.d; m.vf = i.vf; } });
  const mods = Object.values(porMod).sort(cmpMod);
  const tot = disp.reduce((a, i) => ({ e: a.e + i.e, c: a.c + i.c, u: a.u + i.u }), { e: 0, c: 0, u: 0 });
  const eq = Math.round(disp.reduce((a, i) => a + (i.cpe > 1 ? i.c / i.cpe : i.e), 0) * 10) / 10;
  const agotado = !mods.length, unMod = mods.length === 1, poco = !agotado && eq <= 1;
  return { sku: sku, prod: c ? c.prod : ((S.inv || []).find(i => i.s === sku) || {}).p || "SKU " + sku, mods: mods, tot: tot, eq: eq, agotado: agotado, unMod: unMod, poco: poco, bajo: agotado || unMod || poco };
}
const pocosAlerta = () => (S.pocosVig || []).map(estadoVigilado).filter(x => x.bajo).sort((a, b) => (b.agotado ? 1 : 0) - (a.agotado ? 1 : 0) || a.eq - b.eq || a.sku.localeCompare(b.sku));
const motivoVig = x => x.agotado ? "Agotado" : x.unMod ? "Un solo módulo" : "1 estiba o menos";
// Tarjeta corta: SKU y producto · módulo · estibas · cajas · unidades (uno debajo del otro)
const tarjetaVig = (x, quitar) => `<div class="pv-c ${x.agotado ? "agot" : ""}" data-vsku="${h(x.sku)}" role="button" tabindex="0">
    <div class="pv-c1"><span class="pv-n">${skuTxt(x.sku, x.prod)}</span>${quitar ? `<button class="btn sm icon del" data-quitar="${h(x.sku)}" title="Dejar de vigilar" aria-label="Dejar de vigilar ${h(x.sku)}">${ICO_DEL}</button>` : ""}</div>
    ${x.agotado ? `<div class="pv-ln pv-agot">🛑 Agotado en bodega</div>` : `<div class="pv-ln">📍 ${x.mods.map(m => modChip(m.m)).join(" ")}</div>
    <div class="pv-ln">Estibas: <b>${fm(x.tot.e)}</b></div><div class="pv-ln">Cajas: <b>${fm(x.tot.c)}</b></div><div class="pv-ln">Unidades: <b>${fm(x.tot.u)}</b></div>`}
  </div>`;
const estadoVigTxt = x => x.agotado ? `<b>Agotado</b> en bodega` : `${x.mods.length === 1 ? `en ${modChip(x.mods[0].m)}` : `${x.mods.length} módulos`} · ${fm(x.tot.e)} est`;
// Aviso en Inicio (siempre a la vista si hay alguno)
function avisoPocos(box) {
  if (!box) return;
  const l = pocosAlerta();
  if (!l.length) { box.innerHTML = ""; return; }
  box.innerHTML = `<section class="card pv-aviso"><div class="pv-cab"><b>🔔 Quedan pocos</b><span class="nav-n">${l.length}</span><span class="small muted">productos vigilados en un solo módulo, o agotados</span></div>
    <div class="pv-g">${l.map(x => tarjetaVig(x)).join("")}</div></section>`;
  box.onclick = e => { const b = e.target.closest("[data-vsku]"); if (b) ir("stock", { sku: b.dataset.vsku }); };
}
// Solo salen los que están en alerta; los demás vigilados quedan en una línea de chips (para ver o quitar)
function tablaVigilados(editar) {
  const todos = (S.pocosVig || []).map(estadoVigilado), al = todos.filter(x => x.bajo).sort((a, b) => (b.agotado ? 1 : 0) - (a.agotado ? 1 : 0) || a.eq - b.eq || a.sku.localeCompare(b.sku));
  const bien = todos.filter(x => !x.bajo).sort((a, b) => a.sku.localeCompare(b.sku));
  if (!todos.length) return vacio(editar ? "Todavía no vigilas ningún producto. Agrégalo arriba." : "No hay productos vigilados.", "🔔");
  return (al.length ? `<div class="pv-g">${al.map(x => tarjetaVig(x, editar)).join("")}</div>` : `<div class="note ok">✅ Ningún producto vigilado está en un solo módulo ni agotado.</div>`) +
    (bien.length ? `<div class="pv-bien"><span class="small muted">Vigilados sin alerta (2 módulos o más):</span> ${bien.map(x => `<span class="chip pv-chip" data-vsku="${h(x.sku)}" title="${h(x.prod)} · ${x.mods.length} módulos" role="button" tabindex="0"><b>${h(x.sku)}</b> ${h(x.prod)}${editar ? `<button class="pv-x" data-quitar="${h(x.sku)}" title="Dejar de vigilar" aria-label="Dejar de vigilar ${h(x.sku)}">×</button>` : ""}</span>`).join("")}</div>` : "");
}
VISTAS.pocosvig = async (el, p, vigente) => {
  await Promise.all([cargarCat(), cargarInv().catch(() => null)]);
  if (!vigente()) return;
  const pintar = () => {
    const l = (S.pocosVig || []).map(estadoVigilado);
    $("#pvC", el).textContent = `${l.length} vigilados · ${l.filter(x => x.bajo && !x.agotado).length} en un solo módulo · ${l.filter(x => x.agotado).length} agotados`;
    $("#pvL", el).innerHTML = tablaVigilados(editar);
  };
  const guardarLista = async (lista, msj) => {
    try { S.pocosVig = await api("webPocosVigilarGuardar", lista); ls.setJ("pocosVig", S.pocosVig); toast(msj, "ok"); pintarNav(); pintar(); }
    catch (e) { toast(e.message, "bad", 6000); }
  };
  // La ven todos los que entran a Turnos; agregan y quitan el rotador y el administrador
  const editar = puede("validador");
  el.innerHTML = cab("🔔 Alerta de pocos", `Los productos que se vigilan. Avisa cuando a uno le queda un solo módulo en bodega (sin KA ni PREV) o se agota; con 2 módulos o más no sale: en Inicio, en el menú, en «Pocos» y al sincronizar.${editar ? "" : " Los agrega o quita un rotador o el administrador."}`) +
    (editar ? `<div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">＋ Vigilar un producto</h3><div style="max-width:520px">${campoAuto("pvA", "Nombre o SKU (ej: 22613)")}</div></div>` : "") +
    `<div class="lista-tools"><span class="count" id="pvC"></span></div><div id="pvL"></div>`;
  if (editar) autoSku($("#pvA", el), c => {
    if ((S.pocosVig || []).includes(c.sku)) return toast(`${c.sku} ya está vigilado`, "warn");
    guardarLista((S.pocosVig || []).concat(c.sku), `Vigilando ${c.sku} · ${c.prod}`);
  }, { limpiar: true });
  el.onclick = async e => {
    const q = e.target.closest("[data-quitar]");
    if (!q) { const v = e.target.closest("[data-vsku]"); if (v) ir("stock", { sku: v.dataset.vsku }); return; }
    if (!(await confirmar("Dejar de vigilar", `¿Dejar de vigilar ${h(q.dataset.quitar)}? Ya no saldrá la alerta para ese producto.`, "Dejar de vigilar", true))) return;
    guardarLista((S.pocosVig || []).filter(x => x !== q.dataset.quitar), "Ya no se vigila");
  };
  pintar();
};

// ---------- Tapacódigos: productos que se pueden escoger en la sección TPC de la entrega ----------
// Si la lista está vacía, en TPC salen todos los productos (como antes)
VISTAS.tpclista = async (el, p, vigente) => {
  await cargarCat();
  if (!vigente()) return;
  const prodDe = sku => ((S.cat || []).find(c => c.sku === sku) || {}).prod || "";
  const pintar = () => {
    const l = (S.tpcLista || []).slice().sort((a, b) => prodDe(a).localeCompare(prodDe(b), "es", { numeric: true }) || a.localeCompare(b));
    $("#tlC", el).textContent = l.length ? `${l.length} producto${l.length > 1 ? "s" : ""} en la lista` : "La lista está vacía: en TPC salen todos los productos";
    $("#tlL", el).innerHTML = l.length ? `<div class="tl-lista">${l.map(s => `<div class="tl-f"><span>${skuTxt(s, prodDe(s) || "(no está en la hoja Sku)")}</span><button class="btn sm icon del" data-quitar="${h(s)}" title="Quitar de la lista" aria-label="Quitar ${h(s)}">✕</button></div>`).join("")}</div>`
      : vacio("Todavía no hay productos. Agrega los que pueden llevar tapacódigos.", "🏷️");
  };
  const guardarLista = async (lista, msj) => {
    try { S.tpcLista = await api("webTpcListaGuardar", lista); ls.setJ("tpcLista", S.tpcLista); toast(msj, "ok"); pintar(); }
    catch (e) { toast(e.message, "bad", 6000); }
  };
  el.innerHTML = cab("🏷️ Tapacódigos (lista)", "Los productos que se pueden escoger al llenar la sección TPC de la entrega de turno. Así, al agregar, la lista solo muestra estos y no todo el catálogo. Si la lista queda vacía, salen todos.") +
    `<div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">＋ Agregar a la lista</h3><div style="max-width:520px">${campoAuto("tlA", "Nombre o SKU (ej: 22613)")}</div></div>
    <div class="lista-tools"><span class="count" id="tlC"></span></div><div id="tlL"></div>`;
  autoSku($("#tlA", el), c => {
    if ((S.tpcLista || []).includes(c.sku)) return toast(`${c.sku} ya está en la lista`, "warn");
    guardarLista((S.tpcLista || []).concat(c.sku), `Agregado ${c.sku} · ${c.prod}`);
  }, { limpiar: true });
  el.onclick = async e => {
    const q = e.target.closest("[data-quitar]"); if (!q) return;
    if (!(await confirmar("Quitar de la lista", `¿Quitar <b>${h(q.dataset.quitar)}</b> ${h(prodDe(q.dataset.quitar))} de los tapacódigos? Ya no saldrá al llenar TPC.`, "Quitar", true))) return;
    guardarLista((S.tpcLista || []).filter(x => x !== q.dataset.quitar), "Quitado de la lista");
  };
  pintar();
};

// ---------- Secciones por rol: qué pantallas ve cada rol ----------
VISTAS.vistasrol = async (el) => {
  let cfg = JSON.parse(JSON.stringify(S.vistasRol || {}));
  const RT = { verificador: "Verif.", opm: "OPM", lector: "Lector", validador: "Rotad.", administrador: "Admin" };
  const pintar = () => {
    const grupos = NAV.map(g => ({ t: g.g || "General", items: g.items.filter(i => !i.perm) })).filter(g => g.items.length);
    el.innerHTML = cab("🔐 Secciones por rol", "Marca qué secciones ve cada rol en el menú. Solo se puede dar lo que el rol alcanza a hacer (— = ese rol no tiene permiso para esa sección). Al administrador nunca se le quitan Usuarios ni Secciones por rol. Esto controla lo que se ve; lo que cada rol puede guardar lo sigue revisando el servidor.",
        `<button class="btn sm" data-a="fabrica">↺ Lo de fábrica</button><button class="btn primary" data-a="guardar">Guardar</button>`) +
      `<div class="vr-tabla"><div class="vr-h"><span>Sección</span>${ROL_LISTA.map(r => `<span>${RT[r]}</span>`).join("")}</div>
      ${grupos.map(g => `<div class="vr-g">${h(g.t)}</div>${g.items.map(i => `<div class="vr-f"><span class="vr-n"><span class="ic">${i.ic}</span>${h(i.t)}</span>${ROL_LISTA.map(r => {
        if (!rolAlcanza(i.id, r)) return `<span class="vr-c muted" title="Este rol no tiene permiso">—</span>`;
        const fijo = r === "administrador" && SIEMPRE_ADMIN.has(i.id), on = vistaPermitida(i.id, r, cfg);
        const cambiado = cfg[r] && typeof cfg[r][i.id] === "boolean";
        return `<label class="vr-c ${cambiado ? "cambio" : ""}"><input type="checkbox" data-v="${i.id}" data-r="${r}" ${on ? "checked" : ""} ${fijo ? "disabled" : ""}></label>`;
      }).join("")}</div>`).join("")}`).join("")}</div>`;
  };
  el.onchange = e => {
    const c = e.target.closest("input[data-v]"); if (!c) return;
    const { v, r } = c.dataset;
    cfg[r] = cfg[r] || {};
    if (c.checked === vistaDefecto(v, r)) delete cfg[r][v]; else cfg[r][v] = c.checked;
    if (!Object.keys(cfg[r]).length) delete cfg[r];
    c.closest(".vr-c").classList.toggle("cambio", !!(cfg[r] && typeof cfg[r][v] === "boolean"));
  };
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "fabrica") { if (await confirmar("Lo de fábrica", "¿Volver a las secciones que trae cada rol por defecto? (se aplica al guardar)", "Sí")) { cfg = {}; pintar(); } return; }
    ocupado(b, true);
    try { S.vistasRol = await api("webVistasRolGuardar", cfg); ls.setJ("vistasRol", S.vistasRol); ocupado(b, false); toast("Secciones por rol guardadas", "ok"); pintarNav(); }
    catch (er) { ocupado(b, false); toast(er.message, "bad", 6000); }
  };
  pintar();
};

// =====================================================================
// ARRANQUE
// =====================================================================
// Después del cambio definitivo, el dashboard de Apps Script solo muestra los turnos
function avisoTurnosNueva(url) {
  let b = $("#nuevaBar");
  document.body.classList.toggle("turnos-fuera", !!url);
  // (solo cuenta un aviso que se esté viendo: el de «modo prueba» queda escondido después del cambio definitivo)
  if (!url) { if (b) b.remove(); document.body.classList.toggle("con-aviso", !!$(".web-aviso:not(.hidden)")); return; }
  if (!b) { b = document.createElement("div"); b.id = "nuevaBar"; b.className = "web-aviso"; $("#offBar").after(b); }
  b.innerHTML = `🚀 Los turnos, validaciones, entregas y conciliaciones ahora se hacen en la <a href="${h(url)}" target="_blank" rel="noopener"><b>versión nueva</b></a>. Aquí solo se consultan.`;
  document.body.classList.add("con-aviso");
}
// ¿Puede consultar códigos de verificador? (permiso que da el administrador, no depende del rol)
async function cargarVerCod() {
  if (!window.FRECS_WEB) return;
  try { const v = !!(await api("webVerifPuedo")); if (v !== !!S.verCod) { S.verCod = v; ls.set("verCod", v ? "1" : ""); pintarNav(); } } catch (e) {}
}
async function arrancar(yaPintado, forzarRepintar) {
  pintarCola();
  try {
    const i = await api("webInit");
    const cambioRol = !S.usuario || S.usuario.rol !== i.usuario.rol;
    S.usuario = i.usuario; S.grupoTg = i.grupoTelegram; S.instructivo = i.instructivo; S.turno = i.turno;
    S.rep = Array.isArray(i.reportes) ? i.reportes : []; ls.setJ("rep", S.rep);
    const cambioVistas = JSON.stringify(S.vistasRol || {}) !== JSON.stringify(i.vistasRol || {});
    S.vistasRol = i.vistasRol || {}; ls.setJ("vistasRol", S.vistasRol);
    S.pocosVig = Array.isArray(i.pocosVig) ? i.pocosVig : []; ls.setJ("pocosVig", S.pocosVig);
    S.tpcLista = Array.isArray(i.tpcLista) ? i.tpcLista : []; ls.setJ("tpcLista", S.tpcLista);
    S.syncAuto = i.syncAuto && typeof i.syncAuto === "object" ? i.syncAuto : {};
    S.marcas = Array.isArray(i.marcas) ? i.marcas : []; ls.setJ("marcas", S.marcas);
    S.ajustes = Array.isArray(i.ajustes) ? i.ajustes : []; ls.setJ("ajustes", S.ajustes);
    S.bloqueos = Array.isArray(i.bloqueos) ? i.bloqueos : []; ls.setJ("bloqueos", S.bloqueos);
    S.revisiones = Array.isArray(i.revisiones) ? i.revisiones : []; ls.setJ("revisiones", S.revisiones);
    avisoTurnosNueva(i.turnosNueva);
    cargarVerCod();
    guardarInv(i.inv); S.cat = i.cat; ls.setJ("cat", S.cat); ls.setJ("turno", i.turno);
    ls.setJ("usuario", S.usuario); ls.set("grupoTg", S.grupoTg ? "1" : "");
    if (yaPintado) {
      pintarUsuario(); pintarNav();
      // Repinta con los datos frescos solo si nadie está escribiendo o con una ventana abierta
      if (forzarRepintar || cambioRol || cambioVistas || (!modalAbierto() && !usandoPantalla())) repintar();
      if (forzarRepintar) toast("Datos actualizados", "ok", 2000);
      procesarCola();
      return;
    }
  } catch (e) {
    if (yaPintado) { if (forzarRepintar && e.red) throw e; if (!e.sesion) toast(e.red ? "Sin conexión: trabajando con los datos guardados." : "No se pudo actualizar: " + e.message, "warn", 6000); return; }
    if (e.sesion) return;
    const u = ls.getJ("usuario", null), inv = ls.getJ("inv", null);
    if (e.red && u) {
      S.usuario = u; S.cat = ls.getJ("cat", null);
      if (inv) { S.inv = inv.filas; S.ocup = inv.ocupacion || {}; S.sync = inv.sync; S.fotos = inv.fotos || []; pintarSync(); }
      toast("Sin conexión: trabajando con los datos guardados en este equipo.", "warn", 7000);
    } else { toast("No se pudo conectar: " + e.message, "bad", 8000); return; }
  }
  pintarUsuario(); pintarNav();
  ir(vistaInicial());
  procesarCola();
}

// Ajustes de la versión web (Supabase)
if (window.FRECS_WEB) FRECS_WEB.ajustar();

(function inicio() {
  S.tk = ls.get("tk", "");
  pintarCola();
  if (!S.tk) { mostrarLogin(); return; }
  // Arranque instantáneo: si hay datos guardados en este equipo, se pinta ya
  // y la información fresca llega por detrás.
  const u = ls.getJ("usuario", null), inv = ls.getJ("inv", null);
  if (u && inv) {
    S.usuario = u; S.grupoTg = ls.get("grupoTg", "") === "1"; S.cat = ls.getJ("cat", null); S.turno = ls.getJ("turno", null); S.rep = ls.getJ("rep", []); S.vistasRol = ls.getJ("vistasRol", {}); S.pocosVig = ls.getJ("pocosVig", []); S.tpcLista = ls.getJ("tpcLista", []); S.marcas = ls.getJ("marcas", []); S.ajustes = ls.getJ("ajustes", []); S.bloqueos = ls.getJ("bloqueos", []); S.revisiones = ls.getJ("revisiones", []);
    S.inv = inv.filas; S.ocup = inv.ocupacion || {}; S.sync = inv.sync; S.fotos = inv.fotos || []; pintarSync();
    S.verCod = ls.get("verCod", "") === "1";
    pintarUsuario(); pintarNav();
    ir(vistaInicial());
    arrancar(true);
    return;
  }
  arrancar();
})();
