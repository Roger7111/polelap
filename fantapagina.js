/* fantapagina.js - la pagina Fanta (C1): le regole della lega, i punti attesi, la squadra coi crediti. I punti li conta
   fanta.js nelle 5.000 gare simulate. Regole, quotazioni e piloti restano nel browser di chi la usa.
   Gratis per tutti: l'indice da 1 a 5 e, a gara corsa, tutto lo strumento su quella gara. Il resto sta nel pass (owner, 28/12/2026):
   le gare simulate del prossimo GP non sono sul sito (deploy_github.pubblico), le dà il database a chi ha il pass. */
(function () {
  'use strict';
  var P = window.PL, $ = P.$, esc = P.esc, nm = P.nm, sq = P.sq, sw = P.sw;
  function num(f, v) { return f.format(v).replace('-', '−'); }
  function n0(v) { return num(P.nf0, Math.round(v) || 0); }
  function n1(v) { return num(P.nf1, Math.round(v * 10) / 10 || 0); }
  var DATI = null, ULTIMA = null, CHIAVE = 'pl-fanta', L;
  var ZERO = { ritiro: 0, squalifica: 0, guadagnato: 0, perso: 0, sopra: 0, sotto: 0, leader: 0, ultimo: 0, giro: 0, quali: [], q2: 0, q3: 0, ultimoQuali: 0, senzaTempo: 0 };
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  var LEGHE = {
    quattro: { nome: '4 piloti + scuderia', piloti: 4, scuderia: 1, crediti: 400, regole: window.FANTA.MODELLO },
    mondiale: { nome: '5 piloti, punti del mondiale', piloti: 5, scuderia: 0, crediti: 100, regole: { gara: Object.assign({}, ZERO, { posti: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] }), sprint: Object.assign({}, ZERO, { posti: [8, 7, 6, 5, 4, 3, 2, 1] }) } }
  };
  function nuova(id) { var l = LEGHE[id]; return { lega: id, piloti: l.piloti, scuderia: l.scuderia, crediti: l.crediti, capitano: 1, regole: copia(l.regole), prezzi: {}, miei: {} }; }
  /* Le regole in un link, per gli amici della stessa lega: piloti, scuderia, crediti, capitano, poi i punti della gara e della sprint. */
  var CHIAVI = ['ritiro', 'squalifica', 'guadagnato', 'perso', 'sopra', 'sotto', 'leader', 'ultimo', 'giro', 'q2', 'q3', 'ultimoQuali', 'senzaTempo'];
  function dieci(v) { return Array.apply(null, { length: 10 }).map(function (_, i) { return v[i] || 0; }); }
  function codice() {
    return ['gara', 'sprint'].reduce(function (v, e) { var r = L.regole[e]; return v.concat(dieci(r.posti), dieci(r.quali), CHIAVI.map(function (k) { return r[k]; })); }, [L.piloti, L.scuderia, L.crediti, L.capitano]).join('_');
  }
  function daCodice(c) {
    var v = String(c || '').split('_').map(Number), q = 20 + CHIAVI.length;
    if (v.length !== 4 + 2 * q || v.some(isNaN)) return null;
    var l = nuova('quattro');
    l.lega = 'link'; l.piloti = Math.min(6, Math.max(1, Math.round(v[0]))); l.scuderia = v[1] ? 1 : 0; l.crediti = v[2]; l.capitano = v[3] ? 1 : 0;
    ['gara', 'sprint'].forEach(function (e, i) { var w = v.slice(4 + i * q, 4 + (i + 1) * q), r = { posti: w.slice(0, 10), quali: w.slice(10, 20) }; CHIAVI.forEach(function (k, j) { r[k] = w[20 + j]; }); l.regole[e] = r; });
    return l;
  }
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(L)); } catch (e) { /* senza memoria la pagina funziona lo stesso */ } }

  /* ── I conti ── */
  function totali() {
    var x = { squadre: DATI.squadre, leader: DATI.leader, giro: DATI.giro }, g = DATI.gara, s = DATI.sprint, n = g.piloti.length;
    var a = window.FANTA.punti(g, L.regole.gara, Object.assign({ quali: g.quali }, x)), b = s && window.FANTA.punti(s, L.regole.sprint, Object.assign({ quali: s.quali }, x)), K = g.n;
    return g.piloti.map(function (d, i) {
      var j = s ? s.piloti.indexOf(d) : -1, m = s ? s.piloti.length : 0, v = new Float32Array(K);
      for (var k = 0; k < K; k++) v[k] = a.gare[k * n + i] + (j < 0 ? 0 : b.gare[k * m + j]);
      v.sort();
      return { d: d, t: DATI.squadre[d], v: a.media[i] + (j < 0 ? 0 : b.media[j]), basso: v[Math.floor(K / 10)], alto: v[Math.floor(K * 9 / 10)] };
    }).sort(function (p, q) { return q.v - p.v; });
  }
  function senza() { return !Object.keys(L.prezzi).length; }

  /* ── La pagina ── */
  var QUANDO = { prima: 'prima del weekend', libere: 'dopo le prove libere', griglia: 'dopo la qualifica' };
  var VOCI = [['ritiro', 'Ritiro'], ['squalifica', 'Squalifica'], ['guadagnato', 'Ogni posto guadagnato'], ['perso', 'Ogni posto perso'], ['sopra', 'Davanti al compagno'], ['sotto', 'Dietro al compagno'],
    ['leader', 'Davanti al leader del mondiale'], ['ultimo', 'Ultimo al traguardo'], ['giro', 'Giro veloce'], ['q2', 'Passa in Q2'], ['q3', 'Passa in Q3'], ['ultimoQuali', 'Ultimo in qualifica']];
  function numero(e, id, v, nome, passo) { return '<input type="number" inputmode="decimal" step="' + (passo || 0.5) + '" data-r="' + e + '" data-k="' + id + '" value="' + v + '" aria-label="' + esc(nome) + '">'; }
  function posti(e, k, v, quanti, nome) {
    return '<fieldset class="posti"><legend>' + nome + '</legend>' + Array.apply(null, { length: quanti }).map(function (_, i) { return '<label><span>' + (i + 1) + '°</span>' + numero(e, k + '.' + i, v[i] || 0, nome + ', ' + (i + 1) + '° posto') + '</label>'; }).join('') + '</fieldset>';
  }
  function regole() {
    return ['gara'].concat(DATI.sprint ? ['sprint'] : []).map(function (e) {
      var r = L.regole[e], S = e === 'sprint' ? ' Sprint' : '';
      return posti(e, 'posti', r.posti, S ? 8 : 10, S ? 'Punti della Sprint' : 'Punti della gara') + posti(e, 'quali', r.quali, S ? 4 : 10, 'Punti della qualifica' + S)
        + '<div class="voci">' + VOCI.filter(function (v) { return !S || !/^q/.test(v[0]); }).map(function (v) { return '<label><span>' + v[1] + (S ? ', Sprint' : '') + '</span>' + numero(e, v[0], r[v[0]], v[1] + S) + '</label>'; }).join('') + '</div>';
    }).join('');
  }
  function tabella(R) {
    return '<div class="tbl"><table class="t fanta"><thead><tr><th>Pilota</th><th class="num">Punti attesi</th><th class="num">Se va male</th><th class="num">Se va bene</th><th class="num">Quotazione</th><th>Ce l\'ho</th></tr></thead><tbody>'
      + R.map(function (r) {
        return '<tr><td><div class="drv">' + sw(r.t) + '<b>' + esc(nm(r.d)) + '</b></div></td><td class="num"><b>' + n1(r.v) + '</b></td>'
          + '<td class="num">' + n0(r.basso) + '</td><td class="num">' + n0(r.alto) + '</td><td class="num"><input type="number" inputmode="decimal" min="0" step="0.1" data-p="' + r.d + '" value="' + (L.prezzi[r.d] || '') + '" aria-label="Quotazione di ' + esc(nm(r.d)) + '"></td>'
          + '<td><input type="checkbox" data-m="' + r.d + '"' + (L.miei[r.d] ? ' checked' : '') + ' aria-label="Ho ' + esc(nm(r.d)) + '"></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tabellaCase(R) {
    var punti = window.FANTA.scuderie(R);
    return '<div class="tbl"><table class="t fanta"><thead><tr><th>Scuderia</th><th class="num">Punti attesi</th><th class="num">Quotazione</th></tr></thead><tbody>' + Object.keys(punti).sort(function (a, b) { return punti[b] - punti[a]; }).map(function (t) {
      return '<tr><td><div class="drv">' + sw(t) + '<b>' + esc(sq(t)) + '</b></div></td><td class="num"><b>' + n1(punti[t]) + '</b></td><td class="num"><input type="number" inputmode="decimal" min="0" step="0.1" data-p="' + esc(t) + '" value="' + (L.prezzi[t] || '') + '" aria-label="Quotazione della scuderia ' + esc(sq(t)) + '"></td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function squadra(R) {
    var miei = R.filter(function (r) { return L.miei[r.d]; }).length, S = window.FANTA.squadre(R, L).slice(0, senza() && !miei ? 1 : 3);
    if (!S.length) return '<p>' + (miei ? 'Segna almeno ' + L.piloti + ' piloti: ne hai segnati ' + miei + '.' : 'Con le quotazioni scritte finora non viene fuori una squadra: ne servono almeno ' + L.piloti + (L.scuderia ? ', più una scuderia,' : '') + ' che stiano in ' + n0(L.crediti) + ' crediti.') + '</p>';
    return S.map(function (s) {
      return '<div class="squadra"><p class="tit">' + n1(s.v) + ' punti attesi' + (s.costo ? ', ' + String(Math.round(s.costo * 10) / 10).replace('.', ',') + ' crediti' : '') + '</p><p class="scelti">'
        + s.p.map(function (r, k) { return '<span class="drv">' + sw(r.t) + '<b>' + esc(nm(r.d)) + '</b>' + (L.capitano && !k ? ' <span class="st ac">capitano</span>' : '') + '</span>'; }).join('') + (s.t ? '<span class="drv">' + sw(s.t) + 'Scuderia ' + esc(sq(s.t)) + '</span>' : '') + '</p></div>';
    }).join('') + (senza() && !miei ? '<p class="note">Così se i crediti non contassero. Scrivi qui sotto le quotazioni della tua lega e la pagina prova tutte le squadre che ci stanno, oppure segna i piloti che hai già.</p>' : '');
  }
  /* Dopo la gara (il lunedì): i punti veri, contati con le regole della lega sull'arrivo vero di previsione.json. Chi non è partito resta fuori. */
  function veri(A, R, sprint) {
    var C = (A || []).filter(function (a) { return !a.dns; }), k = 0, giro = {}, out = {};
    C.forEach(function (a) { if (a.giro) giro[a.driver] = 1; });
    var p = { piloti: C.map(function (a) { return a.driver; }), arrivo: C.map(function (a) { return a.dnf || a.dsq ? '-' : String.fromCharCode(97 + k++); }).join(''),
      griglie: [C.map(function (a) { return a.casella || C.length; })], qualifiche: [C.map(function (a) { return a.quali || sprint && a.casella || 0; })] };
    if (C.length) window.FANTA.punti(p, R, { squadre: DATI.squadre, leader: DATI.leader, giro: giro, squalificati: C.filter(function (a) { return a.dsq; }).map(function (a) { return a.driver; }) })
      .media.forEach(function (v, i) { out[p.piloti[i]] = v; });
    return out;
  }
  /* Gli arrivi veri della gara che si sta guardando, se è già corsa. */
  function corsa() { var D = P.dati() || {}; return D.nome === DATI.nome ? D : (D.ultima || {}).nome === DATI.nome ? D.ultima : {}; }
  function andata(R) {
    var U = corsa(), g = veri(U.arrivo_reale, L.regole.gara), s = veri(U.sprint_reale, L.regole.sprint, 1);
    var C = R.filter(function (r) { return r.d in g; }).map(function (r) { var v = g[r.d] + (s[r.d] || 0); return { r: r, v: v, scarto: Math.abs(v - r.v), dentro: v >= r.basso && v <= r.alto }; }).sort(function (a, b) { return b.v - a.v; });
    if (!C.length) return '';
    return '<section class="block"><div class="block-head"><div><h2>Com\'è andata</h2><p class="lead">I punti veri con le regole della tua lega, accanto a quelli attesi. In media lo scarto è di ' + n1(C.reduce(function (t, c) { return t + c.scarto; }, 0) / C.length)
      + ' punti a pilota. Fra «se va male» e «se va bene» doveva finirne otto su dieci: sono ' + C.filter(function (c) { return c.dentro; }).length + ' su ' + C.length + '.</p></div></div>'
      + '<div class="tbl"><table class="t"><thead><tr><th>Pilota</th><th class="num">Presi</th><th class="num">Attesi</th><th class="num">Scarto</th></tr></thead><tbody>' + C.map(function (c) {
        return '<tr><td><div class="drv">' + sw(c.r.t) + '<b>' + esc(nm(c.r.d)) + '</b></div></td><td class="num"><b>' + n1(c.v) + '</b></td><td class="num">' + n1(c.r.v) + '</td><td class="num">' + (c.v > c.r.v ? '+' : '') + n1(c.v - c.r.v) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  /* L'indice: lo conta gare_simulate.py sulle stesse gare simulate. Dentro una fascia l'ordine è alfabetico, non dice chi è davanti. */
  var FASCE = { 5: 'almeno 6 volte su 10', 4: 'da 4 a 6 volte su 10', 3: 'da 2 a 4 volte su 10', 2: 'da 1 volta su 20 a 2 su 10', 1: 'meno di 1 volta su 20' };
  function migliori() {
    var M = window.FANTA.MODELLO, U = corsa(), g = veri(U.arrivo_reale, M.gara), s = veri(U.sprint_reale, M.sprint, 1);
    var T = Object.keys(g).map(function (d) { return { d: d, v: g[d] + (s[d] || 0) }; }).sort(function (a, b) { return b.v - a.v; });
    return T.length < 5 || !DATI.indice ? '' : '<p>I cinque con più punti alla fine, con l\'indice che gli davamo: ' + T.filter(function (x) { return x.v >= T[4].v; }).map(function (x) { return '<b>' + esc(nm(x.d)) + (DATI.indice[x.d] ? ' ' + DATI.indice[x.d] : '') + '</b>'; }).join(', ') + '.</p>';
  }
  function indici(I, squadre, dopo) {
    if (!I) return '';
    return '<section class="block"><div class="block-head"><div><h2>L\'indice dei piloti</h2><p class="lead">Da 1 a 5: quanto spesso un pilota chiude il weekend fra i cinque che prendono più punti al fanta.</p></div></div>'
      + [5, 4, 3, 2, 1].map(function (k) {
        var chi = Object.keys(I).filter(function (d) { return I[d] === k; }).sort(function (a, b) { return nm(a).localeCompare(nm(b)); });
        return chi.length ? '<div class="squadra"><p class="tit"><b class="voto">' + k + '</b> ' + FASCE[k] + '</p><p class="scelti">' + chi.map(function (d) { return '<span class="drv">' + sw(squadre[d]) + '<b>' + esc(nm(d)) + '</b></span>'; }).join('') + '</p></div>' : '';
      }).join('') + (dopo || '') + '<p class="note">Contato su 5.000 weekend simulati, con le regole della lega «' + LEGHE.quattro.nome + '». È una stima, non un consiglio. Provato su 173 gare dal 2018 al 2025: chi aveva 5 è finito fra i cinque 8 volte su 10, chi aveva 1 meno di 2 volte su 100.</p></section>';
  }
  var ULTIMI = [];
  function solaSquadra() {
    var miei = ULTIMI.some(function (r) { return L.miei[r.d]; });
    $('f-squadra').innerHTML = squadra(ULTIMI);
    document.querySelectorAll('#f-tabella [data-m]').forEach(function (e) { e.closest('tr').classList.toggle('fuori', miei && !L.miei[e.dataset.m]); });
  }
  function risposte() {
    var R = ULTIMI = totali(), d = window.FANTA.domande(DATI.gara, DATI.squadre), rit = d[2];
    var q = [['Safety car, anche virtuale', DATI.sc], ['Vince chi parte primo', d[0]], ['Primo e secondo della stessa squadra', DATI.doppietta]].filter(function (x) { return x[1] != null; });
    $('f-veri').innerHTML = andata(R);
    $('f-tabella').innerHTML = tabella(R);
    if (L.scuderia) $('f-case').innerHTML = tabellaCase(R);
    solaSquadra();
    $('f-domande').innerHTML = '<div class="tiles tre">' + q.map(function (d) { return '<div class="tile"><p class="l">' + d[0] + '</p><p class="val">' + n0(d[1] * 100) + '%</p><p class="d">' + (d[1] >= 0.5 ? 'più sì che no' : 'più no che sì') + '</p></div>'; }).join('') + '</div><p class="note">«Vince chi parte primo» viene dalle gare simulate. La safety car viene dalle gare passate, pista per pista. La doppietta è la media delle ultime cinque stagioni: lì il modello non fa meglio.</p><p class="note">In media si ritirano ' + n1(rit) + ' piloti a gara.</p>';
  }
  function pagina() {
    var passata = DATI === ULTIMA && (P.dati() || {}).nome !== DATI.nome;
    $('s-fanta').innerHTML = '<div class="intro"><p class="eyebrow">Fanta</p><h1>Quanti punti aspettarsi</h1><p class="lead">' + esc(P.gp(DATI.nome)) + ', previsione ' + (QUANDO[DATI.momento] || '') + '.' + (DATI.momento === 'griglia' ? '' : ' Aspettare le prove libere cambia poco: <a href="#studi/attesa">ecco quanto</a>.') + '</p>'
      + (passata ? '<p><button class="chip" id="f-torna">Torna al prossimo Gran Premio</button></p>' : '') + (DATI.prova ? '<p class="note">È una prova, su una gara già corsa: simulazioni rifatte a dicembre col modello del 2027, senza i giri della qualifica e della gara. Non sono la previsione pubblicata prima del weekend.</p>' : '')
      + '</div><div id="f-veri"></div>' + indici(DATI.indice, DATI.squadre, migliori())
      + '<section class="block"><div class="block-head"><div><h2>La tua lega</h2><p class="lead">Parti da un modello, poi cambia quello che serve. Le regole restano in questo browser.</p></div></div>'
      + '<div class="chips">' + Object.keys(LEGHE).map(function (id) { return '<button class="chip" data-l="' + id + '" aria-pressed="' + (L.lega === id) + '">' + LEGHE[id].nome + '</button>'; }).join('') + '</div>'
      + '<div class="voci"><label><span>Piloti</span>' + numero('', 'piloti', L.piloti, 'Piloti', 1) + '</label><label><span>Crediti</span>' + numero('', 'crediti', L.crediti, 'Crediti', 1) + '</label>'
      + '<label><span>Scuderia</span><input type="checkbox" data-s="scuderia"' + (L.scuderia ? ' checked' : '') + '></label><label><span>Capitano, vale doppio</span><input type="checkbox" data-s="capitano"' + (L.capitano ? ' checked' : '') + '></label></div>'
      + '<details><summary>Tutti i punti della lega</summary>' + regole() + '</details><p><button class="chip" id="f-link">Copia il link con queste regole</button> <span class="note" id="f-copiato" role="status"></span></p></section>'
      + '<section class="block"><h2>Le squadre con più punti attesi</h2><div id="f-squadra"></div></section>'
      + '<section class="block"><div class="block-head"><div><h2>I piloti</h2><p class="lead">La media di 5.000 weekend simulati. «Se va male» e «se va bene»: un weekend su dieci sta sotto il primo numero, uno su dieci sopra il secondo.</p></div></div><p class="note">Sono stime, non consigli. Sulle gare dal 2018 al 2025 sbagliano meno della media delle ultime cinque gare di ogni pilota. Contro la media delle ultime ventidue, una stagione intera, vincono nel 2022-25 e pareggiano nel 2018-21.</p><div id="f-tabella"></div>'
      + (L.scuderia ? '<h3 class="h3">Le scuderie</h3><div id="f-case"></div>' : '')
      + '</section><section class="block"><h2>Le domande sì o no</h2><div id="f-domande"></div></section>';
    risposte();
  }
  function metti(o, k, v) { var p = k.split('.'); if (p.length > 1) { while (o[p[0]].length <= +p[1]) o[p[0]].push(0); o[p[0]][+p[1]] = v; } else o[k] = v; }
  function cambia(e) {
    var d = e.target.dataset, v = parseFloat(e.target.value);
    if (d.l) { var p = L.prezzi, m = L.miei; L = nuova(d.l); L.prezzi = p; L.miei = m; salva(); pagina(); return; }
    if (d.m) { if (e.target.checked) L.miei[d.m] = 1; else delete L.miei[d.m]; salva(); solaSquadra(); return; }
    if (d.p) { if (v > 0) L.prezzi[d.p] = v; else delete L.prezzi[d.p]; salva(); solaSquadra(); return; }
    if (d.s) { L[d.s] = e.target.checked ? 1 : 0; salva(); if (d.s === 'scuderia') { pagina(); return; } }
    else if (d.k) { if (isNaN(v)) return; if (d.r) metti(L.regole[d.r], d.k, v); else L[d.k] = d.k === 'piloti' ? Math.min(6, Math.max(1, Math.round(v))) : v; }
    else return;
    salva(); risposte();
  }
  function copia_link() {
    var u = location.href.split('#')[0] + '#fanta/' + codice(), fatto = function () { $('f-copiato').textContent = 'Copiato: chi lo apre trova le tue regole.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(fatto, function () { $('f-copiato').textContent = u; }); else $('f-copiato').textContent = u;
  }
  /* Il prossimo GP senza il pass: l'indice, cosa c'è nel pass, e tutto lo strumento sull'ultima gara corsa. */
  function chiusa() {
    var D = P.dati() || {}, S = {};
    (D.race_prediction || []).forEach(function (r) { S[r.driver] = r.team; });
    if (!D.indice && !ULTIMA) { $('s-fanta').innerHTML = '<p class="stato">Lo strumento del fanta parte con la prossima previsione.</p>'; return; }
    $('s-fanta').innerHTML = '<div class="intro"><p class="eyebrow">Fanta</p><h1>Chi porta più punti</h1><p class="lead">' + esc(P.gp(D.nome)) + ', la prossima gara.</p></div>' + indici(D.indice, S)
      + '<section class="block"><h2>Nel pass</h2><ul><li><b>Punti attesi</b> di ogni pilota e scuderia, con le regole della tua lega.</li><li><b>Se va male e se va bene</b>: quanto può ballare ognuno.</li>'
      + '<li><b>Squadre migliori</b> coi tuoi crediti, e chi fare capitano.</li><li><b>Domande sì o no</b>: safety car, doppietta, vince chi parte primo.</li></ul>'
      + '<p>' + (ULTIMA ? '<button class="chip" id="f-ultima">Provalo sull\'ultima gara: ' + esc(P.gp(ULTIMA.nome)) + '</button></p><p>' : '') + '<a href="login.html">Hai il pass? Entra</a></p></section>';
  }
  function parti(x) {
    DATI = x;
    try { L = JSON.parse(localStorage.getItem(CHIAVE)); } catch (e) { L = null; }
    if (!L || !L.regole || !L.regole.gara) L = nuova('quattro');
    var nuove = daCodice(location.hash.split('/')[1]);
    if (nuove) { nuove.prezzi = L.prezzi; nuove.miei = L.miei; L = nuove; salva(); }
    pagina();
  }
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  /* Chi è entrato chiede al database le ultime gare simulate. Chi le può leggere lo decide il database (RLS, certifica_rls.py), non questa pagina. */
  function colPass() {
    var entrato = false;
    try { entrato = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); }); } catch (e) { /* senza memoria nessuno è entrato */ }
    return !entrato ? Promise.resolve(null) : script('supabase-2.106.2.js').then(function () { return script('sb.js'); }).then(function () {
      return sb.from('predictions').select('fanta:payload->fanta').eq('audience', 'pro').eq('prediction_type', 'race').not('payload->fanta', 'is', null).order('computed_at', { ascending: false }).limit(1);
    }).then(function (r) { return r.data && r.data[0] && r.data[0].fanta; }).catch(function () { return null; });
  }
  function apri() {
    if (DATI) { pagina(); return; }
    var D = P.dati() || {}, S = $('s-fanta');
    S.innerHTML = '<p class="stato">Carico le gare simulate…</p>';
    if (!S.dataset.pronta) {
      S.dataset.pronta = 1;
      S.addEventListener('change', cambia);
      S.addEventListener('click', function (e) {
        var id = e.target.id;
        if (e.target.dataset.l) cambia(e); else if (id === 'f-link') copia_link(); else if (id === 'f-ultima') { parti(ULTIMA); scrollTo(0, 0); } else if (id === 'f-torna') { DATI = null; chiusa(); scrollTo(0, 0); }
      });
    }
    fetch('data/gare_simulate.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (x) {
      ULTIMA = x;
      return x && x.nome === D.nome ? x : colPass();
    }).then(function (x) { if (x && x.nome === D.nome) parti(x); else chiusa(); });
  }
  window.FANTAPAGINA = { apri: apri };
})();
