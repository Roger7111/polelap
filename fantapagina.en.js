/* fantapagina.en.js: scritto da sito_en.py partendo da fantapagina.js. Non si modifica a mano. */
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
    quattro: { nome: '4 drivers + team', piloti: 4, scuderia: 1, crediti: 400, regole: window.FANTA.MODELLO },
    mondiale: { nome: '5 drivers, championship points', piloti: 5, scuderia: 0, crediti: 100, regole: { gara: Object.assign({}, ZERO, { posti: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] }), sprint: Object.assign({}, ZERO, { posti: [8, 7, 6, 5, 4, 3, 2, 1] }) } }
  };
  function nuova(id) { var l = LEGHE[id]; return { lega: id, piloti: l.piloti, scuderia: l.scuderia, crediti: l.crediti, capitano: 1, regole: copia(l.regole), prezzi: {}, miei: {} }; }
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
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(L)); } catch (e) {  } }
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
  var QUANDO = { prima: 'before the weekend', libere: 'after practice', griglia: 'after qualifying' };
  var VOCI = [['ritiro', 'Retirement'], ['squalifica', 'Disqualification'], ['guadagnato', 'Each place gained'], ['perso', 'Each place lost'], ['sopra', 'Ahead of team-mate'], ['sotto', 'Behind team-mate'],
    ['leader', 'Ahead of the championship leader'], ['ultimo', 'Last at the finish'], ['giro', 'Fastest lap'], ['q2', 'Reaches Q2'], ['q3', 'Reaches Q3'], ['ultimoQuali', 'Last in qualifying']];
  function numero(e, id, v, nome, passo) { return '<input type="number" inputmode="decimal" step="' + (passo || 0.5) + '" data-r="' + e + '" data-k="' + id + '" value="' + v + '" aria-label="' + esc(nome) + '">'; }
  function posti(e, k, v, quanti, nome) {
    return '<fieldset class="posti"><legend>' + nome + '</legend>' + Array.apply(null, { length: quanti }).map(function (_, i) { return '<label><span>P' + (i + 1) + '</span>' + numero(e, k + '.' + i, v[i] || 0, nome + ', P' + (i + 1)) + '</label>'; }).join('') + '</fieldset>';
  }
  function regole() {
    return ['gara'].concat(DATI.sprint ? ['sprint'] : []).map(function (e) {
      var r = L.regole[e], S = e === 'sprint' ? ' Sprint' : '';
      return posti(e, 'places', r.posti, S ? 8 : 10, S ? 'Sprint points' : 'Race points') + posti(e, 'quali', r.quali, S ? 4 : 10, 'Qualifying points' + S)
        + '<div class="voci">' + VOCI.filter(function (v) { return !S || !/^q/.test(v[0]); }).map(function (v) { return '<label><span>' + v[1] + (S ? ', Sprint' : '') + '</span>' + numero(e, v[0], r[v[0]], v[1] + S) + '</label>'; }).join('') + '</div>';
    }).join('');
  }
  function tabella(R) {
    return '<div class="tbl"><table class="t fanta"><thead><tr><th>Driver</th><th class="num">Expected points</th><th class="num">Bad day</th><th class="num">Good day</th><th class="num">Price</th><th>Mine</th></tr></thead><tbody>'
      + R.map(function (r) {
        return '<tr><td><div class="drv">' + sw(r.t) + '<b>' + esc(nm(r.d)) + '</b></div></td><td class="num"><b>' + n1(r.v) + '</b></td>'
          + '<td class="num">' + n0(r.basso) + '</td><td class="num">' + n0(r.alto) + '</td><td class="num"><input type="number" inputmode="decimal" min="0" step="0.1" data-p="' + r.d + '" value="' + (L.prezzi[r.d] || '') + '" aria-label="Price of ' + esc(nm(r.d)) + '"></td>'
          + '<td><input type="checkbox" data-m="' + r.d + '"' + (L.miei[r.d] ? ' checked' : '') + ' aria-label="Ho ' + esc(nm(r.d)) + '"></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tabellaCase(R) {
    var punti = window.FANTA.scuderie(R);
    return '<div class="tbl"><table class="t fanta"><thead><tr><th>Team</th><th class="num">Expected points</th><th class="num">Price</th></tr></thead><tbody>' + Object.keys(punti).sort(function (a, b) { return punti[b] - punti[a]; }).map(function (t) {
      return '<tr><td><div class="drv">' + sw(t) + '<b>' + esc(sq(t)) + '</b></div></td><td class="num"><b>' + n1(punti[t]) + '</b></td><td class="num"><input type="number" inputmode="decimal" min="0" step="0.1" data-p="' + esc(t) + '" value="' + (L.prezzi[t] || '') + '" aria-label="Price of the team ' + esc(sq(t)) + '"></td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function squadra(R) {
    var miei = R.filter(function (r) { return L.miei[r.d]; }).length, S = window.FANTA.squadre(R, L).slice(0, senza() && !miei ? 1 : 3);
    if (!S.length) return '<p>' + (miei ? 'Mark at least ' + L.piloti + ' drivers: you have marked ' + miei + '.' : 'The prices entered so far do not make a team: you need at least ' + L.piloti + (L.scuderia ? ', plus a team,' : '') + ' that fit in ' + n0(L.crediti) + ' credits.') + '</p>';
    return S.map(function (s) {
      return '<div class="squadra"><p class="tit">' + n1(s.v) + ' expected points' + (s.costo ? ', ' + String(Math.round(s.costo * 10) / 10) + ' credits' : '') + '</p><p class="scelti">'
        + s.p.map(function (r, k) { return '<span class="drv">' + sw(r.t) + '<b>' + esc(nm(r.d)) + '</b>' + (L.capitano && !k ? ' <span class="st ac">captain</span>' : '') + '</span>'; }).join('') + (s.t ? '<span class="drv">' + sw(s.t) + 'Team ' + esc(sq(s.t)) + '</span>' : '') + '</p></div>';
    }).join('') + (senza() && !miei ? '<p class="note">This is the pick if credits didn\'t matter. Enter your league\'s prices below and the page tries every team that fits, or mark the drivers you already have.</p>' : '');
  }
  function veri(A, R, sprint) {
    var C = (A || []).filter(function (a) { return !a.dns; }), k = 0, giro = {}, out = {};
    C.forEach(function (a) { if (a.giro) giro[a.driver] = 1; });
    var p = { piloti: C.map(function (a) { return a.driver; }), arrivo: C.map(function (a) { return a.dnf || a.dsq ? '-' : String.fromCharCode(97 + k++); }).join(''),
      griglie: [C.map(function (a) { return a.casella || C.length; })], qualifiche: [C.map(function (a) { return a.quali || sprint && a.casella || 0; })] };
    if (C.length) window.FANTA.punti(p, R, { squadre: DATI.squadre, leader: DATI.leader, giro: giro, squalificati: C.filter(function (a) { return a.dsq; }).map(function (a) { return a.driver; }) })
      .media.forEach(function (v, i) { out[p.piloti[i]] = v; });
    return out;
  }
  function corsa() { var D = P.dati() || {}; return D.nome === DATI.nome ? D : (D.ultima || {}).nome === DATI.nome ? D.ultima : {}; }
  function andata(R) {
    var U = corsa(), g = veri(U.arrivo_reale, L.regole.gara), s = veri(U.sprint_reale, L.regole.sprint, 1);
    var C = R.filter(function (r) { return r.d in g; }).map(function (r) { var v = g[r.d] + (s[r.d] || 0); return { r: r, v: v, scarto: Math.abs(v - r.v), dentro: v >= r.basso && v <= r.alto }; }).sort(function (a, b) { return b.v - a.v; });
    if (!C.length) return '';
    return '<section class="block"><div class="block-head"><div><h2>How it went</h2><p class="lead">The actual points under your league\'s rules, next to the expected ones. On average they differ by ' + n1(C.reduce(function (t, c) { return t + c.scarto; }, 0) / C.length)
      + ' points per driver. Eight in ten should have landed between “bad day” and “good day”: it was ' + C.filter(function (c) { return c.dentro; }).length + ' out of ' + C.length + '.</p></div></div>'
      + '<div class="tbl"><table class="t"><thead><tr><th>Driver</th><th class="num">Scored</th><th class="num">Expected</th><th class="num">Difference</th></tr></thead><tbody>' + C.map(function (c) {
        return '<tr><td><div class="drv">' + sw(c.r.t) + '<b>' + esc(nm(c.r.d)) + '</b></div></td><td class="num"><b>' + n1(c.v) + '</b></td><td class="num">' + n1(c.r.v) + '</td><td class="num">' + (c.v > c.r.v ? '+' : '') + n1(c.v - c.r.v) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  var FASCE = { 5: 'at least 6 times out of 10', 4: '4 to 6 times out of 10', 3: '2 to 4 times out of 10', 2: 'from 1 time in 20 to 2 in 10', 1: 'less than 1 time in 20' };
  function migliori() {
    var M = window.FANTA.MODELLO, U = corsa(), g = veri(U.arrivo_reale, M.gara), s = veri(U.sprint_reale, M.sprint, 1);
    var T = Object.keys(g).map(function (d) { return { d: d, v: g[d] + (s[d] || 0) }; }).sort(function (a, b) { return b.v - a.v; });
    return T.length < 5 || !DATI.indice ? '' : '<p>The top five scorers in the end, with the index we gave them: ' + T.filter(function (x) { return x.v >= T[4].v; }).map(function (x) { return '<b>' + esc(nm(x.d)) + (DATI.indice[x.d] ? ' ' + DATI.indice[x.d] : '') + '</b>'; }).join(', ') + '.</p>';
  }
  function indici(I, squadre, dopo) {
    if (!I) return '';
    return '<section class="block"><div class="block-head"><div><h2>The driver index</h2><p class="lead">From 1 to 5: how often a driver ends the weekend among the five top fantasy scorers.</p></div></div>'
      + [5, 4, 3, 2, 1].map(function (k) {
        var chi = Object.keys(I).filter(function (d) { return I[d] === k; }).sort(function (a, b) { return nm(a).localeCompare(nm(b)); });
        return chi.length ? '<div class="squadra"><p class="tit"><b class="voto">' + k + '</b> ' + FASCE[k] + '</p><p class="scelti">' + chi.map(function (d) { return '<span class="drv">' + sw(squadre[d]) + '<b>' + esc(nm(d)) + '</b></span>'; }).join('') + '</p></div>' : '';
      }).join('') + (dopo || '') + '<p class="note">Counted over 5,000 simulated weekends, with the rules of the “' + LEGHE.quattro.nome + '” league. It is an estimate, not advice. Tested on 173 races from 2018 to 2025: drivers rated 5 made the top five 8 times out of 10, drivers rated 1 less than 2 times in 100.</p></section>';
  }
  var ULTIMI = [];
  function solaSquadra() {
    var miei = ULTIMI.some(function (r) { return L.miei[r.d]; });
    $('f-squadra').innerHTML = squadra(ULTIMI);
    document.querySelectorAll('#f-tabella [data-m]').forEach(function (e) { e.closest('tr').classList.toggle('fuori', miei && !L.miei[e.dataset.m]); });
  }
  function risposte() {
    var R = ULTIMI = totali(), d = window.FANTA.domande(DATI.gara, DATI.squadre), rit = d[2];
    var q = [['Safety car, virtual included', DATI.sc], ['The driver starting first wins', d[0]], ['First and second from the same team', DATI.doppietta]].filter(function (x) { return x[1] != null; });
    $('f-veri').innerHTML = andata(R);
    $('f-tabella').innerHTML = tabella(R);
    if (L.scuderia) $('f-case').innerHTML = tabellaCase(R);
    solaSquadra();
    $('f-domande').innerHTML = '<div class="tiles tre">' + q.map(function (d) { return '<div class="tile"><p class="l">' + d[0] + '</p><p class="val">' + n0(d[1] * 100) + '%</p><p class="d">' + (d[1] >= 0.5 ? 'more likely than not' : 'less likely than not') + '</p></div>'; }).join('') + '</div><p class="note">“The driver starting first wins” comes from the simulated races. The safety car comes from past races, track by track. The one-two is the average of the last five seasons: there the model does no better.</p><p class="note">On average ' + n1(rit) + ' drivers retire per race.</p>';
  }
  function pagina() {
    var passata = DATI === ULTIMA && (P.dati() || {}).nome !== DATI.nome;
    $('s-fanta').innerHTML = '<div class="intro"><p class="eyebrow">Fantasy</p><h1>How many points to expect</h1><p class="lead">' + esc(P.gp(DATI.nome)) + ', prediction ' + (QUANDO[DATI.momento] || '') + '.' + (DATI.momento === 'griglia' ? '' : ' Waiting for free practice changes little: <a href="#studi/attesa">here is how much</a>.') + '</p>'
      + (passata ? '<p><button class="chip" id="f-torna">Back to the next Grand Prix</button></p>' : '') + (DATI.prova ? '<p class="note">This is a trial, on a race already run: simulations redone in December with the 2027 model, without any qualifying or race laps. They are not the prediction published before the weekend.</p>' : '')
      + '</div><div id="f-veri"></div>' + indici(DATI.indice, DATI.squadre, migliori())
      + '<section class="block"><div class="block-head"><div><h2>Your league</h2><p class="lead">Start from a template, then change what you need. The rules stay in this browser.</p></div></div>'
      + '<div class="chips">' + Object.keys(LEGHE).map(function (id) { return '<button class="chip" data-l="' + id + '" aria-pressed="' + (L.lega === id) + '">' + LEGHE[id].nome + '</button>'; }).join('') + '</div>'
      + '<div class="voci"><label><span>Drivers</span>' + numero('', 'piloti', L.piloti, 'Drivers', 1) + '</label><label><span>Credits</span>' + numero('', 'credits', L.crediti, 'Credits', 1) + '</label>'
      + '<label><span>Team</span><input type="checkbox" data-s="scuderia"' + (L.scuderia ? ' checked' : '') + '></label><label><span>Captain, counts double</span><input type="checkbox" data-s="capitano"' + (L.capitano ? ' checked' : '') + '></label></div>'
      + '<details><summary>All the points of the league</summary>' + regole() + '</details><p><button class="chip" id="f-link">Copy the link with these rules</button> <span class="note" id="f-copiato" role="status"></span></p></section>'
      + '<section class="block"><h2>The teams with the most expected points</h2><div id="f-squadra"></div></section>'
      + '<section class="block"><div class="block-head"><div><h2>The drivers</h2><p class="lead">The average of 5,000 simulated weekends. “Bad day” and “good day”: one weekend in ten is below the first number, one in ten above the second.</p></div></div><p class="note">These are estimates, not advice. On the races from 2018 to 2025 they miss by less than the average of each driver\'s last five races. Against the average of the last twenty-two, a full season, they win in 2022-25 and tie in 2018-21.</p><div id="f-tabella"></div>'
      + (L.scuderia ? '<h3 class="h3">Teams</h3><div id="f-case"></div>' : '')
      + '</section><section class="block"><h2>Yes or no questions</h2><div id="f-domande"></div></section>';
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
    var u = location.href.split('#')[0] + '#fanta/' + codice(), fatto = function () { $('f-copiato').textContent = 'Copied: whoever opens it will find your rules.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(fatto, function () { $('f-copiato').textContent = u; }); else $('f-copiato').textContent = u;
  }
  function chiusa() {
    var D = P.dati() || {}, S = {};
    (D.race_prediction || []).forEach(function (r) { S[r.driver] = r.team; });
    if (!D.indice && !ULTIMA) { $('s-fanta').innerHTML = '<p class="stato">The fantasy tool starts with the next prediction.</p>'; return; }
    $('s-fanta').innerHTML = '<div class="intro"><p class="eyebrow">Fantasy</p><h1>Who brings the most points</h1><p class="lead">' + esc(P.gp(D.nome)) + ', the next race.</p></div>' + indici(D.indice, S)
      + '<section class="block"><h2>In the pass</h2><ul><li><b>Expected points</b> for every driver and team, with your league\'s rules.</li><li><b>Bad day and good day</b>: how much each driver can swing.</li>'
      + '<li><b>Best teams</b> for your credits, and whom to make captain.</li><li><b>Yes or no questions</b>: safety car, one-two finish, win from first on the grid.</li></ul>'
      + '<p>' + (ULTIMA ? '<button class="chip" id="f-ultima">Try it on the last race: ' + esc(P.gp(ULTIMA.nome)) + '</button></p><p>' : '') + '<a href="login.html">Have the pass? Sign in</a></p></section>';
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
  function colPass() {
    var entrato = false;
    try { entrato = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); }); } catch (e) {  }
    return !entrato ? Promise.resolve(null) : script('supabase-2.106.2.js').then(function () { return script('sb.js'); }).then(function () {
      return sb.from('predictions').select('fanta:payload->fanta').eq('audience', 'pro').eq('prediction_type', 'race').not('payload->fanta', 'is', null).order('computed_at', { ascending: false }).limit(1);
    }).then(function (r) { return r.data && r.data[0] && r.data[0].fanta; }).catch(function () { return null; });
  }
  function apri() {
    if (DATI) { pagina(); return; }
    var D = P.dati() || {}, S = $('s-fanta');
    S.innerHTML = '<p class="stato">Loading the simulated races…</p>';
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
