/* telemetria.js - PoleLap, sezione Telemetria (23/12/2026). Legge telemetria/indice.json e un file per gara (telemetria_sito.py),
   solo quando si apre la scheda. Tutto si disegna qui: nessuno script nelle pagine e nessun attributo di evento (CSP). I
   grafici lungo il giro condividono lo stesso cursore, che si muove anche sulla mappa della pista. */
'use strict';
(function () {
  var P = window.PL, $ = P.$, esc = P.esc, nm = P.nm, sq = P.sq, gp = P.gp, sw = P.sw, n0 = P.nf0.format, n1 = P.nf1.format, n2 = P.nf2.format;
  var guida = window.PAROLE.guida, mag = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var N = 400, IND = null, GARE = {}, D = null, GIRO = [], MAPPA = null;
  var st = { r: null, s: 'batteria', a: null, b: null, evid: null, vista: 'gap', ord: 'r', ris: 'al' };
  var SCHERMATE = [['batteria', 'Batteria'], ['confronto', 'Giro a confronto'], ['gara', 'Gara giro per giro'], ['circuito', 'Circuito'], ['stagione', 'Stagione'], ['piloti', 'Piloti'], ['squadre', 'Punti forti']];
  var CLASSI = ['Frenate', 'Curve lente', 'Curve medie', 'Curve veloci', 'Uscita dalle curve', 'Allungo'];
  var GOMME = { S: ['Morbida', '#D3202A', '#FFFFFF'], M: ['Media', '#E3AE10', '#111318'], H: ['Dura', '#A9B0BB', '#111318'], I: ['Intermedia', '#2E9E57', '#FFFFFF'], W: ['Bagnato', '#2C5C9A', '#FFFFFF'], N: ['Mescola non trasmessa', 'var(--line-2)', 'var(--ink)'] };
  var NEUTRE = { SC: 'Safety car', VSC: 'Virtual safety car', ROSSA: 'Bandiera rossa' };
  var FASI = { '!': 'frenata', '#': 'piede alzato', '$': 'curva o gas parziale', '%': 'gas pieno, qui la batteria non si legge', '&': 'segnale mancante' };

  function segno(x, f) { var t = f(Math.abs(x)); return (/[1-9]/.test(t) ? x > 0 ? '+' : '−' : '') + t; }
  function tempo(t) { var m = Math.floor(t / 60), s = t - 60 * m; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3).replace('.', ','); }
  function pil(p) { return D.q.piloti.filter(function (x) { return x.p === p; })[0]; }
  function conGiro() { return D.q.piloti.filter(function (x) { return x.v; }); }
  function kw(c) { var k = c.charCodeAt(0); return k >= 45 && k <= 115 ? (k - 80) * 10 : null; }   // la codifica di telemetria_sito.py
  function metri(i) { return D.giro_m * i / N; }
  function dt(x, i) { return metri(1) / ((x.v[i] + x.v[Math.min(N, i + 1)]) / 7.2); }               // secondi fra due punti
  function km(i) { return n2(metri(i) / 1000) + ' km'; }
  function curva(i) {                                      // "curva 4", o fra quali curve
    var c = D.q.curve, u = i * 1000 / N;
    if (!c.length) return 'km ' + n1(metri(i) / 1000);
    var vicina = c.slice().sort(function (a, b) { return Math.abs(a[1] - u) - Math.abs(b[1] - u); })[0];
    if (Math.abs(vicina[1] - u) * D.giro_m / 1000 < 90) return 'curva ' + vicina[0];
    var prima = c.filter(function (x) { return x[1] < u; }).pop();
    return prima ? 'dopo curva ' + prima[0] : 'rettilineo del traguardo';
  }

  /* ── Cursore comune ─────────────────────────────────────────────────────── */
  function punta(i, el, x, y) {
    GIRO.forEach(function (g) {
      g.xh.setAttribute('transform', 'translate(' + g.x(i) + ' 0)');
      g.xh.setAttribute('visibility', i == null ? 'hidden' : 'visible');
      g.tip.hidden = i == null || g.el !== el;
      if (g.el === el && i != null) {
        g.tip.innerHTML = '<b>' + esc(curva(i)) + '</b> · ' + km(i) + g.dice(i, y);
        g.tip.style.left = Math.max(80, Math.min(g.el.clientWidth - 80, x)) + 'px';
      }
    });
    if (MAPPA) { MAPPA.dot.setAttribute('visibility', i == null ? 'hidden' : 'visible'); if (i != null) MAPPA.dot.setAttribute('transform', 'translate(' + MAPPA.x(i) + ' ' + MAPPA.y(i) + ')'); }
  }
  function cornice(el, h, m) {                             // misure comuni ai grafici lungo il giro
    var W = Math.max(300, el.clientWidth), x = function (i) { return m.l + i / N * (W - m.l - m.r); };
    return { W: W, H: h, m: m, x: x };
  }
  function sfondo(c) {                                     // settori ufficiali e numeri delle curve
    var s = '', fine = -99;
    D.q.settori.forEach(function (u) { var x = c.x(u * N / 1000); s += '<line class="set" x1="' + x + '" x2="' + x + '" y1="' + (c.m.t - 4) + '" y2="' + (c.H - c.m.b) + '"/>'; });
    D.q.curve.forEach(function (k) {
      var x = c.x(k[1] * N / 1000);
      if (x - fine < 13) return;
      fine = x; s += '<text class="crv" x="' + x + '" y="' + (c.m.t - 8) + '" text-anchor="middle">' + esc(k[0]) + '</text>';
    });
    return s;
  }
  function assekm(c) {
    var s = '', passo = c.W < 520 ? 2 : 1;
    for (var k = 0; k * 1000 <= D.giro_m; k += passo) s += '<text x="' + c.x(k * 1000 / D.giro_m * N) + '" y="' + (c.H - 4) + '" text-anchor="middle">' + k + (k ? '' : ' km') + '</text>';
    return '<g class="ax">' + s + '</g>';
  }
  function monta(el, c, dentro, aria, dice) {              // disegna e aggancia il cursore
    el.innerHTML = '<svg viewBox="0 0 ' + c.W + ' ' + c.H + '" height="' + c.H + '" role="img" aria-label="' + esc(aria) + '">' + dentro
      + '<g class="xhg" visibility="hidden"><line class="xh" y1="' + (c.m.t - 4) + '" y2="' + (c.H - c.m.b) + '"/></g></svg><div class="tip" hidden></div>';
    var g = { el: el, x: function (i) { return i == null ? 0 : c.x(i); }, xh: el.querySelector('.xhg'), tip: el.querySelector('.tip'), dice: dice };
    GIRO.push(g);
    var muovi = function (ev) {
      var b = el.getBoundingClientRect(), px = (ev.clientX - b.left) / b.width * c.W, i = Math.round((px - c.m.l) / (c.W - c.m.l - c.m.r) * N);
      punta(Math.max(0, Math.min(N, i)), el, ev.clientX - b.left, ev.clientY - b.top);
    };
    el.addEventListener('pointermove', muovi); el.addEventListener('pointerdown', muovi);
    el.addEventListener('pointerleave', function () { punta(null, el); });
  }
  function linea(v, x, y) { return v.map(function (z, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(z).toFixed(1); }).join(''); }

  /* ── Mappa della pista ──────────────────────────────────────────────────── */
  function mappa(el, colore, sopra) {                      // colore(i) -> css del tratto i..i+1, o '' per il tratto neutro
    var q = D.q, mx = Math.max.apply(null, q.x), my = Math.max.apply(null, q.y), pad = 62;
    var X = function (i) { return q.x[i] + pad; }, Y = function (i) { return q.y[i] + pad; };
    var via = function (a, b) { var d = 'M' + X(a) + ' ' + Y(a); for (var i = a + 1; i <= b; i++) d += 'L' + X(i) + ' ' + Y(i); return d; };
    var s = '<path class="pi0" d="' + via(0, N) + '"/><path class="pi1" d="' + via(0, N) + '"/>', a = 0;
    for (var i = 1; i <= N; i++) if (i === N || colore(i) !== colore(a)) { if (colore(a)) s += '<path class="pi2" style="stroke:' + colore(a) + '" d="' + via(a, i) + '"/>'; a = i; }
    var cx = mx / 2 + pad, cy = my / 2 + pad, ux = X(2) - X(0), uy = Y(2) - Y(0), L = Math.hypot(ux, uy) || 1;
    s += '<line class="via" x1="' + (X(0) - uy / L * 24) + '" y1="' + (Y(0) + ux / L * 24) + '" x2="' + (X(0) + uy / L * 24) + '" y2="' + (Y(0) - ux / L * 24) + '"/>';
    var messe = [];
    q.curve.forEach(function (k) {
      var j = Math.round(k[1] * N / 1000), a1 = Math.max(0, j - 3), b1 = Math.min(N, j + 3), dx = X(b1) - X(a1), dy = Y(b1) - Y(a1), l = Math.hypot(dx, dy) || 1;
      var nx = -dy / l, ny = dx / l, fuori = (X(j) + nx * 40 - cx) * nx + (Y(j) + ny * 40 - cy) * ny > 0 ? 1 : -1, tx = X(j) + nx * 40 * fuori, ty = Y(j) + ny * 40 * fuori;
      if (messe.some(function (z) { return Math.hypot(z[0] - tx, z[1] - ty) < 34; })) return;
      messe.push([tx, ty]); s += '<text class="cn" x="' + tx.toFixed(0) + '" y="' + (ty + 9).toFixed(0) + '" text-anchor="middle">' + esc(k[0]) + '</text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + (mx + 2 * pad) + ' ' + (my + 2 * pad) + '" role="img" aria-label="Mappa del circuito">' + s + (sopra ? sopra(X, Y) : '') + '<circle class="qui" r="13" visibility="hidden"/></svg>';
    MAPPA = { dot: el.querySelector('.qui'), x: X, y: Y };
  }

  /* ── Batteria ───────────────────────────────────────────────────────────── */
  function colB(c) { var k = kw(c); return k == null ? ({ '!': 'var(--frena)', '#': 'var(--good)' }[c] || '') : 'var(--k' + (Math.round(k / 50) + 7) + ')'; }
  function squadre() {                                     // il giro migliore di ogni squadra, in ordine di qualifica
    var viste = {}; return D.q.piloti.filter(function (x) { if (!x.b || viste[x.sq]) return false; viste[x.sq] = 1; return true; });
  }
  function energia(x, da, a) {                             // MJ e metri fra due punti del giro
    var o = { su: 0, giu: 0, alza: 0 };
    for (var i = da; i < a; i++) { var k = kw(x.b[i]); if (k > 0) o.su += k * dt(x, i) / 1000; if (k < 0) o.giu -= k * dt(x, i) / 1000; if (x.b[i] === '#') o.alza += metri(1); }
    return o;
  }
  function diversi(a, b) {                                 // dove A e B usano la batteria in modo diverso: almeno 70 kW per 100 m
    var d = [], out = [], i, j;
    for (i = 0; i <= N; i++) { var ka = kw(a.b[i]), kb = kw(b.b[i]); d.push(ka == null || kb == null ? null : ka - kb); }
    for (i = 0; i <= N; i = j + 1) {
      j = i; if (d[i] == null || Math.abs(d[i]) < 50) continue;
      var s = 0;
      while (j <= N && d[j] != null && d[j] * d[i] > 0 && Math.abs(d[j]) >= 50) { s += d[j]; j++; }
      if (metri(j - i) >= 100 && Math.abs(s / (j - i)) >= 70) out.push({ i: Math.round((i + j) / 2), m: metri(j - i), kw: s / (j - i), peso: Math.abs(s) });
    }
    return out.sort(function (x, y) { return y.peso - x.peso; }).slice(0, 4);
  }
  function batteria(el) {
    var Q = squadre();
    if (!Q.length) { el.innerHTML = '<p class="stato">' + (D.q.bagnata ? 'Qualifica bagnata: con gomme e pista da bagnato la batteria non si può leggere dalla velocità.' : 'Per questa gara la batteria non è disponibile.') + '</p>'; return; }
    if (!st.a || !pil(st.a) || !pil(st.a).b) st.a = Q[0].p;
    if (!st.b || !pil(st.b) || !pil(st.b).b || pil(st.b).sq === pil(st.a).sq) st.b = Q.filter(function (x) { return x.sq !== pil(st.a).sq; })[0].p;
    var A = pil(st.a), B = pil(st.b), f = D.fia;
    var h = '<div class="tiles">'
      + tile('Ricarica massima in qualifica', f.qualifica_mj == null ? 'n.d.' : n1(f.qualifica_mj) + ' <small>MJ a giro</small>', f.qualifica_mj == null ? 'Documento FIA non trovato.' : 'Il limite FIA per questa pista. In gara ' + n1(f.gara_mj) + ', ' + n1(f.gara_sorpasso_mj) + ' con il sorpasso attivo.')
      + tile('A gas pieno', n0(100 * D.q.pieno) + '<small>% del giro</small>', 'Più ce n\'è, più in fretta finisce la batteria.')
      + tile('La spinta può calare di', f.rampa_kws ? 'max ' + n0(f.rampa_kws) + ' <small>kW al secondo</small>' : 'n.d.', 'Una regola FIA: la potenza non può sparire di colpo.') + '</div>';
    h += '<section class="block"><div class="block-head"><div><h2>Chi spinge dove</h2><p class="lead">Ogni riga è il giro migliore di una squadra, dal via al traguardo. <b>Rosso</b>: la batteria spinge. <b>Grigio</b>: spinge solo il motore a benzina. <b>Blu</b>: il pilota è a gas pieno, ma la macchina ricarica.</p></div></div>'
      + guida(['I numeri in alto sono le curve, quelli in basso i chilometri del giro.', 'Più il rosso è scuro, più la batteria spinge: al massimo 350 kW.', 'Nero: il pilota frena. Verde: alza il piede prima di frenare, per risparmiare energia.', 'Dove resta solo la riga sottile la macchina è in curva, o il segnale non si legge.'], esempioB(Q[0]))
      + (D.q.letti < 70 ? '<p class="note"><b>In questa gara la lettura è meno sicura:</b> solo ' + D.q.letti + ' letture su 100 a potenza ferma cadono su un livello previsto dal regolamento.</p>' : '')
      + legenda() + '<div class="chart nastro" id="t-nastro"></div></section>';
    h += '<section class="block"><div class="block-head"><div><h2>Due squadre a confronto</h2><p class="lead">Sopra lo zero la batteria spinge, sotto ricarica. Dove la linea manca, il pilota frena o è in curva.</p></div><div class="scelte">' + menu('t-a', Q, st.a, 'Prima squadra', true) + menu('t-b', Q, st.b, 'Seconda squadra', true) + '</div></div>'
      + '<div class="due"><div class="col"><p class="tit">Mappa della batteria: ' + esc(sq(A.sq)) + '</p><div class="chart mappa" id="t-mappa"></div></div><div class="col"><div class="key"><span><i></i>' + esc(sq(A.sq)) + '</span><span><i class="b"></i>' + esc(sq(B.sq)) + '</span></div>'
      + '<p class="tit">Potenza della batteria, kW</p><div class="chart" id="t-kw"></div><p class="tit">Velocità, km/h</p><div class="chart" id="t-v"></div></div></div>'
      + '<div id="t-diff"></div></section>';
    h += '<section class="block"><h2>L\'energia settore per settore</h2><p class="lead">Quanta energia mette la batteria in ogni parte della pista, e quanta ne riprende a gas pieno. La mediana è la squadra di mezzo.</p><div class="tbl" id="t-sett"></div><p class="note">Contati solo i tratti a gas pieno che si leggono dalla velocità: in frenata e a metà gas la batteria lavora, ma da fuori non si vede. Errore tipico: 0,3 MJ sul giro.</p></section>' + comeSiLegge();
    el.innerHTML = h;
    nastro($('t-nastro'), Q);
    var disegna = function () {
      A = pil(st.a); B = pil(st.b); GIRO = GIRO.filter(function (g) { return g.el.id === 't-nastro'; });
      mappa($('t-mappa'), function (i) { return colB(A.b[i]); });
      due($('t-kw'), 190, [A, B].map(function (x) { return x.b.split('').map(kw); }), [-350, 350], [-350, 0, 350], 'Potenza della batteria', ' kW');
      due($('t-v'), 170, [A.v, B.v], [0, 350], [100, 200, 300], 'Velocità', ' km/h', [A, B]);
      var L = diversi(A, B);
      $('t-diff').innerHTML = '<p class="tit">Dove le due squadre fanno scelte diverse</p>' + (L.length ? '<ul class="punti">' + L.map(function (z) {
        var chi = z.kw > 0 ? A : B; return '<li><b>' + esc(curva(z.i).replace(/^./, function (c) { return c.toUpperCase(); })) + '</b>, al ' + km(z.i) + ': ' + esc(sq(chi.sq)) + ' dà ' + n0(Math.abs(z.kw)) + ' kW in più per ' + n0(z.m) + ' metri.'; }).join('</li>') + '</li></ul>'
        : '<p class="note">Nessuna differenza più grande dell\'errore di lettura (70 kW per almeno 100 metri).</p>');
      settori($('t-sett'), A, B, Q);
    };
    disegna();
    ['a', 'b'].forEach(function (k) { $('t-' + k).addEventListener('change', function (ev) { st[k] = ev.target.value; batteria(el); }); });
  }
  function esempioB(x) {                                   // il tratto a gas pieno piu' lungo, raccontato
    var m = { da: 0, a: 0 }, da = 0;
    for (var i = 0; i <= N; i++) if (i === N || kw(x.b[i]) == null) { if (i - da > m.a - m.da) m = { da: da, a: i }; da = i + 1; }
    var k = [0, 0, 0]; for (i = m.da; i < m.a; i++) { var v = kw(x.b[i]); k[v > 25 ? 0 : v < -25 ? 2 : 1] += metri(1); }
    if (m.a - m.da < 20) return '';
    var c = curva(m.da); k = k.map(function (z) { return n0(10 * Math.round(z / 10)); });
    return esc(mag(c)) + ' la macchina della ' + esc(sq(x.sq)) + ' resta a gas pieno più a lungo. La batteria spinge per circa ' + k[0] + ' metri, poi per ' + k[1] + ' lavora solo il motore a benzina' + (k[2] !== '0' ? ', e per ' + k[2] + ' ricarica' : '') + '.';
  }
  function tile(l, v, d) { return '<div class="tile"><span class="l">' + l + '</span><span class="val">' + v + '</span><span class="d">' + d + '</span></div>'; }
  function legenda() {
    var g = ''; for (var i = 0; i < 15; i++) g += '<i style="background:var(--k' + i + ')"></i>';
    return '<div class="lb"><span>ricarica −350 kW</span><span class="scala">' + g + '</span><span>+350 kW spinge</span><span class="key"><span><i style="background:var(--frena)"></i>frenata</span><span><i style="background:var(--good)"></i>piede alzato</span><span><i class="nl"></i>curva, o non si legge</span></span></div>';
  }
  function nastro(el, Q) {
    var c = cornice(el, 30 + Q.length * 26 + 22, { l: el.clientWidth < 520 ? 60 : 104, r: 8, t: 22, b: 22 }), s = sfondo(c) + assekm(c);
    Q.forEach(function (x, r) {
      var y = c.m.t + r * 26, a = 0;
      s += '<text class="nome" x="0" y="' + (y + 15) + '">' + esc(c.m.l < 100 ? x.p : sq(x.sq)) + '</text><rect class="vuota" x="' + c.x(0) + '" y="' + (y + 9) + '" width="' + (c.x(N) - c.x(0)) + '" height="2"/>';
      for (var i = 1; i <= N; i++) if (i === N || colB(x.b[i]) !== colB(x.b[a])) {
        if (colB(x.b[a])) s += '<rect x="' + c.x(a).toFixed(1) + '" y="' + y + '" width="' + (c.x(i) - c.x(a) + 0.3).toFixed(1) + '" height="20" style="fill:' + colB(x.b[a]) + '"/>';
        a = i;
      }
    });
    monta(el, c, s, 'Uso della batteria lungo il giro, squadra per squadra', function (i, y) {
      var r = Math.max(0, Math.min(Q.length - 1, Math.floor((y - c.m.t) / 26))), x = Q[r], k = kw(x.b[Math.min(N, i)]);
      return '<br><b>' + esc(sq(x.sq)) + '</b> (' + esc(nm(x.p)) + ')<br>' + (k == null ? FASI[x.b[i]] : k > 25 ? 'spinge ' + n0(k) + ' kW' : k < -25 ? 'ricarica ' + n0(-k) + ' kW' : 'solo motore termico') + ' · ' + x.v[i] + ' km/h';
    });
  }
  function manca(x, i) { return (x.rotti || []).some(function (z) { return i >= z[0] && i <= z[1]; }); }
  function due(el, h, serie, lim, tacche, aria, unita, chi, nomi) {   // due linee sullo stesso giro; chi: dove il segnale manca, a tratti
    var c = cornice(el, h, { l: 40, r: 8, t: 20, b: 20 }), y = function (v) { return c.m.t + (1 - (v - lim[0]) / (lim[1] - lim[0])) * (h - c.m.t - c.m.b); };
    var s = '<g class="grid">' + tacche.map(function (t) { return '<line x1="' + c.m.l + '" x2="' + (c.W - c.m.r) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>'; }).join('') + '</g><g class="ax">'
      + tacche.map(function (t) { return '<text x="' + (c.m.l - 7) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + (t < 0 ? '−' + (-t) : t) + '</text>'; }).join('') + '</g>' + sfondo(c) + assekm(c);
    serie.forEach(function (v, k) {
      var d = '', su = false;
      v.forEach(function (z, i) { if (z == null || chi && manca(chi[k], i)) { su = false; return; } d += (su ? 'L' : 'M') + c.x(i).toFixed(1) + ' ' + y(z).toFixed(1); su = true; });
      s += '<path class="s' + (k + 1) + '" d="' + d + '"/>';
      if (chi) (chi[k].rotti || []).forEach(function (z) { var a = Math.max(0, z[0] - 1); s += '<path class="s' + (k + 1) + ' tr" d="' + linea(v.slice(a, z[1] + 2), function (i) { return c.x(i + a); }, y) + '"/>'; });
    });
    monta(el, c, s, aria, function (i) {
      return (nomi || [nm(st.a), nm(st.b)]).map(function (p, k) { var v = serie[k][i]; return '<br><i class="lk l' + (k + 1) + '"></i><b>' + (v == null ? '–' : (v < 0 ? '−' : '') + Math.abs(v) + unita) + '</b> ' + esc(p) + (chi && manca(chi[k], i) ? ' (segnale mancante)' : ''); }).join('');
    });
  }
  function settori(el, A, B, Q) {
    var t = [0].concat(D.q.settori.map(function (u) { return Math.round(u * N / 1000); }), [N]), righe = [];
    if (t.length === 2) t = [0, N];
    for (var i = 0; i < t.length - 1; i++) righe.push([t.length > 2 ? 'Settore ' + (i + 1) : 'Giro', t[i], t[i + 1]]);
    if (righe.length > 1) righe.push(['Giro', 0, N]);
    var med = function (f) { var v = Q.map(f).sort(function (x, y) { return x - y; }), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
    var cella = function (r, k, fmt) { return [A, B].map(function (x) { return '<td class="num">' + fmt(energia(x, r[1], r[2])[k]) + '</td>'; }).join('') + '<td class="num io">' + fmt(med(function (x) { return energia(x, r[1], r[2])[k]; })) + '</td>'; };
    var testa = function () { return '<th class="num">' + esc(sq(A.sq)) + '</th><th class="num">' + esc(sq(B.sq)) + '</th><th class="num">Mediana</th>'; };
    el.innerHTML = '<table class="t gr"><thead><tr><td rowspan="2"></td><th class="num" colspan="3">Spinge, MJ</th><th class="num" colspan="3">Ricarica a gas pieno, MJ</th><th class="num" colspan="3">Piede alzato, metri</th></tr><tr>' + testa() + testa() + testa() + '</tr></thead><tbody>'
      + righe.map(function (r) { return '<tr' + (r[0] === 'Giro' ? ' class="tot"' : '') + '><td>' + r[0] + '</td>' + cella(r, 'su', n1) + cella(r, 'giu', n1) + cella(r, 'alza', n0) + '</tr>'; }).join('') + '</tbody></table>';
  }
  function comeSiLegge() {
    return '<section class="block"><h2>Quanto è sicuro</h2><div class="two"><div><h3>Come si ricava</h3><p>Le squadre non pubblicano la batteria. Quando il pilota è a gas pieno, però, la velocità dice quanta potenza arriva alle ruote. Il regolamento fissa tre livelli per il motore elettrico: +350 kW quando spinge tutto, 0 quando lavora solo il termico, fino a −350 kW quando ricarica. Nella telemetria questi gradini si vedono, e da quelli tariamo ogni macchina.</p></div>'
      + '<div><h3>Quanto sbaglia</h3><p>Su giri simulati con la risposta nota l\'errore medio è di 21 kW e la fine della spinta è giusta entro 40 metri. Scia e vento possono spostare la lettura di qualche decina di kW. In questa gara ' + D.q.letti + ' letture su 100 a potenza ferma cadono su un livello previsto dal regolamento; in media sono 90. È una stima di PoleLap, non un dato ufficiale.</p></div></div></section>';
  }

  /* ── Giro a confronto ───────────────────────────────────────────────────── */
  function menu(id, lista, scelto, aria, squadra) {
    return '<select class="sel" id="' + id + '" aria-label="' + aria + '">' + lista.map(function (x) { return '<option value="' + x.p + '"' + (x.p === scelto ? ' selected' : '') + '>' + esc(squadra ? sq(x.sq) + ' · ' + nm(x.p) : nm(x.p) + ' · ' + sq(x.sq)) + '</option>'; }).join('') + '</select>';
  }
  function tratti() {                                      // il giro diviso alle mezzerie fra le curve (o in 12 pezzi uguali)
    var c = D.q.curve.map(function (k) { return [k[0], k[1] * N / 1000]; }), g = [], i;
    c.forEach(function (k) { var u = g[g.length - 1]; if (u && k[1] - u.b < N * 0.018) { u.b = k[1]; u.n[1] = k[0]; } else g.push({ a: k[1], b: k[1], n: [k[0]] }); });
    if (g.length < 3) { g = []; for (i = 0; i < 12; i++) g.push({ da: Math.round(i * N / 12), a: Math.round((i + 1) * N / 12), nome: 'da ' + n1(metri(i * N / 12) / 1000) + ' a ' + n1(metri((i + 1) * N / 12) / 1000) + ' km' }); return g; }
    return g.map(function (z, k) { return { da: k ? Math.round((g[k - 1].b + z.a) / 2) : 0, a: k < g.length - 1 ? Math.round((z.b + g[k + 1].a) / 2) : N, nome: z.n.length > 1 ? 'curve ' + z.n[0] + '-' + z.n[1] : 'curva ' + z.n[0] }; });
  }
  function confronto(el) {
    var Q = conGiro();
    if (!st.a || !pil(st.a) || !pil(st.a).v) st.a = Q[0].p;
    if (!st.b || !pil(st.b) || !pil(st.b).v || st.b === st.a) st.b = Q.filter(function (x) { return x.p !== st.a; })[0].p;
    var A = pil(st.a), B = pil(st.b), d = A.d.map(function (z, i) { return B.d[i] - z; }), tot = d[N] / 1000;
    var T = tratti().map(function (z) { return { nome: z.nome, da: z.da, a: z.a, g: (d[z.a] - d[z.da]) / 1000 }; });
    var col = function (i) { var z = T.filter(function (q) { return i >= q.da && i < q.a; })[0]; return !z || Math.abs(z.g) < 0.01 ? '' : z.g > 0 ? 'var(--s1)' : 'var(--s2)'; };
    var meglio = T.slice().sort(function (x, y) { return Math.abs(y.g) - Math.abs(x.g); }).slice(0, 5), mx = Math.abs(meglio[0].g) || 1;
    var carta = function (x, k) { return '<div class="tile"><span class="l"><i class="lk l' + k + '"></i>' + esc(sq(x.sq)) + '</span><span class="val">' + esc(nm(x.p)) + '</span><span class="d">' + tempo(x.usato || x.t) + ' in ' + esc(x.turno) + (x.usato ? '. Non è il giro che conta (' + tempo(x.t) + '): di quello la telemetria è rotta.' : '') + '</span></div>'; };
    var coppie = {}; Q.forEach(function (x) { (coppie[x.sq] = coppie[x.sq] || []).push(x.p); });
    var senza = [A, B].filter(function (x) { return x.rotti; });
    var h = '<div class="scelte">' + menu('t-a', Q, st.a, 'Primo pilota') + '<span class="note">contro</span>' + menu('t-b', Q, st.b, 'Secondo pilota') + '</div>'
      + '<div class="chips piccoli" id="t-comp" role="group" aria-label="Compagni di squadra"><span class="note">Compagni:</span>' + Object.keys(coppie).filter(function (k) { return coppie[k].length === 2; }).map(function (k) { return '<button type="button" class="chip" data-k="' + coppie[k].join(' ') + '" aria-pressed="' + (coppie[k].indexOf(st.a) >= 0 && coppie[k].indexOf(st.b) >= 0) + '">' + sw(k) + esc(sq(k)) + '</button>'; }).join('') + '</div>'
      + '<div class="tiles tre">' + carta(A, 1) + '<div class="tile"><span class="l">Distacco</span><span class="val">' + n2(Math.abs(tot)).replace(/,\d+$/, '') + ',' + Math.abs(tot).toFixed(3).slice(-3) + ' <small>s</small></span><span class="d">' + (tot === 0 ? 'Stesso tempo.' : 'a favore di ' + esc(nm(tot > 0 ? A.p : B.p))) + '</span></div>' + carta(B, 2) + '</div>'
      + '<section class="block"><h2>Dove si decide</h2><p class="lead">Il punto che pesa di più è ' + (/^c/.test(meglio[0].nome) ? 'in ' : 'il tratto ') + esc(meglio[0].nome) + ': lì ' + esc(nm(meglio[0].g > 0 ? A.p : B.p)) + ' guadagna ' + n2(Math.abs(meglio[0].g)) + ' secondi.</p>' + guida(['Sulla mappa ogni tratto ha il colore di chi lì è più veloce. Dove resta bianco sono pari, entro un centesimo.', 'Le barre mostrano i cinque punti dove la differenza è più grande.']) + '<div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col"><div class="key"><span><i></i>più veloce ' + esc(nm(A.p)) + '</span><span><i class="b"></i>più veloce ' + esc(nm(B.p)) + '</span></div>'
      + '<div class="bl">' + meglio.map(function (z) { var w = Math.abs(z.g) / mx * 100; return '<div class="row"><span class="lab">' + esc(z.nome.replace(/^./, function (c) { return c.toUpperCase(); })) + '</span><span class="trk"><span class="f r' + (z.g > 0 ? '' : ' b') + '" style="left:0;width:' + w + '%"></span></span><span class="val">' + n2(Math.abs(z.g)) + ' s</span></div>'; }).join('')
      + '</div><p class="note">Al traguardo ' + (D.q.settori.length === 2 ? 'e alla fine dei settori ' : '') + 'il distacco è quello ufficiale; in mezzo si legge dalla velocità e può sbagliare di circa 0,04 s.' + (senza.length ? ' Dove la linea della velocità è tratteggiata il segnale di ' + senza.map(function (x) { return esc(nm(x.p)); }).join(' e ') + ' manca, e il distacco è una stima.' : '') + '</p></div></div></section>'
      + '<section class="block"><h2>Il distacco lungo il giro</h2><p class="lead">Quando la linea sale guadagna ' + esc(nm(A.p)) + ', quando scende guadagna ' + esc(nm(B.p)) + '.</p>' + guida(['Si parte da zero e si segue il giro da sinistra a destra: in alto i numeri delle curve.', 'Sopra lo zero in quel momento è davanti ' + esc(nm(A.p)) + ', sotto è davanti ' + esc(nm(B.p)) + '.', 'Dove la linea è piatta vanno uguale. L\'ultimo punto è il distacco vero, al traguardo.']) + '<div class="chart" id="t-d"></div></section>'
      + '<section class="block"><div class="block-head"><div><h2>Velocità</h2><p class="lead">Chilometri orari lungo il giro. Le valli sono le curve, le cime i rettilinei: chi ha la linea più in alto, lì va più forte.</p></div><div class="key"><span><i></i>' + esc(nm(A.p)) + '</span><span><i class="b"></i>' + esc(nm(B.p)) + '</span></div></div><div class="chart" id="t-v"></div>'
      + '<div class="tbl"><table class="t"><thead><tr><td></td><th class="num">' + esc(nm(A.p)) + '</th><th class="num">' + esc(nm(B.p)) + '</th></tr></thead><tbody>'
      + [['Velocità massima, km/h', function (x) { return Math.max.apply(null, x.v); }], ['Velocità nella curva più lenta, km/h', function (x) { return Math.min.apply(null, x.v); }]].concat(settoriTempo(A, B)).map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + r[1](A) + '</td><td class="num">' + r[1](B) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    el.innerHTML = h;
    mappa($('t-mappa'), col);
    distacco($('t-d'), d, function (v) { return v === 0 ? 'alla pari' : 'davanti <b>' + esc(nm(v > 0 ? A.p : B.p)) + '</b> di ' + n2(Math.abs(v) / 1000) + ' s'; }, ['davanti ' + nm(A.p), 'davanti ' + nm(B.p)]);
    due($('t-v'), 240, [A.v, B.v], [0, 350], [100, 200, 300], 'Velocità lungo il giro', ' km/h', [A, B]);
    ['a', 'b'].forEach(function (z) { $('t-' + z).addEventListener('change', function (ev) { st[z] = ev.target.value; ridisegna(); }); });
    $('t-comp').addEventListener('click', function (ev) { var b = ev.target.closest('[data-k]'); if (b) { st.a = b.dataset.k.split(' ')[0]; st.b = b.dataset.k.split(' ')[1]; ridisegna(); } });
  }
  function distacco(el, d, dice, lati) {                   // millesimi lungo il giro, sopra e sotto lo zero; lati: chi e' davanti sopra e sotto
    var m = Math.max(0.05, Math.max.apply(null, d.map(Math.abs)) / 1000), c = cornice(el, 200, { l: 58, r: 8, t: 20, b: 20 });
    var passo = [0.05, 0.1, 0.2, 0.5, 1, 2, 5].filter(function (p) { return m / p <= 3; })[0] || 5, y = function (v) { return c.m.t + (1 - (v + m) / (2 * m)) * (c.H - c.m.t - c.m.b); }, s = '<g class="grid">', ax = '<g class="ax">';
    for (var k = -Math.floor(m / passo); k * passo <= m; k++) { s += '<line x1="' + c.m.l + '" x2="' + (c.W - c.m.r) + '" y1="' + y(k * passo) + '" y2="' + y(k * passo) + '"' + (k ? '' : ' class="zero"') + '/>'; ax += '<text x="' + (c.m.l - 7) + '" y="' + (y(k * passo) + 4) + '" text-anchor="end">' + (k ? segno(k * passo, n2) + ' s' : '0') + '</text>'; }
    if (lati) ax += '<text class="verso" x="' + (c.m.l + 6) + '" y="' + (c.m.t + 12) + '">↑ ' + esc(lati[0]) + '</text><text class="verso" x="' + (c.m.l + 6) + '" y="' + (c.H - c.m.b - 6) + '">↓ ' + esc(lati[1]) + '</text>';
    monta(el, c, s + '</g>' + ax + '</g>' + sfondo(c) + assekm(c) + '<path class="s0" d="' + linea(d.map(function (v) { return v / 1000; }), c.x, y) + '"/>', 'Distacco lungo il giro', function (i) { return '<br>' + dice(d[i]); });
  }
  function settoriTempo(A, B) {
    if (D.q.settori.length !== 2) return [];
    var t = [0].concat(D.q.settori.map(function (u) { return Math.round(u * N / 1000); }), [N]);
    return [0, 1, 2].map(function (i) { return ['Settore ' + (i + 1) + ', distacco in secondi', function (x) { var o = x === A ? B : A, g = ((x.d[t[i + 1]] - x.d[t[i]]) - (o.d[t[i + 1]] - o.d[t[i]])) / 1000; return g > 0 ? '+' + n2(g) : '–'; }]; });
  }

  /* ── Gara giro per giro ─────────────────────────────────────────────────── */
  function gara(el) {
    var g = D.g, ps = g.piloti, vince = ps.some(function (x) { return x.vi; });
    if (!vince && st.vista === 'vin') st.vista = 'gap';
    if (!st.evid) st.evid = ps.slice(0, 3).map(function (x) { return x.p; });
    var fatti = {}, subiti = {}; g.sorpassi.forEach(function (s) { fatti[s[1]] = (fatti[s[1]] || 0) + 1; subiti[s[2]] = (subiti[s[2]] || 0) + 1; });
    var h = '<section class="block"><div class="block-head"><div><h2>La gara in un grafico</h2><p class="lead">' + esitoGara(ps) + '</p></div><div class="seg" role="group" aria-label="Cosa mostrare" id="t-vista"><button type="button" data-k="gap">Distacco</button><button type="button" data-k="pos">Posizione</button>' + (vince ? '<button type="button" data-k="vin">Chi sta vincendo</button>' : '') + '</div></div>'
      + guida(['<b>Distacco</b>: in alto c\'è chi comanda. Più una linea scende, più secondi ha di ritardo.', '<b>Posizione</b>: in alto il primo, in basso l\'ultimo. Dove due linee si incrociano, uno ha passato l\'altro.', vince && '<b>Chi sta vincendo</b>: quanto è probabile che ognuno vinca, vista la gara fino a quel giro.', 'I pallini sono le soste ai box. Le fasce grigie sono safety car, virtual safety car (VSC) e bandiera rossa.', 'Tocca i nomi per scegliere fino a tre piloti, o passa sul grafico per leggere un giro.'])
      + '<div class="chips" id="t-evid" role="group" aria-label="Piloti da evidenziare">' + ps.map(function (x) { return '<button type="button" class="chip" data-k="' + x.p + '">' + esc(nm(x.p)) + '</button>'; }).join('') + '</div><div class="chart" id="t-gara"></div>' + (vince ? '<p class="note" id="t-vin">' + deciso(ps[0]) + '</p>' : '') + '</section>'
      + '<section class="block"><h2>Gomme e soste</h2><p class="lead">Una riga per pilota, un colore per gomma. Il numero dice quanti giri ci ha fatto.</p>' + (g.fin ? guida(['Dove il colore cambia, o la barra si interrompe, c\'è stata una sosta.', 'La riga blu in alto è la finestra dove ci aspettavamo la prima sosta, calcolata con le sole stagioni prima: giri ' + n0(Math.ceil(g.fin[0])) + '-' + n0(Math.floor(g.fin[1])) + '. Ci cadono ' + g.fin[2].filter(function (z) { return z >= g.fin[0] && z <= g.fin[1]; }).length + ' prime soste su ' + g.fin[2].length + '.']) : '') + '<div class="key">' + Object.keys(GOMME).filter(function (k) { return ps.some(function (x) { return x.g.indexOf(k) >= 0; }); }).map(function (k) { return '<span><i style="background:' + GOMME[k][1] + '"></i>' + GOMME[k][0] + '</span>'; }).join('') + '</div><div class="chart" id="t-gomme"></div></section>'
      + (ps.some(function (x) { return x.al; }) ? '<section class="block"><div class="block-head"><div><h2>Quanto risparmiano</h2><p class="lead">Ogni casella è un giro: più il colore è forte, più il pilota o il software risparmiano energia.</p></div><div class="seg" role="group" aria-label="Cosa mostrare" id="t-ris"><button type="button" data-k="al">Piede alzato</button><button type="button" data-k="pe">Velocità persa</button></div></div><p id="t-risn"></p><div class="chart" id="t-risp"></div><p class="note">Letti da gas, freno e velocità, senza stime sulla batteria. Mancano i giri ai box, quelli con la safety car e quelli senza segnale. Una macchina vicina davanti cambia tutti e due i numeri.</p></section>' : '<section class="block"><h2>Quanto risparmiano</h2><p class="note">In questa gara il segnale della telemetria è troppo rotto per leggerlo.</p></section>')
      + '<section class="block"><h2>I sorpassi</h2><p class="lead">' + n0(g.sorpassi.length) + ' sorpassi in pista, ' + n0(g.sorpassi.filter(function (z) { return z[0] === 1; }).length) + ' al primo giro. Le posizioni guadagnate ai box non contano.</p><div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col" id="t-sorp"></div></div></section>';
    el.innerHTML = h;
    var segna = function () { $('t-vista').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.vista)); }); if ($('t-vin')) $('t-vin').hidden = st.vista !== 'vin'; $('t-evid').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(st.evid.indexOf(b.dataset.k) >= 0)); }); lineeGara($('t-gara')); };
    $('t-vista').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.vista = ev.target.dataset.k; segna(); } });
    $('t-evid').addEventListener('click', function (ev) { var k = ev.target.dataset.k; if (!k) return; var i = st.evid.indexOf(k); if (i >= 0) st.evid.splice(i, 1); else { st.evid.push(k); if (st.evid.length > 3) st.evid.shift(); } segna(); });
    segna(); gommeGara($('t-gomme'));
    if ($('t-ris')) {
      var ris = function () { $('t-ris').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.ris)); }); risparmioGara($('t-risp')); };
      $('t-ris').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.ris = ev.target.dataset.k; ris(); } }); ris();
    }
    // dove: i sorpassi raccolti nei tratti fra le curve
    var T = tratti().map(function (z) { return { nome: z.nome, da: z.da, a: z.a, n: g.sorpassi.filter(function (s) { return s[3] != null && s[3] * N / 1000 >= z.da && s[3] * N / 1000 < z.a; }).length }; });
    var tot = T.reduce(function (s, z) { return s + z.n; }, 0), top = T.slice().sort(function (x, y) { return y.n - x.n; }).filter(function (z) { return z.n; }).slice(0, 5);
    mappa($('t-mappa'), function () { return ''; }, function (X, Y) {
      return tot ? T.filter(function (z) { return z.n; }).map(function (z) { var i = Math.round((z.da + z.a) / 2), r = 9 + 34 * Math.sqrt(z.n / top[0].n); return '<circle class="so" cx="' + X(i) + '" cy="' + Y(i) + '" r="' + r.toFixed(0) + '"/><text class="sn" x="' + X(i) + '" y="' + (Y(i) + 9) + '" text-anchor="middle">' + (r > 20 ? z.n : '') + '</text>'; }).join('') : '';
    });
    var classifica = function (o, max) { return Object.keys(o).sort(function (x, y) { return o[y] - o[x]; }).slice(0, 5).map(function (p) { var x = ps.filter(function (z) { return z.p === p; })[0] || {}; return '<div class="row"><span class="lab">' + sw(x.sq) + esc(nm(p)) + '</span><span class="trk"><span class="f r" style="left:0;width:' + o[p] / max * 100 + '%"></span></span><span class="val">' + o[p] + '</span></div>'; }).join(''); };
    var mf = Math.max.apply(null, Object.keys(fatti).map(function (k) { return fatti[k]; }).concat([1]));
    $('t-sorp').innerHTML = (tot ? '<p class="tit">Dove se ne vedono di più</p><ul class="punti">' + top.map(function (z) { return '<li><b>' + esc(z.nome.replace(/^./, function (c) { return c.toUpperCase(); })) + '</b>: ' + z.n + '</li>'; }).join('') + '</ul>' : '<p class="note">Per questa gara i dati non dicono in che punto della pista sono avvenuti.</p>')
      + '<p class="tit">Chi ne ha fatti di più</p><div class="bl">' + classifica(fatti, mf) + '</div>';
  }
  function esitoGara(ps) {                                 // chi ha vinto, da dove, con quanto
    var a = ps[0], b = ps[1], g = b.gap[D.g.giri - 1], q = IND.schede && IND.schede[a.p] ? IND.schede[a.p].gare.filter(function (z) { return z[0] === D.r; })[0] : null;
    return 'Ha vinto ' + esc(nm(a.p)) + (q ? q[2] ? ', partito ' + q[2] + '°' : ', partito dai box' : '') + (g ? ', con ' + n1(g / 10) + ' secondi su ' + esc(nm(b.p)) : '') + '.';
  }
  function bande(x, y0, y1) {
    return D.g.neutre.map(function (b) { var a = x(b[0] - 0.5), w = x(b[1] + 0.5) - a; return '<rect class="nb ' + b[2] + '" x="' + a + '" y="' + y0 + '" width="' + w + '" height="' + (y1 - y0) + '"><title>' + NEUTRE[b[2]] + ', giri ' + b[0] + '-' + b[1] + '</title></rect>' + (w > 18 ? '<text class="nt" x="' + (a + w / 2) + '" y="' + (y0 - 5) + '" text-anchor="middle">' + (b[2] === 'ROSSA' ? 'rossa' : b[2]) + '</text>' : ''); }).join('');
  }
  function deciso(p) {                                     // studio 14: da che giro chi ha vinto resta sopra il 50%
    var i = p.vi.length; while (i > 0 && p.vi[i - 1] != null && p.vi[i - 1] > 50) i--;
    return (i === 0 ? esc(nm(p.p)) + ' è rimasto sopra il 50% dal primo giro alla fine. ' : i < p.vi.length ? 'Dal giro ' + (i + 1) + ' ' + esc(nm(p.p)) + ' resta sopra il 50%: è lì che la gara ha preso la sua strada. ' : '') + 'La probabilità viene da posizione, distacco, chi deve ancora fermarsi, età delle gomme, giri che mancano e safety car, con quanto contavano nelle stagioni prima. Non conosce mescola, passo, pista, penalità e guasti. <a href="#studi/vince">Quanto è affidabile</a>';
  }
  function lineeGara(el) {
    var g = D.g, W = Math.max(300, el.clientWidth), H = W < 520 ? 332 : 412, m = { l: 48, r: 58, t: 34, b: 24 }, pos = st.vista === 'pos', vin = st.vista === 'vin', R = g.giri;
    var tetto = vin ? 100 : pos ? 22 : Math.min(100, Math.max(20, Math.ceil(Math.max.apply(null, g.piloti.map(function (x) { return x.gap[R - 1] == null ? 0 : x.gap[R - 1] / 10; })) / 20) * 20));
    var x = function (n) { return m.l + (n - 1) / (R - 1) * (W - m.l - m.r); }, y = function (v) { return m.t + (vin ? 100 - v : v - (pos ? 1 : 0)) / (tetto - (pos ? 1 : 0)) * (H - m.t - m.b); };
    var tac = vin ? [0, 25, 50, 75, 100] : pos ? [1, 5, 10, 15, 20] : [0, 1, 2, 3, 4, 5].map(function (k) { return k * (tetto > 60 ? 20 : 10); }).filter(function (v) { return v <= tetto; });
    var s = bande(x, m.t, H - m.b) + '<g class="grid">' + tac.map(function (t) { return '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>'; }).join('') + '</g><g class="ax">' + tac.map(function (t) { return '<text x="' + (m.l - 7) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + (vin ? t + '%' : pos ? 'P' + t : t ? '+' + t + ' s' : '0') + '</text>'; }).join('');
    for (var n = 10; n <= R; n += 10) s += '<text x="' + x(n) + '" y="' + (H - 5) + '" text-anchor="middle">' + n + '</text>';
    s += '<text x="' + x(1) + '" y="' + (H - 5) + '">giro 1</text><text class="verso" x="0" y="11">' + (vin ? 'Probabilità di vincere' : pos ? 'Posizione in gara' : 'Ritardo dal primo') + '</text></g>';
    var val = function (p, i) { var v = vin ? p.vi && p.vi[i] : pos ? p.pos[i] : p.gap[i] == null ? null : p.gap[i] / 10; return v == null || v > tetto ? null : v; };
    var path = function (p) { var d = '', su = false; for (var i = 0; i < R; i++) { var v = val(p, i); if (v == null) { su = false; continue; } d += (su ? 'L' : 'M') + x(i + 1).toFixed(1) + ' ' + y(v).toFixed(1); su = true; } return d; };
    g.piloti.forEach(function (p) { if (st.evid.indexOf(p.p) < 0) s += '<path class="ln" d="' + path(p) + '"/>'; });
    var messi = [];
    st.evid.forEach(function (k, j) {
      var p = g.piloti.filter(function (z) { return z.p === k; })[0]; if (!p) return;
      s += '<path class="s' + (j + 1) + '" d="' + path(p) + '"/>';
      p.soste.forEach(function (n) { var v = val(p, n - 1); if (v != null) s += '<circle class="ps p' + (j + 1) + '" cx="' + x(n) + '" cy="' + y(v) + '" r="4.5"/>'; });
      for (var i = R - 1; i >= 0 && val(p, i) == null; i--);
      if (i >= 0) { var yy = y(val(p, i)); while (messi.some(function (z) { return Math.abs(z - yy) < 14; })) yy += 14; messi.push(yy); s += '<text class="lab" x="' + (x(i + 1) + 8) + '" y="' + (yy + 4) + '">' + k + '</text><rect class="q' + (j + 1) + '" x="' + (x(i + 1) + 40) + '" y="' + (yy - 1) + '" width="10" height="3"/>'; }
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + (vin ? 'Probabilità di vittoria' : pos ? 'Posizione' : 'Distacco dal primo') + ' giro per giro">' + s + '<line class="xh" y1="' + m.t + '" y2="' + (H - m.b) + '" visibility="hidden"/></svg><div class="tip" hidden></div>';
    var xh = el.querySelector('.xh'), tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var b = el.getBoundingClientRect(), n = Math.max(1, Math.min(R, Math.round(((ev.clientX - b.left) - m.l) / (W - m.l - m.r) * (R - 1)) + 1));
      xh.setAttribute('x1', x(n)); xh.setAttribute('x2', x(n)); xh.setAttribute('visibility', 'visible'); tip.hidden = false;
      var nb = g.neutre.filter(function (z) { return n >= z[0] && n <= z[1]; })[0], primo = g.piloti.filter(function (z) { return z.pos[n - 1] === 1; })[0];
      tip.innerHTML = '<b>Giro ' + n + '</b>' + (nb ? ' · ' + NEUTRE[nb[2]] : '') + (primo ? '<br>in testa ' + esc(nm(primo.p)) : '') + st.evid.map(function (k, j) { var p = g.piloti.filter(function (z) { return z.p === k; })[0]; return p && p.pos[n - 1] ? '<br><i class="lk l' + (j + 1) + '"></i><b>' + (vin ? n0(p.vi && p.vi[n - 1] || 0) + '% · ' : '') + 'P' + p.pos[n - 1] + (p.gap[n - 1] ? ' +' + n1(p.gap[n - 1] / 10) + ' s' : '') + '</b> ' + esc(nm(k)) + (GOMME[p.g[n - 1]] ? ', ' + GOMME[p.g[n - 1]][0].toLowerCase() : '') + (p.soste.indexOf(n) >= 0 ? ', ai box' : '') : ''; }).join('');
      tip.style.left = Math.max(90, Math.min(el.clientWidth - 90, x(n))) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); };
  }
  function risparmioGara(el) {                             // una casella per giro e pilota, dal chiaro (niente) allo scuro
    var g = D.g, k = st.ris, R = g.piloti.filter(function (p) { return p[k]; }), str = el.clientWidth < 520, l = str ? 40 : 104, W = Math.max(300, el.clientWidth), H = R.length * 18 + 24;
    var tutti = [].concat.apply([], R.map(function (p) { return p[k].filter(function (v) { return v != null; }); })).sort(function (a, b) { return a - b; }), hi = tutti[Math.floor(0.95 * tutti.length)] || 1;
    var x = function (n) { return l + (n - 1) / g.giri * (W - l - 46); }, u = k === 'al' ? ' m' : ' km/h', s = '';
    $('t-risn').textContent = k === 'al' ? 'Metri a giro col piede alzato: il pilota lascia il gas prima di frenare, per consumare meno.' : 'Chilometri orari persi in fondo ai rettilinei, a gas pieno: la batteria è finita, o il motore elettrico frena per ricaricare.';
    $('t-risn').textContent += dito(R.map(function (p) { var v = p[k].filter(function (z) { return z != null; }); return [p.p, v.length ? v.reduce(som, 0) / v.length : null]; }).filter(function (z) { return z[1] != null; }), k === 'al' ? ' metri' : ' km/h');
    R.forEach(function (p, r) {
      var y = r * 18, v = p[k].filter(function (z) { return z != null; }), m = v.reduce(function (a, b) { return a + b; }, 0) / (v.length || 1);
      s += '<text class="nome" x="0" y="' + (y + 13) + '">' + esc(str ? p.p : nm(p.p)) + '</text><text class="num" x="' + W + '" y="' + (y + 13) + '" text-anchor="end">' + n0(m) + '</text>';
      p[k].forEach(function (z, i) { if (z != null) s += '<rect x="' + x(i + 1).toFixed(1) + '" y="' + (y + 1) + '" width="' + ((W - l - 46) / g.giri + 0.3).toFixed(1) + '" height="15" style="fill:color-mix(in oklab, var(--s3) ' + Math.round(100 * Math.min(1, z / hi)) + '%, var(--track))"/>'; });
    });
    s += '<g class="ax"><text x="' + W + '" y="' + (H - 4) + '" text-anchor="end">media</text>'; for (var n = 10; n <= g.giri; n += 10) s += '<text x="' + x(n + 0.5) + '" y="' + (H - 4) + '" text-anchor="middle">' + n + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Quanto risparmia ogni pilota, giro per giro">' + s + '</g></svg><div class="tip" hidden></div>';
    var tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var b = el.getBoundingClientRect(), p = R[Math.floor((ev.clientY - b.top) / 18)], n = Math.floor((ev.clientX - b.left - l) / (W - l - 46) * g.giri) + 1, z = p && p[k][n - 1];
      tip.hidden = z == null; if (z == null) return;
      tip.innerHTML = '<b>' + esc(nm(p.p)) + '</b>, giro ' + n + '<br>' + p.al[n - 1] + ' m col piede alzato<br>' + p.pe[n - 1] + ' km/h persi a gas pieno';
      tip.style.top = Math.floor((ev.clientY - b.top) / 18) * 18 + 'px'; tip.style.left = Math.max(90, Math.min(el.clientWidth - 90, ev.clientX - b.left)) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; };
  }
  function dito(L, u) {                                    // chi di piu' e chi di meno, in parole
    L.sort(function (a, b) { return b[1] - a[1]; });
    return L.length < 2 ? '' : ' Di più: ' + nm(L[0][0]) + ', ' + n0(L[0][1]) + u + '. Di meno: ' + nm(L[L.length - 1][0]) + ', ' + n0(L[L.length - 1][1]) + '.';
  }
  function gommeGara(el) {
    var g = D.g, c = { l: el.clientWidth < 520 ? 40 : 104, r: 8 }, W = Math.max(300, el.clientWidth), H = 20 + g.piloti.length * 20 + 20, x = function (n) { return c.l + (n - 1) / g.giri * (W - c.l - c.r); };
    var s = bande(function (n) { return x(n + 0.5); }, 18, H - 20);
    g.piloti.forEach(function (p, r) {
      var y = 20 + r * 20, a = 0, t = p.g;
      s += '<text class="nome" x="0" y="' + (y + 12) + '">' + esc(c.l < 100 ? p.p : nm(p.p)) + '</text>';
      for (var i = 1; i <= g.giri; i++) if (i === g.giri || t[i] !== t[a] || p.soste.indexOf(i) >= 0) {
        var G = GOMME[t[a]], w = x(i + 1) - x(a + 1) - 2;
        if (G && w > 0) s += '<rect x="' + x(a + 1).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="15" rx="3" style="fill:' + G[1] + '"><title>' + esc(nm(p.p)) + ', ' + G[0].toLowerCase() + ', giri ' + (a + 1) + '-' + i + '</title></rect>' + (w > 24 ? '<text x="' + (x(a + 1) + 7).toFixed(1) + '" y="' + (y + 12) + '" style="fill:' + G[2] + '" class="gl">' + (i - a) + '</text>' : '');
        a = i;
      }
    });
    if (g.fin) s += '<rect class="q1" x="' + x(g.fin[0]).toFixed(1) + '" y="0" width="' + (x(g.fin[1] + 1) - x(g.fin[0])).toFixed(1) + '" height="4" rx="2"/>' + [x(g.fin[0]), x(g.fin[1] + 1)].map(function (v) { return '<line class="fin" x1="' + v.toFixed(1) + '" x2="' + v.toFixed(1) + '" y1="4" y2="' + (H - 20) + '"/>'; }).join('');
    s += '<g class="ax">'; for (var n = 10; n <= g.giri; n += 10) s += '<text x="' + x(n + 0.5) + '" y="' + (H - 4) + '" text-anchor="middle">' + n + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Gomme di ogni pilota giro per giro">' + s + '</g></svg>';
  }

  function perClasse(v) {                                  // millesimi persi (a destra) o guadagnati (a sinistra) in ogni classe
    var mx = Math.max.apply(null, v.map(Math.abs));
    return '<div class="bl">' + v.map(function (z, i) { var w = Math.abs(z) / mx * 50; return '<div class="row"><span class="lab">' + CLASSI[i] + '</span><span class="trk"><span class="mid"></span><span class="f ' + (z > 0 ? 'r b' : 'l') + '" style="' + (z > 0 ? 'left' : 'right') + ':50%;width:' + w + '%"></span></span><span class="val">' + segno(z / 1000, n2) + ' s</span></div>'; }).join('') + '</div><div class="key">' + (v.some(function (z) { return z > 0; }) ? '<span><i class="b"></i>perde tempo</span>' : '') + (v.some(function (z) { return z < 0; }) ? '<span><i></i>guadagna tempo</span>' : '') + '</div>';
  }

  /* ── Circuito ───────────────────────────────────────────────────────────── */
  function poli(P) {                                       // le pole sulla pista com'è oggi; con la pioggia senza barra
    var u = P[P.length - 1], G = P.filter(function (z) { return z[4] === u[4]; }), A = G.filter(function (z) { return z[3]; }), T = A.map(function (z) { return z[1]; }), mn = Math.min.apply(null, T), mx = Math.max.apply(null, T), re = A.filter(function (z) { return z[1] === mn; })[0];
    if (A.length < 3) return '';
    return '<section class="block"><h2>La pole anno per anno</h2><p class="lead">La più veloce ' + (G[0][0] > 2018 ? 'da quando la pista è questa' : 'dal 2018') + ': ' + tempo(mn) + ', ' + esc(nm(re[2])) + ' nel ' + re[0] + '. ' + (u[3] ? 'Quella del 2026 è ' + (u[1] === mn ? 'il nuovo riferimento.' : n1(u[1] - mn) + ' secondi più lenta.') : 'Nel 2026 la qualifica era bagnata.')
      + '</p><div class="bl anni">' + G.slice().reverse().map(function (z) { return '<div class="row"><span class="lab"><b>' + z[0] + '</b> ' + esc(nm(z[2])) + '</span><span class="trk">' + (z[3] ? '<span class="f r' + (z[0] === 2026 ? '' : ' dim') + '" style="left:0;width:' + (100 * (z[1] - mn) / (mx - mn || 1)).toFixed(1) + '%"></span>' : '<small>con la pioggia</small>') + '</span><span class="val">' + tempo(z[1]) + '</span></div>'; }).join('')
      + '</div><p class="note">La barra è il ritardo dalla pole più veloce: più è lunga, più il giro era lento.' + (G.length < P.length ? ' Prima del ' + G[0][0] + ' il giro era un altro: quei tempi non si confrontano.' : '') + '</p></section>';
  }
  var REGOLE = {                                           // gare corse con regole speciali sulle soste
    'Monaco Grand Prix': ' Nel 2025 a Monaco due soste erano obbligatorie: quella gara alza il conto.',
    'Qatar Grand Prix': ' In Qatar nel 2023, nel 2025 e nel 2026 ogni gomma aveva un limite di giri: il numero di soste dipende da quella regola.'
  };
  function circuito(el) {
    var c = D.c, f = D.fia, q = D.q, SO = IND.studi.sorpasso || {}, qui = IND.gare[D.r - 1].pista, pa = SO[qui], quante = Object.keys(SO).length, posto = Object.keys(SO).indexOf(qui) + 1, ev = (IND.eventi || {})[IND.gare[D.r - 1].gp] || {}, dir = c.storia.filter(function (z) { return z[2] === 1; }).length, rosse = c.storia.filter(function (z) { return z[4]; }).length, media = IND.classi;
    var h = '<div class="tiles sei">' + tile('Giro', n2(D.giro_m / 1000) + ' <small>km</small>', n0(D.g.giri) + ' giri nel 2026, ' + n0(100 * q.pieno) + '% a gas pieno' + (q.bagnata ? ' in una qualifica bagnata.' : '.'))
      + tile('Safety car', n0(100 * c.sc[0]) + '<small>%</small>', 'Probabilità di safety car o virtual safety car. ' + (c.sc[2] > 1 ? 'È uscita in ' + c.sc[1] + ' gare su ' + c.sc[2] + ' dal 2018.' : 'Pista nuova: una gara sola, il numero viene quasi tutto dalla media delle altre.') + (c.sc[2] > 1 ? ' La bandiera rossa: ' + (rosse ? rosse + (rosse > 1 ? ' volte.' : ' volta.') : 'mai.') : ''))
      + tile('Una sosta costa', c.pit ? n1(c.pit[0]) + ' <small>s</small>' : 'n.d.', c.pit ? 'Misurato su ' + n0(c.pit[1]) + ' soste.' : 'Non misurato.')
      + tile('Energia elettrica', f.gara_mj == null ? 'n.d.' : n1(f.gara_mj) + ' <small>MJ a giro in gara</small>', f.qualifica_mj == null ? 'Documento FIA non trovato.' : 'In qualifica ' + n1(f.qualifica_mj) + '. Limiti FIA 2026.')
      + (ev.mescole ? tile('Gomme portate', ev.mescole.join(' <small>·</small> '), 'Dura, media e morbida nel 2026. Pressione minima ' + n1(ev.psi[0]) + ' psi davanti e ' + n1(ev.psi[1]) + ' dietro.') : '')
      + tile('Sorpassi nel 2026', n0(D.g.sorpassi.length), 'Media della stagione: ' + n0(IND.sorpassi) + '.'
        + (pa ? ' Per passare una volta su due qui servono <b>' + n2(pa[0]) + ' secondi al giro</b> di vantaggio (da ' + n2(pa[1]) + ' a ' + n2(pa[2]) + '): ' + (posto * 2 > quante ? (posto === quante ? 'la pista più difficile' : (quante - posto + 1) + 'ª più difficile') : (posto === 1 ? 'la pista più facile' : posto + 'ª più facile')) + ' su ' + quante + '.' : '')
        + (IND.studi.dietro && IND.studi.dietro[qui] ? ' Restare entro un secondo da chi è davanti costa ' + n2(IND.studi.dietro[qui][0]) + ' secondi al giro.' : '')) + '</div>';
    h += '<section class="block"><h2>Com\'è fatta la pista</h2><p class="lead">' + (function () { var k = q.classi.map(function (v, i) { return [v - media[i], i]; }).sort(function (a, b) { return Math.abs(b[0]) - Math.abs(a[0]); })[0], i = k[1]; return 'Cosa la distingue: il tempo passato ' + ['in frenata', 'nelle curve lente', 'nelle curve medie', 'nelle curve veloci', 'in uscita dalle curve', 'in allungo'][i] + ' è il ' + n0(100 * q.classi[i]) + '% del giro, contro il ' + n0(100 * media[i]) + '% delle altre piste.'; })() + '</p><div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col"><div class="key"><span><i style="background:var(--good)"></i>zone di Straight Mode, con le ali abbassate</span></div><p class="tit">Dove si passa il tempo del giro</p><div class="bl">'
      + q.classi.map(function (v, i) { return '<div class="row"><span class="lab">' + CLASSI[i] + '</span><span class="trk"><span class="f r" style="left:0;width:' + v / 0.6 * 100 + '%"></span><span class="mid" style="left:' + media[i] / 0.6 * 100 + '%"></span></span><span class="val">' + n0(100 * v) + '%</span></div>'; }).join('')
      + '</div><p class="note">La tacca è la media delle piste del 2026. Curve lente sotto 120 km/h, veloci sopra 200. L\'allungo è il gas pieno sopra 230 km/h.' + (q.bagnata ? ' Qui la qualifica era bagnata: le velocità sono più basse del normale.' : '') + '</p></div></div></section>';
    var ieri = q.p25, oggi = q.piloti.filter(function (z) { return z.v; })[0];
    if (ieri) h += '<section class="block"><h2>2026 contro 2025</h2><p class="lead">La pole di quest\'anno (' + esc(nm(oggi.p)) + ', ' + tempo(oggi.t) + ') contro quella del 2025 (' + esc(nm(ieri.p)) + ', ' + tempo(ieri.t) + ') sulla stessa pista: ' + n1(Math.abs(oggi.t - ieri.t)) + ' secondi più ' + (oggi.t > ieri.t ? 'lenta' : 'veloce') + '.</p>'
      + '<div class="due"><div class="col"><p class="tit">Dove perde e dove guadagna la macchina 2026</p>' + perClasse(ieri.classi) + '<p class="note">Frenate, curve e rettilinei sono quelli del giro 2026.' + (oggi.rotti || ieri.rotti ? ' Dove la linea è tratteggiata il segnale manca.' : '') + (oggi.usato ? ' Qui il giro 2026 è un altro dello stesso pilota (' + tempo(oggi.usato) + '): di quello della pole la telemetria è rotta.' : '') + '</p></div>'
      + '<div class="col"><div class="key"><span><i></i>2026</span><span><i class="b"></i>2025</span></div><p class="tit">Velocità, km/h</p><div class="chart" id="t-v"></div><p class="tit">Ritardo della macchina 2026 lungo il giro</p><div class="chart" id="t-d"></div></div></div></section>';
    h += poli(c.poli || []);
    if (ev.canc && ev.canc.length) {
      var tc = ev.canc.reduce(function (s, z) { return s + z[1]; }, 0), cinque = ev.canc.slice(0, 5);
      h += '<section class="block"><h2>Dove si esce di pista</h2><p class="lead">Nel weekend del 2026 la FIA ha cancellato ' + (tc === 1 ? 'un giro' : n0(tc) + ' giri') + ' per i limiti della pista' + (ev.canc.length > 1 ? ', in ' + ev.canc.length + ' curve.' : ', tutti alla curva ' + ev.canc[0][0] + '.') + '</p><div class="bl">'
        + cinque.map(function (z) { return '<div class="row"><span class="lab">Curva ' + z[0] + '</span><span class="trk"><span class="f r" style="left:0;width:' + z[1] / cinque[0][1] * 100 + '%"></span></span><span class="val">' + n0(z[1]) + '</span></div>'; }).join('') + '</div><p class="note">Prove, qualifica e gara insieme, dai documenti dei commissari.</p></section>';
    }
    if (c.fin) h += '<section class="block"><h2>Quando ci si ferma</h2><p class="lead">Dalle gare asciutte del 2022-26: la prima sosta arriva fra il giro ' + c.fin[0] + ' e il giro ' + c.fin[2] + ' otto volte su dieci. Metà delle macchine si ferma entro il giro ' + c.fin[1] + '.</p><div class="due"><div class="col"><p class="tit">Quante soste</p><div class="bl">'
      + [['Una', c.soste[0][0] + c.soste[0][1]], ['Due', c.soste[0][2]], ['Tre o più', c.soste[0][3]]].map(function (z) { return '<div class="row"><span class="lab">' + z[0] + '</span><span class="trk"><span class="f r" style="left:0;width:' + (100 * z[1]).toFixed(0) + '%"></span></span><span class="val">' + n0(100 * z[1]) + '%</span></div>'; }).join('') + '</div></div><div class="col"><p class="note">'
      + 'Fermarsi un giro prima di chi si ha vicino vale circa un secondo, due giri prima quasi due e mezzo: un numero solo per tutte le piste, <a href="#studi/undercut">qui il perché</a>.</p><p class="note">' + (c.soste[1] > 1 ? 'Per il numero di soste contano di più le ' + c.soste[1] + ' gare corse qui. ' : c.soste[1] ? 'Per il numero di soste conta di più la gara corsa qui. ' : 'Qui non c\'è ancora una gara asciutta: il numero di soste è la media di tutte le piste. ') + 'La finestra è la stessa quota di gara per tutte le piste: nelle prove, dare più peso a questa pista o simulare la gara col computer non faceva meglio in modo sicuro. Vale per gare asciutte e senza bandiera rossa.' + (REGOLE[D.gp] || '') + '</p></div></div></section>';
    h += '<section class="block"><h2>Chi ha vinto qui</h2><p class="lead">' + (c.storia.length > 1 ? 'Dal 2018 ha vinto chi partiva primo ' + dir + ' volte su ' + c.storia.length + '.' : 'Prima gara su questa pista dal 2018.') + '</p><div class="tbl"><table class="t"><thead><tr><th>Anno</th><th>Vincitore</th><th class="num">Partiva</th><th>Neutralizzazione</th></tr></thead><tbody>'
      + c.storia.slice().reverse().map(function (z) { return '<tr><td>' + z[0] + '</td><td><b>' + esc(nm(z[1])) + '</b></td><td class="num">' + (z[2] ? z[2] + '°' : 'dai box') + '</td><td>' + (z[3] === 'SC' ? 'safety car' : z[3] === 'VSC' ? 'virtual safety car' : z[4] ? '' : 'nessuna') + (z[4] ? (z[3] ? ', ' : '') + 'bandiera rossa' : '') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    el.innerHTML = h;
    if (ieri) {
      due($('t-v'), 200, [oggi.v, ieri.v], [0, 350], [100, 200, 300], 'Velocità della pole 2026 e di quella 2025', ' km/h', [oggi, ieri], ['2026, ' + nm(oggi.p), '2025, ' + nm(ieri.p)]);
      distacco($('t-d'), ieri.d.map(function (z) { return -z; }), function (v) { return 'macchina 2026 ' + (v > 0 ? 'in ritardo' : 'davanti') + ' di <b>' + n2(Math.abs(v) / 1000) + ' s</b>'; }, ['2026 in ritardo', '2026 davanti']);
    }
    mappa($('t-mappa'), function (i) { var u = i * 1000 / N; return q.ala.some(function (z) { return u >= z[0] && u < z[1]; }) ? 'var(--good)' : ''; });
  }

  /* ── Punti forti: gli esiti degli studi 3, 4 e 5 ────────────────────────── */
  var MISURE = {                                           // titolo, unita', cosa vuol dire andare a destra, cifre
    frenate: ['Frenate', 'millesimi a giro', 'tutte le frenate del giro', n0], lente: ['Curve lente', 'millesimi a giro', 'sotto 120 km/h', n0],
    medie: ['Curve medie', 'millesimi a giro', 'fra 120 e 200 km/h', n0], veloci: ['Curve veloci', 'millesimi a giro', 'sopra 200 km/h, nei giri di gara', n0],
    uscita: ['Uscita dalle curve', 'millesimi a giro', 'gas pieno sotto 230 km/h', n0], allungo: ['Allungo', 'millesimi a giro', 'gas pieno sopra 230 km/h', n0],
    m_piena: ['Spinta piena', 'metri a giro', 'strada fatta con la batteria al massimo', n0], mj_ricarica: ['Ricarica a gas pieno', 'MJ a giro', 'energia ripresa mentre accelera ancora', n2],
    m_alzata: ['Piede alzato', 'metri a giro', 'alza prima delle frenate', n0], box: ['Ai box', 'secondi a sosta', 'tempo in pit lane', n2],
    via: ['Al via', 'in media', 'posti guadagnati al primo giro', n1], gomme: ['Gomme', 'millesimi al giro, per ogni giro di età', 'quanto calano', n1],
    lungo: ['Sul rettilineo più lungo', '% della spinta', 'ci mette più energia', n1],
    passo_gara: ['Dalla qualifica alla gara', 'millesimi a giro', 'quanto va meglio in gara che in qualifica', n0],
    alza: ['Risparmio: piede alzato', 'metri a giro', 'strada fatta lasciando il gas prima di frenare', n0], perde: ['Risparmio: velocità persa', 'km/h a giro', 'velocità persa in fondo ai rettilinei', n0]
  };
  var VERSI = { passo_gara: ['meglio in qualifica', 'meglio in gara'], via: ['perde posti', 'guadagna posti'], gomme: ['calano di più', 'calano di meno'], box: ['più lenta', 'più veloce'] };
  function esempioF(M) {                                   // la squadra col contrasto piu' forte fra un punto forte e uno debole
    var m = null, DOVE = { frenate: 'in frenata', lente: 'nelle curve lente', medie: 'nelle curve medie', veloci: 'nelle curve veloci', uscita: 'in uscita di curva', allungo: 'in allungo' };
    M.forEach(function (a) { M.forEach(function (b) { Object.keys(a.squadre).forEach(function (s) { var su = a.squadre[s], giu = b.squadre[s]; if (su[1] > 0 && giu[2] < 0 && (!m || su[0] - giu[0] > m.d)) m = { s: s, d: su[0] - giu[0], a: a.id, b: b.id, su: su[0], giu: giu[0] }; }); }); });
    return m ? DOVE[m.a].replace(/^./, function (c) { return c.toUpperCase(); }) + ' la ' + esc(sq(m.s)) + ' guadagna ' + n0(m.su) + ' millesimi al giro sulla squadra di mezzo, ' + DOVE[m.b] + ' ne perde ' + n0(-m.giu) + '.' : '';
  }
  var SENZA = {                                            // perche' una classifica non c'e'
    no: 'le differenze fra squadre non superano quelle del caso, o cambiano da pista a pista. Non c\'è una classifica da mostrare.',
    'non deciso': 'le squadre si staccano, ma la classifica delle gare dispari non si ritrova nelle pari. Non la mostriamo.'
  };
  function chiave(su, giu) {                               // la legenda dei pallini
    return '<div class="key"><span><i class="tondo"></i>' + su + '</span><span><i class="tondo b"></i>' + giu + '</span><span><i class="tondo g"></i>troppo vicini per dirlo</span><span><i class="nl"></i>margine d\'errore</span></div>';
  }
  function pallini(el, R, f, lati, fermi) {                // stima (pallino) e intervallo al 95% (barretta), dal più forte; lati: cosa vuol dire a sinistra e a destra
    if (!fermi) R = R.slice().sort(function (a, b) { return b.v[0] - a.v[0]; });
    var W = Math.max(280, el.clientWidth), l = 12 + 7 * Math.max.apply(null, R.map(function (z) { return z.nome.length; })), H = R.length * 24 + 42, lim = 1.06 * Math.max.apply(null, R.map(function (z) { return Math.max(Math.abs(z.v[1]), Math.abs(z.v[2])); }));
    var x = function (v) { return l + (v + lim) / (2 * lim) * (W - l - 54); }, p = Math.pow(10, Math.floor(Math.log10(lim))), t = lim / p >= 5 ? 5 * p : lim / p >= 2 ? 2 * p : p;
    var s = '<g class="grid">' + [-t, 0, t].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="2" y2="' + (H - 38) + '"' + (v ? '' : ' class="zero"') + '/>'; }).join('') + '</g>';
    R.forEach(function (z, i) {
      var y = i * 24 + 13, c = z.v[1] > 0 ? 'p1' : z.v[2] < 0 ? 'p2' : 'p0';
      s += '<text class="nome" x="0" y="' + (y + 4) + '">' + esc(z.nome) + '</text><rect class="iv ' + c + '" x="' + x(z.v[1]) + '" y="' + (y - 1.5) + '" width="' + Math.max(1, x(z.v[2]) - x(z.v[1])) + '" height="3" rx="1.5"/><circle class="ps ' + c + '" cx="' + x(z.v[0]) + '" cy="' + y + '" r="5"/>'
        + '<text class="num" x="' + W + '" y="' + (y + 4) + '" text-anchor="end">' + segno(z.v[0], f) + '<title>da ' + segno(z.v[1], f) + ' a ' + segno(z.v[2], f) + '</title></text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Classifica con intervalli">' + s + '<g class="ax">' + [-t, 0, t].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 22) + '" text-anchor="middle">' + (v ? segno(v, f).replace(/,0+$/, '') : '0') + '</text>'; }).join('') + '<text class="verso" x="' + (x(0) - 10) + '" y="' + (H - 4) + '" text-anchor="end">' + (lati[0] && '← ' + lati[0]) + '</text><text class="verso" x="' + (x(0) + 10) + '" y="' + (H - 4) + '">' + lati[1] + ' →</text></g></svg>';
  }
  var FRASI = {                                            // cosa vuol dire distinguersi, in piu' e in meno
    m_piena: ['tiene la spinta piena più a lungo', 'smette prima di spingere al massimo'], mj_ricarica: ['ricarica di più a gas pieno', 'ricarica di meno a gas pieno'],
    lungo: ['mette più energia sul rettilineo più lungo', 'mette meno energia sul rettilineo più lungo'],
    passo_gara: ['in gara è più forte che in qualifica', 'in qualifica è più forte che in gara'],
    alza: ['in gara alza il piede di più prima di frenare', 'in gara alza il piede di meno'], perde: ['in gara perde più velocità in fondo ai rettilinei', 'in gara tiene la velocità fino in fondo']
  };
  function scheda(el) {                                    // una squadra in tutte le classifiche, solo dove si distingue dalle altre
    var M = IND.studi.misure.filter(function (m) { return m.squadre; }), T = Object.keys(M[0].squadre).sort(function (a, b) { return sq(a) < sq(b) ? -1 : 1; });
    st.sq = st.sq || T[0];
    var L = { piu: [], meno: [], stile: [] };
    M.forEach(function (m) {
      var v = m.squadre[st.sq], k = MISURE[m.id], su = v[1] > 0;
      if (!su && !(v[2] < 0)) return;
      var posto = 1 + T.filter(function (s) { return m.squadre[s][0] > v[0]; }).length, valore = segno(v[0], k[3]) + ' ' + k[1].replace('millesimi', 'ms');
      if (FRASI[m.id]) L.stile.push('<li><b>' + FRASI[m.id][su ? 0 : 1].replace(/^./, function (x) { return x.toUpperCase(); }) + '</b><br>' + valore + '</li>');
      else L[su ? 'piu' : 'meno'].push('<li><b>' + k[0] + '</b>, ' + posto + 'ª su ' + T.length + '<br>' + valore + '</li>');
    });
    var mot = (IND.studi.motori || {})[st.sq];             // solo chi si fa il motore, o ha l'esclusiva: agli altri la classifica dei motori
    if (mot && (mot[1] > 0 || mot[2] < 0)) L[mot[1] > 0 ? 'piu' : 'meno'].push('<li><b>Motore ' + MOTORI[st.sq] + '</b><br>' + segno(mot[0], n0) + ' kW alle ruote</li>');
    var col = function (titolo, v) { return '<div><h3>' + titolo + '</h3>' + (v.length ? '<ul class="punti">' + v.join('') + '</ul>' : '<p class="note">Niente che superi l\'errore.</p>') + '</div>'; };
    el.innerHTML = '<div class="block-head"><div><h2>La scheda di una squadra</h2><p class="lead">Solo dove si distingue dalle altre, su tutta la stagione.</p></div><div class="scelte"><select class="sel" id="t-sq" aria-label="Squadra">'
      + T.map(function (s) { return '<option value="' + esc(s) + '"' + (s === st.sq ? ' selected' : '') + '>' + esc(sq(s)) + '</option>'; }).join('') + '</select></div></div><div class="carte">'
      + col('Punti forti', L.piu) + col('Punti deboli', L.meno) + col('Come usa la batteria e l\'energia', L.stile) + '</div>';
    $('t-sq').addEventListener('change', function (ev) { st.sq = ev.target.value; scheda(el); disegnaSoftware(); });
  }
  function motori() {                                      // stesso motore, software diverso: la squadra ufficiale contro la media dei suoi clienti
    var M = [['Ferrari', ['Haas F1 Team', 'Cadillac']], ['Mercedes', ['McLaren', 'Williams', 'Alpine']], ['Red Bull Racing', ['Racing Bulls']]];
    var S = ['mj_ricarica', 'm_piena'].map(function (id) { return IND.studi.misure.filter(function (m) { return m.id === id && m.squadre; })[0]; }).filter(Boolean);
    if (!S.length) return '';
    var clienti = function (m, r) { return r[1].reduce(function (a, s) { return a + m.squadre[s][0]; }, 0) / r[1].length; };
    var tutte = S[0].id === 'mj_ricarica' && M.every(function (r) { return S[0].squadre[r[0]][0] > clienti(S[0], r); });
    return '<h3>Stesso motore, software diverso</h3><ul class="punti">' + M.map(function (r) {
      return '<li><b>' + esc(sq(r[0])) + '</b> contro ' + (r[1].length > 1 ? 'i clienti ' : 'il cliente ') + r[1].map(function (s) { return esc(sq(s)); }).join(', ') + ': ' + S.map(function (m) {
        var k = MISURE[m.id]; return k[0].toLowerCase() + ' ' + segno(m.squadre[r[0]][0], k[3]) + ' contro ' + segno(clienti(m, r), k[3]) + ' ' + k[1].replace(' a giro', '');
      }).join('; ') + '.</li>';
    }).join('') + '</ul><p class="note">' + (tutte ? 'Le tre squadre ufficiali ricaricano a gas pieno più dei loro clienti, che hanno lo stesso motore. ' : '') + 'È un fatto del 2026, non una prova: le squadre ufficiali con dei clienti sono solo tre.</p>';
  }
  var MOTORI = { 'Aston Martin': 'Honda', Audi: 'Audi', Ferrari: 'Ferrari', Mercedes: 'Mercedes', 'Red Bull Racing': 'Red Bull Ford' };
  function potenza() {                                     // studio 10: il motore termico, per costruttore
    return IND.studi.motori ? '<section class="block"><div class="due"><div class="col"><h2>Quanto spinge il motore</h2><p class="lead">Honda e Audi sono staccate. Red Bull Ford, Mercedes e Ferrari sono troppo vicine per metterle in ordine.</p>'
      + '<p>È la potenza del motore a benzina che arriva alle ruote, in più o in meno della squadra di mezzo. Si misura in gara, dove la batteria è ferma a zero o al massimo.</p><p class="note">Il conto è prudente: tira ogni stima verso la media, quindi le distanze vere possono essere più grandi. <a href="#studi/motori">Come l\'abbiamo misurato</a></p></div>'
      + '<div class="col"><p class="tit">kW alle ruote in più o in meno</p>' + chiave('più potenza', 'meno potenza') + '<div class="chart" id="t-mot"></div></div></div></section>' : '';
  }
  function software() {                                    // studio 6: a che velocita' e in che settore va l'energia
    var X = IND.studi.software; if (!X) return '';
    var no = ['velocita', 'settori'].filter(function (k) { return !X[k].squadre; }), nomi = { velocita: 'A che velocità spingono', settori: 'In che settore spingono' };
    return '<section class="block"><h2>Dove mettono l\'energia</h2><p class="lead">In qualifica, a gas pieno, su tutta la stagione. La squadra è quella scelta in cima alla pagina.</p>'
      + (X.velocita.squadre ? '<p class="tit">Potenza media della batteria a ogni velocità, kW</p><div class="key" id="t-sw-key"></div><div class="chart" id="t-sw-v"></div><p class="tit">In più o in meno della mediana, kW</p><p id="t-sw-f"></p><div class="chart" id="t-sw-d"></div><p class="note">Le stanghette sono l\'intervallo al 95%: dove toccano lo zero la colonna è chiara. Sotto i 220 km/h una parte della differenza, fino a 10-20 kW, può essere errore di lettura.</p>' : '')
      + (X.settori.squadre ? '<p class="tit">Quota di energia spesa in ogni settore, contro la mediana delle squadre (punti percentuali)</p><div class="tbl" id="t-sw-s"></div><p class="note">In grassetto dove la squadra si distingue. Settori diversi da pista a pista: si confrontano le squadre, non le piste.</p>' : '')
      + no.map(function (k) { return '<p class="note"><b>' + nomi[k] + '</b>: ' + SENZA[X[k].esito === 'non deciso' ? 'non deciso' : 'no'] + '</p>'; }).join('') + '</section>';
  }
  function disegnaSoftware() {
    var X = IND.studi.software, el = $('t-sw-v'), tb = $('t-sw-s');
    if (el) {
      var V = X.velocita, F = V.fasce, W = Math.max(300, el.clientWidth), H = 270, m = { l: 44, r: 10, t: 12, b: 34 }, n = V.mediana.length;
      var x = function (i) { return m.l + (i + 0.5) / n * (W - m.l - m.r); }, assoluto = function (s, k) { return V.squadre[s].map(function (z, i) { return V.mediana[i] + z[k]; }); };
      var tutti = [].concat.apply([], Object.keys(V.squadre).map(function (s) { return assoluto(s, 0); })), hi = Math.ceil(Math.max.apply(null, tutti) / 50) * 50, lo = Math.min(0, Math.floor(Math.min.apply(null, tutti) / 50) * 50);
      var y = function (v) { return m.t + (hi - v) / (hi - lo) * (H - m.t - m.b); }, via = function (v) { return v.map(function (z, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(z).toFixed(1); }).join(''); }, s = '<g class="grid">', ax = '<g class="ax">';
      for (var v = lo; v <= hi; v += 100) { s += '<line' + (v ? '' : ' class="zero"') + ' x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; ax += '<text x="' + (m.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (v < 0 ? '−' + (-v) : v) + '</text>'; }
      V.mediana.forEach(function (_, i) { if (W > 420 || i % 2 === 0) ax += '<text x="' + x(i) + '" y="' + (H - 16) + '" text-anchor="middle">' + F[i] + '-' + F[i + 1] + '</text>'; });
      s += '</g>' + Object.keys(V.squadre).filter(function (k) { return k !== st.sq; }).map(function (k) { return '<path class="alt" d="' + via(assoluto(k, 0)) + '"><title>' + esc(sq(k)) + '</title></path>'; }).join('');
      var su = assoluto(st.sq, 2), giu = assoluto(st.sq, 1);
      s += '<path class="banda" d="' + via(su) + giu.map(function (z, i) { return [z, i]; }).reverse().map(function (z) { return 'L' + x(z[1]).toFixed(1) + ' ' + y(z[0]).toFixed(1); }).join('') + 'Z"/><path class="s0 tr" d="' + via(V.mediana) + '"/><path class="s1" d="' + via(assoluto(st.sq, 0)) + '"/>';
      el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Potenza media della batteria a ogni velocità, squadra per squadra">' + s + ax + '<text x="' + (W - m.r) + '" y="' + (H - 2) + '" text-anchor="end">km/h</text></g></svg>';
      $('t-sw-key').innerHTML = '<span><i></i>' + esc(sq(st.sq)) + '</span><span><i style="height:2px;background:repeating-linear-gradient(90deg,var(--ink) 0 4px,transparent 4px 7px)"></i>mediana delle squadre</span><span><i style="height:2px;background:var(--muted);opacity:.5"></i>le altre</span>';
      // la differenza della squadra scelta, fascia per fascia, e la stessa cosa in parole
      var z = V.squadre[st.sq], mx = 10 * Math.ceil(Math.max.apply(null, z.map(function (q) { return Math.max(Math.abs(q[1]), Math.abs(q[2])); })) / 10), Hd = 190, yd = function (v) { return 14 + (mx - v) / (2 * mx) * (Hd - 48); }, w = Math.min(46, (W - m.l - m.r) / n - 10), parti = { piu: [], meno: [] };
      s = '<g class="grid"><line class="zero" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yd(0) + '" y2="' + yd(0) + '"/></g><g class="ax">' + [mx, 0, -mx].map(function (v) { return '<text x="' + (m.l - 7) + '" y="' + (yd(v) + 4) + '" text-anchor="end">' + segno(v, n0) + '</text>'; }).join('');
      z.forEach(function (q, i) { if (W > 420 || i % 2 === 0) s += '<text x="' + x(i) + '" y="' + (Hd - 16) + '" text-anchor="middle">' + F[i] + '-' + F[i + 1] + '</text>'; }); s += '<text x="' + (W - m.r) + '" y="' + (Hd - 2) + '" text-anchor="end">km/h</text></g>';
      z.forEach(function (q, i) {
        var certo = q[1] > 0 || q[2] < 0, a = Math.min(yd(0), yd(q[0]));
        if (certo) { var L = parti[q[0] > 0 ? 'piu' : 'meno'], u = L[L.length - 1]; if (u && u[1] === F[i]) u[1] = F[i + 1]; else L.push([F[i], F[i + 1]]); }
        s += '<rect class="q1" style="opacity:' + (certo ? 1 : 0.35) + '" x="' + (x(i) - w / 2).toFixed(1) + '" y="' + a.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, Math.abs(yd(0) - yd(q[0]))).toFixed(1) + '" rx="2"><title>' + segno(q[0], n0) + ' kW</title></rect><line class="stan" x1="' + x(i).toFixed(1) + '" x2="' + x(i).toFixed(1) + '" y1="' + yd(q[2]).toFixed(1) + '" y2="' + yd(q[1]).toFixed(1) + '"/>';
      });
      $('t-sw-d').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hd + '" height="' + Hd + '" role="img" aria-label="Differenza dalla mediana delle squadre a ogni velocità">' + s + '</svg>';
      var frase = function (L) { return L.map(function (u) { return u[0] + '-' + u[1]; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + ' km/h'; };
      $('t-sw-f').innerHTML = '<b>' + esc(sq(st.sq)) + '</b>' + (parti.piu.length || parti.meno.length ? (parti.piu.length ? ' spinge più della mediana a ' + frase(parti.piu) : '') + (parti.piu.length && parti.meno.length ? ',' : '') + (parti.meno.length ? (parti.piu.length ? ' di meno a ' : ' spinge meno della mediana a ') + frase(parti.meno) : '') : ' resta sulla mediana a ogni velocità') + '.';
    }
    if (tb) {
      var S = X.settori.squadre, L = Object.keys(S).sort(function (a, b) { return S[b][0][0] - S[a][0][0]; });
      tb.innerHTML = '<table class="t"><thead><tr><th>Squadra</th>' + [1, 2, 3].map(function (k) { return '<th class="num">Settore ' + k + '</th>'; }).join('') + '</tr></thead><tbody>'
        + L.map(function (k) { return '<tr' + (k === st.sq ? ' class="scelta"' : '') + '><td>' + esc(sq(k)) + '</td>' + S[k].map(function (z) { var su = z[1] > 0 || z[2] < 0; return '<td class="num">' + (su ? '<b>' : '') + segno(z[0], n1) + (su ? '</b>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }
  }
  function squadreForti(el) {
    var S = IND.studi, GRUPPI = [['Dove è forte ogni macchina', ['frenate', 'lente', 'medie', 'veloci', 'uscita', 'allungo'], 'Ogni macchina guadagna in un punto della pista e perde in un altro. Qui è già tolto quanto è veloce in generale: resta il suo carattere.', ['perde tempo', 'guadagna tempo'], ['Lo zero è la squadra di mezzo. A destra chi in quei tratti guadagna tempo, a sinistra chi ne perde.', 'I numeri sono millesimi di secondo al giro: 100 millesimi sono un decimo.', 'La barretta è il margine d\'errore. Colorato: la differenza è sicura. Grigio: può essere un caso.', 'I numeri vengono dalla qualifica, tranne quelli delle curve veloci: lì la prova passa solo nei giri di gara.']],
      ['Come usano la batteria', ['m_piena', 'mj_ricarica', 'lungo', 'm_alzata'], 'Le scelte del software in qualifica. Di più o di meno non vuol dire meglio o peggio: sono strategie diverse.', ['di meno', 'di più'], ['Lo zero è la squadra di mezzo.', '<b>Spinta piena</b>: quanta strada fa in un giro con la batteria al massimo.', '<b>Ricarica a gas pieno</b>: quanta energia riprende mentre il pilota accelera ancora. Costa velocità, ma riempie la batteria.']],
      ['In gara', ['passo_gara', 'via', 'gomme', 'alza', 'perde'], 'Cosa cambia dalla qualifica alla gara, chi parte meglio, chi consuma meno le gomme e chi risparmia energia.', ['di meno', 'di più'], ['Lo zero è la media delle squadre; per il passo, la squadra di mezzo.', 'A destra chi recupera di più in gara, guadagna più posti al via, consuma meno le gomme.', 'Nel risparmio di energia di più o di meno non vuol dire meglio o peggio: è una scelta.']]],
      NOTE = { passo_gara: '<b>Dalla qualifica alla gara</b>: chi è lento in qualifica recupera più facilmente, perché davanti si gestisce. Il confronto più giusto è fra squadre vicine. <b>Ai box</b>: la classifica, coi tempi ufficiali della FIA, è in <a href="#telemetria/stagione">Stagione</a>.', frenate: '<b>Curve veloci</b>: in gara si fanno quasi a gas pieno, e chi spinge di più con la batteria lì va più forte. Non è solo questione di ali.' };
    var h = '<section class="block" id="t-scheda"></section>';
    GRUPPI.forEach(function (g) {
      var M = S.misure.filter(function (m) { return g[1].indexOf(m.id) >= 0; }), si = M.filter(function (m) { return m.squadre; }), no = M.filter(function (m) { return !m.squadre; });
      if (!M.length) return;
      h += '<section class="block"><h2>' + g[0] + '</h2><p class="lead">' + g[2] + '</p>' + guida(g[4], g[1][0] === 'frenate' ? esempioF(si) : '') + chiave(g[3][1], g[3][0]) + '<div class="carte">' + si.map(function (m) { var k = MISURE[m.id]; return '<div><h3>' + k[0] + '</h3><p class="note">' + mag(k[2]) + ', ' + k[1] + '</p><div class="chart" id="t-m-' + m.id + '"></div></div>'; }).join('') + '</div>'
        + Object.keys(SENZA).map(function (e) { var v = no.filter(function (m) { return m.esito === e; }); return v.length ? '<p class="note"><b>' + v.map(function (m) { return MISURE[m.id][0]; }).join(', ') + '</b>: ' + SENZA[e] + '</p>' : ''; }).join('') + (NOTE[g[1][0]] ? '<p class="note">' + NOTE[g[1][0]] + '</p>' : '') + (g[1][0] === 'm_piena' ? motori() : '') + '</section>' + (g[1][0] === 'm_piena' ? software() : g[1][0] === 'frenate' ? potenza() : '');
    });
    var st_ = S.stile.map(function (m) { return { id: m.id, c: m.coppie.filter(function (z) { return z[3] > 0 || z[4] < 0; }).map(function (z) { var a = z[2] > 0, v = a ? [z[2], z[3], z[4]] : [-z[2], -z[4], -z[3]]; return { nome: nm(a ? z[0] : z[1]) + ' su ' + nm(a ? z[1] : z[0]), v: v }; }) }; }).filter(function (m) { return m.c.length; });
    if (st_.length) h += '<section class="block"><h2>Lo stile dei piloti</h2><p class="lead">Due compagni hanno la stessa macchina: qui si vede dove uno guadagna sull\'altro, tolto quanto è più veloce in generale.</p>' + guida(['Ci sono solo le differenze sicure, quelle col margine d\'errore tutto da una parte.', 'Più il pallino è a destra, più il primo dei due nomi guadagna lì sul compagno.']) + '<div class="carte">' + st_.map(function (m) { return '<div><h3>' + MISURE[m.id][0] + '</h3><p class="note">' + MISURE[m.id][1] + '</p><div class="chart" id="t-s-' + m.id + '"></div></div>'; }).join('') + '</div></section>';
    if (S.venerdi) h += '<section class="block"><h2>Chi si nasconde il venerdì</h2><p class="lead">Nelle seconde libere c\'è chi va più piano di quanto vale. Nella stessa stagione sono sempre gli stessi.</p>' + guida(['Si confronta il distacco delle FP2 con quello della qualifica dopo, rispetto alla squadra di mezzo.', 'A destra chi il venerdì va più piano del sabato: si nasconde, o si sistema nella notte. A sinistra chi il venerdì sembra più forte di quello che è.', 'Il numero è in centesimi, su un giro di 80 secondi.']) + chiave('si nasconde', 'più forte il venerdì') + '<div class="mezza"><div class="chart" id="t-ven"></div></div><p class="note">15 weekend asciutti del 2026, senza quelli con la Sprint. La prova si è ripetuta sulle stagioni dal 2019 al 2025. <a href="#studi/libere">Come l\'abbiamo misurato</a></p></section>';
    h += '<section class="block"><h2>Perché ci fidiamo</h2><p>Ogni classifica ha passato due prove scritte prima dei conti: le gare dispari del 2026 per decidere, le gare pari per controllare. Quelle che non le passano non ci sono.</p></section>';
    el.innerHTML = h;
    scheda($('t-scheda'));
    disegnaSoftware();
    S.misure.forEach(function (m) { if (m.squadre) pallini($('t-m-' + m.id), Object.keys(m.squadre).map(function (k) { return { nome: sq(k), v: m.squadre[k] }; }), MISURE[m.id][3], VERSI[m.id] || GRUPPI.filter(function (g) { return g[1].indexOf(m.id) >= 0; })[0][3]); });
    st_.forEach(function (m) { pallini($('t-s-' + m.id), m.c, MISURE[m.id][3], ['', 'guadagna']); });
    if (S.motori) pallini($('t-mot'), Object.keys(S.motori).map(function (k) { return { nome: MOTORI[k], v: S.motori[k] }; }), n1, ['meno potenza', 'più potenza']);
    if (S.venerdi) pallini($('t-ven'), Object.keys(S.venerdi).map(function (k) { return { nome: sq(k), v: S.venerdi[k] }; }), n0, ['più forte il venerdì', 'si nasconde']);
  }
  function scia(el) {                                      // quanto costa stare dietro, per distacco: 2026 e 2022-25
    var S = IND.studi.scia, W = Math.max(300, el.clientWidth), H = 230, m = { l: 48, r: 8, t: 12, b: 26 }, B = ['0-1 s', '1-2 s', '2-3 s', '3-4 s'];
    var tutti = S.ora.concat(S.prima).filter(function (z) { return z[0] != null; }), hi = Math.max.apply(null, tutti.map(function (z) { return z[2]; })) * 1.1, lo = Math.min(0, Math.min.apply(null, tutti.map(function (z) { return z[1]; })) * 1.1);
    var y = function (v) { return m.t + (hi - v) / (hi - lo) * (H - m.t - m.b); }, L = (W - m.l - m.r) / 4, bw = Math.min(34, L / 3), t = hi > 0.8 ? 0.4 : hi > 0.4 ? 0.2 : 0.1, s = '<g class="grid">', ax = '<g class="ax">';
    for (var v = Math.ceil(lo / t) * t; v <= hi; v += t) { s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"' + (Math.abs(v) < 1e-9 ? ' class="zero"' : '') + '/>'; ax += '<text x="' + (m.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (Math.abs(v) < 1e-9 ? '0' : segno(v, n1) + ' s') + '</text>'; }
    s += '</g>';
    B.forEach(function (b, i) {
      var c = m.l + L * (i + 0.5); ax += '<text x="' + c + '" y="' + (H - 6) + '" text-anchor="middle">' + b + '</text>';
      [[S.prima[i], 'q0', c - bw - 1], [S.ora[i], 'q1', c + 1]].forEach(function (k) {
        var z = k[0]; if (z[0] == null) return;
        s += '<g><rect class="' + k[1] + '" x="' + k[2] + '" y="' + y(Math.max(0, z[0])) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y(z[0]) - y(0))) + '" rx="3"/><line class="bf" x1="' + (k[2] + bw / 2) + '" x2="' + (k[2] + bw / 2) + '" y1="' + y(z[1]) + '" y2="' + y(z[2]) + '"/><title>' + (k[1] === 'q1' ? '2026' : '2022-25') + ', ' + b + ': ' + segno(z[0], n2) + ' s al giro, da ' + segno(z[1], n2) + ' a ' + segno(z[2], n2) + '</title></g>';
      });
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Secondi persi al giro per distacco dalla macchina davanti">' + s + ax + '</g></svg>';
  }

  /* ── Stagione ───────────────────────────────────────────────────────────── */
  function fraseScia() {
    var S = IND.studi.scia, a = { 'di piu': 'Chi comincia il giro a meno di un secondo da un\'altra macchina perde circa ' + n1(Math.abs(S.ora[0][0])) + ' secondi. ', 'di meno': 'Chi comincia il giro a meno di un secondo da un\'altra macchina ne guadagna circa ' + n1(Math.abs(S.ora[0][0])) + '. ', 'non deciso': 'A meno di un secondo dalla macchina davanti la differenza non è sicura. ' }[S.costa];
    return a + ({ 'di piu': 'Più che nel 2022-25 sulle stesse piste.', 'di meno': 'Meno che nel 2022-25 sulle stesse piste.', 'non deciso': 'Rispetto al 2022-25, sulle stesse piste, non si vede una differenza sicura.' }[S.contro]);
  }
  function contro25() {                                    // le pole 2026 contro le pole 2025, media delle piste comuni
    var G = IND.gare.filter(function (g) { return g.p25; });
    if (!G.length) return '';
    var somma = function (v) { return v.reduce(function (a, b) { return a + b; }, 0); }, m = CLASSI.map(function (_, i) { return somma(G.map(function (g) { return g.p25[i]; })) / G.length; });
    var L = G.slice().sort(function (a, b) { return b.p25[5] - a.p25[5]; }), nomi = function (v) { return v.map(function (g) { return esc(gp(g.gp)) + ' ' + segno(g.p25[5] / 1000, n1); }).join(', '); };
    return '<section class="block"><h2>Quanto vanno più piano le macchine del 2026</h2><p class="lead">Pole contro pole, sulle ' + G.length + ' piste corse all\'asciutto in tutti e due gli anni: in media ' + segno(somma(G.map(function (g) { return g.d25; })) / G.length, n1) + ' secondi rispetto al 2025. Ecco dove.</p><div class="mezza">' + perClasse(m) + '</div>'
      + '<p class="note">In allungo cambia molto da pista a pista. Dove la macchina 2026 perde di più: ' + nomi(L.slice(0, 4)) + ' secondi. Dove guadagna di più: ' + nomi(L.slice(-4).reverse()) + '.</p>' + (IND.anni ? dal2018() : '') + '</section>';
  }
  function dal2018() {                                     // le pole di ogni anno contro quelle del 2026, mediana delle piste uguali e asciutte
    var X = IND.anni, A = Object.keys(X), v = function (a) { return X[a][0]; }, mn = Math.min.apply(null, A.map(v)), vicino = A.reduce(function (a, b) { return Math.abs(v(b)) < Math.abs(v(a)) ? b : a; }), veloce = A.filter(function (a) { return v(a) === mn; })[0], tutti = A.every(function (a) { return v(a) < 0; });
    return '<h3>E contro gli altri anni</h3><p>' + (tutti ? 'Dal 2018 in qualifica nessun anno è stato lento come questo. ' : '') + 'Il più vicino è il ' + vicino + ', il più veloce il ' + veloce + '.</p><div class="mezza"><div class="bl">'
      + A.slice().reverse().map(function (a) { return '<div class="row"><span class="lab"><b>' + a + '</b> ' + X[a][1] + ' piste</span><span class="trk"><span class="f r" style="left:0;width:' + (100 * Math.min(0, v(a)) / mn).toFixed(1) + '%"></span></span><span class="val">' + segno(v(a), n1) + '%</span></div>'; }).join('')
      + '</div></div><p class="note">Quanto era più veloce la pole rispetto al 2026: la mediana delle piste asciutte in tutti e due gli anni e col giro lungo uguale.</p>';
  }
  function duelli() {                                      // il duello piu' netto e il piu' equilibrato
    var K = IND.compagni.slice().sort(function (a, b) { return Math.abs(b.q[0] - b.q[1]) - Math.abs(a.q[0] - a.q[1]); }), dice = function (z) { var s = z.q[0] >= z.q[1]; return esc(nm(s ? z.a : z.b)) + ' contro ' + esc(nm(s ? z.b : z.a)) + ', ' + Math.max(z.q[0], z.q[1]) + ' a ' + Math.min(z.q[0], z.q[1]); };
    return 'Il duello più netto è ' + dice(K[0]) + '. Il più equilibrato è ' + dice(K[K.length - 1]) + '.';
  }
  function inNumeri() {                                    // i primati della stagione; ogni gara porta alla sua schermata
    var X = IND.numeri, F = IND.fatti, dove = function (r, s) { return '<a href="#telemetria/' + (s || 'gara') + '/' + r + '">' + esc(gp(IND.gare[r - 1].gp)) + '</a>'; }, chi = function (p) { return '<a href="#telemetria/piloti/' + p + '">' + esc(nm(p)) + '</a>'; };
    var lista = function (v) { return v.map(function (r) { return dove(r); }).join(', ').replace(/, ([^,]*)$/, ' e $1'); }, T = X.testa, ms = X.pole_stretta[3];
    return '<section class="block"><h2>Il 2026 in numeri</h2><div class="tiles sei">'
      + tile('Giri in testa', n0(T[0][1]) + ' <small>su ' + n0(X.giri) + '</small>', chi(T[0][0]) + '. Poi ' + chi(T[1][0]) + ' ' + T[1][1] + ' e ' + chi(T[2][0]) + ' ' + T[2][1] + '.')
      + tile('La rimonta più grande', '+' + (X.rimonta[2] - X.rimonta[3]) + ' <small>posti</small>', chi(X.rimonta[1]) + ', ' + dove(X.rimonta[0]) + ': da ' + X.rimonta[2] + '° a ' + X.rimonta[3] + '°. La vittoria da più indietro: ' + chi(X.da_dietro[1]) + ', ' + dove(X.da_dietro[0]) + ', partito ' + X.da_dietro[2] + '°.')
      + tile('L\'arrivo più stretto', n1(X.stretto[3]) + ' <small>s</small>', chi(X.stretto[1]) + ' su ' + chi(X.stretto[2]) + ', ' + dove(X.stretto[0]) + '. Il più largo: ' + n1(X.largo[3]) + ' secondi, ' + chi(X.largo[1]) + ', ' + dove(X.largo[0]) + '.')
      + tile('La pole più stretta', ms + ' <small>millesimi</small>', chi(X.pole_stretta[1]) + ' su ' + chi(X.pole_stretta[2]) + ', ' + dove(X.pole_stretta[0], 'confronto') + '. La più larga: ' + n0(X.pole_larga[3]) + ', ' + chi(X.pole_larga[1]) + ', ' + dove(X.pole_larga[0], 'confronto') + '.')
      + tile('Più sorpassi', n0(X.piu_sorpassi[1]), dove(X.piu_sorpassi[0]) + '. Meno di tutti: ' + X.meno_sorpassi[1] + ', ' + dove(X.meno_sorpassi[0]) + '. Media: ' + n0(IND.sorpassi) + '.')
      + tile('Più cambi in testa', String(X.cambi[1]), dove(X.cambi[0]) + ', contati sul traguardo. Nessuno: ' + lista(X.senza_cambi) + '.')
      + tile('La velocità più alta', n0(X.punta[2]) + ' <small>km/h</small>', chi(X.punta[1]) + ', in gara, ' + dove(X.punta[0], 'circuito') + '.')
      + tile('Il giro più veloce', n0(X.media[2]) + ' <small>km/h di media</small>', 'La pole di ' + chi(X.media[1]) + ', ' + dove(X.media[0], 'circuito') + '.')
      + tile('Più giri veloci in gara', X.veloci[0][1] + ' <small>su ' + IND.gare.length + '</small>', chi(X.veloci[0][0]) + '. Poi ' + chi(X.veloci[1][0]) + ' ' + X.veloci[1][1] + ' e ' + chi(X.veloci[2][0]) + ' ' + X.veloci[2][1] + '. In ' + X.veloci_vince + ' gare l\'ha fatto chi ha vinto.')
      + tile('Più giri con la safety car', X.sc[1] + ' <small>su ' + X.sc[2] + '</small>', dove(X.sc[0]) + ', anche virtuale. Mai uscita: ' + lista(X.senza_sc) + '.')
      + (F ? tile('Lo stint più lungo', F.stint.HARD[2] + ' <small>giri su ' + F.stint.HARD[3] + '</small>', chi(F.stint.HARD[1]) + ' con la dura, ' + dove(F.stint.HARD[0]) + '. Con la morbida ' + F.stint.SOFT[2] + ', ' + chi(F.stint.SOFT[1]) + ', ' + dove(F.stint.SOFT[0]) + '.')
        + tile('Il primo giro migliore', F.via[2] + '° → ' + F.via[3] + '°', chi(F.via[1]) + ', ' + dove(F.via[0]) + '.')
        + tile('Giri completati', n0(F.giri[0][1]) + ' <small>su ' + n0(X.giri) + '</small>', chi(F.giri[0][0]) + '. Poi ' + chi(F.giri[1][0]) + ' ' + n0(F.giri[1][1]) + '.')
        + tile('Gare di fila a punti', String(F.fila[0][1]), chi(F.fila[0][0]) + '. Poi ' + chi(F.fila[1][0]) + ' ' + F.fila[1][1] + '.')
        + tile('L\'asfalto più caldo', F.asfalto[0][1] + ' <small>°C</small>', dove(F.asfalto[0][0]) + '. Il più freddo: ' + F.asfalto[1][1] + ', ' + dove(F.asfalto[1][0]) + '.') : '') + '</div></section>';
  }
  function unDecimo() {                                    // quanto erano vicine le macchine nel Q1, anno per anno
    var X = IND.decimo, A = Object.keys(X), u = A[A.length - 1], p = A[A.length - 2], mx = Math.max.apply(null, A.map(function (a) { return X[a][0]; }));
    return '<section class="block"><h2>Quanto vale un decimo</h2><p class="lead">Chi nel Q1 del ' + u + ' fosse andato un decimo più forte avrebbe guadagnato in media ' + n1(X[u][0]) + ' posti. Nel ' + p + ' erano ' + n1(X[p][0]) + '.</p><div class="mezza"><div class="bl">'
      + A.map(function (a) { return '<div class="row"><span class="lab">' + a + '</span><span class="trk"><span class="f r" style="left:0;width:' + X[a][0] / mx * 100 + '%;' + (a === u ? '' : 'background:var(--muted)') + '"></span></span><span class="val">' + n1(X[a][0]) + '</span></div>'; }).join('')
      + '</div></div><p class="note">Quante macchine stanno, in media, nel decimo davanti a ogni pilota. Solo qualifiche asciutte: ' + X[u][1] + ' nel ' + u + '. Più il numero è basso, più le macchine sono lontane una dall\'altra.</p></section>';
  }
  function mediana(v) { v = v.slice().sort(function (a, b) { return a - b; }); var m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
  var LIMITI = [['Motore', 4], ['Turbo', 4], ['Scarichi', 4], ['MGU-K', 3], ['Batteria', 3], ['Centralina', 3]];       // per stagione 2026 (B8.2.2)
  function motoriUsati() {                                 // elementi della power unit prima dell'ultima gara, dai documenti FIA
    var L = Object.keys(IND.pu).filter(function (p) { return IND.piloti[p] && IND.piloti[p][3] >= 5; }).sort(function (a, b) { return IND.pu[b][0] - IND.pu[a][0] || IND.pu[b].reduce(som) - IND.pu[a].reduce(som); });
    var fuori = L.filter(function (p) { return LIMITI.some(function (z, i) { return IND.pu[p][i] > z[1]; }); }).length;
    return '<section class="block"><h2>Quanti motori hanno usato</h2><p class="lead">Ogni pilota ha un numero massimo di pezzi della power unit per stagione. Chi lo supera parte più indietro: nel 2026 è successo a ' + fuori + ' piloti su ' + L.length + '.</p><div class="tbl"><table class="t"><thead><tr><th>Pilota</th>'
      + LIMITI.map(function (z) { return '<th class="num">' + z[0] + '<br><small>max ' + z[1] + '</small></th>'; }).join('') + '</tr></thead><tbody>'
      + L.map(function (p) { return '<tr><td class="pil">' + sw(IND.piloti[p][0]) + esc(nm(p)) + '</td>' + LIMITI.map(function (z, i) { var n = IND.pu[p][i]; return '<td class="num' + (n > z[1] ? ' su' : '') + '">' + n + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody></table></div><p class="note">In evidenza i pezzi oltre il limite. Il conto è quello della FIA alla vigilia di Abu Dhabi, per macchina: chi ha cambiato sedile durante l\'anno eredita i pezzi di quella macchina. Batteria e MGU-K sono contati a parte dal motore termico.</p></section>';
  }
  function gruppo(t) { return '<p class="gruppo">' + t + '</p>'; }
  function barrette(R, mx) {                               // [etichetta, [pezzi della barra], testo]; dal secondo pezzo in poi più chiaro
    return '<div class="bl">' + R.map(function (r) { var da = 0; return '<div class="row"><span class="lab">' + r[0] + '</span><span class="trk">' + r[1].map(function (v, i) { var s = '<span class="f' + (i === r[1].length - 1 ? ' r' : '') + (i ? ' dim' : '') + '" style="left:' + da / mx * 100 + '%;width:calc(' + v / mx * 100 + '% - 1px)"></span>'; da += v; return s; }).join('') + '</span><span class="val">' + r[2] + '</span></div>'; }).join('') + '</div>';
  }
  function pilota(p) { return sw((IND.piloti[p] || [])[0]) + esc(nm(p)); }
  function giroPerfetto() {
    var X = IND.fatti.perfetto, Y = X.piloti, P = Object.keys(Y).filter(function (p) { return Y[p][1] >= 10; }).sort(function (a, b) { return Y[a][0] - Y[b][0]; });
    return '<section class="block"><h2>Il giro perfetto</h2><p class="lead">Se in Q3 ognuno avesse messo insieme i suoi tre settori migliori, la pole sarebbe cambiata ' + X.pole.length + ' volte su ' + X.gare + '.</p>'
      + guida(['Un giro ha tre settori, e quasi nessuno li fa tutti e tre al meglio nello stesso giro.', 'Il giro perfetto è la somma dei tre settori migliori di un pilota, presi dai suoi giri finiti dello stesso turno.', 'La barra dice quanti millesimi ha lasciato lì in media: meno è, meglio è. Chi fa più giri ha più settori fra cui scegliere, e un po\' ci rimette.', 'È un limite teorico: la batteria spesa in un settore manca in quello dopo.'], esc(gp(IND.gare[X.pole[0][0] - 1].gp)) + ': ' + esc(nm(X.pole[0][2])) + ' ha chiuso ' + X.pole[0][3] + '°. Coi suoi tre settori migliori avrebbe battuto anche il giro perfetto di ' + esc(nm(X.pole[0][1])) + '.')
      + '<div class="due"><div class="tbl"><table class="t"><thead><tr><th>Gara</th><th>In pole</th><th>Col giro perfetto</th></tr></thead><tbody>'
      + X.pole.map(function (z) { return '<tr><td><a href="#telemetria/confronto/' + z[0] + '">' + esc(gp(IND.gare[z[0] - 1].gp)) + '</a></td><td class="pil">' + pilota(z[1]) + '</td><td class="pil">' + pilota(z[2]) + ' <small class="note">era ' + z[3] + '°</small></td></tr>'; }).join('')
      + '</tbody></table></div><div class="col"><p class="tit">Millesimi lasciati in media</p>' + barrette(P.map(function (p) { return [pilota(p), [Y[p][0]], n0(Y[p][0])]; }), Y[P[P.length - 1]][0]) + '</div></div>'
      + '<p class="note">Solo qualifiche asciutte, e per la media solo i turni con almeno due giri finiti. Dal 2018 al 2025 la pole sarebbe cambiata ' + X.prima[0] + ' volte su ' + X.prima[1] + '. I settori del 2026 sono controllati sui documenti della FIA.</p></section>';
  }
  function nelTraffico() {
    var X = IND.fatti.traffico, Y = X.piloti, due = function (p) { return Y[p][0] + Y[p][1]; }, P = Object.keys(Y).filter(function (p) { return Y[p][2] >= 300; }).sort(function (a, b) { return due(b) - due(a); }), u = P[P.length - 1];
    var G = Object.keys(X.gare).sort(function (a, b) { return X.gare[b] - X.gare[a]; }), dove = function (r) { return '<a href="#telemetria/gara/' + r + '">' + esc(gp(IND.gare[r - 1].gp)) + '</a>'; };
    return '<section class="block"><h2>Chi corre nel traffico</h2><p class="lead">' + esc(nm(P[0])) + ' ha cominciato ' + due(P[0]) + ' giri su cento a meno di due secondi da un\'altra macchina. ' + esc(nm(u)) + ' ' + due(u) + '.</p>'
      + guida(['La parte scura sono i giri cominciati a meno di un secondo dalla macchina davanti, quella chiara fra uno e due.', 'È dove si perde tempo: quanto, lo dice il grafico «Quanto costa stare dietro».', 'Conta qualunque macchina davanti in pista, anche una da doppiare.'])
      + '<div class="key"><span><i></i>meno di 1 secondo</span><span><i style="background:var(--range)"></i>da 1 a 2 secondi</span></div><div class="mezza">' + barrette(P.map(function (p) { return [pilota(p), [Y[p][0], Y[p][1]], due(p)]; }), due(P[0])) + '</div>'
      + '<p class="note">Giri normali di ' + G.length + ' gare asciutte: niente safety car, soste e primi tre giri. La gara più compatta è ' + dove(G[0]) + ', ' + X.gare[G[0]] + ' giri su cento sotto i due secondi. La più sgranata è ' + dove(G[G.length - 1]) + ', ' + X.gare[G[G.length - 1]] + '.</p></section>';
  }
  function persiCoiRitiri(p) { return IND.fatti.ritiri.filter(function (z) { return z[1] === p; }).reduce(function (a, z) { return a + z[6]; }, 0); }
  function costoRitiri() {
    var L = IND.fatti.ritiri, P = L.map(function (z) { return z[1]; }).filter(function (p, i, v) { return v.indexOf(p) === i; }).sort(function (a, b) { return persiCoiRitiri(b) - persiCoiRitiri(a); });
    return '<section class="block"><h2>Quanti punti sono costati i ritiri</h2><p class="lead">' + P.slice(0, 3).map(function (p, i) { return esc(nm(p)) + (i ? ' ' : ' ne ha lasciati ') + persiCoiRitiri(p); }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '.</p>'
      + guida(['Contiamo i punti del posto in cui era il pilota all\'ultimo passaggio sul traguardo.', 'Chi si è fermato al primo giro, o non è partito, conta per la casella in griglia.', 'Non è una previsione: nessuno sa come sarebbe finita. Dice quanto valeva il posto perso.'])
      + '<div class="mezza">' + barrette(P.map(function (p) { return [pilota(p), [persiCoiRitiri(p)], persiCoiRitiri(p)]; }), persiCoiRitiri(P[0])) + '</div><details style="min-width:0"><summary>Vedi ogni ritiro dalla zona punti</summary><div class="tbl"><table class="t"><thead><tr><th>Gara</th><th>Pilota</th><th>Perché</th><th class="num hide-s">Giro</th><th class="num">Era</th><th class="num">Punti</th></tr></thead><tbody>'
      + L.map(function (z) { return '<tr><td><a href="#telemetria/gara/' + z[0] + '">' + esc(gp(IND.gare[z[0] - 1].gp)) + '</a></td><td class="pil">' + pilota(z[1]) + '</td><td>' + mag(z[2]) + '</td><td class="num hide-s">' + z[3] + ' su ' + z[4] + '</td><td class="num">' + z[5] + '°</td><td class="num">' + z[6] + '</td></tr>'; }).join('') + '</tbody></table></div></details></section>';
  }
  function som(a, b) { return a + b; }
  function usciti() {
    var L = Object.keys(IND.fuori).filter(function (p) { return IND.piloti[p] && IND.piloti[p][3] >= 5; }).map(function (p) { return { p: p, v: IND.fuori[p], n: IND.fuori[p].reduce(som) }; }).sort(function (a, b) { return b.n - a.n; }), mx = L[0].n;
    return '<table class="t"><thead><tr><th>Pilota</th><th class="num">Totale</th><th class="num">Prove</th><th class="num">Qualifica</th><th class="num">Gara</th></tr></thead><tbody>'
      + L.map(function (z) { return '<tr><td class="pil">' + sw(IND.piloti[z.p][0]) + esc(nm(z.p)) + '</td><td class="num cb"><span style="width:' + z.n / mx * 100 + '%"></span><b>' + z.n + '</b></td>' + z.v.map(function (n) { return '<td class="num">' + n + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function penalita() {                                    // dai documenti FIA; i posti persi dal distacco sul traguardo
    var Z = IND.pene, P = Object.keys(Z.piloti).sort(function (a, b) { var x = Z.piloti[a], y = Z.piloti[b]; return y[0] - x[0] || y[1] - x[1]; });
    var barra = function (n, mx) { return '<td class="num cb"><span style="width:' + n / mx * 100 + '%"></span><b>' + n + '</b></td>'; }, mag = function (t) { return esc(t.charAt(0).toUpperCase() + t.slice(1)); };
    var r = function (g) { return IND.gare.filter(function (x) { return x.gp === g || x.gp === { 'Bahrain Grand Prix': 'Malaysian Grand Prix' }[g]; })[0]; }, A = Z.altre;
    var L = Z.arrivi.slice().sort(function (a, b) { return r(a[0]).r - r(b[0]).r || b[1] - a[1] || a[4] - b[4]; });
    return '<section class="block"><h2>Le penalità in gara</h2><p class="lead">Fra gare e sprint i commissari ne hanno date ' + Z.quante + '. In ' + L.length + ' casi il pilota è finito in classifica più indietro di come aveva tagliato il traguardo.</p><div class="due"><div class="tbl"><table class="t"><thead><tr><th>Per cosa</th><th class="num">Quante</th></tr></thead><tbody>'
      + Z.motivi.map(function (m) { return '<tr><td>' + mag(m[0]) + '</td>' + barra(m[1], Z.motivi[0][1]) + '</tr>'; }).join('') + '</tbody></table></div><div class="tbl"><table class="t"><thead><tr><th>Pilota</th><th class="num">Penalità</th><th class="num">Posti persi</th><th class="num">Punti persi</th></tr></thead><tbody>'
      + P.map(function (p) { var z = Z.piloti[p]; return '<tr><td class="pil">' + sw(IND.piloti[p][0]) + esc(nm(p)) + '</td>' + barra(z[0], Z.piloti[P[0]][0]) + '<td class="num">' + (z[1] || '–') + '</td><td class="num">' + (z[2] || '–') + '</td></tr>'; }).join('')
      + '</tbody></table></div></div><h3 style="margin-top:28px">Quando hanno cambiato l\'arrivo</h3><div class="tbl"><table class="t"><thead><tr><th>Gara</th><th>Pilota</th><th>Per cosa</th><th class="num">Posizione</th></tr></thead><tbody>'
      + L.map(function (x) { return '<tr><td><a href="#telemetria/gara/' + r(x[0]).r + '">' + esc(gp(r(x[0]).gp)) + '</a>' + (x[1] ? ', sprint' : '') + '</td><td class="pil">' + sw(IND.piloti[x[2]][0]) + esc(nm(x[2])) + '</td><td>' + mag(x[3]) + '</td><td class="num" style="white-space:nowrap">' + x[4] + '° → <b>' + x[5] + '°</b></td></tr>'; }).join('')
      + '</tbody></table></div><p class="note">Dalle decisioni dei commissari pubblicate dalla FIA, confrontate coi messaggi della direzione gara. I posti persi sono quelli presi da chi è arrivato dietro entro i secondi della penalità; il tempo perso scontandola a una sosta qui non si vede. Fuori dalla gara: ' + A.griglia + ' arretramenti in griglia e ' + A.box + ' partenze dalla pit lane, quasi tutti per il motore o per lavori non permessi sulla macchina, ' + A.reprimenda + ' reprimende e ' + A.multa + ' multe per ' + n0(Z.multe / 1000) + ' mila euro, comprese le parti sospese.</p></section>';
  }
  function aiBox() {
    var B = IND.box, S = Object.keys(B), n = S.reduce(function (a, s) { return a + B[s][3]; }, 0), L = S.slice().sort(function (a, b) { return B[b][4] - B[a][4]; });
    return '<section class="block"><h2>Chi è più veloce ai box</h2><p class="lead">' + (function () { var K = S.slice().sort(function (a, b) { return B[a][0] - B[b][0]; }), u = K[K.length - 1]; return 'A ogni sosta la ' + esc(sq(K[0])) + ' guadagna ' + n2(-B[K[0]][0]) + ' secondi sulla sosta di mezzo. La ' + esc(sq(u)) + ' ne perde ' + n2(B[u][0]) + '.'; })() + '</p>' + guida(['Il numero dice i secondi guadagnati o persi a ogni sosta, rispetto alla sosta mediana della stessa gara.', 'A destra chi è più veloce, a sinistra chi è più lento. La barretta è il margine d\'errore.', 'Il tempo va dall\'ingresso all\'uscita della pit lane, quindi dentro ci sono anche ali da cambiare e penalità scontate.']) + chiave('più veloce', 'più lenta') + '<div class="mezza"><div class="chart" id="t-box"></div></div>'
      + '<p class="note">' + n + ' soste, tempi ufficiali della FIA. Le soste lente, almeno 3 secondi più lunghe di quella mediana, sono ' + B[L[0]][4] + ' su cento per ' + L.filter(function (k) { return B[k][4] === B[L[0]][4]; }).map(function (k) { return esc(sq(k)); }).join(', ') + ' e ' + B[L[L.length - 1]][4] + ' per ' + esc(sq(L[L.length - 1])) + '. La velocità ai box si ripete da una stagione all\'altra; per le soste lente non si vede: <a href="#studi/box">lo studio</a>.</p></section>';
  }
  function totali() { return Object.keys(IND.pezzi).map(function (s) { return { s: s, v: IND.pezzi[s], n: IND.pezzi[s].reduce(function (a, b) { return a + (b || 0); }, 0) }; }).sort(function (a, b) { return b.n - a.n; }); }
  function frasePezzi() {                                  // le voci dichiarate alla FIA
    var T = totali(), u = T[T.length - 1], g = IND.gare.map(function (x, i) { return { gp: x.gp, n: T.reduce(function (a, z) { return a + (z.v[i] || 0); }, 0) }; }).sort(function (a, b) { return b.n - a.n; });
    return 'Prima di ogni gara le squadre dichiarano alla FIA i pezzi nuovi. Nel 2026 sono ' + n0(T.reduce(function (a, z) { return a + z.n; }, 0)) + ': ' + T[0].n + ' della ' + esc(sq(T[0].s)) + ', ' + u.n + ' della ' + esc(sq(u.s)) + '. Le gare con più novità: ' + esc(gp(g[0].gp)) + ' (' + g[0].n + ') e ' + esc(gp(g[1].gp)) + ' (' + g[1].n + ').';
  }
  function pezzi(el) {
    var T = totali(), G = IND.gare, W = Math.max(300, el.clientWidth), l = W < 520 ? 104 : 128, c = (W - l - 34) / G.length, h = Math.max(20, Math.min(28, c)), H = T.length * h + 22, s = '';
    var mx = Math.max.apply(null, T.map(function (z) { return Math.max.apply(null, z.v); }));
    T.forEach(function (z, i) {
      s += '<text class="nome" x="0" y="' + (i * h + h / 2 + 5) + '">' + esc(sq(z.s)) + '</text><text class="pt" x="' + W + '" y="' + (i * h + h / 2 + 5) + '" text-anchor="end">' + z.n + '</text>';
      z.v.forEach(function (n, k) {
        s += '<rect class="' + (n ? 'q1' : 'q0') + '" opacity="' + (n ? 0.22 + 0.78 * n / mx : 0.25).toFixed(2) + '" x="' + (l + k * c).toFixed(1) + '" y="' + (i * h + 1) + '" width="' + (c - 2).toFixed(1) + '" height="' + (h - 2) + '" rx="2"><title>' + esc(sq(z.s)) + ', ' + esc(gp(G[k].gp)) + ': ' + (n == null ? 'scheda non letta' : n === 1 ? '1 pezzo' : n + ' pezzi') + '</title></rect>';
      });
    });
    s += '<g class="ax">' + G.map(function (g, k) { return g.r === 1 || g.r % 5 === 0 || g.r === G.length ? '<text x="' + (l + k * c + c / 2 - 1).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle">' + g.r + '</text>' : ''; }).join('') + '</g>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Pezzi nuovi dichiarati alla FIA da ogni squadra, gara per gara. ' + T.map(function (z) { return esc(sq(z.s)) + ' ' + z.n; }).join(', ') + '">' + s + '</svg>';
  }
  function stagione(el) {
    var P0 = Object.keys(IND.piloti).filter(function (p) { return IND.piloti[p][3] >= 5; }).map(function (p) { var z = IND.piloti[p]; return { p: p, sq: z[0], su: z[1] / z[3], giu: z[2] / z[3] }; }).sort(function (a, b) { return (b.su - b.giu) - (a.su - a.giu); });
    var mx = Math.max.apply(null, P0.map(function (z) { return Math.max(z.su, z.giu); }));
    el.innerHTML = (IND.numeri ? inNumeri() : '') + gruppo('La qualifica')
      + '<section class="block"><h2>Compagni di squadra</h2><p class="lead">Stessa macchina, due piloti: chi è più veloce in qualifica? ' + duelli() + '</p>' + guida(['Ogni pallino grigio è una qualifica. A sinistra della riga in mezzo era più veloce il pilota di sinistra, a destra quello di destra.', 'Più il pallino è lontano dalla riga, più grande era il distacco: l\'1% sono circa 8 decimi al giro.', 'Il segno colorato è la mediana, cioè il distacco tipico.', 'I numeri grandi contano le qualifiche davanti al compagno, quelli piccoli le gare.']) + '<div class="chart" id="t-comp2"></div><p class="note">Il distacco è quello dell\'ultimo turno corso da tutti e due. In gara si contano solo quelle finite da entrambi.</p></section>'
      + (IND.fatti ? giroPerfetto() : '') + (IND.decimo ? unDecimo() : '') + contro25() + gruppo('La gara')
      + '<section class="block"><h2>Le piste del 2026</h2><p class="lead">Tocca il titolo di una colonna per metterle in ordine, o una pista per aprirla.</p>' + guida(['<b>Gas pieno</b>: la parte del giro col pedale a fondo.', '<b>Safety car</b>: quanto è probabile che esca, anche virtuale.', '<b>Una sosta</b>: i secondi che si perdono a fermarsi una volta.', '<b>Contro 2025</b>: di quanto la pole del 2026 è più lenta.', '<b>Un decimo in Q1</b>: i posti che avrebbe guadagnato chi fosse andato un decimo più forte.', 'La barra grigia dietro al numero serve a confrontare le piste a colpo d\'occhio.']) + '<div class="tbl" id="t-piste"></div></section>'
      + (IND.studi && IND.studi.scia ? '<section class="block"><h2>Quanto costa stare dietro</h2><p class="lead">' + fraseScia() + '</p>' + guida(['Ogni coppia di colonne è una distanza dalla macchina davanti, quando il giro comincia.', 'Più la colonna è alta, più tempo si perde al giro rispetto a chi ha la pista libera.', 'La riga verticale è il margine d\'errore: se arriva a zero, la perdita può essere un caso.']) + '<div class="key"><span><i></i>2026</span><span><i class="g"></i>2022-25</span></div><div class="chart" id="t-scia"></div><p class="note">Dentro ci sono due cose: l\'aria sporca e il tappo di una macchina più lenta davanti.</p></section>' : '')
      + (IND.fatti ? nelTraffico() : '')
      + '<section class="block"><h2>Chi sorpassa e chi viene sorpassato</h2><p class="lead">' + esc(nm(P0[0].p)) + ' ha il saldo migliore: ' + n1(P0[0].su) + ' sorpassi fatti a gara, ' + n1(P0[0].giu) + ' subiti.</p><div class="key"><span><i></i>fatti a gara</span><span><i class="b"></i>subiti a gara</span></div><div class="bl">'
      + P0.map(function (z) { return '<div class="row"><span class="lab">' + sw(z.sq) + esc(nm(z.p)) + '</span><span class="trk"><span class="mid"></span><span class="f l b" style="right:50%;width:' + z.giu / mx * 50 + '%"></span><span class="f r" style="left:50%;width:' + z.su / mx * 50 + '%"></span></span><span class="val">' + n1(z.giu) + ' · <b>' + n1(z.su) + '</b></span></div>'; }).join('')
      + '</div><p class="note">In ordine di differenza fra fatti e subiti. Racconta le rimonte più che la bravura: chi parte indietro con una macchina veloce sorpassa molto. I sorpassi vengono dai rilevamenti sul giro: controllati con le posizioni sul traguardo, tornano 92 volte su 100.</p></section>'
      + (IND.box ? aiBox() : '') + (IND.fatti ? costoRitiri() : '') + gruppo('Le squadre e le regole')
      + (IND.pezzi ? '<section class="block"><h2>Chi porta più pezzi nuovi</h2><p class="lead">' + frasePezzi() + '</p><div class="chart" id="t-pezzi"></div><p class="note">Una colonna per gara, più acceso il colore più sono i pezzi, a destra il totale. Si contano le voci della scheda che ogni squadra consegna alla FIA: un fondo nuovo può valerne quattro. Portarne tanti non vuol dire andare più forte: nel nostro studio di settembre un pezzo nuovo non anticipava un salto di passo.</p></section>' : '')
      + (IND.pu ? motoriUsati() : '') + (IND.fuori ? '<section class="block"><h2>Chi esce più spesso di pista</h2><p class="lead">Giri cancellati dalla FIA nel 2026 per aver superato i limiti della pista.</p><div class="tbl" id="t-fuori">' + usciti() + '</div></section>' : '')
      + (IND.pene ? penalita() : '');
    if ($('t-scia')) scia($('t-scia'));
    if ($('t-pezzi')) pezzi($('t-pezzi'));
    if ($('t-box')) pallini($('t-box'), Object.keys(IND.box).sort(function (a, b) { return IND.box[a][0] - IND.box[b][0]; }).map(function (k) { var z = IND.box[k]; return { nome: sq(k), v: [-z[0], -z[2], -z[1]] }; }), n2, ['più lenta', 'più veloce'], true);
    var c = $('t-comp2'), W = Math.max(300, c.clientWidth), str = W < 620, m = str ? 86 : 190, R = 46, lim = 1.2, x = function (v) { return m + (Math.max(-lim, Math.min(lim, v)) + lim) / (2 * lim) * (W - 2 * m); };
    var s = '<g class="grid">' + [-1, -0.5, 0, 0.5, 1].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="4" y2="' + (IND.compagni.length * R) + '"' + (v ? '' : ' class="zero"') + '/>'; }).join('') + '</g>';
    IND.compagni.forEach(function (z, i) {
      var y = i * R + 22, md = mediana(z.gap.map(function (g) { return g[1]; }));
      s += '<text class="nome" x="0" y="' + y + '">' + esc(str ? z.a : nm(z.a)) + '</text><text class="nome" x="' + W + '" y="' + y + '" text-anchor="end">' + esc(str ? z.b : nm(z.b)) + '</text>'
        + '<text class="sub" x="0" y="' + (y + 15) + '">' + (str ? '' : esc(sq(z.sq)) + ', ') + 'gara ' + z.g[0] + '</text><text class="sub" x="' + W + '" y="' + (y + 15) + '" text-anchor="end">gara ' + z.g[1] + '</text>'
        + '<text class="pt" x="' + (m - 12) + '" y="' + (y + 6) + '" text-anchor="end">' + z.q[0] + '</text><text class="pt" x="' + (W - m + 12) + '" y="' + (y + 6) + '">' + z.q[1] + '</text>'
        + z.gap.map(function (g) { return '<circle class="pu" cx="' + x(g[1]).toFixed(1) + '" cy="' + y + '" r="4"><title>' + esc(gp(IND.gare[g[0] - 1].gp)) + ': ' + esc(nm(g[1] < 0 ? z.a : z.b)) + ' davanti dello ' + n2(Math.abs(g[1])) + '%</title></circle>'; }).join('')
        + '<rect class="' + (md < 0 ? 'q1' : 'q2') + '" x="' + (x(md) - 2.5) + '" y="' + (y - 12) + '" width="5" height="24" rx="2"><title>Mediana ' + n2(Math.abs(md)) + '% per ' + esc(nm(md < 0 ? z.a : z.b)) + '</title></rect>';
    });
    c.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (IND.compagni.length * R + 40) + '" height="' + (IND.compagni.length * R + 40) + '" role="img" aria-label="Distacco in qualifica fra compagni di squadra">' + s + '<g class="ax">' + [-1, 0, 1].map(function (v) { return '<text x="' + x(v) + '" y="' + (IND.compagni.length * R + 16) + '" text-anchor="middle">' + (v ? '1%' : 'pari') + '</text>'; }).join('') + '<text class="verso" x="' + m + '" y="' + (IND.compagni.length * R + 34) + '">← più veloce lui</text><text class="verso" x="' + (W - m) + '" y="' + (IND.compagni.length * R + 34) + '" text-anchor="end">più veloce lui →</text></g></svg>';
    var COL = [['r', 'Pista'], ['pieno', 'Gas pieno'], ['sc', 'Safety car'], ['pit', 'Una sosta'], ['sorp', 'Sorpassi'], ['d25', 'Contro 2025'], ['dec', 'Un decimo in Q1'], ['casella', 'Vincitore 2026']];
    var val = function (g, k) { return k === 'sc' ? g.sc[0] : g[k]; };
    var tab = function () {
      var L = IND.gare.slice().sort(function (a, b) { return st.ord === 'r' ? a.r - b.r : (val(b, st.ord) || 0) - (val(a, st.ord) || 0); });
      var cella = function (g, k, t, max) { return '<td class="num cb"><span style="width:' + Math.max(0, val(g, k) || 0) / max * 100 + '%"></span><b>' + t + '</b></td>'; };
      $('t-piste').innerHTML = '<table class="t"><thead><tr>' + COL.map(function (k) { return '<th' + (k[0] === 'r' || k[0] === 'casella' ? '' : ' class="num"') + ' aria-sort="' + (st.ord === k[0] ? (k[0] === 'r' ? 'ascending' : 'descending') : 'none') + '"><button type="button" class="ord" data-k="' + k[0] + '">' + k[1] + '</button></th>'; }).join('') + '</tr></thead><tbody>'
        + L.map(function (g) { return '<tr><td><a href="#telemetria/circuito/' + g.r + '">' + esc(gp(g.gp)) + '</a></td>' + cella(g, 'pieno', g.pieno == null ? 'bagnato' : n0(100 * g.pieno) + '%', 1) + cella(g, 'sc', n0(100 * g.sc[0]) + '%', 1) + cella(g, 'pit', g.pit ? n1(g.pit) + ' s' : '–', 35) + cella(g, 'sorp', n0(g.sorp), 260) + cella(g, 'd25', g.p25 ? segno(g.d25, n1) + ' s' : '–', 5) + cella(g, 'dec', g.dec == null ? '–' : n1(g.dec) + (g.dec === 1 ? ' posto' : ' posti'), 2) + '<td>' + esc(nm(g.primo)) + ', ' + (g.casella ? g.casella + '°' : 'dai box') + '</td></tr>'; }).join('') + '</tbody></table>';
    };
    tab();
    $('t-piste').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.ord = ev.target.dataset.k; tab(); } });
  }

  /* ── Piloti: i fatti di ognuno, dai registri ufficiali ──────────────────── */
  function conti() {                                       // i numeri della stagione di chi ha corso almeno cinque gare, in ordine di campionato
    var media = function (v) { return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; };
    return Object.keys(IND.schede).filter(function (p) { return IND.schede[p].gare.length >= 5; }).map(function (p) {
      var S = IND.schede[p], G = S.gare, F = IND.piloti[p], L = (IND.studi.piloti || {})[p], Z = (IND.pene || { piloti: {} }).piloti[p] || [0, 0];
      var fin = G.filter(function (g) { return !g[4]; }), q = G.filter(function (g) { return g[1]; }).map(function (g) { return g[1]; }), conta = function (v, k, m) { return v.filter(function (g) { return g[k] <= m; }).length; };
      return { p: p, sq: F[0], posto: S.posto, punti: S.punti, n: G.length, fin: fin.length, ko: [1, 2, 3].map(function (k) { return G.filter(function (g) { return g[4] === k; }).length; }), partenze: S.via ? S.via[1] : 0,
        vinte: conta(fin, 3, 1), podi: conta(fin, 3, 3), punto: conta(fin, 3, 10), pole: conta(G.filter(function (g) { return g[1]; }), 1, 1), q3: conta(G.filter(function (g) { return g[1]; }), 1, 10), nq: q.length,
        q: media(q), arrivo: media(fin.map(function (g) { return g[3]; })), recupero: media(fin.filter(function (g) { return g[2]; }).map(function (g) { return g[2] - g[3]; })), via: S.via && S.via[0],
        su: F[1] / F[3], giu: F[2] / F[3], fatti: F[1], subiti: F[2], livello: L ? L[0] : null, pene: Z[0], persi: Z[1], lascia: IND.fatti && (IND.fatti.perfetto.piloti[p] || [0, 0])[1] >= 10 ? IND.fatti.perfetto.piloti[p][0] : null, ritiri: IND.fatti ? persiCoiRitiri(p) : null };
    }).sort(function (a, b) { return a.posto - b.posto; });
  }
  var RIGHE = [                                            // chiave, titolo, come si scrive, 1 se di più è meglio
    ['q', 'Posizione media in qualifica', n1, 0], ['livello', 'Velocità in qualifica a parità di macchina, millesimi', function (v) { return segno(v, n0); }, 1], ['arrivo', 'Arrivo medio, quando finisce', n1, 0],
    ['recupero', 'Posti guadagnati dal via al traguardo', function (v) { return segno(v, n1); }, 1], ['via', 'Posti guadagnati al primo giro', function (v) { return segno(v, n1); }, 1],
    ['su', 'Sorpassi fatti a gara', n1, 1], ['giu', 'Sorpassi subiti a gara', n1, 0], ['persi', 'Posti persi per le penalità', n0, 0], ['lascia', 'Millesimi lasciati in qualifica', n0, 0], ['ritiri', 'Punti persi coi ritiri', n0, 0]];
  function strisce(el, T, A, B) {                          // una riga per misura: tutti i piloti, e i due scelti; a destra è meglio
    var W = Math.max(300, el.clientWidth), str = W < 700, l = str ? 8 : 318, r = str ? 8 : 172, h = str ? 70 : 38, s = '';
    RIGHE.forEach(function (R, i) {
      var k = R[0], V = T.filter(function (z) { return z[k] != null; }), v = V.map(function (z) { return z[k]; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), y = i * h + (str ? 34 : h / 2);
      var x = function (z) { return l + 8 + (R[3] ? z[k] - lo : hi - z[k]) / (hi - lo || 1) * (W - l - r - 16); };
      var testo = function (z) { var m = V.filter(function (q) { return R[3] ? q[k] > z[k] : q[k] < z[k]; }).length + 1; return R[2](z[k]) + ' <tspan class="sub">' + m + '°</tspan>'; };
      s += '<text class="nome" x="0" y="' + (str ? y - 16 : y + 4) + '">' + R[1] + '</text><line class="ln" x1="' + l + '" x2="' + (W - r) + '" y1="' + y + '" y2="' + y + '"/>'
        + V.map(function (z) { return '<circle class="pu" cx="' + x(z).toFixed(1) + '" cy="' + y + '" r="4"><title>' + esc(nm(z.p)) + ': ' + R[2](z[k]) + '</title></circle>'; }).join('')
        + [[B, 'p2'], [A, 'p1']].map(function (q) { return q[0][k] == null ? '' : '<circle class="ps ' + q[1] + '" cx="' + x(q[0]).toFixed(1) + '" cy="' + y + '" r="7"><title>' + esc(nm(q[0].p)) + ': ' + R[2](q[0][k]) + '</title></circle>'; }).join('')
        + [[A, 0, 'p1'], [B, 1, 'p2']].map(function (q) { var a = str ? 4 + q[1] * W / 2 : W - r + 22 + q[1] * 80, b = str ? y + 24 : y + 4; return '<circle class="ps ' + q[2] + '" cx="' + a + '" cy="' + (b - 4) + '" r="5"/><text class="num" x="' + (a + 9) + '" y="' + b + '">' + (q[0][k] == null ? '–' : testo(q[0])) + '</text>'; }).join('');
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + RIGHE.length * h + '" height="' + RIGHE.length * h + '" role="img" aria-label="' + esc(nm(A.p)) + ' e ' + esc(nm(B.p)) + ' contro tutti gli altri piloti">' + s + '</svg>';
  }
  function esempioP(T, A) {                                // la riga dove il pilota scelto va meglio
    var m = RIGHE.filter(function (R) { return A[R[0]] != null; }).map(function (R) { return { R: R, posto: 1 + T.filter(function (z) { return z[R[0]] != null && (R[3] ? z[R[0]] > A[R[0]] : z[R[0]] < A[R[0]]); }).length }; }).sort(function (a, b) { return a.posto - b.posto; })[0];
    return esc(nm(A.p)) + ', alla riga «' + m.R[1].toLowerCase().replace(/, .*$/, '') + '», ha ' + m.R[2](A[m.R[0]]) + ': ' + (m.posto === 1 ? 'è il migliore di tutti' : 'è ' + m.posto + '° su ' + T.length) + '.';
  }
  function garaPerGara(el, p) {                            // dalla casella in griglia all'arrivo; a destra è davanti
    var G = IND.schede[p].gare, W = Math.max(300, el.clientWidth), str = W < 560, l = str ? 92 : 128, r = str ? 92 : 116, h = 24, H = G.length * h + 22, x = function (v) { return W - r - 10 - (v - 1) / 21 * (W - l - r - 20); }, COME = ['', 'guasto', 'incidente', 'non partito'];
    var s = '<rect x="' + (x(10) - (x(9) - x(10)) / 2).toFixed(1) + '" y="0" width="' + (x(1) - x(10) + x(9) - x(10)).toFixed(1) + '" height="' + (H - 22) + '" fill="var(--track)" opacity=".55"/><g class="grid">' + [1, 10, 20].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="0" y2="' + (H - 18) + '"/>'; }).join('') + '</g>';
    G.forEach(function (g, i) {
      var y = i * h + h / 2, c = g[3] < g[2] ? 'p1' : g[3] > g[2] ? 'p2' : 'p0', gara = gp(IND.gare[g[0] - 1].gp);
      s += '<a href="#telemetria/gara/' + g[0] + '"><text class="nome" x="0" y="' + (y + 4) + '">' + esc(gara) + '</text></a>';
      if (g[2] && !g[4]) s += '<rect class="iv ' + c + '" x="' + Math.min(x(g[2]), x(g[3])) + '" y="' + (y - 1.5) + '" width="' + Math.abs(x(g[2]) - x(g[3])) + '" height="3"/>';
      if (g[2]) s += '<circle cx="' + x(g[2]) + '" cy="' + y + '" r="4.5" fill="var(--bg)" stroke="var(--muted)" stroke-width="2"><title>' + esc(gara) + ', partenza ' + g[2] + '°</title></circle>';
      if (!g[4]) s += '<circle class="ps ' + c + '" cx="' + x(g[3]) + '" cy="' + y + '" r="6"><title>' + esc(gara) + ', arrivo ' + g[3] + '°</title></circle>';
      s += '<text class="num" x="' + W + '" y="' + (y + 4) + '" text-anchor="end">' + (g[2] ? g[2] + '° → ' : '') + (g[4] ? COME[g[4]] : '<tspan style="font-weight:700">' + g[3] + '°</tspan>') + '</text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="group" aria-label="Griglia e arrivo di ' + esc(nm(p)) + ' in ogni gara">' + s + '<g class="ax">' + [20, 10, 1].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 3) + '" text-anchor="middle">' + v + '°</text>'; }).join('') + '</g></svg>';
  }
  function piloti(el) {
    var T = conti(), di = function (p) { return T.filter(function (z) { return z.p === p; })[0]; }, compagno = function (p) { var k = IND.compagni.filter(function (z) { return z.a === p || z.b === p; })[0]; return k ? k.a === p ? k.b : k.a : T[0].p === p ? T[1].p : T[0].p; };
    if (!di(st.pa)) st.pa = T[0].p;
    if (!di(st.pb) || st.pb === st.pa) st.pb = compagno(st.pa);
    var A = di(st.pa), B = di(st.pb), k = IND.compagni.filter(function (z) { return z.a === A.p && z.b === B.p || z.a === B.p && z.b === A.p; })[0], v = function (n, uno, tanti) { return n + ' ' + (n === 1 ? uno : tanti); };
    var duello = function (cosa) { return k ? ' Davanti a' + (/^A/.test(nm(B.p)) ? 'd ' : ' ') + esc(nm(B.p)) + ' ' + v(k[cosa][k.a === A.p ? 0 : 1], 'volta', 'volte') + ', dietro ' + k[cosa][k.a === A.p ? 1 : 0] + '.' : ''; };
    var ko = [[A.ko[0], 'guasto', 'guasti'], [A.ko[1], 'incidente', 'incidenti'], [A.ko[2], 'volta non partito', 'volte non partito']].filter(function (z) { return z[0]; }).map(function (z) { return v(z[0], z[1], z[2]); }).join(', ');
    el.innerHTML = '<section class="block"><div class="block-head"><div><h2>La scheda di un pilota</h2><p class="lead">La stagione 2026 in numeri, dai documenti ufficiali.</p></div><div class="scelte">' + menu('t-pa', T, A.p, 'Pilota') + '<span class="note">contro</span>' + menu('t-pb', T, B.p, 'Pilota da confrontare') + '</div></div>'
      + '<div class="tiles sei">' + tile('Campionato', A.posto + '° <small>' + v(A.punti, 'punto', 'punti') + '</small>', A.vinte ? v(A.vinte, 'vittoria', 'vittorie') + ', ' + v(A.podi, 'podio', 'podi') + '.' : A.podi ? v(A.podi, 'podio', 'podi') + ', nessuna vittoria.' : A.punto ? 'A punti ' + v(A.punto, 'volta', 'volte') + ' in ' + A.n + ' gare.' : 'Mai a punti in ' + A.n + ' gare.')
      + tile('Qualifica', n1(A.q) + ' <small>in media</small>', (A.pole ? A.pole + ' pole. ' : '') + (A.q3 ? 'Fra i primi dieci ' + v(A.q3, 'volta', 'volte') + ' su ' + A.nq : 'Mai fra i primi dieci') + '.' + duello('q'))
      + tile('Arrivo', n1(A.arrivo) + ' <small>in media, quando finisce</small>', 'Al traguardo ' + v(A.fin, 'volta', 'volte') + ' su ' + A.n + '.' + duello('g'))
      + tile('Al via', segno(A.via, n1) + ' <small>posti</small>', 'Guadagnati o persi in media al primo giro, su ' + v(A.partenze, 'partenza', 'partenze') + '.')
      + tile('Sorpassi', n0(A.fatti) + ' <small>fatti</small>', n0(A.subiti) + ' subiti, in ' + A.n + ' gare.')
      + tile('Ritiri', String(A.n - A.fin), (ko ? ko.replace(/^./, function (x) { return x.toUpperCase(); }) + (A.ritiri ? ': i posti persi valevano ' + v(A.ritiri, 'punto', 'punti') : '') + '. ' : '') + (A.pene ? v(A.pene, 'penalità', 'penalità') + ' in gara' + (A.persi ? ', ' + v(A.persi, 'posto perso', 'posti persi') : '') + '.' : 'Nessuna penalità in gara.')) + '</div></section>'
      + '<section class="block"><h2>Contro gli altri</h2><p class="lead">Un pallino per pilota, una riga per misura. Più è a destra, meglio è.</p>' + guida(['I pallini grigi sono gli altri piloti: dicono se il distacco è normale o raro.', 'Accanto a ogni riga c\'è il valore, e in piccolo il posto fra i ' + T.length + ' che hanno corso almeno cinque gare.', 'Chi parte davanti ha poco da guadagnare al via e in gara: quelle righe si leggono insieme alla prima.', '<b>Millesimi lasciati in qualifica</b>: la differenza fra il giro migliore e i tre settori migliori messi insieme. <b>Punti persi coi ritiri</b>: quanto valeva il posto che avevano. Tutti e due sono spiegati in <a href="#telemetria/stagione">Stagione</a>.'], esempioP(T, A)) + '<div class="key"><span><i></i>' + esc(nm(A.p)) + '</span><span><i class="b"></i>' + esc(nm(B.p)) + '</span><span><i class="g"></i>gli altri</span></div><div class="chart" id="t-str"></div>'
      + '<p class="note">La velocità a parità di macchina è una stima, <a href="#studi/pilota">ecco come la misuriamo</a>; il resto sono fatti.</p></section>'
      + '<section class="block"><h2>Gara per gara</h2><p class="lead">Da dove è partito ' + esc(nm(A.p)) + ' e dove è arrivato. Tocca una gara per vederla giro per giro.</p><div class="key"><span><i class="vuoto"></i>partenza</span><span><i></i>arrivo più avanti</span><span><i class="b"></i>arrivo più indietro</span><span><i class="g"></i>stesso posto</span></div><div class="chart" id="t-gpg"></div><p class="note">La fascia grigia è la zona punti. La griglia è quella vera, dopo le penalità. Al via contano solo le partenze dalla griglia, non dai box.</p></section>';
    history.replaceState(null, '', '#telemetria/piloti/' + A.p);
    strisce($('t-str'), T, A, B); garaPerGara($('t-gpg'), A.p);
    [['t-pa', 'pa'], ['t-pb', 'pb']].forEach(function (z) { $(z[0]).addEventListener('change', function (ev) { st[z[1]] = ev.target.value; if (z[1] === 'pa') st.pb = null; ridisegna(); }); });
  }

  /* ── Pagina ─────────────────────────────────────────────────────────────── */
  var DISEGNA = { batteria: batteria, confronto: confronto, gara: gara, circuito: circuito, stagione: stagione, piloti: piloti, squadre: squadreForti };
  function senzaGara() { return st.s === 'stagione' || st.s === 'piloti' || st.s === 'squadre'; }
  function salta(el) {                                     // le pagine lunghe: in cima i titoli, un tocco porta alla sezione
    var H = Array.prototype.slice.call(el.querySelectorAll('.block h2, .gruppo')), n = document.createElement('nav');
    if (H.length < 5) return;
    n.className = 'salta'; n.setAttribute('aria-label', 'In questa pagina');
    H.forEach(function (h) {
      if (h.tagName === 'P') { var g = document.createElement('b'); g.textContent = h.textContent; n.appendChild(g); return; }
      var b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; n.appendChild(b);
      b.addEventListener('click', function () { h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    });
    el.insertBefore(n, el.firstChild);
  }
  function ridisegna() {
    if (!D && !senzaGara()) return;
    GIRO = []; MAPPA = null;
    document.querySelectorAll('#t-sch [data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.s)); });
    $('t-gp').value = String(st.r); $('t-gp').hidden = senzaGara();
    var el = $('t-corpo'); el.style.opacity = '';
    try { DISEGNA[st.s](el); if (senzaGara()) salta(el); } catch (e) { el.innerHTML = '<p class="errore">Questa schermata non si è caricata: prova a ricaricare la pagina (' + esc(e.message) + ').</p>'; }
  }
  function leggi(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); }); }
  function vai(r, s) {
    if (r !== st.r) st.evid = null;
    st.r = r; st.s = DISEGNA[s] ? s : SCHERMATE[0][0];
    var url = '#telemetria/' + st.s + (senzaGara() ? '' : '/' + st.r); if (location.hash !== url) history.replaceState(null, '', url);
    if (GARE[r] || senzaGara()) { D = GARE[r]; ridisegna(); return; }
    $('t-corpo').style.opacity = '.45';
    leggi('telemetria/' + (r < 10 ? '0' : '') + r + '.json').then(function (x) {
      var V = (IND.vittoria || {})[x.gp] || {}; x.g.piloti.forEach(function (p) { if (V[p.p]) p.vi = V[p.p]; });      // studio 14: chi stava vincendo
      GARE[r] = x; if (st.r === r) { D = x; ridisegna(); } })
      .catch(function (e) { $('t-corpo').style.opacity = ''; $('t-corpo').innerHTML = '<p class="errore">I dati di questa gara non si sono caricati (' + esc(e.message) + ').</p>'; });
  }
  function apri() {
    var h = location.hash.split('/'), el = $('s-telemetria');
    if (h[1] === 'piloti' && h[2]) { st.pa = h[2].toUpperCase(); st.pb = null; }
    if (IND) { if (h[2] && +h[2] !== st.r || h[1] && h[1] !== st.s) vai(+h[2] || st.r, h[1] || st.s); return; }
    el.innerHTML = '<p class="stato">Carico la telemetria…</p>';
    leggi('telemetria/indice.json').then(function (x) {
      IND = x;
      if (x.batteria === 'no') { SCHERMATE.shift(); delete DISEGNA.batteria; }   // i dati la portano solo se lo studio 3 lo permette
      if (!x.studi || !x.studi.misure) { SCHERMATE.pop(); delete DISEGNA.squadre; }
      el.innerHTML = '<div class="intro"><p class="eyebrow">Telemetria 2026</p><h1>Cosa fanno le macchine in pista</h1><p class="lead">' + (DISEGNA.batteria ? 'Batteria, velocità' : 'Velocità') + ', sorpassi e gomme, gara per gara. Tutto ricavato dai dati pubblici, con l\'errore scritto quando è una stima.</p></div>'
        + '<div class="barra"><label class="vh" for="t-gp">Gara</label><select class="sel" id="t-gp">' + x.gare.slice().reverse().map(function (g) { return '<option value="' + g.r + '">' + esc(gp(g.gp)) + ' · ' + P.dataBreve(g.data) + '</option>'; }).join('') + '</select>'
        + '<div class="chips" id="t-sch" role="group" aria-label="Schermata">' + SCHERMATE.map(function (s) { return '<button type="button" class="chip" data-k="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div></div><div id="t-corpo"></div>'
        + '<p class="note fonte">Telemetria: <a href="https://github.com/TracingInsights/2026" target="_blank" rel="noopener">TracingInsights</a> (<a href="telemetria/LICENSE-TracingInsights.txt">licenza Apache 2.0</a>), ricavata con FastF1 e rielaborata da PoleLap. Limiti di energia e zone: documenti FIA di ogni gara.</p>';
      $('t-gp').addEventListener('change', function (ev) { vai(+ev.target.value, st.s); });
      $('t-sch').addEventListener('click', function (ev) { if (ev.target.dataset.k) vai(st.r, ev.target.dataset.k); });
      vai(+h[2] || x.gare[x.gare.length - 1].r, h[1]);
    }).catch(function (e) { el.innerHTML = '<p class="errore">La telemetria non si è caricata (' + esc(e.message) + ').</p>'; });
  }
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (!$('s-telemetria').hidden) ridisegna(); }, 200); });
  window.TELEMETRIA = { apri: apri, pallini: pallini, motori: MOTORI, scia: function (el, x) { var mio = IND; IND = x; scia(el); IND = mio; } };   // per studi.js
})();
