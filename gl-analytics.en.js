/* gl-analytics.en.js: scritto da sito_en.py partendo da gl-analytics.js. Non si modifica a mano. */
const GC_CODE = "roger7";
const GC_SRI = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
const GC_CHIAVE = 'gl-consenso';
(function () {
  if (!GC_CODE) return;
  var h = location.hostname;
  if (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return;
  function leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function salva(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (location.hash === '#noconta') salva('gl-nocount', '1');
  function conta() {
    if (leggi('gl-nocount')) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.v5.js';
    s.integrity = GC_SRI;
    s.crossOrigin = 'anonymous';
    s.setAttribute('data-goatcounter', 'https://' + GC_CODE + '.goatcounter.com/count');
    document.head.appendChild(s);
  }
  function avviso() {
    if (document.getElementById('gl-consenso')) return;
    var box = document.createElement('div');
    box.id = 'gl-consenso';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Visitor count');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;' +
      'margin:0 auto;padding:14px 16px;border-radius:10px;background:#15171c;color:#f2f2f2;' +
      'font:14px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)';
    var testo = document.createElement('p');
    testo.style.margin = '0 0 10px';
    testo.textContent = 'We count visits with GoatCounter: no cookies, no profiles, only anonymous totals. ' +
      'The count starts only if you accept.';
    var riga = document.createElement('div');
    riga.style.cssText = 'display:flex;gap:10px;align-items:center';
    function bottone(etichetta, valore) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = etichetta;
      b.style.cssText = 'flex:1;padding:8px 12px;border-radius:8px;border:1px solid #f2f2f2;' +
        'background:transparent;color:inherit;font:inherit;cursor:pointer';
      b.addEventListener('click', function () {
        salva(GC_CHIAVE, valore);
        box.remove();
        if (valore === 'si') conta();
      });
      return b;
    }
    var link = document.createElement('a');
    link.href = 'privacy.en.html';
    link.textContent = 'Privacy';
    link.style.color = 'inherit';
    riga.append(bottone('Decline', 'no'), bottone('Accept', 'si'), link);
    box.append(testo, riga);
    document.body.appendChild(box);
  }
  function pronto() {
    var cambia = document.getElementById('gl-cambia');
    if (cambia) cambia.addEventListener('click', function () {
      try { localStorage.removeItem(GC_CHIAVE); } catch (e) {}
      avviso();
    });
    if (leggi(GC_CHIAVE) === null) avviso();
  }
  if (leggi(GC_CHIAVE) === 'si') conta();
  if (document.body) pronto(); else document.addEventListener('DOMContentLoaded', pronto);
})();
