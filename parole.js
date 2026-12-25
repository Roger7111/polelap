/* parole.js - PoleLap (25/12/2026). Le parole difficili del sito: la prima volta che una parola compare in una sezione diventa un pulsante, un tocco
   apre la spiegazione. In piu' la guida "Come si legge" dei grafici. L'elenco intero sta in Metodo. Nessuno script nelle pagine (CSP). */
'use strict';
(function () {
  var VOCI = [                                             // titolo, come compare nei testi, spiegazione
    ['Mediana', 'median[ae]', 'Il valore di mezzo: metà sta sopra, metà sotto. La squadra mediana è quella di mezzo. Un caso strano, come una sosta di venti secondi, sposta la media ma non la mediana.'],
    ['Intervallo al 95%', 'intervall[oi](?: al 9[59]%)?|margine d.errore', 'Ogni stima ha un margine. A rifare la prova cento volte, 95 volte il valore vero sta qui dentro. Più è largo, meno ne sappiamo. Se comprende lo zero, la differenza può essere un caso.'],
    ['kW, kilowatt', 'kW', 'La potenza: quanto si spinge in un istante. Un kW vale 1,36 cavalli. Nel 2026 il motore elettrico arriva a 350 kW, circa 476 cavalli.'],
    ['MJ, megajoule', 'MJ', 'L\'energia: quanto si spinge in tutto. Con un MJ il motore elettrico spinge al massimo per quasi tre secondi.'],
    ['Safety car', '(?:[Vv]irtual )?[Ss]afety car|VSC', 'La macchina di servizio che entra dopo un incidente e tiene il gruppo in fila: i distacchi si annullano. Con la virtual safety car (VSC) tutti rallentano dove sono, e i distacchi restano.'],
    ['Neutralizzazione', '[Nn]eutralizzazion[ei]', 'Safety car, virtual safety car o bandiera rossa: la gara rallenta o si ferma per tutti.'],
    ['Undercut', '[Uu]ndercut', 'Fermarsi prima di chi si ha davanti. Con la gomma nuova si va più forte, e quando si ferma lui lo si trova dietro.'],
    ['Degrado', '[Dd]egrado', 'Quanto tempo al giro perde una gomma che invecchia.'],
    ['Mescola', '[Mm]escol[ae]', 'Il tipo di gomma: morbida, media o dura. La morbida tiene di più ma di solito dura meno. Per la pioggia ci sono intermedia e bagnato.'],
    ['Pit lane', '[Pp]it lane', 'La corsia dei box. Si percorre piano, con un limite di velocità: per questo una sosta costa venti secondi e più, anche se il cambio gomme ne dura due o tre.'],
    ['Aria pulita, aria sporca', 'aria (?:pulita|sporca)', 'Aria pulita: nessuno davanti da vicino. Aria sporca: quella smossa dalla macchina davanti. In curva toglie aderenza.'],
    ['Scia', '[Ss]cia', 'Dietro a un\'altra macchina l\'aria frena meno: in rettilineo si va più forte.'],
    ['Straight Mode', 'Straight Mode', 'Nel 2026 le ali si abbassano in rettilineo, e l\'aria frena meno. Si può fare solo nelle zone fissate dalla FIA.'],
    ['Overtake', 'Overtake|sorpasso attivo', 'Nel 2026 chi comincia il giro a meno di un secondo dalla macchina davanti può usare più batteria per provare a passare.'],
    ['Power unit', '[Pp]ower unit', 'Il motore tutto intero: la parte a benzina, il turbo, il motore elettrico, la batteria e la centralina.'],
    ['MGU-K', 'MGU-K', 'Il motore elettrico. In frenata ricarica la batteria, in uscita dalle curve spinge.'],
    ['ERS', 'ERS', 'Il sistema che recupera l\'energia in frenata e la ridà in rettilineo: motore elettrico e batteria.'],
    ['Speed trap', '[Ss]peed trap|fotocellula', 'Il punto del rettilineo dove si misura ufficialmente la velocità.'],
    ['Passo di gara', '[Pp]asso (?:di |in )?gara', 'Il tempo al giro che una macchina tiene in gara, giro dopo giro. Conta più del giro secco.'],
    ['Stint', '[Ss]tint', 'I giri fra una sosta e l\'altra, con le stesse gomme.'],
    ['Settore', '[Ss]ettor[ei]', 'Ogni pista è divisa in tre parti, cronometrate una per una.'],
    ['Q1, Q2, Q3', 'Q[123]', 'Le tre parti della qualifica. In Q1 corrono tutti. I più lenti escono, e in Q3 i primi dieci si giocano la pole.'],
    ['Allungo', '[Aa]llungo', 'La parte veloce del rettilineo: a gas pieno sopra i 230 km/h.'],
    ['Piede alzato', '[Pp]iede alzato', 'Il pilota lascia il gas prima del punto in cui frenerebbe. Perde poco tempo e risparmia energia.'],
    ['Fascia 80%', '[Ff]ascia 80%', 'I posti dove il pilota finisce otto volte su dieci nelle gare simulate. Se è larga, la gara è incerta.'],
    ['Simulazioni', '[Ss]imulazion[ei]|gare simulate', 'Il computer corre la stessa gara migliaia di volte, ogni volta con un po\' di caso: guasti, safety car, giornate buone o cattive. Poi si conta.'],
    ['Previsione congelata', '[Cc]ongelat[aei]', 'Salvata su GitHub prima della sessione, con la data. Dopo, nessuno la può cambiare senza che si veda.'],
    ['Impronta SHA-256', 'SHA-256', 'Un codice calcolato dal contenuto del file. Se cambia anche una virgola, cambia il codice.'],
    ['Brier', 'Brier', 'L\'errore medio di una probabilità. Zero è perfetto. Chi dice 90% e sbaglia paga molto più di chi dice 55%.'],
    ['Correlazione', '[Cc]orrelazion[ei]', 'Quanto due classifiche si somigliano. 1: identiche. 0: nessun legame. Meno di zero: una va al contrario dell\'altra.']
  ];
  // una parola intera, con le lettere accentate che contano come lettere; il gruppo che trova dice quale voce
  var CERCA = new RegExp('(^|[^A-Za-zÀ-ÿ0-9-])(?:' + VOCI.map(function (v) { return '(' + v[1] + ')'; }).join('|') + ')(?![A-Za-zÀ-ÿ0-9])', 'g');
  var DOVE = 'p, li, dd, .tile .d, .tile small, label.note, th', FUORI = 'a, button, summary, svg, h1, h2, h3, select, .tip, #voce, .parole, .stato, .foot', SEZIONE = '.guida, .block, .panel, article, section, .view';

  function segna(radice) {
    radice.querySelectorAll(DOVE).forEach(function (el) {
      if (el.dataset.letto || el.closest(FUORI)) return;
      el.dataset.letto = '1';
      var sez = el.closest(SEZIONE) || radice, visti = sez.voci || (sez.voci = {}), nodi = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (!w.currentNode.parentNode.closest(FUORI) && w.currentNode.parentNode.closest(DOVE) === el) nodi.push(w.currentNode);
      nodi.forEach(function (n) {
        var t = n.data, pezzi = document.createDocumentFragment(), da = 0, m;
        CERCA.lastIndex = 0;
        while ((m = CERCA.exec(t))) {
          var k = m.slice(2).findIndex(function (g) { return g != null; }), parola = m[k + 2], i = m.index + m[1].length;
          CERCA.lastIndex = i + parola.length;
          if (visti[k] && (visti[k].isConnected || pezzi.contains(visti[k]))) continue;      // gia' segnata in questa sezione, e ancora in pagina
          var b = visti[k] = document.createElement('button');
          b.type = 'button'; b.className = 'voce'; b.dataset.voce = k; b.textContent = parola; b.setAttribute('aria-label', parola + ': cosa vuol dire');
          pezzi.append(t.slice(da, i), b); da = i + parola.length;
        }
        if (da) { pezzi.append(t.slice(da)); n.replaceWith(pezzi); }
      });
    });
    radice.querySelectorAll('.parole:empty').forEach(function (el) { el.innerHTML = VOCI.map(function (v) { return '<dt>' + v[0] + '</dt><dd>' + v[2] + '</dd>'; }).join(''); });
  }

  var scheda = document.createElement('div');
  scheda.id = 'voce'; scheda.setAttribute('popover', 'auto');
  document.body.appendChild(scheda);
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.voce');
    if (!b || !scheda.showPopover) return;
    var v = VOCI[b.dataset.voce], r = b.getBoundingClientRect();
    scheda.innerHTML = '<p><b>' + v[0] + '</b></p><p>' + v[2] + '</p>';
    scheda.showPopover();
    var w = scheda.offsetWidth, h = scheda.offsetHeight, largo = document.documentElement.clientWidth;
    scheda.style.left = Math.max(12, Math.min(largo - w - 12, r.left)) + 'px';
    scheda.style.top = (r.bottom + h + 14 > innerHeight && r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px';
  });
  window.addEventListener('scroll', function () { if (scheda.matches(':popover-open')) scheda.hidePopover(); }, { passive: true });

  var main = document.getElementById('main'), attesa = 0;
  var oss = new MutationObserver(function () { if (!attesa) attesa = requestAnimationFrame(passa); });
  function passa() { attesa = 0; oss.disconnect(); segna(main); oss.observe(main, { childList: true, subtree: true }); }
  passa();

  window.PAROLE = {
    voci: VOCI,
    guida: function (righe, es) {                          // la guida di un grafico: cosa vuol dire ogni segno, e un esempio coi numeri di quel grafico
      return '<details class="guida"><summary>Come si legge</summary><ul>' + righe.filter(Boolean).map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' + (es ? '<p><b>Per esempio.</b> ' + es + '</p>' : '') + '</details>';
    }
  };
})();
