// Idioma automático (home y casos). La web es estática, así que se decide en el navegador.
// Regla (dic 2026, pedido de Coti): la web es en inglés por defecto; en español solo para quien está en un país
// de habla hispana. El país sale de la zona horaria del dispositivo (Intl), sin servicios externos ni datos
// personales: alcanza para distinguir países y no depende del idioma del navegador (una persona de habla
// hispana que vive en Croacia la ve en inglés).
// - Si la persona elige idioma con el botón ES/EN, esa elección se guarda y se respeta siempre.
// - Quien llega desde un buscador se queda en la página que abrió, durante toda la visita: Google ya eligió el idioma
//   con hreflang, y así la persona ve lo mismo que leyó en el resultado.
// - No redirige a buscadores ni a herramientas automáticas (cada versión tiene su URL y su hreflang). Google rastrea
//   desde Estados Unidos: si lo redirigiéramos, dejaría de ver la home en español.
// - Al redirigir, el navegador olvida de qué sitio venía la visita: se pasa en ks_o (lib/origin.ts lo lee y lo borra).
const ES_ZONES = [
  // España
  'Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta',
  // México
  'America/Mexico_City', 'America/Cancun', 'America/Merida', 'America/Monterrey', 'America/Matamoros',
  'America/Chihuahua', 'America/Ciudad_Juarez', 'America/Ojinaga', 'America/Mazatlan', 'America/Bahia_Banderas',
  'America/Hermosillo', 'America/Tijuana',
  // Centroamérica y Caribe
  'America/Guatemala', 'America/El_Salvador', 'America/Tegucigalpa', 'America/Managua', 'America/Costa_Rica',
  'America/Panama', 'America/Havana', 'America/Santo_Domingo', 'America/Puerto_Rico',
  // Sudamérica
  'America/Bogota', 'America/Caracas', 'America/Guayaquil', 'Pacific/Galapagos', 'America/Lima', 'America/La_Paz',
  'America/Santiago', 'America/Punta_Arenas', 'Pacific/Easter', 'America/Asuncion', 'America/Montevideo',
  'America/Buenos_Aires', 'America/Cordoba', 'America/Catamarca', 'America/Jujuy', 'America/Mendoza',
  // Guinea Ecuatorial
  'Africa/Malabo',
];
const SCRIPT = `(function(){try{
var K='ks-lang-pick',V='ks-lang-visit',ls=window.localStorage,ss=window.sessionStorage,p=location.pathname,isEn=p==='/en'||p.indexOf('/en/')===0;
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[hreflang]');if(a)ls.setItem(K,a.getAttribute('hreflang').slice(0,2));},true);
if(navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview|inspectiontool|googleother|google-|mediapartners/i.test(navigator.userAgent))return;
var h='';try{h=new URL(document.referrer).hostname;}catch(e){}
if(/(^|\\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|brave|qwant|startpage)\\.[a-z.]+$/i.test(h))ss.setItem(V,isEn?'en':'es');
var want=ls.getItem(K)||ss.getItem(V);
if(want!=='es'&&want!=='en'){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
var Z=${JSON.stringify(ES_ZONES)};want=(Z.indexOf(tz)>=0||tz.indexOf('America/Argentina/')===0)?'es':'en';}
var q=location.search,to=want==='en'&&!isEn?'/en'+(p==='/'?'/':p):want==='es'&&isEn?(p.replace(/^\\/en/,'')||'/'):'';
if(!to)return;
if(h!==location.hostname&&q.indexOf('ks_o=')<0)q+=(q?'&':'?')+'ks_o='+encodeURIComponent('x=1&r='+encodeURIComponent(h||'directo')+'&l='+encodeURIComponent(to));
location.replace(to+q+location.hash);
}catch(e){}})();`;

export function LangAuto() {
  return <script id="ks-lang-auto" dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
