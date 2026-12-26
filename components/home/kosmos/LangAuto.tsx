// Idioma automático (home y casos). La web es estática, así que se decide en el navegador.
// Regla (dic 2026, pedido de Coti): la web es en inglés por defecto; en español solo para quien está en un país
// de habla hispana. El país sale de la zona horaria del dispositivo (Intl), sin servicios externos ni datos
// personales: alcanza para distinguir países y no depende del idioma del navegador (una persona de habla
// hispana que vive en Croacia la ve en inglés).
// - Si la persona elige idioma con el botón ES/EN, esa elección se guarda y se respeta siempre.
// - No redirige a buscadores ni a herramientas automáticas (cada versión tiene su URL y su hreflang).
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
var K='ks-lang-pick',ls=window.localStorage,p=location.pathname,isEn=p==='/en'||p.indexOf('/en/')===0;
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[hreflang]');if(a)ls.setItem(K,a.getAttribute('hreflang').slice(0,2));},true);
if(navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent))return;
var want=ls.getItem(K);
if(want!=='es'&&want!=='en'){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
var Z=${JSON.stringify(ES_ZONES)};want=(Z.indexOf(tz)>=0||tz.indexOf('America/Argentina/')===0)?'es':'en';}
if(want==='en'&&!isEn)location.replace('/en'+(p==='/'?'/':p)+location.search+location.hash);
else if(want==='es'&&isEn)location.replace((p.replace(/^\\/en/,'')||'/')+location.search+location.hash);
}catch(e){}})();`;

export function LangAuto() {
  return <script id="ks-lang-auto" dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
