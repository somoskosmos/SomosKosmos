// Idioma automático (home y casos). La web es estática, así que se decide en el navegador, por el idioma
// configurado en el dispositivo: es más preciso que la ubicación (una persona de habla hispana en Croacia
// la ve en español) y no necesita servicios externos ni datos personales.
// - Primera visita sin preferencia guardada: si entre los idiomas del navegador aparece el español antes que el
//   inglés (o solo el español), va a la versión en español; si no, a la versión en inglés.
// - Si la persona cambia de idioma con el botón ES/EN, esa elección se guarda y se respeta siempre.
// - No redirige a buscadores ni a herramientas automáticas (cada versión tiene su URL y su hreflang).
const SCRIPT = `(function(){try{
var K='ks-lang',ls=window.localStorage,p=location.pathname,isEn=p==='/en'||p.indexOf('/en/')===0;
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[hreflang]');if(a)ls.setItem(K,a.getAttribute('hreflang').slice(0,2));},true);
if(navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent))return;
var want=ls.getItem(K);
if(!want){var L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];want='en';
for(var i=0;i<L.length;i++){var l=(L[i]||'').toLowerCase();if(l.indexOf('es')===0){want='es';break;}if(l.indexOf('en')===0){want='en';break;}}
ls.setItem(K,want);}
if(want==='en'&&!isEn)location.replace('/en'+p+location.hash);
else if(want==='es'&&isEn)location.replace((p.replace(/^\\/en/,'')||'/')+location.hash);
}catch(e){}})();`;

export function LangAuto() {
  return <script id="ks-lang-auto" dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
