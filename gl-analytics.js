// gl-analytics.js — conteggio visite, un posto solo.
//
// PERCHE' GoatCounter e non altro:
//   - il piano gratuito ospitato e' riservato all'uso NON COMMERCIALE, che e'
//     esattamente l'assetto dichiarato il 29/07. La stessa decisione che ha
//     chiuso la porta commerciale apre questa;
//   - niente cookie, niente identificatori persistenti, niente fingerprinting:
//     l'IP e' hashato lato server con un sale che ruota ogni 8 ore e non e'
//     piu' reversibile;
//   - open source: se un giorno serve, si self-hosta senza riscrivere nulla.
//
// ── SOLO COL CONSENSO (16/12/2026, decisione dell'owner) ──
// Prima della risposta il sito non contatta GoatCounter: niente script, niente richiesta. Un avviso
// in basso chiede "Accetta" o "Rifiuta", due pulsanti uguali. La scelta resta nel browser
// (localStorage 'gl-consenso': 'si' o 'no'); il pulsante #gl-cambia della pagina privacy la
// rimette in discussione. Senza scelta, o con 'no', nessuna richiesta verso altri domini.
//
// COSA MISURA: pagina, referrer, user agent, dimensione schermo. Basta questo
// per rispondere alle due domande aperte in PIANO_DISTRIBUZIONE §9 — quante
// persone arrivano e DA DOVE — cioe' per trasformare le stime del funnel (§2)
// da assunzioni in misure.
//
// ── ATTIVAZIONE (fatta il 29/09/2026, codice roger7, pubblicata col commit del 5/10) ──
// Il codice sta qui e, identico, nella CSP in testa a OGNI pagina: count.v5.js in script-src,
// https://<CODICE>.goatcounter.com in connect-src e img-src. Senza, il browser blocca il
// conteggio in silenzio: tests/test_giunzioni.py controlla che codice e CSP coincidano.
// count.v5.js e' la versione fissa con verifica d'integrita' (SRI): hash uguale fra la
// pagina delle versioni di GoatCounter e il file servito, controllato il 29/09.
// Con CODICE vuoto questo file NON fa una sola richiesta di rete: e' inerte, non rotto.
const GC_CODE = "roger7";
const GC_SRI = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
const GC_CHIAVE = 'gl-consenso';

(function () {
  if (!GC_CODE) return;                       // non configurato: silenzio

  // Non contare le prove in locale (file://, localhost, IP di rete privata):
  // sporcherebbero la sola misura che abbiamo con il traffico di chi la guarda.
  var h = location.hostname;
  if (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return;

  function leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function salva(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // Auto-esclusione dell'owner: aprire UNA VOLTA per browser il sito con #noconta in fondo
  // all'indirizzo (https://roger7111.github.io/polelap/#noconta). Senza, con 20 visitatori
  // attesi, le nostre visite sarebbero la maggioranza del campione.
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
    box.setAttribute('aria-label', 'Conteggio delle visite');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;' +
      'margin:0 auto;padding:14px 16px;border-radius:10px;background:#15171c;color:#f2f2f2;' +
      'font:14px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)';
    var testo = document.createElement('p');
    testo.style.margin = '0 0 10px';
    testo.textContent = 'Contiamo le visite con GoatCounter: niente cookie, niente profili, solo totali anonimi. ' +
      'Il conteggio parte solo se accetti.';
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
    link.href = 'privacy.html';
    link.textContent = 'Privacy';
    link.style.color = 'inherit';
    riga.append(bottone('Rifiuta', 'no'), bottone('Accetta', 'si'), link);
    box.append(testo, riga);
    document.body.appendChild(box);
  }

  function pronto() {
    var cambia = document.getElementById('gl-cambia');          // pagina privacy: rimette la scelta in discussione
    if (cambia) cambia.addEventListener('click', function () {
      try { localStorage.removeItem(GC_CHIAVE); } catch (e) {}
      avviso();
    });
    if (leggi(GC_CHIAVE) === null) avviso();
  }

  if (leggi(GC_CHIAVE) === 'si') conta();
  if (document.body) pronto(); else document.addEventListener('DOMContentLoaded', pronto);
})();
