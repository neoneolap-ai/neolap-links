window.NEO_LINKS_CONFIG = {
  // Pegar una sola vez la URL CSV de la pestaña NEO_CONFIG_PUBLICA publicada.
  csvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vST6Qcve-0AqY8-fbSArYld-13MIhy4kFncnIvJrqPpr-1MQjUoEoB6TiI0Zk8Naj0ilE0Exro9ebKz/pub?gid=1886116385&single=true&output=csv'
};
window.neoResolverUrl = async function () {
  const source = new URL(window.NEO_LINKS_CONFIG.csvUrl);
  if (source.origin !== 'https://docs.google.com' || !source.pathname.startsWith('/spreadsheets/d/e/') || source.searchParams.get('output') !== 'csv') throw Error('Configura la URL CSV publicada de Google Sheets.');
  const response = await fetch(source.href, {cache:'no-store', credentials:'omit'});
  if (!response.ok) throw Error('No se pudo consultar la configuración.');
  const csv = (await response.text()).replace(/^\uFEFF/, '').trim();
  const url = csv.replace(/^"|"$/g, '').trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) throw Error('La hoja debe contener únicamente la URL /exec en A1.');
  return url;
};
window.neoAbrir = async function (modo, parametro, mensajeId) {
  const msg = document.getElementById(mensajeId);
  const token = new URLSearchParams(location.search).get(parametro);
  if (!token) {msg.textContent='Enlace incompleto.'; return;}
  try {
    const destino = new URL(await window.neoResolverUrl());
    if (modo) destino.searchParams.set('modo', modo);
    destino.searchParams.set(parametro, token);
    location.replace(destino.href);
  } catch (err) {msg.textContent='No se pudo abrir el sistema. '+err.message;}
};
