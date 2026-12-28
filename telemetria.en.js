/* telemetria.en.js: scritto da sito_en.py partendo da telemetria.js. Non si modifica a mano. */
'use strict';
(function () {
  var P = window.PL, dato = P.dato, $ = P.$, esc = P.esc, nm = P.nm, sq = P.sq, gp = P.gp, sw = P.sw, n0 = P.nf0.format, n1 = P.nf1.format, n2 = P.nf2.format;
  var guida = window.PAROLE.guida, mag = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var N = 400, IND = null, GARE = {}, D = null, GIRO = [], MAPPA = null;
  var st = { r: null, s: 'batteria', a: null, b: null, evid: null, vista: 'gap', ord: 'r', ris: 'al' };
  var SCHERMATE = [['batteria', 'Battery'], ['confronto', 'Lap comparison'], ['gara', 'Race lap by lap'], ['circuito', 'Track'], ['stagione', 'Season'], ['piloti', 'Drivers'], ['squadre', 'Strengths']];
  var CLASSI = ['Braking', 'Slow corners', 'Medium corners', 'Fast corners', 'Corner exit', 'Straights'];
  var GOMME = { S: ['Soft', '#D3202A', '#FFFFFF'], M: ['Medium', '#E3AE10', '#111318'], H: ['Hard', '#A9B0BB', '#111318'], I: ['Intermediate', '#2E9E57', '#FFFFFF'], W: ['Wet', '#2C5C9A', '#FFFFFF'], N: ['Compound not transmitted', 'var(--line-2)', 'var(--ink)'] };
  var NEUTRE = { SC: 'Safety car', VSC: 'Virtual safety car', ROSSA: 'Red flag' };
  var FASI = { '!': 'braking', '#': 'lift and coast', '$': 'corner or part throttle', '%': 'full throttle, battery not readable here', '&': 'signal missing' };
  function ord(n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function segno(x, f) { var t = f(Math.abs(x)); return (/[1-9]/.test(t) ? x > 0 ? '+' : '−' : '') + t; }
  function tempo(t) { var m = Math.floor(t / 60), s = t - 60 * m; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3); }
  function pil(p) { return D.q.piloti.filter(function (x) { return x.p === p; })[0]; }
  function conGiro() { return D.q.piloti.filter(function (x) { return x.v; }); }
  function kw(c) { var k = c.charCodeAt(0); return k >= 45 && k <= 115 ? (k - 80) * 10 : null; }
  function metri(i) { return D.giro_m * i / N; }
  function dt(x, i) { return metri(1) / ((x.v[i] + x.v[Math.min(N, i + 1)]) / 7.2); }
  function km(i) { return n2(metri(i) / 1000) + ' km'; }
  function curva(i) {
    var c = D.q.curve, u = i * 1000 / N;
    if (!c.length) return 'km ' + n1(metri(i) / 1000);
    var vicina = c.slice().sort(function (a, b) { return Math.abs(a[1] - u) - Math.abs(b[1] - u); })[0];
    if (Math.abs(vicina[1] - u) * D.giro_m / 1000 < 90) return 'turn ' + vicina[0];
    var prima = c.filter(function (x) { return x[1] < u; }).pop();
    return prima ? 'after turn ' + prima[0] : 'start-finish straight';
  }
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
  function cornice(el, h, m) {
    var W = Math.max(300, el.clientWidth), x = function (i) { return m.l + i / N * (W - m.l - m.r); };
    return { W: W, H: h, m: m, x: x };
  }
  function sfondo(c) {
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
  function monta(el, c, dentro, aria, dice) {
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
  function mappa(el, colore, sopra) {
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
    el.innerHTML = '<svg viewBox="0 0 ' + (mx + 2 * pad) + ' ' + (my + 2 * pad) + '" role="img" aria-label="Track map">' + s + (sopra ? sopra(X, Y) : '') + '<circle class="qui" r="13" visibility="hidden"/></svg>';
    MAPPA = { dot: el.querySelector('.qui'), x: X, y: Y };
  }
  function colB(c) { var k = kw(c); return k == null ? ({ '!': 'var(--frena)', '#': 'var(--good)' }[c] || '') : 'var(--k' + (Math.round(k / 50) + 7) + ')'; }
  function squadre() {
    var viste = {}; return D.q.piloti.filter(function (x) { if (!x.b || viste[x.sq]) return false; viste[x.sq] = 1; return true; });
  }
  function energia(x, da, a) {
    var o = { su: 0, giu: 0, alza: 0 };
    for (var i = da; i < a; i++) { var k = kw(x.b[i]); if (k > 0) o.su += k * dt(x, i) / 1000; if (k < 0) o.giu -= k * dt(x, i) / 1000; if (x.b[i] === '#') o.alza += metri(1); }
    return o;
  }
  function diversi(a, b) {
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
    if (!Q.length) { el.innerHTML = '<p class="stato">' + (D.q.bagnata ? 'Wet qualifying: on a wet track with wet tyres the battery cannot be read from the speed.' : 'The battery is not available for this race.') + '</p>'; return; }
    if (!st.a || !pil(st.a) || !pil(st.a).b) st.a = Q[0].p;
    if (!st.b || !pil(st.b) || !pil(st.b).b || pil(st.b).sq === pil(st.a).sq) st.b = Q.filter(function (x) { return x.sq !== pil(st.a).sq; })[0].p;
    var A = pil(st.a), B = pil(st.b), f = D.fia;
    var h = '<div class="tiles">'
      + tile('Maximum recharge in qualifying', f.qualifica_mj == null ? 'n/a' : n1(f.qualifica_mj) + ' <small>MJ per lap</small>', f.qualifica_mj == null ? 'FIA document not found.' : 'The FIA limit for this track. In the race ' + n1(f.gara_mj) + ', ' + n1(f.gara_sorpasso_mj) + ' with Overtake active.')
      + tile('At full throttle', n0(100 * D.q.pieno) + '<small>% of the lap</small>', 'The more there is, the sooner the battery runs out.')
      + tile('Power can drop by', f.rampa_kws ? 'max ' + n0(f.rampa_kws) + ' <small>kW per second</small>' : 'n/a', 'An FIA rule: the power cannot disappear suddenly.') + '</div>';
    h += '<section class="block"><div class="block-head"><div><h2>Who deploys where</h2><p class="lead">Each row is a team\'s best lap, from the start line to the finish line. <b>Red</b>: the battery pushes. <b>Grey</b>: only the petrol engine pushes. <b>Blue</b>: the driver is at full throttle, but the car is charging.</p></div></div>'
      + guida(['The numbers at the top are the turns, those at the bottom the kilometres of the lap.', 'The darker the red, the harder the battery pushes: 350 kW at most.', 'Black: the driver brakes. Green: he releases the throttle before braking, to save energy.', 'Where only the thin line remains, the car is in a corner or the signal cannot be read.'], esempioB(Q[0]))
      + (D.q.letti < 70 ? '<p class="note"><b>In this race the reading is less certain:</b> only ' + D.q.letti + ' readings out of 100 at steady power fall on a level set by the rules.</p>' : '')
      + legenda() + '<div class="chart nastro" id="t-nastro"></div></section>';
    h += '<section class="block"><div class="block-head"><div><h2>Two teams compared</h2><p class="lead">Above zero the battery pushes, below it charges. Where the line is missing, the driver brakes or is in a corner.</p></div><div class="scelte">' + menu('t-a', Q, st.a, 'First team', true) + menu('t-b', Q, st.b, 'Second team', true) + '</div></div>'
      + '<div class="due"><div class="col"><p class="tit">Battery map: ' + esc(sq(A.sq)) + '</p><div class="chart mappa" id="t-mappa"></div></div><div class="col"><div class="key"><span><i></i>' + esc(sq(A.sq)) + '</span><span><i class="b"></i>' + esc(sq(B.sq)) + '</span></div>'
      + '<p class="tit">Battery power, kW</p><div class="chart" id="t-kw"></div><p class="tit">Speed, km/h</p><div class="chart" id="t-v"></div></div></div>'
      + '<div id="t-diff"></div></section>';
    h += '<section class="block"><h2>Energy sector by sector</h2><p class="lead">How much energy the battery puts into each part of the track, and how much it takes back at full throttle. The median is the middle team.</p><div class="tbl" id="t-sett"></div><p class="note">Only the full-throttle sections that can be read from the speed count: under braking and at part throttle the battery works, but it cannot be seen from outside. Typical error: 0.3 MJ per lap.</p></section>' + comeSiLegge();
    el.innerHTML = h;
    nastro($('t-nastro'), Q);
    var disegna = function () {
      A = pil(st.a); B = pil(st.b); GIRO = GIRO.filter(function (g) { return g.el.id === 't-nastro'; });
      mappa($('t-mappa'), function (i) { return colB(A.b[i]); });
      due($('t-kw'), 190, [A, B].map(function (x) { return x.b.split('').map(kw); }), [-350, 350], [-350, 0, 350], 'Battery power', ' kW');
      due($('t-v'), 170, [A.v, B.v], [0, 350], [100, 200, 300], 'Speed', ' km/h', [A, B]);
      var L = diversi(A, B);
      $('t-diff').innerHTML = '<p class="tit">Where the two teams make different choices</p>' + (L.length ? '<ul class="punti">' + L.map(function (z) {
        var chi = z.kw > 0 ? A : B; return '<li><b>' + esc(curva(z.i).replace(/^./, function (c) { return c.toUpperCase(); })) + '</b>, at ' + km(z.i) + ': ' + esc(sq(chi.sq)) + ' gives ' + n0(Math.abs(z.kw)) + ' kW more for ' + n0(z.m) + ' metres.'; }).join('</li>') + '</li></ul>'
        : '<p class="note">No difference larger than the reading error (70 kW for at least 100 metres).</p>');
      settori($('t-sett'), A, B, Q);
    };
    disegna();
    ['a', 'b'].forEach(function (k) { $('t-' + k).addEventListener('change', function (ev) { st[k] = ev.target.value; batteria(el); }); });
  }
  function esempioB(x) {
    var m = { da: 0, a: 0 }, da = 0;
    for (var i = 0; i <= N; i++) if (i === N || kw(x.b[i]) == null) { if (i - da > m.a - m.da) m = { da: da, a: i }; da = i + 1; }
    var k = [0, 0, 0]; for (i = m.da; i < m.a; i++) { var v = kw(x.b[i]); k[v > 25 ? 0 : v < -25 ? 2 : 1] += metri(1); }
    if (m.a - m.da < 20) return '';
    var c = curva(m.da); k = k.map(function (z) { return n0(10 * Math.round(z / 10)); });
    return esc(mag(c)) + ' the ' + esc(sq(x.sq)) + ' stays at full throttle the longest. The battery pushes for about ' + k[0] + ' metres, then for ' + k[1] + ' only the petrol engine works' + (k[2] !== '0' ? ', and for ' + k[2] + ' it charges' : '') + '.';
  }
  function tile(l, v, d) { return '<div class="tile"><span class="l">' + l + '</span><span class="val">' + v + '</span><span class="d">' + d + '</span></div>'; }
  function legenda() {
    var g = ''; for (var i = 0; i < 15; i++) g += '<i style="background:var(--k' + i + ')"></i>';
    return '<div class="lb"><span>charging −350 kW</span><span class="scala">' + g + '</span><span>+350 kW deploying</span><span class="key"><span><i style="background:var(--frena)"></i>braking</span><span><i style="background:var(--good)"></i>lift and coast</span><span><i class="nl"></i>corner, or not readable</span></span></div>';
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
    monta(el, c, s, 'Battery use around the lap, team by team', function (i, y) {
      var r = Math.max(0, Math.min(Q.length - 1, Math.floor((y - c.m.t) / 26))), x = Q[r], k = kw(x.b[Math.min(N, i)]);
      return '<br><b>' + esc(sq(x.sq)) + '</b> (' + esc(nm(x.p)) + ')<br>' + (k == null ? FASI[x.b[i]] : k > 25 ? 'deploying ' + n0(k) + ' kW' : k < -25 ? 'charging ' + n0(-k) + ' kW' : 'petrol engine only') + ' · ' + x.v[i] + ' km/h';
    });
  }
  function manca(x, i) { return (x.rotti || []).some(function (z) { return i >= z[0] && i <= z[1]; }); }
  function due(el, h, serie, lim, tacche, aria, unita, chi, nomi) {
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
      return (nomi || [nm(st.a), nm(st.b)]).map(function (p, k) { var v = serie[k][i]; return '<br><i class="lk l' + (k + 1) + '"></i><b>' + (v == null ? '–' : (v < 0 ? '−' : '') + Math.abs(v) + unita) + '</b> ' + esc(p) + (chi && manca(chi[k], i) ? ' (signal missing)' : ''); }).join('');
    });
  }
  function settori(el, A, B, Q) {
    var t = [0].concat(D.q.settori.map(function (u) { return Math.round(u * N / 1000); }), [N]), righe = [];
    if (t.length === 2) t = [0, N];
    for (var i = 0; i < t.length - 1; i++) righe.push([t.length > 2 ? 'Sector ' + (i + 1) : 'Lap', t[i], t[i + 1]]);
    if (righe.length > 1) righe.push(['Lap', 0, N]);
    var med = function (f) { var v = Q.map(f).sort(function (x, y) { return x - y; }), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
    var cella = function (r, k, fmt) { return [A, B].map(function (x) { return '<td class="num">' + fmt(energia(x, r[1], r[2])[k]) + '</td>'; }).join('') + '<td class="num io">' + fmt(med(function (x) { return energia(x, r[1], r[2])[k]; })) + '</td>'; };
    var testa = function () { return '<th class="num">' + esc(sq(A.sq)) + '</th><th class="num">' + esc(sq(B.sq)) + '</th><th class="num">Median</th>'; };
    el.innerHTML = '<table class="t gr"><thead><tr><td rowspan="2"></td><th class="num" colspan="3">Deployed, MJ</th><th class="num" colspan="3">Recharged at full throttle, MJ</th><th class="num" colspan="3">Lift and coast, metres</th></tr><tr>' + testa() + testa() + testa() + '</tr></thead><tbody>'
      + righe.map(function (r) { return '<tr' + (r[0] === 'Lap' ? ' class="tot"' : '') + '><td>' + r[0] + '</td>' + cella(r, 'su', n1) + cella(r, 'giu', n1) + cella(r, 'alza', n0) + '</tr>'; }).join('') + '</tbody></table>';
  }
  function comeSiLegge() {
    return '<section class="block"><h2>How certain it is</h2><div class="two"><div><h3>How we get it</h3><p>The teams do not publish their battery use. But when the driver is at full throttle, the speed shows how much power reaches the wheels. The rules set three levels for the electric motor: +350 kW when it pushes fully, 0 when only the petrol engine works, down to −350 kW when it charges. These steps are visible in the telemetry, and we use them to calibrate each car.</p></div>'
      + '<div><h3>How wrong it can be</h3><p>On simulated laps with a known answer the average error is 21 kW, and the end of the deployment is right to within 40 metres. Slipstream and wind can move the reading by a few tens of kW. In this race ' + D.q.letti + ' readings out of 100 at steady power fall on a level set by the rules; the average is 90. It is a PoleLap estimate, not official data.</p></div></div></section>';
  }
  function menu(id, lista, scelto, aria, squadra) {
    return '<select class="sel" id="' + id + '" aria-label="' + aria + '">' + lista.map(function (x) { return '<option value="' + x.p + '"' + (x.p === scelto ? ' selected' : '') + '>' + esc(squadra ? sq(x.sq) + ' · ' + nm(x.p) : nm(x.p) + ' · ' + sq(x.sq)) + '</option>'; }).join('') + '</select>';
  }
  function tratti() {
    var c = D.q.curve.map(function (k) { return [k[0], k[1] * N / 1000]; }), g = [], i;
    c.forEach(function (k) { var u = g[g.length - 1]; if (u && k[1] - u.b < N * 0.018) { u.b = k[1]; u.n[1] = k[0]; } else g.push({ a: k[1], b: k[1], n: [k[0]] }); });
    if (g.length < 3) { g = []; for (i = 0; i < 12; i++) g.push({ da: Math.round(i * N / 12), a: Math.round((i + 1) * N / 12), nome: 'from ' + n1(metri(i * N / 12) / 1000) + ' to ' + n1(metri((i + 1) * N / 12) / 1000) + ' km' }); return g; }
    return g.map(function (z, k) { return { da: k ? Math.round((g[k - 1].b + z.a) / 2) : 0, a: k < g.length - 1 ? Math.round((z.b + g[k + 1].a) / 2) : N, nome: z.n.length > 1 ? 'turns ' + z.n[0] + '-' + z.n[1] : 'turn ' + z.n[0] }; });
  }
  function confronto(el) {
    var Q = conGiro();
    if (!st.a || !pil(st.a) || !pil(st.a).v) st.a = Q[0].p;
    if (!st.b || !pil(st.b) || !pil(st.b).v || st.b === st.a) st.b = Q.filter(function (x) { return x.p !== st.a; })[0].p;
    var A = pil(st.a), B = pil(st.b), d = A.d.map(function (z, i) { return B.d[i] - z; }), tot = d[N] / 1000;
    var T = tratti().map(function (z) { return { nome: z.nome, da: z.da, a: z.a, g: (d[z.a] - d[z.da]) / 1000 }; });
    var col = function (i) { var z = T.filter(function (q) { return i >= q.da && i < q.a; })[0]; return !z || Math.abs(z.g) < 0.01 ? '' : z.g > 0 ? 'var(--s1)' : 'var(--s2)'; };
    var meglio = T.slice().sort(function (x, y) { return Math.abs(y.g) - Math.abs(x.g); }).slice(0, 5), mx = Math.abs(meglio[0].g) || 1;
    var carta = function (x, k) { return '<div class="tile"><span class="l"><i class="lk l' + k + '"></i>' + esc(sq(x.sq)) + '</span><span class="val">' + esc(nm(x.p)) + '</span><span class="d">' + tempo(x.usato || x.t) + ' in ' + esc(x.turno) + (x.usato ? '. It is not the lap that counts (' + tempo(x.t) + '): the telemetry of that one is broken.' : '') + '</span></div>'; };
    var coppie = {}; Q.forEach(function (x) { (coppie[x.sq] = coppie[x.sq] || []).push(x.p); });
    var senza = [A, B].filter(function (x) { return x.rotti; });
    var h = '<div class="scelte">' + menu('t-a', Q, st.a, 'First driver') + '<span class="note">v</span>' + menu('t-b', Q, st.b, 'Second driver') + '</div>'
      + '<div class="chips piccoli" id="t-comp" role="group" aria-label="Team-mates"><span class="note">Team-mates:</span>' + Object.keys(coppie).filter(function (k) { return coppie[k].length === 2; }).map(function (k) { return '<button type="button" class="chip" data-k="' + coppie[k].join(' ') + '" aria-pressed="' + (coppie[k].indexOf(st.a) >= 0 && coppie[k].indexOf(st.b) >= 0) + '">' + sw(k) + esc(sq(k)) + '</button>'; }).join('') + '</div>'
      + '<div class="tiles tre">' + carta(A, 1) + '<div class="tile"><span class="l">Gap</span><span class="val">' + n2(Math.abs(tot)).replace(/\.\d+$/, '') + '.' + Math.abs(tot).toFixed(3).slice(-3) + ' <small>s</small></span><span class="d">' + (tot === 0 ? 'Same time.' : 'in favour of ' + esc(nm(tot > 0 ? A.p : B.p))) + '</span></div>' + carta(B, 2) + '</div>'
      + '<section class="block"><h2>Where it is decided</h2><p class="lead">The point that matters most is ' + (/^t/.test(meglio[0].nome) ? 'at ' : 'the section ') + esc(meglio[0].nome) + ': there ' + esc(nm(meglio[0].g > 0 ? A.p : B.p)) + ' gains ' + n2(Math.abs(meglio[0].g)) + ' seconds.</p>' + guida(['On the map each section has the colour of the driver who is faster there. Where it stays white they are equal, to within a hundredth.', 'The bars show the five points where the difference is largest.']) + '<div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col"><div class="key"><span><i></i>' + esc(nm(A.p)) + ' faster</span><span><i class="b"></i>' + esc(nm(B.p)) + ' faster</span></div>'
      + '<div class="bl">' + meglio.map(function (z) { var w = Math.abs(z.g) / mx * 100; return '<div class="row"><span class="lab">' + esc(z.nome.replace(/^./, function (c) { return c.toUpperCase(); })) + '</span><span class="trk"><span class="f r' + (z.g > 0 ? '' : ' b') + '" style="left:0;width:' + w + '%"></span></span><span class="val">' + n2(Math.abs(z.g)) + ' s</span></div>'; }).join('')
      + '</div><p class="note">At the finish line ' + (D.q.settori.length === 2 ? 'and at the end of the sectors ' : '') + 'the gap is the official one; in between it is read from the speed and can be wrong by about 0.04 s.' + (senza.length ? ' Where the speed line is dashed, the signal of ' + senza.map(function (x) { return esc(nm(x.p)); }).join(' and ') + ' is missing, and the gap is an estimate.' : '') + '</p></div></div></section>'
      + '<section class="block"><h2>The gap around the lap</h2><p class="lead">A rising line is a gain for ' + esc(nm(A.p)) + ', a falling line a gain for ' + esc(nm(B.p)) + '.</p>' + guida(['It starts from zero and follows the lap from left to right: the turn numbers are at the top.', 'Above zero, the driver ahead at that moment is ' + esc(nm(A.p)) + ', below zero it is ' + esc(nm(B.p)) + '.', 'Where the line is flat they are equal. The last point is the real gap, at the finish line.']) + '<div class="chart" id="t-d"></div></section>'
      + '<section class="block"><div class="block-head"><div><h2>Speed</h2><p class="lead">Kilometres per hour around the lap. The valleys are the corners, the peaks the straights: the higher line is the faster driver there.</p></div><div class="key"><span><i></i>' + esc(nm(A.p)) + '</span><span><i class="b"></i>' + esc(nm(B.p)) + '</span></div></div><div class="chart" id="t-v"></div>'
      + '<div class="tbl"><table class="t"><thead><tr><td></td><th class="num">' + esc(nm(A.p)) + '</th><th class="num">' + esc(nm(B.p)) + '</th></tr></thead><tbody>'
      + [['Top speed, km/h', function (x) { return Math.max.apply(null, x.v); }], ['Speed in the slowest corner, km/h', function (x) { return Math.min.apply(null, x.v); }]].concat(settoriTempo(A, B)).map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + r[1](A) + '</td><td class="num">' + r[1](B) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    el.innerHTML = h;
    mappa($('t-mappa'), col);
    distacco($('t-d'), d, function (v) { return v === 0 ? 'level' : '<b>' + esc(nm(v > 0 ? A.p : B.p)) + '</b> ahead by ' + n2(Math.abs(v) / 1000) + ' s'; }, [nm(A.p) + ' ahead', nm(B.p) + ' ahead']);
    due($('t-v'), 240, [A.v, B.v], [0, 350], [100, 200, 300], 'Speed around the lap', ' km/h', [A, B]);
    ['a', 'b'].forEach(function (z) { $('t-' + z).addEventListener('change', function (ev) { st[z] = ev.target.value; ridisegna(); }); });
    $('t-comp').addEventListener('click', function (ev) { var b = ev.target.closest('[data-k]'); if (b) { st.a = b.dataset.k.split(' ')[0]; st.b = b.dataset.k.split(' ')[1]; ridisegna(); } });
  }
  function distacco(el, d, dice, lati) {
    var m = Math.max(0.05, Math.max.apply(null, d.map(Math.abs)) / 1000), c = cornice(el, 200, { l: 58, r: 8, t: 20, b: 20 });
    var passo = [0.05, 0.1, 0.2, 0.5, 1, 2, 5].filter(function (p) { return m / p <= 3; })[0] || 5, y = function (v) { return c.m.t + (1 - (v + m) / (2 * m)) * (c.H - c.m.t - c.m.b); }, s = '<g class="grid">', ax = '<g class="ax">';
    for (var k = -Math.floor(m / passo); k * passo <= m; k++) { s += '<line x1="' + c.m.l + '" x2="' + (c.W - c.m.r) + '" y1="' + y(k * passo) + '" y2="' + y(k * passo) + '"' + (k ? '' : ' class="zero"') + '/>'; ax += '<text x="' + (c.m.l - 7) + '" y="' + (y(k * passo) + 4) + '" text-anchor="end">' + (k ? segno(k * passo, n2) + ' s' : '0') + '</text>'; }
    if (lati) ax += '<text class="verso" x="' + (c.m.l + 6) + '" y="' + (c.m.t + 12) + '">↑ ' + esc(lati[0]) + '</text><text class="verso" x="' + (c.m.l + 6) + '" y="' + (c.H - c.m.b - 6) + '">↓ ' + esc(lati[1]) + '</text>';
    monta(el, c, s + '</g>' + ax + '</g>' + sfondo(c) + assekm(c) + '<path class="s0" d="' + linea(d.map(function (v) { return v / 1000; }), c.x, y) + '"/>', 'Gap around the lap', function (i) { return '<br>' + dice(d[i]); });
  }
  function settoriTempo(A, B) {
    if (D.q.settori.length !== 2) return [];
    var t = [0].concat(D.q.settori.map(function (u) { return Math.round(u * N / 1000); }), [N]);
    return [0, 1, 2].map(function (i) { return ['Sector ' + (i + 1) + ', gap in seconds', function (x) { var o = x === A ? B : A, g = ((x.d[t[i + 1]] - x.d[t[i]]) - (o.d[t[i + 1]] - o.d[t[i]])) / 1000; return g > 0 ? '+' + n2(g) : '–'; }]; });
  }
  function gara(el) {
    var g = D.g, ps = g.piloti, vince = ps.some(function (x) { return x.vi; });
    if (!vince && st.vista === 'vin') st.vista = 'gap';
    if (!st.evid) st.evid = ps.slice(0, 3).map(function (x) { return x.p; });
    var fatti = {}, subiti = {}; g.sorpassi.forEach(function (s) { fatti[s[1]] = (fatti[s[1]] || 0) + 1; subiti[s[2]] = (subiti[s[2]] || 0) + 1; });
    var h = '<section class="block"><div class="block-head"><div><h2>The race in one chart</h2><p class="lead">' + esitoGara(ps) + '</p></div><div class="seg" role="group" aria-label="What to show" id="t-vista"><button type="button" data-k="gap">Gap</button><button type="button" data-k="pos">Position</button>' + (vince ? '<button type="button" data-k="vin">Who is winning</button>' : '') + '</div></div>'
      + guida(['<b>Gap</b>: the leader is at the top. The lower a line goes, the more seconds behind.', '<b>Position</b>: first at the top, last at the bottom. Where two lines cross, one driver has passed the other.', vince && '<b>Who is winning</b>: how likely each driver is to win, given the race up to that lap.', 'The dots are the pit stops. The grey bands are safety car, virtual safety car (VSC) and red flag.', 'Tap the names to choose up to three drivers, or move over the chart to read one lap.'])
      + '<div class="chips" id="t-evid" role="group" aria-label="Drivers to highlight">' + ps.map(function (x) { return '<button type="button" class="chip" data-k="' + x.p + '">' + esc(nm(x.p)) + '</button>'; }).join('') + '</div><div class="chart" id="t-gara"></div>' + (vince ? '<p class="note" id="t-vin">' + deciso(ps[0]) + '</p>' : '') + '</section>'
      + '<section class="block"><h2>Tyres and stops</h2><p class="lead">One row per driver, one colour per tyre. The number says how many laps he did on it.</p>' + (g.fin ? guida(['Where the colour changes, or the bar breaks, there was a stop.', 'The blue line at the top is the window where we expected the first stop, calculated only from the earlier seasons: laps ' + n0(Math.ceil(g.fin[0])) + '-' + n0(Math.floor(g.fin[1])) + '. It contains ' + g.fin[2].filter(function (z) { return z >= g.fin[0] && z <= g.fin[1]; }).length + ' first stops out of ' + g.fin[2].length + '.']) : '') + '<div class="key">' + Object.keys(GOMME).filter(function (k) { return ps.some(function (x) { return x.g.indexOf(k) >= 0; }); }).map(function (k) { return '<span><i style="background:' + GOMME[k][1] + '"></i>' + GOMME[k][0] + '</span>'; }).join('') + '</div><div class="chart" id="t-gomme"></div></section>'
      + (ps.some(function (x) { return x.al; }) ? '<section class="block"><div class="block-head"><div><h2>How much they save</h2><p class="lead">Each cell is a lap: the stronger the colour, the more energy the driver or the software saves.</p></div><div class="seg" role="group" aria-label="What to show" id="t-ris"><button type="button" data-k="al">Lift and coast</button><button type="button" data-k="pe">Speed lost</button></div></div><p id="t-risn"></p><div class="chart" id="t-risp"></div><p class="note">Read from throttle, brake and speed, with no battery estimates. Pit laps, safety car laps and laps without signal are missing. A car close ahead changes both numbers.</p></section>' : '<section class="block"><h2>How much they save</h2><p class="note">In this race the telemetry signal is too broken to read.</p></section>')
      + '<section class="block"><h2>The overtakes</h2><p class="lead">' + n0(g.sorpassi.length) + ' on-track overtakes, ' + n0(g.sorpassi.filter(function (z) { return z[0] === 1; }).length) + ' on the first lap. Places gained in the pits do not count.</p><div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col" id="t-sorp"></div></div></section>';
    el.innerHTML = h;
    var segna = function () { $('t-vista').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.vista)); }); if ($('t-vin')) $('t-vin').hidden = st.vista !== 'vin'; $('t-evid').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(st.evid.indexOf(b.dataset.k) >= 0)); }); lineeGara($('t-gara')); };
    $('t-vista').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.vista = ev.target.dataset.k; segna(); } });
    $('t-evid').addEventListener('click', function (ev) { var k = ev.target.dataset.k; if (!k) return; var i = st.evid.indexOf(k); if (i >= 0) st.evid.splice(i, 1); else { st.evid.push(k); if (st.evid.length > 3) st.evid.shift(); } segna(); });
    segna(); gommeGara($('t-gomme'));
    if ($('t-ris')) {
      var ris = function () { $('t-ris').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.ris)); }); risparmioGara($('t-risp')); };
      $('t-ris').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.ris = ev.target.dataset.k; ris(); } }); ris();
    }
    var T = tratti().map(function (z) { return { nome: z.nome, da: z.da, a: z.a, n: g.sorpassi.filter(function (s) { return s[3] != null && s[3] * N / 1000 >= z.da && s[3] * N / 1000 < z.a; }).length }; });
    var tot = T.reduce(function (s, z) { return s + z.n; }, 0), top = T.slice().sort(function (x, y) { return y.n - x.n; }).filter(function (z) { return z.n; }).slice(0, 5);
    mappa($('t-mappa'), function () { return ''; }, function (X, Y) {
      return tot ? T.filter(function (z) { return z.n; }).map(function (z) { var i = Math.round((z.da + z.a) / 2), r = 9 + 34 * Math.sqrt(z.n / top[0].n); return '<circle class="so" cx="' + X(i) + '" cy="' + Y(i) + '" r="' + r.toFixed(0) + '"/><text class="sn" x="' + X(i) + '" y="' + (Y(i) + 9) + '" text-anchor="middle">' + (r > 20 ? z.n : '') + '</text>'; }).join('') : '';
    });
    var classifica = function (o, max) { return Object.keys(o).sort(function (x, y) { return o[y] - o[x]; }).slice(0, 5).map(function (p) { var x = ps.filter(function (z) { return z.p === p; })[0] || {}; return '<div class="row"><span class="lab">' + sw(x.sq) + esc(nm(p)) + '</span><span class="trk"><span class="f r" style="left:0;width:' + o[p] / max * 100 + '%"></span></span><span class="val">' + o[p] + '</span></div>'; }).join(''); };
    var mf = Math.max.apply(null, Object.keys(fatti).map(function (k) { return fatti[k]; }).concat([1]));
    $('t-sorp').innerHTML = (tot ? '<p class="tit">Where most of them happen</p><ul class="punti">' + top.map(function (z) { return '<li><b>' + esc(z.nome.replace(/^./, function (c) { return c.toUpperCase(); })) + '</b>: ' + z.n + '</li>'; }).join('') + '</ul>' : '<p class="note">For this race the data do not say where on the track they happened.</p>')
      + '<p class="tit">Who made the most</p><div class="bl">' + classifica(fatti, mf) + '</div>';
  }
  function esitoGara(ps) {
    var a = ps[0], b = ps[1], g = b.gap[D.g.giri - 1], q = IND.schede && IND.schede[a.p] ? IND.schede[a.p].gare.filter(function (z) { return z[0] === D.r; })[0] : null;
    return esc(nm(a.p)) + ' won' + (q ? q[2] ? ', from P' + q[2] + ' on the grid' : ', from the pit lane' : '') + (g ? ', ' + n1(g / 10) + ' seconds ahead of ' + esc(nm(b.p)) : '') + '.';
  }
  function bande(x, y0, y1) {
    return D.g.neutre.map(function (b) { var a = x(b[0] - 0.5), w = x(b[1] + 0.5) - a; return '<rect class="nb ' + b[2] + '" x="' + a + '" y="' + y0 + '" width="' + w + '" height="' + (y1 - y0) + '"><title>' + NEUTRE[b[2]] + ', laps ' + b[0] + '-' + b[1] + '</title></rect>' + (w > 18 ? '<text class="nt" x="' + (a + w / 2) + '" y="' + (y0 - 5) + '" text-anchor="middle">' + (b[2] === 'ROSSA' ? 'red' : b[2]) + '</text>' : ''); }).join('');
  }
  function deciso(p) {
    var i = p.vi.length; while (i > 0 && p.vi[i - 1] != null && p.vi[i - 1] > 50) i--;
    return (i === 0 ? esc(nm(p.p)) + ' stayed above 50% from the first lap to the end. ' : i < p.vi.length ? 'From lap ' + (i + 1) + ' ' + esc(nm(p.p)) + ' stays above 50%: that is where the race took its direction. ' : '') + 'The probability comes from position, gap, who still has to stop, tyre age, laps to go and safety car, each with the weight it had in the earlier seasons. It does not know compound, pace, track, penalties and failures. <a href="#studi/vince">How reliable it is</a>';
  }
  function lineeGara(el) {
    var g = D.g, W = Math.max(300, el.clientWidth), H = W < 520 ? 332 : 412, m = { l: 48, r: 58, t: 34, b: 24 }, pos = st.vista === 'pos', vin = st.vista === 'vin', R = g.giri;
    var tetto = vin ? 100 : pos ? 22 : Math.min(100, Math.max(20, Math.ceil(Math.max.apply(null, g.piloti.map(function (x) { return x.gap[R - 1] == null ? 0 : x.gap[R - 1] / 10; })) / 20) * 20));
    var x = function (n) { return m.l + (n - 1) / (R - 1) * (W - m.l - m.r); }, y = function (v) { return m.t + (vin ? 100 - v : v - (pos ? 1 : 0)) / (tetto - (pos ? 1 : 0)) * (H - m.t - m.b); };
    var tac = vin ? [0, 25, 50, 75, 100] : pos ? [1, 5, 10, 15, 20] : [0, 1, 2, 3, 4, 5].map(function (k) { return k * (tetto > 60 ? 20 : 10); }).filter(function (v) { return v <= tetto; });
    var s = bande(x, m.t, H - m.b) + '<g class="grid">' + tac.map(function (t) { return '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>'; }).join('') + '</g><g class="ax">' + tac.map(function (t) { return '<text x="' + (m.l - 7) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + (vin ? t + '%' : pos ? 'P' + t : t ? '+' + t + ' s' : '0') + '</text>'; }).join('');
    for (var n = 10; n <= R; n += 10) s += '<text x="' + x(n) + '" y="' + (H - 5) + '" text-anchor="middle">' + n + '</text>';
    s += '<text x="' + x(1) + '" y="' + (H - 5) + '">lap 1</text><text class="verso" x="0" y="11">' + (vin ? 'Probability of winning' : pos ? 'Position in the race' : 'Gap to the leader') + '</text></g>';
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
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + (vin ? 'Win probability' : pos ? 'Position' : 'Gap to the leader') + ' lap by lap">' + s + '<line class="xh" y1="' + m.t + '" y2="' + (H - m.b) + '" visibility="hidden"/></svg><div class="tip" hidden></div>';
    var xh = el.querySelector('.xh'), tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var b = el.getBoundingClientRect(), n = Math.max(1, Math.min(R, Math.round(((ev.clientX - b.left) - m.l) / (W - m.l - m.r) * (R - 1)) + 1));
      xh.setAttribute('x1', x(n)); xh.setAttribute('x2', x(n)); xh.setAttribute('visibility', 'visible'); tip.hidden = false;
      var nb = g.neutre.filter(function (z) { return n >= z[0] && n <= z[1]; })[0], primo = g.piloti.filter(function (z) { return z.pos[n - 1] === 1; })[0];
      tip.innerHTML = '<b>Lap ' + n + '</b>' + (nb ? ' · ' + NEUTRE[nb[2]] : '') + (primo ? '<br>leader ' + esc(nm(primo.p)) : '') + st.evid.map(function (k, j) { var p = g.piloti.filter(function (z) { return z.p === k; })[0]; return p && p.pos[n - 1] ? '<br><i class="lk l' + (j + 1) + '"></i><b>' + (vin ? n0(p.vi && p.vi[n - 1] || 0) + '% · ' : '') + 'P' + p.pos[n - 1] + (p.gap[n - 1] ? ' +' + n1(p.gap[n - 1] / 10) + ' s' : '') + '</b> ' + esc(nm(k)) + (GOMME[p.g[n - 1]] ? ', ' + GOMME[p.g[n - 1]][0].toLowerCase() : '') + (p.soste.indexOf(n) >= 0 ? ', in the pits' : '') : ''; }).join('');
      tip.style.left = Math.max(90, Math.min(el.clientWidth - 90, x(n))) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); };
  }
  function risparmioGara(el) {
    var g = D.g, k = st.ris, R = g.piloti.filter(function (p) { return p[k]; }), str = el.clientWidth < 520, l = str ? 40 : 104, W = Math.max(300, el.clientWidth), H = R.length * 18 + 24;
    var tutti = [].concat.apply([], R.map(function (p) { return p[k].filter(function (v) { return v != null; }); })).sort(function (a, b) { return a - b; }), hi = tutti[Math.floor(0.95 * tutti.length)] || 1;
    var x = function (n) { return l + (n - 1) / g.giri * (W - l - 46); }, u = k === 'al' ? ' m' : ' km/h', s = '';
    $('t-risn').textContent = k === 'al' ? 'Metres per lap of lift and coast: the driver releases the throttle before braking, to use less energy.' : 'Kilometres per hour lost at the end of the straights, at full throttle: the battery is empty, or the electric motor is braking the car to charge.';
    $('t-risn').textContent += dito(R.map(function (p) { var v = p[k].filter(function (z) { return z != null; }); return [p.p, v.length ? v.reduce(som, 0) / v.length : null]; }).filter(function (z) { return z[1] != null; }), k === 'al' ? ' metres' : ' km/h');
    R.forEach(function (p, r) {
      var y = r * 18, v = p[k].filter(function (z) { return z != null; }), m = v.reduce(function (a, b) { return a + b; }, 0) / (v.length || 1);
      s += '<text class="nome" x="0" y="' + (y + 13) + '">' + esc(str ? p.p : nm(p.p)) + '</text><text class="num" x="' + W + '" y="' + (y + 13) + '" text-anchor="end">' + n0(m) + '</text>';
      p[k].forEach(function (z, i) { if (z != null) s += '<rect x="' + x(i + 1).toFixed(1) + '" y="' + (y + 1) + '" width="' + ((W - l - 46) / g.giri + 0.3).toFixed(1) + '" height="15" style="fill:color-mix(in oklab, var(--s3) ' + Math.round(100 * Math.min(1, z / hi)) + '%, var(--track))"/>'; });
    });
    s += '<g class="ax"><text x="' + W + '" y="' + (H - 4) + '" text-anchor="end">average</text>'; for (var n = 10; n <= g.giri; n += 10) s += '<text x="' + x(n + 0.5) + '" y="' + (H - 4) + '" text-anchor="middle">' + n + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="How much each driver saves, lap by lap">' + s + '</g></svg><div class="tip" hidden></div>';
    var tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var b = el.getBoundingClientRect(), p = R[Math.floor((ev.clientY - b.top) / 18)], n = Math.floor((ev.clientX - b.left - l) / (W - l - 46) * g.giri) + 1, z = p && p[k][n - 1];
      tip.hidden = z == null; if (z == null) return;
      tip.innerHTML = '<b>' + esc(nm(p.p)) + '</b>, lap ' + n + '<br>' + p.al[n - 1] + ' m of lift and coast<br>' + p.pe[n - 1] + ' km/h lost at full throttle';
      tip.style.top = Math.floor((ev.clientY - b.top) / 18) * 18 + 'px'; tip.style.left = Math.max(90, Math.min(el.clientWidth - 90, ev.clientX - b.left)) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; };
  }
  function dito(L, u) {
    L.sort(function (a, b) { return b[1] - a[1]; });
    return L.length < 2 ? '' : ' Most: ' + nm(L[0][0]) + ', ' + n0(L[0][1]) + u + '. Least: ' + nm(L[L.length - 1][0]) + ', ' + n0(L[L.length - 1][1]) + '.';
  }
  function gommeGara(el) {
    var g = D.g, c = { l: el.clientWidth < 520 ? 40 : 104, r: 8 }, W = Math.max(300, el.clientWidth), H = 20 + g.piloti.length * 20 + 20, x = function (n) { return c.l + (n - 1) / g.giri * (W - c.l - c.r); };
    var s = bande(function (n) { return x(n + 0.5); }, 18, H - 20);
    g.piloti.forEach(function (p, r) {
      var y = 20 + r * 20, a = 0, t = p.g;
      s += '<text class="nome" x="0" y="' + (y + 12) + '">' + esc(c.l < 100 ? p.p : nm(p.p)) + '</text>';
      for (var i = 1; i <= g.giri; i++) if (i === g.giri || t[i] !== t[a] || p.soste.indexOf(i) >= 0) {
        var G = GOMME[t[a]], w = x(i + 1) - x(a + 1) - 2;
        if (G && w > 0) s += '<rect x="' + x(a + 1).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="15" rx="3" style="fill:' + G[1] + '"><title>' + esc(nm(p.p)) + ', ' + G[0].toLowerCase() + ', laps ' + (a + 1) + '-' + i + '</title></rect>' + (w > 24 ? '<text x="' + (x(a + 1) + 7).toFixed(1) + '" y="' + (y + 12) + '" style="fill:' + G[2] + '" class="gl">' + (i - a) + '</text>' : '');
        a = i;
      }
    });
    if (g.fin) s += '<rect class="q1" x="' + x(g.fin[0]).toFixed(1) + '" y="0" width="' + (x(g.fin[1] + 1) - x(g.fin[0])).toFixed(1) + '" height="4" rx="2"/>' + [x(g.fin[0]), x(g.fin[1] + 1)].map(function (v) { return '<line class="fin" x1="' + v.toFixed(1) + '" x2="' + v.toFixed(1) + '" y1="4" y2="' + (H - 20) + '"/>'; }).join('');
    s += '<g class="ax">'; for (var n = 10; n <= g.giri; n += 10) s += '<text x="' + x(n + 0.5) + '" y="' + (H - 4) + '" text-anchor="middle">' + n + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Each driver\'s tyres lap by lap">' + s + '</g></svg>';
  }
  function perClasse(v) {
    var mx = Math.max.apply(null, v.map(Math.abs));
    return '<div class="bl">' + v.map(function (z, i) { var w = Math.abs(z) / mx * 50; return '<div class="row"><span class="lab">' + CLASSI[i] + '</span><span class="trk"><span class="mid"></span><span class="f ' + (z > 0 ? 'r b' : 'l') + '" style="' + (z > 0 ? 'left' : 'right') + ':50%;width:' + w + '%"></span></span><span class="val">' + segno(z / 1000, n2) + ' s</span></div>'; }).join('') + '</div><div class="key">' + (v.some(function (z) { return z > 0; }) ? '<span><i class="b"></i>loses time</span>' : '') + (v.some(function (z) { return z < 0; }) ? '<span><i></i>gains time</span>' : '') + '</div>';
  }
  function poli(P) {
    var u = P[P.length - 1], G = P.filter(function (z) { return z[4] === u[4]; }), A = G.filter(function (z) { return z[3]; }), T = A.map(function (z) { return z[1]; }), mn = Math.min.apply(null, T), mx = Math.max.apply(null, T), re = A.filter(function (z) { return z[1] === mn; })[0];
    if (A.length < 3) return '';
    return '<section class="block"><h2>Pole year by year</h2><p class="lead">The fastest ' + (G[0][0] > 2018 ? 'since the track has had this layout' : 'since 2018') + ': ' + tempo(mn) + ', ' + esc(nm(re[2])) + ' in ' + re[0] + '. ' + (u[3] ? 'The 2026 pole is ' + (u[1] === mn ? 'the new benchmark.' : n1(u[1] - mn) + ' seconds slower.') : 'In 2026 qualifying was wet.')
      + '</p><div class="bl anni">' + G.slice().reverse().map(function (z) { return '<div class="row"><span class="lab"><b>' + z[0] + '</b> ' + esc(nm(z[2])) + '</span><span class="trk">' + (z[3] ? '<span class="f r' + (z[0] === 2026 ? '' : ' dim') + '" style="left:0;width:' + (100 * (z[1] - mn) / (mx - mn || 1)).toFixed(1) + '%"></span>' : '<small>in the rain</small>') + '</span><span class="val">' + tempo(z[1]) + '</span></div>'; }).join('')
      + '</div><p class="note">The bar is the gap to the fastest pole: the longer it is, the slower the lap.' + (G.length < P.length ? ' Before ' + G[0][0] + ' the lap was different: those times cannot be compared.' : '') + '</p></section>';
  }
  var REGOLE = {
    'Monaco Grand Prix': ' In 2025 two stops were mandatory in Monaco: that race raises the count.',
    'Qatar Grand Prix': ' In Qatar in 2023, 2025 and 2026 every tyre had a lap limit: the number of stops depends on that rule.'
  };
  function circuito(el) {
    var c = D.c, f = D.fia, q = D.q, SO = IND.studi.sorpasso || {}, qui = IND.gare[D.r - 1].pista, pa = SO[qui], quante = Object.keys(SO).length, posto = Object.keys(SO).indexOf(qui) + 1, ev = (IND.eventi || {})[IND.gare[D.r - 1].gp] || {}, dir = c.storia.filter(function (z) { return z[2] === 1; }).length, rosse = c.storia.filter(function (z) { return z[4]; }).length, media = IND.classi;
    var h = '<div class="tiles sei">' + tile('Lap', n2(D.giro_m / 1000) + ' <small>km</small>', n0(D.g.giri) + ' laps in 2026, ' + n0(100 * q.pieno) + '% at full throttle' + (q.bagnata ? ' in a wet qualifying.' : '.'))
      + tile('Safety car', n0(100 * c.sc[0]) + '<small>%</small>', 'Probability of a safety car or virtual safety car. ' + (c.sc[2] > 1 ? 'It came out in ' + c.sc[1] + ' races out of ' + c.sc[2] + ' since 2018.' : 'New track: only one race, so the number comes almost entirely from the average of the others.') + (c.sc[2] > 1 ? ' The red flag: ' + (rosse ? rosse + (rosse > 1 ? ' times.' : ' time.') : 'never.') : ''))
      + tile('One stop costs', c.pit ? n1(c.pit[0]) + ' <small>s</small>' : 'n/a', c.pit ? 'Measured on ' + n0(c.pit[1]) + ' stops.' : 'Not measured.')
      + tile('Electrical energy', f.gara_mj == null ? 'n/a' : n1(f.gara_mj) + ' <small>MJ per lap in the race</small>', f.qualifica_mj == null ? 'FIA document not found.' : 'In qualifying ' + n1(f.qualifica_mj) + '. FIA limits for 2026.')
      + (ev.mescole ? tile('Tyres available', ev.mescole.join(' <small>·</small> '), 'Hard, medium and soft in 2026. Minimum pressure ' + n1(ev.psi[0]) + ' psi at the front and ' + n1(ev.psi[1]) + ' at the rear.') : '')
      + tile('Overtakes in 2026', n0(D.g.sorpassi.length), 'Season average: ' + n0(IND.sorpassi) + '.'
        + (pa ? ' To pass one time in two you need <b>' + n2(pa[0]) + ' seconds per lap</b> of advantage here (from ' + n2(pa[1]) + ' to ' + n2(pa[2]) + '): ' + (posto * 2 > quante ? (posto === quante ? 'the hardest track' : ord(quante - posto + 1) + ' hardest') : (posto === 1 ? 'the easiest track' : ord(posto) + ' easiest')) + ' of ' + quante + '.' : '')
        + (IND.studi.dietro && IND.studi.dietro[qui] ? ' Staying within one second of the car ahead costs ' + n2(IND.studi.dietro[qui][0]) + ' seconds per lap.' : '')) + '</div>';
    h += '<section class="block"><h2>What the track is like</h2><p class="lead">' + (function () { var k = q.classi.map(function (v, i) { return [v - media[i], i]; }).sort(function (a, b) { return Math.abs(b[0]) - Math.abs(a[0]); })[0], i = k[1]; return 'What sets it apart: the time spent ' + ['under braking', 'in slow corners', 'in medium corners', 'in fast corners', 'on corner exit', 'on the straights'][i] + ' is ' + n0(100 * q.classi[i]) + '% of the lap, against ' + n0(100 * media[i]) + '% on the other tracks.'; })() + '</p><div class="due"><div class="chart mappa" id="t-mappa"></div><div class="col"><div class="key"><span><i style="background:var(--good)"></i>Straight Mode zones, with the wings lowered</span></div><p class="tit">Where the lap time is spent</p><div class="bl">'
      + q.classi.map(function (v, i) { return '<div class="row"><span class="lab">' + CLASSI[i] + '</span><span class="trk"><span class="f r" style="left:0;width:' + v / 0.6 * 100 + '%"></span><span class="mid" style="left:' + media[i] / 0.6 * 100 + '%"></span></span><span class="val">' + n0(100 * v) + '%</span></div>'; }).join('')
      + '</div><p class="note">The notch is the average of the 2026 tracks. Slow corners are below 120 km/h, fast ones above 200. Straights are full throttle above 230 km/h.' + (q.bagnata ? ' Qualifying was wet here: the speeds are lower than normal.' : '') + '</p></div></div></section>';
    var ieri = q.p25, oggi = q.piloti.filter(function (z) { return z.v; })[0];
    if (ieri) h += '<section class="block"><h2>2026 v 2025</h2><p class="lead">This year\'s pole (' + esc(nm(oggi.p)) + ', ' + tempo(oggi.t) + ') against the 2025 one (' + esc(nm(ieri.p)) + ', ' + tempo(ieri.t) + ') on the same track: ' + n1(Math.abs(oggi.t - ieri.t)) + ' seconds ' + (oggi.t > ieri.t ? 'slower' : 'faster') + '.</p>'
      + '<div class="due"><div class="col"><p class="tit">Where the 2026 car loses and where it gains</p>' + perClasse(ieri.classi) + '<p class="note">Braking zones, corners and straights are those of the 2026 lap.' + (oggi.rotti || ieri.rotti ? ' Where the line is dashed the signal is missing.' : '') + (oggi.usato ? ' Here the 2026 lap is another one by the same driver (' + tempo(oggi.usato) + '): the telemetry of the pole lap is broken.' : '') + '</p></div>'
      + '<div class="col"><div class="key"><span><i></i>2026</span><span><i class="b"></i>2025</span></div><p class="tit">Speed, km/h</p><div class="chart" id="t-v"></div><p class="tit">Time lost by the 2026 car around the lap</p><div class="chart" id="t-d"></div></div></div></section>';
    h += poli(c.poli || []);
    if (ev.canc && ev.canc.length) {
      var tc = ev.canc.reduce(function (s, z) { return s + z[1]; }, 0), cinque = ev.canc.slice(0, 5);
      h += '<section class="block"><h2>Where cars leave the track</h2><p class="lead">In the 2026 weekend the FIA deleted ' + (tc === 1 ? 'one lap' : n0(tc) + ' laps') + ' for track limits' + (ev.canc.length > 1 ? ', at ' + ev.canc.length + ' turns.' : ', all at turn ' + ev.canc[0][0] + '.') + '</p><div class="bl">'
        + cinque.map(function (z) { return '<div class="row"><span class="lab">Turn ' + z[0] + '</span><span class="trk"><span class="f r" style="left:0;width:' + z[1] / cinque[0][1] * 100 + '%"></span></span><span class="val">' + n0(z[1]) + '</span></div>'; }).join('') + '</div><p class="note">Practice, qualifying and race together, from the stewards\' documents.</p></section>';
    }
    if (c.fin) h += '<section class="block"><h2>When they stop</h2><p class="lead">From the dry races of 2022-26: the first stop comes between lap ' + c.fin[0] + ' and lap ' + c.fin[2] + ' eight times out of ten. Half of the cars stop by lap ' + c.fin[1] + '.</p><div class="due"><div class="col"><p class="tit">How many stops</p><div class="bl">'
      + [['One', c.soste[0][0] + c.soste[0][1]], ['Two', c.soste[0][2]], ['Three or more', c.soste[0][3]]].map(function (z) { return '<div class="row"><span class="lab">' + z[0] + '</span><span class="trk"><span class="f r" style="left:0;width:' + (100 * z[1]).toFixed(0) + '%"></span></span><span class="val">' + n0(100 * z[1]) + '%</span></div>'; }).join('') + '</div></div><div class="col"><p class="note">'
      + 'To stop one lap before a nearby car is worth about one second, two laps before almost two and a half: one number for all tracks, <a href="#studi/undercut">here is why</a>.</p><p class="note">' + (c.soste[1] > 1 ? 'For the number of stops, more weight goes to the ' + c.soste[1] + ' races run here. ' : c.soste[1] ? 'For the number of stops, more weight goes to the race run here. ' : 'There is no dry race here yet: the number of stops is the average of all tracks. ') + 'The window is the same share of the race for all tracks: in our tests, it was not certain that more weight on this track, or a computer simulation of the race, did better. It holds for dry races without a red flag.' + (REGOLE[D.gp] || '') + '</p></div></div></section>';
    h += '<section class="block"><h2>Who won here</h2><p class="lead">' + (c.storia.length > 1 ? 'Since 2018 the driver starting first has won ' + dir + ' times out of ' + c.storia.length + '.' : 'First race on this track since 2018.') + '</p><div class="tbl"><table class="t"><thead><tr><th>Year</th><th>Winner</th><th class="num">Started</th><th>Neutralisation</th></tr></thead><tbody>'
      + c.storia.slice().reverse().map(function (z) { return '<tr><td>' + z[0] + '</td><td><b>' + esc(nm(z[1])) + '</b></td><td class="num">' + (z[2] ? 'P' + z[2] : 'from the pits') + '</td><td>' + (z[3] === 'SC' ? 'safety car' : z[3] === 'VSC' ? 'virtual safety car' : z[4] ? '' : 'none') + (z[4] ? (z[3] ? ', ' : '') + 'red flag' : '') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    el.innerHTML = h;
    if (ieri) {
      due($('t-v'), 200, [oggi.v, ieri.v], [0, 350], [100, 200, 300], 'Speed of the 2026 pole and of the 2025 one', ' km/h', [oggi, ieri], ['2026, ' + nm(oggi.p), '2025, ' + nm(ieri.p)]);
      distacco($('t-d'), ieri.d.map(function (z) { return -z; }), function (v) { return '2026 car ' + (v > 0 ? 'behind' : 'ahead') + ' by <b>' + n2(Math.abs(v) / 1000) + ' s</b>'; }, ['2026 behind', '2026 ahead']);
    }
    mappa($('t-mappa'), function (i) { var u = i * 1000 / N; return q.ala.some(function (z) { return u >= z[0] && u < z[1]; }) ? 'var(--good)' : ''; });
  }
  var MISURE = {
    frenate: ['Braking', 'thousandths per lap', 'all the braking zones of the lap', n0], lente: ['Slow corners', 'thousandths per lap', 'below 120 km/h', n0],
    medie: ['Medium corners', 'thousandths per lap', 'between 120 and 200 km/h', n0], veloci: ['Fast corners', 'thousandths per lap', 'above 200 km/h, in race laps', n0],
    uscita: ['Corner exit', 'thousandths per lap', 'full throttle below 230 km/h', n0], allungo: ['Straights', 'thousandths per lap', 'full throttle above 230 km/h', n0],
    m_piena: ['Full deployment', 'metres per lap', 'distance covered with the battery at maximum', n0], mj_ricarica: ['Recharge at full throttle', 'MJ per lap', 'energy taken back while the car still accelerates', n2],
    m_alzata: ['Lift and coast', 'metres per lap', 'off the throttle before the braking zones', n0], box: ['In the pits', 'seconds per stop', 'time in the pit lane', n2],
    via: ['At the start', 'on average', 'places gained on the first lap', n1], gomme: ['Tyres', 'thousandths per lap, for every lap of age', 'how much they drop off', n1],
    lungo: ['On the longest straight', '% of the deployment', 'puts more energy there', n1],
    passo_gara: ['From qualifying to race', 'thousandths per lap', 'how much better in the race than in qualifying', n0],
    alza: ['Saving: lift and coast', 'metres per lap', 'distance covered off the throttle before braking', n0], perde: ['Saving: speed lost', 'km/h per lap', 'speed lost at the end of the straights', n0]
  };
  var VERSI = { passo_gara: ['better in qualifying', 'better in the race'], via: ['loses places', 'gains places'], gomme: ['drop off more', 'drop off less'], box: ['slower', 'faster'] };
  function esempioF(M) {
    var m = null, DOVE = { frenate: 'under braking', lente: 'in slow corners', medie: 'in medium corners', veloci: 'in fast corners', uscita: 'on corner exit', allungo: 'on the straights' };
    M.forEach(function (a) { M.forEach(function (b) { Object.keys(a.squadre).forEach(function (s) { var su = a.squadre[s], giu = b.squadre[s]; if (su[1] > 0 && giu[2] < 0 && (!m || su[0] - giu[0] > m.d)) m = { s: s, d: su[0] - giu[0], a: a.id, b: b.id, su: su[0], giu: giu[0] }; }); }); });
    return m ? DOVE[m.a].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + esc(sq(m.s)) + ' gains ' + n0(m.su) + ' thousandths per lap on the middle team, ' + DOVE[m.b] + ' it loses ' + n0(-m.giu) + '.' : '';
  }
  var SENZA = {
    no: 'the differences between teams are not larger than chance, or they change from track to track. There is no ranking to show.',
    'non deciso': 'the teams differ, but the ranking of the odd-numbered races does not come back in the even ones. We do not show it.'
  };
  function chiave(su, giu) {
    return '<div class="key"><span><i class="tondo"></i>' + su + '</span><span><i class="tondo b"></i>' + giu + '</span><span><i class="tondo g"></i>too close to call</span><span><i class="nl"></i>margin of error</span></div>';
  }
  function pallini(el, R, f, lati, fermi) {
    if (!fermi) R = R.slice().sort(function (a, b) { return b.v[0] - a.v[0]; });
    var W = Math.max(280, el.clientWidth), l = 12 + 7 * Math.max.apply(null, R.map(function (z) { return z.nome.length; })), H = R.length * 24 + 42, lim = 1.06 * Math.max.apply(null, R.map(function (z) { return Math.max(Math.abs(z.v[1]), Math.abs(z.v[2])); }));
    var x = function (v) { return l + (v + lim) / (2 * lim) * (W - l - 54); }, p = Math.pow(10, Math.floor(Math.log10(lim))), t = lim / p >= 5 ? 5 * p : lim / p >= 2 ? 2 * p : p;
    var s = '<g class="grid">' + [-t, 0, t].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="2" y2="' + (H - 38) + '"' + (v ? '' : ' class="zero"') + '/>'; }).join('') + '</g>';
    R.forEach(function (z, i) {
      var y = i * 24 + 13, c = z.v[1] > 0 ? 'p1' : z.v[2] < 0 ? 'p2' : 'p0';
      s += '<text class="nome" x="0" y="' + (y + 4) + '">' + esc(z.nome) + '</text><rect class="iv ' + c + '" x="' + x(z.v[1]) + '" y="' + (y - 1.5) + '" width="' + Math.max(1, x(z.v[2]) - x(z.v[1])) + '" height="3" rx="1.5"/><circle class="ps ' + c + '" cx="' + x(z.v[0]) + '" cy="' + y + '" r="5"/>'
        + '<text class="num" x="' + W + '" y="' + (y + 4) + '" text-anchor="end">' + segno(z.v[0], f) + '<title>from ' + segno(z.v[1], f) + ' to ' + segno(z.v[2], f) + '</title></text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Ranking with intervals">' + s + '<g class="ax">' + [-t, 0, t].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 22) + '" text-anchor="middle">' + (v ? segno(v, f).replace(/\.0+$/, '') : '0') + '</text>'; }).join('') + '<text class="verso" x="' + (x(0) - 10) + '" y="' + (H - 4) + '" text-anchor="end">' + (lati[0] && '← ' + lati[0]) + '</text><text class="verso" x="' + (x(0) + 10) + '" y="' + (H - 4) + '">' + lati[1] + ' →</text></g></svg>';
  }
  var FRASI = {
    m_piena: ['keeps full deployment for longer', 'ends full deployment sooner'], mj_ricarica: ['recharges more at full throttle', 'recharges less at full throttle'],
    lungo: ['puts more energy on the longest straight', 'puts less energy on the longest straight'],
    passo_gara: ['is stronger in the race than in qualifying', 'is stronger in qualifying than in the race'],
    alza: ['in the race, is off the throttle for longer before braking', 'in the race, is off the throttle for less before braking'], perde: ['in the race, loses more speed at the end of the straights', 'in the race, holds its speed to the end of the straights']
  };
  function scheda(el) {
    var M = IND.studi.misure.filter(function (m) { return m.squadre; }), T = Object.keys(M[0].squadre).sort(function (a, b) { return sq(a) < sq(b) ? -1 : 1; });
    st.sq = st.sq || T[0];
    var L = { piu: [], meno: [], stile: [] };
    M.forEach(function (m) {
      var v = m.squadre[st.sq], k = MISURE[m.id], su = v[1] > 0;
      if (!su && !(v[2] < 0)) return;
      var posto = 1 + T.filter(function (s) { return m.squadre[s][0] > v[0]; }).length, valore = segno(v[0], k[3]) + ' ' + k[1].replace('thousandths', 'ms');
      if (FRASI[m.id]) L.stile.push('<li><b>' + FRASI[m.id][su ? 0 : 1].replace(/^./, function (x) { return x.toUpperCase(); }) + '</b><br>' + valore + '</li>');
      else L[su ? 'piu' : 'meno'].push('<li><b>' + k[0] + '</b>, ' + ord(posto) + ' of ' + T.length + '<br>' + valore + '</li>');
    });
    var mot = (IND.studi.motori || {})[st.sq];
    if (mot && (mot[1] > 0 || mot[2] < 0)) L[mot[1] > 0 ? 'piu' : 'meno'].push('<li><b>Engine ' + MOTORI[st.sq] + '</b><br>' + segno(mot[0], n0) + ' kW at the wheels</li>');
    var col = function (titolo, v) { return '<div><h3>' + titolo + '</h3>' + (v.length ? '<ul class="punti">' + v.join('') + '</ul>' : '<p class="note">Nothing larger than the error.</p>') + '</div>'; };
    el.innerHTML = '<div class="block-head"><div><h2>A team\'s profile</h2><p class="lead">Only where it stands out from the others, over the whole season.</p></div><div class="scelte"><select class="sel" id="t-sq" aria-label="Team">'
      + T.map(function (s) { return '<option value="' + esc(s) + '"' + (s === st.sq ? ' selected' : '') + '>' + esc(sq(s)) + '</option>'; }).join('') + '</select></div></div><div class="carte">'
      + col('Strengths', L.piu) + col('Weaknesses', L.meno) + col('How it uses battery and energy', L.stile) + '</div>';
    $('t-sq').addEventListener('change', function (ev) { st.sq = ev.target.value; scheda(el); disegnaSoftware(); });
  }
  function motori() {
    var M = [['Ferrari', ['Haas F1 Team', 'Cadillac']], ['Mercedes', ['McLaren', 'Williams', 'Alpine']], ['Red Bull Racing', ['Racing Bulls']]];
    var S = ['mj_ricarica', 'm_piena'].map(function (id) { return IND.studi.misure.filter(function (m) { return m.id === id && m.squadre; })[0]; }).filter(Boolean);
    if (!S.length) return '';
    var clienti = function (m, r) { return r[1].reduce(function (a, s) { return a + m.squadre[s][0]; }, 0) / r[1].length; };
    var tutte = S[0].id === 'mj_ricarica' && M.every(function (r) { return S[0].squadre[r[0]][0] > clienti(S[0], r); });
    return '<h3>Same engine, different software</h3><ul class="punti">' + M.map(function (r) {
      return '<li><b>' + esc(sq(r[0])) + '</b> v ' + (r[1].length > 1 ? 'its customers ' : 'its customer ') + r[1].map(function (s) { return esc(sq(s)); }).join(', ') + ': ' + S.map(function (m) {
        var k = MISURE[m.id]; return k[0].toLowerCase() + ' ' + segno(m.squadre[r[0]][0], k[3]) + ' v ' + segno(clienti(m, r), k[3]) + ' ' + k[1].replace(' per lap', '');
      }).join('; ') + '.</li>';
    }).join('') + '</ul><p class="note">' + (tutte ? 'The three works teams recharge more at full throttle than their customers, which have the same engine. ' : '') + 'It is a fact of 2026, not a proof: only three works teams have customers.</p>';
  }
  var MOTORI = { 'Aston Martin': 'Honda', Audi: 'Audi', Ferrari: 'Ferrari', Mercedes: 'Mercedes', 'Red Bull Racing': 'Red Bull Ford' };
  function potenza() {
    return IND.studi.motori ? '<section class="block"><div class="due"><div class="col"><h2>How strong the engine is</h2><p class="lead">Honda and Audi are behind. Red Bull Ford, Mercedes and Ferrari are too close to put in order.</p>'
      + '<p>This is the power of the petrol engine that reaches the wheels, more or less than the middle team. We measure it in the race, where the battery is steady at zero or at maximum.</p><p class="note">The calculation is cautious: it pulls every estimate towards the average, so the true gaps may be larger. <a href="#studi/motori">How we measured it</a></p></div>'
      + '<div class="col"><p class="tit">kW at the wheels, more or less</p>' + chiave('more power', 'less power') + '<div class="chart" id="t-mot"></div></div></div></section>' : '';
  }
  function software() {
    var X = IND.studi.software; if (!X) return '';
    var no = ['velocita', 'settori'].filter(function (k) { return !X[k].squadre; }), nomi = { velocita: 'At what speed they deploy', settori: 'In which sector they deploy' };
    return '<section class="block"><h2>Where they put the energy</h2><p class="lead">In qualifying, at full throttle, over the whole season. The team is the one chosen at the top of the page.</p>'
      + (X.velocita.squadre ? '<p class="tit">Average battery power at each speed, kW</p><div class="key" id="t-sw-key"></div><div class="chart" id="t-sw-v"></div><p class="tit">Above or below the median, kW</p><p id="t-sw-f"></p><div class="chart" id="t-sw-d"></div><p class="note">The thin lines are the 95% interval: where they touch zero the column is pale. Below 220 km/h part of the difference, up to 10-20 kW, can be reading error.</p>' : '')
      + (X.settori.squadre ? '<p class="tit">Share of energy spent in each sector, against the median of the teams (percentage points)</p><div class="tbl" id="t-sw-s"></div><p class="note">In bold where the team stands out. The sectors differ from track to track: compare the teams, not the tracks.</p>' : '')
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
      el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Average battery power at each speed, team by team">' + s + ax + '<text x="' + (W - m.r) + '" y="' + (H - 2) + '" text-anchor="end">km/h</text></g></svg>';
      $('t-sw-key').innerHTML = '<span><i></i>' + esc(sq(st.sq)) + '</span><span><i style="height:2px;background:repeating-linear-gradient(90deg,var(--ink) 0 4px,transparent 4px 7px)"></i>median of the teams</span><span><i style="height:2px;background:var(--muted);opacity:.5"></i>the others</span>';
      var z = V.squadre[st.sq], mx = 10 * Math.ceil(Math.max.apply(null, z.map(function (q) { return Math.max(Math.abs(q[1]), Math.abs(q[2])); })) / 10), Hd = 190, yd = function (v) { return 14 + (mx - v) / (2 * mx) * (Hd - 48); }, w = Math.min(46, (W - m.l - m.r) / n - 10), parti = { piu: [], meno: [] };
      s = '<g class="grid"><line class="zero" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yd(0) + '" y2="' + yd(0) + '"/></g><g class="ax">' + [mx, 0, -mx].map(function (v) { return '<text x="' + (m.l - 7) + '" y="' + (yd(v) + 4) + '" text-anchor="end">' + segno(v, n0) + '</text>'; }).join('');
      z.forEach(function (q, i) { if (W > 420 || i % 2 === 0) s += '<text x="' + x(i) + '" y="' + (Hd - 16) + '" text-anchor="middle">' + F[i] + '-' + F[i + 1] + '</text>'; }); s += '<text x="' + (W - m.r) + '" y="' + (Hd - 2) + '" text-anchor="end">km/h</text></g>';
      z.forEach(function (q, i) {
        var certo = q[1] > 0 || q[2] < 0, a = Math.min(yd(0), yd(q[0]));
        if (certo) { var L = parti[q[0] > 0 ? 'piu' : 'meno'], u = L[L.length - 1]; if (u && u[1] === F[i]) u[1] = F[i + 1]; else L.push([F[i], F[i + 1]]); }
        s += '<rect class="q1" style="opacity:' + (certo ? 1 : 0.35) + '" x="' + (x(i) - w / 2).toFixed(1) + '" y="' + a.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, Math.abs(yd(0) - yd(q[0]))).toFixed(1) + '" rx="2"><title>' + segno(q[0], n0) + ' kW</title></rect><line class="stan" x1="' + x(i).toFixed(1) + '" x2="' + x(i).toFixed(1) + '" y1="' + yd(q[2]).toFixed(1) + '" y2="' + yd(q[1]).toFixed(1) + '"/>';
      });
      $('t-sw-d').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hd + '" height="' + Hd + '" role="img" aria-label="Difference from the median of the teams at each speed">' + s + '</svg>';
      var frase = function (L) { return L.map(function (u) { return u[0] + '-' + u[1]; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' km/h'; };
      $('t-sw-f').innerHTML = '<b>' + esc(sq(st.sq)) + '</b>' + (parti.piu.length || parti.meno.length ? (parti.piu.length ? ' deploys more than the median at ' + frase(parti.piu) : '') + (parti.piu.length && parti.meno.length ? ',' : '') + (parti.meno.length ? (parti.piu.length ? ' less at ' : ' deploys less than the median at ') + frase(parti.meno) : '') : ' stays on the median at every speed') + '.';
    }
    if (tb) {
      var S = X.settori.squadre, L = Object.keys(S).sort(function (a, b) { return S[b][0][0] - S[a][0][0]; });
      tb.innerHTML = '<table class="t"><thead><tr><th>Team</th>' + [1, 2, 3].map(function (k) { return '<th class="num">Sector ' + k + '</th>'; }).join('') + '</tr></thead><tbody>'
        + L.map(function (k) { return '<tr' + (k === st.sq ? ' class="scelta"' : '') + '><td>' + esc(sq(k)) + '</td>' + S[k].map(function (z) { var su = z[1] > 0 || z[2] < 0; return '<td class="num">' + (su ? '<b>' : '') + segno(z[0], n1) + (su ? '</b>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }
  }
  function squadreForti(el) {
    var S = IND.studi, GRUPPI = [['Where each car is strong', ['frenate', 'lente', 'medie', 'veloci', 'uscita', 'allungo'], 'Every car gains in one part of the track and loses in another. Its overall speed is already removed here: what remains is its character.', ['loses time', 'gains time'], ['Zero is the middle team. On the right, the teams that gain time in those sections; on the left, the teams that lose it.', 'The numbers are thousandths of a second per lap: 100 thousandths are one tenth.', 'The thin bar is the margin of error. Coloured: the difference is certain. Grey: it may be chance.', 'The numbers come from qualifying, except for the fast corners: there the test passes only in race laps.']],
      ['How they use the battery', ['m_piena', 'mj_ricarica', 'lungo', 'm_alzata'], 'The software\'s choices in qualifying. More or less does not mean better or worse: they are different strategies.', ['less', 'more'], ['Zero is the middle team.', '<b>Full deployment</b>: how much distance it covers in a lap with the battery at maximum.', '<b>Recharge at full throttle</b>: how much energy it takes back while the driver still accelerates. It costs speed, but it fills the battery.']],
      ['In the race', ['passo_gara', 'via', 'gomme', 'alza', 'perde'], 'What changes from qualifying to race, who starts better, who wears the tyres less and who saves energy.', ['less', 'more'], ['Zero is the average of the teams; for pace, the middle team.', 'On the right, the teams that recover more in the race, gain more places at the start, wear the tyres less.', 'In energy saving, more or less does not mean better or worse: it is a choice.']]],
      NOTE = { passo_gara: '<b>From qualifying to race</b>: a team that is slow in qualifying recovers more easily, because the leaders manage their pace. The fairest comparison is between teams of similar speed. <b>In the pits</b>: the ranking, with the FIA\'s official times, is in <a href="#telemetria/stagione">Season</a>.', frenate: '<b>Fast corners</b>: in the race they are taken almost at full throttle, and a team that deploys more battery there goes faster. It is not only a matter of wings.' };
    var h = '<section class="block" id="t-scheda"></section>';
    GRUPPI.forEach(function (g) {
      var M = S.misure.filter(function (m) { return g[1].indexOf(m.id) >= 0; }), si = M.filter(function (m) { return m.squadre; }), no = M.filter(function (m) { return !m.squadre; });
      if (!M.length) return;
      h += '<section class="block"><h2>' + g[0] + '</h2><p class="lead">' + g[2] + '</p>' + guida(g[4], g[1][0] === 'frenate' ? esempioF(si) : '') + chiave(g[3][1], g[3][0]) + '<div class="carte">' + si.map(function (m) { var k = MISURE[m.id]; return '<div><h3>' + k[0] + '</h3><p class="note">' + mag(k[2]) + ', ' + k[1] + '</p><div class="chart" id="t-m-' + m.id + '"></div></div>'; }).join('') + '</div>'
        + Object.keys(SENZA).map(function (e) { var v = no.filter(function (m) { return m.esito === e; }); return v.length ? '<p class="note"><b>' + v.map(function (m) { return MISURE[m.id][0]; }).join(', ') + '</b>: ' + SENZA[e] + '</p>' : ''; }).join('') + (NOTE[g[1][0]] ? '<p class="note">' + NOTE[g[1][0]] + '</p>' : '') + (g[1][0] === 'm_piena' ? motori() : '') + '</section>' + (g[1][0] === 'm_piena' ? software() : g[1][0] === 'frenate' ? potenza() : '');
    });
    var st_ = S.stile.map(function (m) { return { id: m.id, c: m.coppie.filter(function (z) { return z[3] > 0 || z[4] < 0; }).map(function (z) { var a = z[2] > 0, v = a ? [z[2], z[3], z[4]] : [-z[2], -z[4], -z[3]]; return { nome: nm(a ? z[0] : z[1]) + ' over ' + nm(a ? z[1] : z[0]), v: v }; }) }; }).filter(function (m) { return m.c.length; });
    if (st_.length) h += '<section class="block"><h2>Driving styles</h2><p class="lead">Two team-mates have the same car: here you see where one gains on the other, with his overall speed advantage removed.</p>' + guida(['Only the certain differences are here, those with the margin of error all on one side.', 'The further right the dot, the more the first of the two names gains on his team-mate there.']) + '<div class="carte">' + st_.map(function (m) { return '<div><h3>' + MISURE[m.id][0] + '</h3><p class="note">' + MISURE[m.id][1] + '</p><div class="chart" id="t-s-' + m.id + '"></div></div>'; }).join('') + '</div></section>';
    if (S.venerdi) h += '<section class="block"><h2>Who hides on Friday</h2><p class="lead">In second practice some teams are slower than their true pace. Within a season they are always the same ones.</p>' + guida(['We compare the gap in FP2 with the gap in the qualifying that follows, relative to the middle team.', 'On the right, the teams slower on Friday than on Saturday: they hide, or they fix the car overnight. On the left, the teams that look stronger on Friday than they are.', 'The number is in hundredths, on an 80-second lap.']) + chiave('hides', 'stronger on Friday') + '<div class="mezza"><div class="chart" id="t-ven"></div></div><p class="note">15 dry weekends of 2026, without the Sprint ones. The test gave the same result on the seasons from 2019 to 2025. <a href="#studi/libere">How we measured it</a></p></section>';
    h += '<section class="block"><h2>Why we trust it</h2><p>Every ranking passed two tests that we wrote before the calculations: the odd-numbered races of 2026 to decide, the even ones to check. Rankings that fail are not here.</p></section>';
    el.innerHTML = h;
    scheda($('t-scheda'));
    disegnaSoftware();
    S.misure.forEach(function (m) { if (m.squadre) pallini($('t-m-' + m.id), Object.keys(m.squadre).map(function (k) { return { nome: sq(k), v: m.squadre[k] }; }), MISURE[m.id][3], VERSI[m.id] || GRUPPI.filter(function (g) { return g[1].indexOf(m.id) >= 0; })[0][3]); });
    st_.forEach(function (m) { pallini($('t-s-' + m.id), m.c, MISURE[m.id][3], ['', 'gains']); });
    if (S.motori) pallini($('t-mot'), Object.keys(S.motori).map(function (k) { return { nome: MOTORI[k], v: S.motori[k] }; }), n1, ['less power', 'more power']);
    if (S.venerdi) pallini($('t-ven'), Object.keys(S.venerdi).map(function (k) { return { nome: sq(k), v: S.venerdi[k] }; }), n0, ['stronger on Friday', 'hides']);
  }
  function scia(el) {
    var S = IND.studi.scia, W = Math.max(300, el.clientWidth), H = 230, m = { l: 48, r: 8, t: 12, b: 26 }, B = ['0-1 s', '1-2 s', '2-3 s', '3-4 s'];
    var tutti = S.ora.concat(S.prima).filter(function (z) { return z[0] != null; }), hi = Math.max.apply(null, tutti.map(function (z) { return z[2]; })) * 1.1, lo = Math.min(0, Math.min.apply(null, tutti.map(function (z) { return z[1]; })) * 1.1);
    var y = function (v) { return m.t + (hi - v) / (hi - lo) * (H - m.t - m.b); }, L = (W - m.l - m.r) / 4, bw = Math.min(34, L / 3), t = hi > 0.8 ? 0.4 : hi > 0.4 ? 0.2 : 0.1, s = '<g class="grid">', ax = '<g class="ax">';
    for (var v = Math.ceil(lo / t) * t; v <= hi; v += t) { s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"' + (Math.abs(v) < 1e-9 ? ' class="zero"' : '') + '/>'; ax += '<text x="' + (m.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (Math.abs(v) < 1e-9 ? '0' : segno(v, n1) + ' s') + '</text>'; }
    s += '</g>';
    B.forEach(function (b, i) {
      var c = m.l + L * (i + 0.5); ax += '<text x="' + c + '" y="' + (H - 6) + '" text-anchor="middle">' + b + '</text>';
      [[S.prima[i], 'q0', c - bw - 1], [S.ora[i], 'q1', c + 1]].forEach(function (k) {
        var z = k[0]; if (z[0] == null) return;
        s += '<g><rect class="' + k[1] + '" x="' + k[2] + '" y="' + y(Math.max(0, z[0])) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y(z[0]) - y(0))) + '" rx="3"/><line class="bf" x1="' + (k[2] + bw / 2) + '" x2="' + (k[2] + bw / 2) + '" y1="' + y(z[1]) + '" y2="' + y(z[2]) + '"/><title>' + (k[1] === 'q1' ? '2026' : '2022-25') + ', ' + b + ': ' + segno(z[0], n2) + ' s per lap, from ' + segno(z[1], n2) + ' to ' + segno(z[2], n2) + '</title></g>';
      });
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Seconds lost per lap by gap to the car ahead">' + s + ax + '</g></svg>';
  }
  function fraseScia() {
    var S = IND.studi.scia, a = { 'di piu': 'A driver who starts the lap less than one second behind another car loses about ' + n1(Math.abs(S.ora[0][0])) + ' seconds. ', 'di meno': 'A driver who starts the lap less than one second behind another car gains about ' + n1(Math.abs(S.ora[0][0])) + '. ', 'non deciso': 'Less than one second behind the car ahead, the difference is not certain. ' }[S.costa];
    return a + ({ 'di piu': 'More than in 2022-25 on the same tracks.', 'di meno': 'Less than in 2022-25 on the same tracks.', 'non deciso': 'Compared with 2022-25, on the same tracks, there is no certain difference.' }[S.contro]);
  }
  function contro25() {
    var G = IND.gare.filter(function (g) { return g.p25; });
    if (!G.length) return '';
    var somma = function (v) { return v.reduce(function (a, b) { return a + b; }, 0); }, m = CLASSI.map(function (_, i) { return somma(G.map(function (g) { return g.p25[i]; })) / G.length; });
    var L = G.slice().sort(function (a, b) { return b.p25[5] - a.p25[5]; }), nomi = function (v) { return v.map(function (g) { return esc(gp(g.gp)) + ' ' + segno(g.p25[5] / 1000, n1); }).join(', '); };
    return '<section class="block"><h2>How much slower the 2026 cars are</h2><p class="lead">Pole against pole, on the ' + G.length + ' tracks run in the dry in both years: on average ' + segno(somma(G.map(function (g) { return g.d25; })) / G.length, n1) + ' seconds compared with 2025. Here is where.</p><div class="mezza">' + perClasse(m) + '</div>'
      + '<p class="note">On the straights it changes a lot from track to track. Where the 2026 car loses most: ' + nomi(L.slice(0, 4)) + ' seconds. Where it gains most: ' + nomi(L.slice(-4).reverse()) + '.</p>' + (IND.anni ? dal2018() : '') + '</section>';
  }
  function dal2018() {
    var X = IND.anni, A = Object.keys(X), v = function (a) { return X[a][0]; }, mn = Math.min.apply(null, A.map(v)), vicino = A.reduce(function (a, b) { return Math.abs(v(b)) < Math.abs(v(a)) ? b : a; }), veloce = A.filter(function (a) { return v(a) === mn; })[0], tutti = A.every(function (a) { return v(a) < 0; });
    return '<h3>And against the other years</h3><p>' + (tutti ? 'Since 2018 no year has been as slow as this one in qualifying. ' : '') + 'The closest is ' + vicino + ', the fastest ' + veloce + '.</p><div class="mezza"><div class="bl">'
      + A.slice().reverse().map(function (a) { return '<div class="row"><span class="lab"><b>' + a + '</b> ' + X[a][1] + ' tracks</span><span class="trk"><span class="f r" style="left:0;width:' + (100 * Math.min(0, v(a)) / mn).toFixed(1) + '%"></span></span><span class="val">' + segno(v(a), n1) + '%</span></div>'; }).join('')
      + '</div></div><p class="note">How much faster the pole was than in 2026: the median of the tracks that were dry in both years and had the same lap length.</p>';
  }
  function duelli() {
    var K = IND.compagni.slice().sort(function (a, b) { return Math.abs(b.q[0] - b.q[1]) - Math.abs(a.q[0] - a.q[1]); }), dice = function (z) { var s = z.q[0] >= z.q[1]; return esc(nm(s ? z.a : z.b)) + ' v ' + esc(nm(s ? z.b : z.a)) + ', ' + Math.max(z.q[0], z.q[1]) + ' to ' + Math.min(z.q[0], z.q[1]); };
    return 'The clearest duel is ' + dice(K[0]) + '. The closest is ' + dice(K[K.length - 1]) + '.';
  }
  function inNumeri() {
    var X = IND.numeri, F = IND.fatti, dove = function (r, s) { return '<a href="#telemetria/' + (s || 'gara') + '/' + r + '">' + esc(gp(IND.gare[r - 1].gp)) + '</a>'; }, chi = function (p) { return '<a href="#telemetria/piloti/' + p + '">' + esc(nm(p)) + '</a>'; };
    var lista = function (v) { return v.map(function (r) { return dove(r); }).join(', ').replace(/, ([^,]*)$/, ' and $1'); }, T = X.testa, ms = X.pole_stretta[3];
    return '<section class="block"><h2>2026 in numbers</h2><div class="tiles sei">'
      + tile('Laps led', n0(T[0][1]) + ' <small>of ' + n0(X.giri) + '</small>', chi(T[0][0]) + '. Then ' + chi(T[1][0]) + ' ' + T[1][1] + ' and ' + chi(T[2][0]) + ' ' + T[2][1] + '.')
      + tile('The biggest recovery', '+' + (X.rimonta[2] - X.rimonta[3]) + ' <small>places</small>', chi(X.rimonta[1]) + ', ' + dove(X.rimonta[0]) + ': from P' + X.rimonta[2] + ' to P' + X.rimonta[3] + '. The win from furthest back: ' + chi(X.da_dietro[1]) + ', ' + dove(X.da_dietro[0]) + ', from P' + X.da_dietro[2] + '.')
      + tile('The closest finish', n1(X.stretto[3]) + ' <small>s</small>', chi(X.stretto[1]) + ' ahead of ' + chi(X.stretto[2]) + ', ' + dove(X.stretto[0]) + '. The widest: ' + n1(X.largo[3]) + ' seconds, ' + chi(X.largo[1]) + ', ' + dove(X.largo[0]) + '.')
      + tile('The closest pole', ms + ' <small>thousandths</small>', chi(X.pole_stretta[1]) + ' ahead of ' + chi(X.pole_stretta[2]) + ', ' + dove(X.pole_stretta[0], 'confronto') + '. The widest: ' + n0(X.pole_larga[3]) + ', ' + chi(X.pole_larga[1]) + ', ' + dove(X.pole_larga[0], 'confronto') + '.')
      + tile('Most overtakes', n0(X.piu_sorpassi[1]), dove(X.piu_sorpassi[0]) + '. Fewest: ' + X.meno_sorpassi[1] + ', ' + dove(X.meno_sorpassi[0]) + '. Average: ' + n0(IND.sorpassi) + '.')
      + tile('Most lead changes', String(X.cambi[1]), dove(X.cambi[0]) + ', counted at the finish line. None: ' + lista(X.senza_cambi) + '.')
      + tile('The highest speed', n0(X.punta[2]) + ' <small>km/h</small>', chi(X.punta[1]) + ', in the race, ' + dove(X.punta[0], 'circuito') + '.')
      + tile('The fastest lap', n0(X.media[2]) + ' <small>km/h average</small>', 'The pole of ' + chi(X.media[1]) + ', ' + dove(X.media[0], 'circuito') + '.')
      + tile('Most fastest laps in races', X.veloci[0][1] + ' <small>of ' + IND.gare.length + '</small>', chi(X.veloci[0][0]) + '. Then ' + chi(X.veloci[1][0]) + ' ' + X.veloci[1][1] + ' and ' + chi(X.veloci[2][0]) + ' ' + X.veloci[2][1] + '. In ' + X.veloci_vince + ' races the winner set it.')
      + tile('Most laps behind the safety car', X.sc[1] + ' <small>of ' + X.sc[2] + '</small>', dove(X.sc[0]) + ', virtual included. Never out: ' + lista(X.senza_sc) + '.')
      + (F ? tile('The longest stint', F.stint.HARD[2] + ' <small>laps out of ' + F.stint.HARD[3] + '</small>', chi(F.stint.HARD[1]) + ' on the hard, ' + dove(F.stint.HARD[0]) + '. On the soft ' + F.stint.SOFT[2] + ', ' + chi(F.stint.SOFT[1]) + ', ' + dove(F.stint.SOFT[0]) + '.')
        + tile('The best first lap', 'P' + F.via[2] + ' → P' + F.via[3], chi(F.via[1]) + ', ' + dove(F.via[0]) + '.')
        + tile('Laps completed', n0(F.giri[0][1]) + ' <small>of ' + n0(X.giri) + '</small>', chi(F.giri[0][0]) + '. Then ' + chi(F.giri[1][0]) + ' ' + n0(F.giri[1][1]) + '.')
        + tile('Consecutive races in the points', String(F.fila[0][1]), chi(F.fila[0][0]) + '. Then ' + chi(F.fila[1][0]) + ' ' + F.fila[1][1] + '.')
        + tile('The hottest track surface', F.asfalto[0][1] + ' <small>°C</small>', dove(F.asfalto[0][0]) + '. The coldest: ' + F.asfalto[1][1] + ', ' + dove(F.asfalto[1][0]) + '.') : '') + '</div></section>';
  }
  function unDecimo() {
    var X = IND.decimo, A = Object.keys(X), u = A[A.length - 1], p = A[A.length - 2], mx = Math.max.apply(null, A.map(function (a) { return X[a][0]; }));
    return '<section class="block"><h2>What one tenth is worth</h2><p class="lead">In the Q1 sessions of ' + u + ' a driver one tenth faster would have gained on average ' + n1(X[u][0]) + ' places. In ' + p + ' it was ' + n1(X[p][0]) + '.</p><div class="mezza"><div class="bl">'
      + A.map(function (a) { return '<div class="row"><span class="lab">' + a + '</span><span class="trk"><span class="f r" style="left:0;width:' + X[a][0] / mx * 100 + '%;' + (a === u ? '' : 'background:var(--muted)') + '"></span></span><span class="val">' + n1(X[a][0]) + '</span></div>'; }).join('')
      + '</div></div><p class="note">How many cars are, on average, in the tenth ahead of each driver. Dry qualifying only: ' + X[u][1] + ' in ' + u + '. The lower the number, the further apart the cars.</p></section>';
  }
  function mediana(v) { v = v.slice().sort(function (a, b) { return a - b; }); var m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
  var LIMITI = [['Engine', 4], ['Turbo', 4], ['Exhausts', 4], ['MGU-K', 3], ['Battery', 3], ['Electronics', 3]];
  function motoriUsati() {
    var L = Object.keys(IND.pu).filter(function (p) { return IND.piloti[p] && IND.piloti[p][3] >= 5; }).sort(function (a, b) { return IND.pu[b][0] - IND.pu[a][0] || IND.pu[b].reduce(som) - IND.pu[a].reduce(som); });
    var fuori = L.filter(function (p) { return LIMITI.some(function (z, i) { return IND.pu[p][i] > z[1]; }); }).length;
    return '<section class="block"><h2>How many engines they used</h2><p class="lead">Each driver has a maximum number of power unit parts per season. A driver who exceeds it starts further back: in 2026 this happened to ' + fuori + ' drivers out of ' + L.length + '.</p><div class="tbl"><table class="t"><thead><tr><th>Driver</th>'
      + LIMITI.map(function (z) { return '<th class="num">' + z[0] + '<br><small>max ' + z[1] + '</small></th>'; }).join('') + '</tr></thead><tbody>'
      + L.map(function (p) { return '<tr><td class="pil">' + sw(IND.piloti[p][0]) + esc(nm(p)) + '</td>' + LIMITI.map(function (z, i) { var n = IND.pu[p][i]; return '<td class="num' + (n > z[1] ? ' su' : '') + '">' + n + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody></table></div><p class="note">Parts over the limit are highlighted. The count is the FIA\'s on the eve of Abu Dhabi, per car: a driver who changed seat during the year inherits the parts of that car. Battery and MGU-K are counted separately from the petrol engine.</p></section>';
  }
  function gruppo(t) { return '<p class="gruppo">' + t + '</p>'; }
  function barrette(R, mx) {
    return '<div class="bl">' + R.map(function (r) { var da = 0; return '<div class="row"><span class="lab">' + r[0] + '</span><span class="trk">' + r[1].map(function (v, i) { var s = '<span class="f' + (i === r[1].length - 1 ? ' r' : '') + (i ? ' dim' : '') + '" style="left:' + da / mx * 100 + '%;width:calc(' + v / mx * 100 + '% - 1px)"></span>'; da += v; return s; }).join('') + '</span><span class="val">' + r[2] + '</span></div>'; }).join('') + '</div>';
  }
  function pilota(p) { return sw((IND.piloti[p] || [])[0]) + esc(nm(p)); }
  function giroPerfetto() {
    var X = IND.fatti.perfetto, Y = X.piloti, P = Object.keys(Y).filter(function (p) { return Y[p][1] >= 10; }).sort(function (a, b) { return Y[a][0] - Y[b][0]; });
    return '<section class="block"><h2>The perfect lap</h2><p class="lead">If every driver had joined his three best sectors in Q3, pole would have changed hands ' + X.pole.length + ' times out of ' + X.gare + '.</p>'
      + guida(['A lap has three sectors, and almost nobody does all three at their best on the same lap.', 'The perfect lap is the sum of a driver\'s three best sectors, taken from his completed laps in the same session.', 'The bar shows how many thousandths he left there on average: less is better. A driver who does more laps has more sectors to choose from, so he looks slightly worse.', 'It is a theoretical limit: the battery spent in one sector is missing in the next.'], esc(gp(IND.gare[X.pole[0][0] - 1].gp)) + ': ' + esc(nm(X.pole[0][2])) + ' finished P' + X.pole[0][3] + '. With his three best sectors he would have beaten even the perfect lap of ' + esc(nm(X.pole[0][1])) + '.')
      + '<div class="due"><div class="tbl"><table class="t"><thead><tr><th>Race</th><th>On pole</th><th>With the perfect lap</th></tr></thead><tbody>'
      + X.pole.map(function (z) { return '<tr><td><a href="#telemetria/confronto/' + z[0] + '">' + esc(gp(IND.gare[z[0] - 1].gp)) + '</a></td><td class="pil">' + pilota(z[1]) + '</td><td class="pil">' + pilota(z[2]) + ' <small class="note">was P' + z[3] + '</small></td></tr>'; }).join('')
      + '</tbody></table></div><div class="col"><p class="tit">Thousandths left on average</p>' + barrette(P.map(function (p) { return [pilota(p), [Y[p][0]], n0(Y[p][0])]; }), Y[P[P.length - 1]][0]) + '</div></div>'
      + '<p class="note">Dry qualifying only, and for the average only sessions with at least two completed laps. From 2018 to 2025 pole would have changed hands ' + X.prima[0] + ' times out of ' + X.prima[1] + '. The 2026 sectors are checked against the FIA documents.</p></section>';
  }
  function nelTraffico() {
    var X = IND.fatti.traffico, Y = X.piloti, due = function (p) { return Y[p][0] + Y[p][1]; }, P = Object.keys(Y).filter(function (p) { return Y[p][2] >= 300; }).sort(function (a, b) { return due(b) - due(a); }), u = P[P.length - 1];
    var G = Object.keys(X.gare).sort(function (a, b) { return X.gare[b] - X.gare[a]; }), dove = function (r) { return '<a href="#telemetria/gara/' + r + '">' + esc(gp(IND.gare[r - 1].gp)) + '</a>'; };
    return '<section class="block"><h2>Who races in traffic</h2><p class="lead">' + esc(nm(P[0])) + ' started ' + due(P[0]) + ' laps out of a hundred less than two seconds behind another car. ' + esc(nm(u)) + ' ' + due(u) + '.</p>'
      + guida(['The dark part is the laps started less than one second behind the car ahead, the light part between one and two.', 'This is where time is lost: the chart “What it costs to follow” says how much.', 'Any car ahead on track counts, even one about to be lapped.'])
      + '<div class="key"><span><i></i>less than 1 second</span><span><i style="background:var(--range)"></i>1 to 2 seconds</span></div><div class="mezza">' + barrette(P.map(function (p) { return [pilota(p), [Y[p][0], Y[p][1]], due(p)]; }), due(P[0])) + '</div>'
      + '<p class="note">Normal laps of ' + G.length + ' dry races: no safety car, no stops, no first three laps. The tightest race is ' + dove(G[0]) + ', ' + X.gare[G[0]] + ' laps out of a hundred under two seconds. The most spread out is ' + dove(G[G.length - 1]) + ', ' + X.gare[G[G.length - 1]] + '.</p></section>';
  }
  function persiCoiRitiri(p) { return IND.fatti.ritiri.filter(function (z) { return z[1] === p; }).reduce(function (a, z) { return a + z[6]; }, 0); }
  function costoRitiri() {
    var L = IND.fatti.ritiri, P = L.map(function (z) { return z[1]; }).filter(function (p, i, v) { return v.indexOf(p) === i; }).sort(function (a, b) { return persiCoiRitiri(b) - persiCoiRitiri(a); });
    return '<section class="block"><h2>How many points the retirements cost</h2><p class="lead">' + P.slice(0, 3).map(function (p, i) { return esc(nm(p)) + (i ? ' ' : ' lost ') + persiCoiRitiri(p); }).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.</p>'
      + guida(['We count the points of the place that the driver held at his last crossing of the finish line.', 'A driver who stopped on the first lap, or did not start, counts for his grid slot.', 'It is not a prediction: nobody knows how it would have ended. It says what the lost place was worth.'])
      + '<div class="mezza">' + barrette(P.map(function (p) { return [pilota(p), [persiCoiRitiri(p)], persiCoiRitiri(p)]; }), persiCoiRitiri(P[0])) + '</div><details style="min-width:0"><summary>See every retirement from the points</summary><div class="tbl"><table class="t"><thead><tr><th>Race</th><th>Driver</th><th>Why</th><th class="num hide-s">Lap</th><th class="num">Was</th><th class="num">Points</th></tr></thead><tbody>'
      + L.map(function (z) { return '<tr><td><a href="#telemetria/gara/' + z[0] + '">' + esc(gp(IND.gare[z[0] - 1].gp)) + '</a></td><td class="pil">' + pilota(z[1]) + '</td><td>' + mag(dato(z[2])) + '</td><td class="num hide-s">' + z[3] + ' of ' + z[4] + '</td><td class="num">P' + z[5] + '</td><td class="num">' + z[6] + '</td></tr>'; }).join('') + '</tbody></table></div></details></section>';
  }
  function som(a, b) { return a + b; }
  function usciti() {
    var L = Object.keys(IND.fuori).filter(function (p) { return IND.piloti[p] && IND.piloti[p][3] >= 5; }).map(function (p) { return { p: p, v: IND.fuori[p], n: IND.fuori[p].reduce(som) }; }).sort(function (a, b) { return b.n - a.n; }), mx = L[0].n;
    return '<table class="t"><thead><tr><th>Driver</th><th class="num">Total</th><th class="num">Practice</th><th class="num">Qualifying</th><th class="num">Race</th></tr></thead><tbody>'
      + L.map(function (z) { return '<tr><td class="pil">' + sw(IND.piloti[z.p][0]) + esc(nm(z.p)) + '</td><td class="num cb"><span style="width:' + z.n / mx * 100 + '%"></span><b>' + z.n + '</b></td>' + z.v.map(function (n) { return '<td class="num">' + n + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function penalita() {
    var Z = IND.pene, P = Object.keys(Z.piloti).sort(function (a, b) { var x = Z.piloti[a], y = Z.piloti[b]; return y[0] - x[0] || y[1] - x[1]; });
    var barra = function (n, mx) { return '<td class="num cb"><span style="width:' + n / mx * 100 + '%"></span><b>' + n + '</b></td>'; }, mag = function (t) { return esc(t.charAt(0).toUpperCase() + t.slice(1)); };
    var r = function (g) { return IND.gare.filter(function (x) { return x.gp === g || x.gp === { 'Bahrain Grand Prix': 'Malaysian Grand Prix' }[g]; })[0]; }, A = Z.altre;
    var L = Z.arrivi.slice().sort(function (a, b) { return r(a[0]).r - r(b[0]).r || b[1] - a[1] || a[4] - b[4]; });
    return '<section class="block"><h2>Penalties in the race</h2><p class="lead">In races and sprints the stewards gave ' + Z.quante + '. In ' + L.length + ' cases the driver was classified lower than where he crossed the line.</p><div class="due"><div class="tbl"><table class="t"><thead><tr><th>What for</th><th class="num">How many</th></tr></thead><tbody>'
      + Z.motivi.map(function (m) { return '<tr><td>' + mag(dato(m[0])) + '</td>' + barra(m[1], Z.motivi[0][1]) + '</tr>'; }).join('') + '</tbody></table></div><div class="tbl"><table class="t"><thead><tr><th>Driver</th><th class="num">Penalties</th><th class="num">Places lost</th><th class="num">Points lost</th></tr></thead><tbody>'
      + P.map(function (p) { var z = Z.piloti[p]; return '<tr><td class="pil">' + sw(IND.piloti[p][0]) + esc(nm(p)) + '</td>' + barra(z[0], Z.piloti[P[0]][0]) + '<td class="num">' + (z[1] || '–') + '</td><td class="num">' + (z[2] || '–') + '</td></tr>'; }).join('')
      + '</tbody></table></div></div><h3 style="margin-top:28px">When they changed the result</h3><div class="tbl"><table class="t"><thead><tr><th>Race</th><th>Driver</th><th>What for</th><th class="num">Position</th></tr></thead><tbody>'
      + L.map(function (x) { return '<tr><td><a href="#telemetria/gara/' + r(x[0]).r + '">' + esc(gp(r(x[0]).gp)) + '</a>' + (x[1] ? ', sprint' : '') + '</td><td class="pil">' + sw(IND.piloti[x[2]][0]) + esc(nm(x[2])) + '</td><td>' + mag(dato(x[3])) + '</td><td class="num" style="white-space:nowrap">P' + x[4] + ' → <b>P' + x[5] + '</b></td></tr>'; }).join('')
      + '</tbody></table></div><p class="note">From the stewards\' decisions published by the FIA, compared with the race control messages. The places lost are those taken by drivers who finished behind within the seconds of the penalty; the time lost when a penalty is served at a stop is not visible here. Outside the race: ' + A.griglia + ' grid drops and ' + A.box + ' pit lane starts, almost all for the engine or for work not allowed on the car, ' + A.reprimenda + ' reprimands and ' + A.multa + ' fines for ' + n0(Z.multe / 1000) + ' thousand euros, suspended parts included.</p></section>';
  }
  function aiBox() {
    var B = IND.box, S = Object.keys(B), n = S.reduce(function (a, s) { return a + B[s][3]; }, 0), L = S.slice().sort(function (a, b) { return B[b][4] - B[a][4]; });
    return '<section class="block"><h2>Who is fastest in the pits</h2><p class="lead">' + (function () { var K = S.slice().sort(function (a, b) { return B[a][0] - B[b][0]; }), u = K[K.length - 1]; return 'At every stop ' + esc(sq(K[0])) + ' gains ' + n2(-B[K[0]][0]) + ' seconds on the middle stop. ' + esc(sq(u)) + ' loses ' + n2(B[u][0]) + '.'; })() + '</p>' + guida(['The number shows the seconds gained or lost at every stop, compared with the median stop of the same race.', 'On the right the faster teams, on the left the slower ones. The thin bar is the margin of error.', 'The time runs from pit lane entry to exit, so it also includes wing changes and penalties served.']) + chiave('faster', 'slower') + '<div class="mezza"><div class="chart" id="t-box"></div></div>'
      + '<p class="note">' + n + ' stops, official FIA times. Slow stops, at least 3 seconds longer than the median one, are ' + B[L[0]][4] + ' out of a hundred for ' + L.filter(function (k) { return B[k][4] === B[L[0]][4]; }).map(function (k) { return esc(sq(k)); }).join(', ') + ' and ' + B[L[L.length - 1]][4] + ' for ' + esc(sq(L[L.length - 1])) + '. Pit stop speed repeats from one season to the next; for slow stops this is not visible: <a href="#studi/box">the study</a>.</p></section>';
  }
  function totali() { return Object.keys(IND.pezzi).map(function (s) { return { s: s, v: IND.pezzi[s], n: IND.pezzi[s].reduce(function (a, b) { return a + (b || 0); }, 0) }; }).sort(function (a, b) { return b.n - a.n; }); }
  function frasePezzi() {
    var T = totali(), u = T[T.length - 1], g = IND.gare.map(function (x, i) { return { gp: x.gp, n: T.reduce(function (a, z) { return a + (z.v[i] || 0); }, 0) }; }).sort(function (a, b) { return b.n - a.n; });
    return 'Before every race the teams declare their new parts to the FIA. In 2026 there are ' + n0(T.reduce(function (a, z) { return a + z.n; }, 0)) + ': ' + T[0].n + ' from ' + esc(sq(T[0].s)) + ', ' + u.n + ' from ' + esc(sq(u.s)) + '. The races with most new parts: ' + esc(gp(g[0].gp)) + ' (' + g[0].n + ') and ' + esc(gp(g[1].gp)) + ' (' + g[1].n + ').';
  }
  function pezzi(el) {
    var T = totali(), G = IND.gare, W = Math.max(300, el.clientWidth), l = W < 520 ? 104 : 128, c = (W - l - 34) / G.length, h = Math.max(20, Math.min(28, c)), H = T.length * h + 22, s = '';
    var mx = Math.max.apply(null, T.map(function (z) { return Math.max.apply(null, z.v); }));
    T.forEach(function (z, i) {
      s += '<text class="nome" x="0" y="' + (i * h + h / 2 + 5) + '">' + esc(sq(z.s)) + '</text><text class="pt" x="' + W + '" y="' + (i * h + h / 2 + 5) + '" text-anchor="end">' + z.n + '</text>';
      z.v.forEach(function (n, k) {
        s += '<rect class="' + (n ? 'q1' : 'q0') + '" opacity="' + (n ? 0.22 + 0.78 * n / mx : 0.25).toFixed(2) + '" x="' + (l + k * c).toFixed(1) + '" y="' + (i * h + 1) + '" width="' + (c - 2).toFixed(1) + '" height="' + (h - 2) + '" rx="2"><title>' + esc(sq(z.s)) + ', ' + esc(gp(G[k].gp)) + ': ' + (n == null ? 'sheet not read' : n === 1 ? '1 part' : n + ' parts') + '</title></rect>';
      });
    });
    s += '<g class="ax">' + G.map(function (g, k) { return g.r === 1 || g.r % 5 === 0 || g.r === G.length ? '<text x="' + (l + k * c + c / 2 - 1).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle">' + g.r + '</text>' : ''; }).join('') + '</g>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="New parts declared to the FIA by each team, race by race. ' + T.map(function (z) { return esc(sq(z.s)) + ' ' + z.n; }).join(', ') + '">' + s + '</svg>';
  }
  function stagione(el) {
    var P0 = Object.keys(IND.piloti).filter(function (p) { return IND.piloti[p][3] >= 5; }).map(function (p) { var z = IND.piloti[p]; return { p: p, sq: z[0], su: z[1] / z[3], giu: z[2] / z[3] }; }).sort(function (a, b) { return (b.su - b.giu) - (a.su - a.giu); });
    var mx = Math.max.apply(null, P0.map(function (z) { return Math.max(z.su, z.giu); }));
    el.innerHTML = (IND.numeri ? inNumeri() : '') + gruppo('Qualifying')
      + '<section class="block"><h2>Team-mates</h2><p class="lead">Same car, two drivers: who is faster in qualifying? ' + duelli() + '</p>' + guida(['Each grey dot is a qualifying session. Left of the middle line the driver on the left was faster, right of it the driver on the right.', 'The further the dot from the line, the larger the gap: 1% is about 8 tenths per lap.', 'The coloured mark is the median, the typical gap.', 'The large numbers count the qualifying sessions ahead of the team-mate, the small ones the races.']) + '<div class="chart" id="t-comp2"></div><p class="note">The gap is from the last session that both ran. For the races, only those finished by both count.</p></section>'
      + (IND.fatti ? giroPerfetto() : '') + (IND.decimo ? unDecimo() : '') + contro25() + gruppo('The race')
      + '<section class="block"><h2>The tracks of 2026</h2><p class="lead">Tap a column title to sort them, or a track to open it.</p>' + guida(['<b>Full throttle</b>: the part of the lap with the pedal to the floor.', '<b>Safety car</b>: how likely it is to come out, virtual included.', '<b>One stop</b>: the seconds lost by stopping once.', '<b>Against 2025</b>: how much slower the 2026 pole is.', '<b>A tenth in Q1</b>: the places that a driver one tenth faster would have gained.', 'The grey bar behind the number lets you compare the tracks at a glance.']) + '<div class="tbl" id="t-piste"></div></section>'
      + (IND.studi && IND.studi.scia ? '<section class="block"><h2>What it costs to follow</h2><p class="lead">' + fraseScia() + '</p>' + guida(['Each pair of columns is a distance from the car ahead, when the lap starts.', 'The taller the column, the more time is lost per lap compared with a clear track.', 'The vertical line is the margin of error: if it reaches zero, the loss may be chance.']) + '<div class="key"><span><i></i>2026</span><span><i class="g"></i>2022-25</span></div><div class="chart" id="t-scia"></div><p class="note">It contains two things: dirty air, and a slower car ahead that holds you up.</p></section>' : '')
      + (IND.fatti ? nelTraffico() : '')
      + '<section class="block"><h2>Who overtakes and who is overtaken</h2><p class="lead">' + esc(nm(P0[0].p)) + ' has the best balance: ' + n1(P0[0].su) + ' overtakes made per race, ' + n1(P0[0].giu) + ' suffered.</p><div class="key"><span><i></i>made per race</span><span><i class="b"></i>suffered per race</span></div><div class="bl">'
      + P0.map(function (z) { return '<div class="row"><span class="lab">' + sw(z.sq) + esc(nm(z.p)) + '</span><span class="trk"><span class="mid"></span><span class="f l b" style="right:50%;width:' + z.giu / mx * 50 + '%"></span><span class="f r" style="left:50%;width:' + z.su / mx * 50 + '%"></span></span><span class="val">' + n1(z.giu) + ' · <b>' + n1(z.su) + '</b></span></div>'; }).join('')
      + '</div><p class="note">Sorted by the difference between made and suffered. It shows recoveries more than skill: a driver who starts at the back in a fast car overtakes a lot. The overtakes come from the timing points around the lap: checked against the positions at the finish line, they match 92 times out of 100.</p></section>'
      + (IND.box ? aiBox() : '') + (IND.fatti ? costoRitiri() : '') + gruppo('The teams and the rules')
      + (IND.pezzi ? '<section class="block"><h2>Who brings most new parts</h2><p class="lead">' + frasePezzi() + '</p><div class="chart" id="t-pezzi"></div><p class="note">One column per race: the brighter the colour, the more parts; the total is on the right. We count the items on the sheet that each team gives to the FIA: a new floor can be four of them. Many parts do not mean more speed: in our September study a new part was not followed by a jump in pace.</p></section>' : '')
      + (IND.pu ? motoriUsati() : '') + (IND.fuori ? '<section class="block"><h2>Who leaves the track most often</h2><p class="lead">Laps deleted by the FIA in 2026 for exceeding track limits.</p><div class="tbl" id="t-fuori">' + usciti() + '</div></section>' : '')
      + (IND.pene ? penalita() : '');
    if ($('t-scia')) scia($('t-scia'));
    if ($('t-pezzi')) pezzi($('t-pezzi'));
    if ($('t-box')) pallini($('t-box'), Object.keys(IND.box).sort(function (a, b) { return IND.box[a][0] - IND.box[b][0]; }).map(function (k) { var z = IND.box[k]; return { nome: sq(k), v: [-z[0], -z[2], -z[1]] }; }), n2, ['slower', 'faster'], true);
    var c = $('t-comp2'), W = Math.max(300, c.clientWidth), str = W < 620, m = str ? 86 : 190, R = 46, lim = 1.2, x = function (v) { return m + (Math.max(-lim, Math.min(lim, v)) + lim) / (2 * lim) * (W - 2 * m); };
    var s = '<g class="grid">' + [-1, -0.5, 0, 0.5, 1].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="4" y2="' + (IND.compagni.length * R) + '"' + (v ? '' : ' class="zero"') + '/>'; }).join('') + '</g>';
    IND.compagni.forEach(function (z, i) {
      var y = i * R + 22, md = mediana(z.gap.map(function (g) { return g[1]; }));
      s += '<text class="nome" x="0" y="' + y + '">' + esc(str ? z.a : nm(z.a)) + '</text><text class="nome" x="' + W + '" y="' + y + '" text-anchor="end">' + esc(str ? z.b : nm(z.b)) + '</text>'
        + '<text class="sub" x="0" y="' + (y + 15) + '">' + (str ? '' : esc(sq(z.sq)) + ', ') + 'race ' + z.g[0] + '</text><text class="sub" x="' + W + '" y="' + (y + 15) + '" text-anchor="end">race ' + z.g[1] + '</text>'
        + '<text class="pt" x="' + (m - 12) + '" y="' + (y + 6) + '" text-anchor="end">' + z.q[0] + '</text><text class="pt" x="' + (W - m + 12) + '" y="' + (y + 6) + '">' + z.q[1] + '</text>'
        + z.gap.map(function (g) { return '<circle class="pu" cx="' + x(g[1]).toFixed(1) + '" cy="' + y + '" r="4"><title>' + esc(gp(IND.gare[g[0] - 1].gp)) + ': ' + esc(nm(g[1] < 0 ? z.a : z.b)) + ' ahead by ' + n2(Math.abs(g[1])) + '%</title></circle>'; }).join('')
        + '<rect class="' + (md < 0 ? 'q1' : 'q2') + '" x="' + (x(md) - 2.5) + '" y="' + (y - 12) + '" width="5" height="24" rx="2"><title>Median ' + n2(Math.abs(md)) + '% for ' + esc(nm(md < 0 ? z.a : z.b)) + '</title></rect>';
    });
    c.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (IND.compagni.length * R + 40) + '" height="' + (IND.compagni.length * R + 40) + '" role="img" aria-label="Qualifying gap between team-mates">' + s + '<g class="ax">' + [-1, 0, 1].map(function (v) { return '<text x="' + x(v) + '" y="' + (IND.compagni.length * R + 16) + '" text-anchor="middle">' + (v ? '1%' : 'level') + '</text>'; }).join('') + '<text class="verso" x="' + m + '" y="' + (IND.compagni.length * R + 34) + '">← he is faster</text><text class="verso" x="' + (W - m) + '" y="' + (IND.compagni.length * R + 34) + '" text-anchor="end">he is faster →</text></g></svg>';
    var COL = [['r', 'Track'], ['pieno', 'Full throttle'], ['sc', 'Safety car'], ['pit', 'One stop'], ['sorp', 'Overtakes'], ['d25', 'Against 2025'], ['dec', 'A tenth in Q1'], ['casella', '2026 winner']];
    var val = function (g, k) { return k === 'sc' ? g.sc[0] : g[k]; };
    var tab = function () {
      var L = IND.gare.slice().sort(function (a, b) { return st.ord === 'r' ? a.r - b.r : (val(b, st.ord) || 0) - (val(a, st.ord) || 0); });
      var cella = function (g, k, t, max) { return '<td class="num cb"><span style="width:' + Math.max(0, val(g, k) || 0) / max * 100 + '%"></span><b>' + t + '</b></td>'; };
      $('t-piste').innerHTML = '<table class="t"><thead><tr>' + COL.map(function (k) { return '<th' + (k[0] === 'r' || k[0] === 'casella' ? '' : ' class="num"') + ' aria-sort="' + (st.ord === k[0] ? (k[0] === 'r' ? 'ascending' : 'descending') : 'none') + '"><button type="button" class="ord" data-k="' + k[0] + '">' + k[1] + '</button></th>'; }).join('') + '</tr></thead><tbody>'
        + L.map(function (g) { return '<tr><td><a href="#telemetria/circuito/' + g.r + '">' + esc(gp(g.gp)) + '</a></td>' + cella(g, 'pieno', g.pieno == null ? 'wet' : n0(100 * g.pieno) + '%', 1) + cella(g, 'sc', n0(100 * g.sc[0]) + '%', 1) + cella(g, 'pit', g.pit ? n1(g.pit) + ' s' : '–', 35) + cella(g, 'sorp', n0(g.sorp), 260) + cella(g, 'd25', g.p25 ? segno(g.d25, n1) + ' s' : '–', 5) + cella(g, 'dec', g.dec == null ? '–' : n1(g.dec) + (g.dec === 1 ? ' place' : ' places'), 2) + '<td>' + esc(nm(g.primo)) + ', ' + (g.casella ? 'P' + g.casella : 'from the pits') + '</td></tr>'; }).join('') + '</tbody></table>';
    };
    tab();
    $('t-piste').addEventListener('click', function (ev) { if (ev.target.dataset.k) { st.ord = ev.target.dataset.k; tab(); } });
  }
  function conti() {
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
  var RIGHE = [
    ['q', 'Average qualifying position', n1, 0], ['livello', 'Qualifying speed in equal cars, thousandths', function (v) { return segno(v, n0); }, 1], ['arrivo', 'Average finish, when he finishes', n1, 0],
    ['recupero', 'Places gained from start to finish', function (v) { return segno(v, n1); }, 1], ['via', 'Places gained on the first lap', function (v) { return segno(v, n1); }, 1],
    ['su', 'Overtakes made per race', n1, 1], ['giu', 'Overtakes suffered per race', n1, 0], ['persi', 'Places lost to penalties', n0, 0], ['lascia', 'Thousandths left in qualifying', n0, 0], ['ritiri', 'Points lost to retirements', n0, 0]];
  function strisce(el, T, A, B) {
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
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + RIGHE.length * h + '" height="' + RIGHE.length * h + '" role="img" aria-label="' + esc(nm(A.p)) + ' and ' + esc(nm(B.p)) + ' against all the other drivers">' + s + '</svg>';
  }
  function esempioP(T, A) {
    var m = RIGHE.filter(function (R) { return A[R[0]] != null; }).map(function (R) { return { R: R, posto: 1 + T.filter(function (z) { return z[R[0]] != null && (R[3] ? z[R[0]] > A[R[0]] : z[R[0]] < A[R[0]]); }).length }; }).sort(function (a, b) { return a.posto - b.posto; })[0];
    return esc(nm(A.p)) + ', in the row “' + m.R[1].toLowerCase().replace(/, .*$/, '') + '”, has ' + m.R[2](A[m.R[0]]) + ': ' + (m.posto === 1 ? 'he is the best of all' : 'he ranks ' + ord(m.posto) + ' of ' + T.length) + '.';
  }
  function garaPerGara(el, p) {
    var G = IND.schede[p].gare, W = Math.max(300, el.clientWidth), str = W < 560, l = str ? 92 : 128, r = str ? 92 : 116, h = 24, H = G.length * h + 22, x = function (v) { return W - r - 10 - (v - 1) / 21 * (W - l - r - 20); }, COME = ['', 'failure', 'accident', 'did not start'];
    var s = '<rect x="' + (x(10) - (x(9) - x(10)) / 2).toFixed(1) + '" y="0" width="' + (x(1) - x(10) + x(9) - x(10)).toFixed(1) + '" height="' + (H - 22) + '" fill="var(--track)" opacity=".55"/><g class="grid">' + [1, 10, 20].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="0" y2="' + (H - 18) + '"/>'; }).join('') + '</g>';
    G.forEach(function (g, i) {
      var y = i * h + h / 2, c = g[3] < g[2] ? 'p1' : g[3] > g[2] ? 'p2' : 'p0', gara = gp(IND.gare[g[0] - 1].gp);
      s += '<a href="#telemetria/gara/' + g[0] + '"><text class="nome" x="0" y="' + (y + 4) + '">' + esc(gara) + '</text></a>';
      if (g[2] && !g[4]) s += '<rect class="iv ' + c + '" x="' + Math.min(x(g[2]), x(g[3])) + '" y="' + (y - 1.5) + '" width="' + Math.abs(x(g[2]) - x(g[3])) + '" height="3"/>';
      if (g[2]) s += '<circle cx="' + x(g[2]) + '" cy="' + y + '" r="4.5" fill="var(--bg)" stroke="var(--muted)" stroke-width="2"><title>' + esc(gara) + ', start P' + g[2] + '</title></circle>';
      if (!g[4]) s += '<circle class="ps ' + c + '" cx="' + x(g[3]) + '" cy="' + y + '" r="6"><title>' + esc(gara) + ', finish P' + g[3] + '</title></circle>';
      s += '<text class="num" x="' + W + '" y="' + (y + 4) + '" text-anchor="end">' + (g[2] ? 'P' + g[2] + ' → ' : '') + (g[4] ? COME[g[4]] : '<tspan style="font-weight:700">P' + g[3] + '</tspan>') + '</text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="group" aria-label="Grid and finish of ' + esc(nm(p)) + ' in every race">' + s + '<g class="ax">' + [20, 10, 1].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 3) + '" text-anchor="middle">P' + v + '</text>'; }).join('') + '</g></svg>';
  }
  function piloti(el) {
    var T = conti(), di = function (p) { return T.filter(function (z) { return z.p === p; })[0]; }, compagno = function (p) { var k = IND.compagni.filter(function (z) { return z.a === p || z.b === p; })[0]; return k ? k.a === p ? k.b : k.a : T[0].p === p ? T[1].p : T[0].p; };
    if (!di(st.pa)) st.pa = T[0].p;
    if (!di(st.pb) || st.pb === st.pa) st.pb = compagno(st.pa);
    var A = di(st.pa), B = di(st.pb), k = IND.compagni.filter(function (z) { return z.a === A.p && z.b === B.p || z.a === B.p && z.b === A.p; })[0], v = function (n, uno, tanti) { return n + ' ' + (n === 1 ? uno : tanti); };
    var duello = function (cosa) { return k ? ' Ahead of ' + esc(nm(B.p)) + ' ' + v(k[cosa][k.a === A.p ? 0 : 1], 'time', 'times') + ', behind ' + k[cosa][k.a === A.p ? 1 : 0] + '.' : ''; };
    var ko = [[A.ko[0], 'failure', 'failures'], [A.ko[1], 'accident', 'accidents'], [A.ko[2], 'did not start', 'did not start']].filter(function (z) { return z[0]; }).map(function (z) { return v(z[0], z[1], z[2]); }).join(', ');
    el.innerHTML = '<section class="block"><div class="block-head"><div><h2>A driver\'s profile</h2><p class="lead">The 2026 season in numbers, from the official documents.</p></div><div class="scelte">' + menu('t-pa', T, A.p, 'Driver') + '<span class="note">v</span>' + menu('t-pb', T, B.p, 'Driver to compare') + '</div></div>'
      + '<div class="tiles sei">' + tile('Championship', 'P' + A.posto + ' <small>' + v(A.punti, 'point', 'points') + '</small>', A.vinte ? v(A.vinte, 'win', 'wins') + ', ' + v(A.podi, 'podium', 'podiums') + '.' : A.podi ? v(A.podi, 'podium', 'podiums') + ', no wins.' : A.punto ? 'In the points ' + v(A.punto, 'time', 'times') + ' in ' + A.n + ' races.' : 'Never in the points in ' + A.n + ' races.')
      + tile('Qualifying', n1(A.q) + ' <small>on average</small>', (A.pole ? A.pole + (A.pole === 1 ? ' pole. ' : ' poles. ') : '') + (A.q3 ? 'In the top ten ' + v(A.q3, 'time', 'times') + ' of ' + A.nq : 'Never in the top ten') + '.' + duello('q'))
      + tile('Finish', n1(A.arrivo) + ' <small>on average, when he finishes</small>', 'At the finish line ' + v(A.fin, 'time', 'times') + ' of ' + A.n + '.' + duello('g'))
      + tile('At the start', segno(A.via, n1) + ' <small>places</small>', 'Gained or lost on average on the first lap, over ' + v(A.partenze, 'start', 'starts') + '.')
      + tile('Overtakes', n0(A.fatti) + ' <small>made</small>', n0(A.subiti) + ' suffered, in ' + A.n + ' races.')
      + tile('Retirements', String(A.n - A.fin), (ko ? ko.replace(/^./, function (x) { return x.toUpperCase(); }) + (A.ritiri ? ': the places lost were worth ' + v(A.ritiri, 'point', 'points') : '') + '. ' : '') + (A.pene ? v(A.pene, 'penalty', 'penalties') + ' in the race' + (A.persi ? ', ' + v(A.persi, 'place lost', 'places lost') : '') + '.' : 'No race penalties.')) + '</div></section>'
      + '<section class="block"><h2>Against the others</h2><p class="lead">One dot per driver, one row per measure. Further right is better.</p>' + guida(['The grey dots are the other drivers: they show whether a gap is normal or rare.', 'Next to each row is the value, and in small print the rank among the ' + T.length + ' drivers who ran at least five races.', 'A driver who starts at the front has little to gain at the start and in the race: read those rows together with the first one.', '<b>Thousandths left in qualifying</b>: the difference between the best lap and the three best sectors joined together. <b>Points lost to retirements</b>: what the place they held was worth. Both are explained in <a href="#telemetria/stagione">Season</a>.'], esempioP(T, A)) + '<div class="key"><span><i></i>' + esc(nm(A.p)) + '</span><span><i class="b"></i>' + esc(nm(B.p)) + '</span><span><i class="g"></i>the others</span></div><div class="chart" id="t-str"></div>'
      + '<p class="note">Speed in equal cars is an estimate, <a href="#studi/pilota">here is how we measure it</a>; the rest are facts.</p></section>'
      + '<section class="block"><h2>Race by race</h2><p class="lead">Where he started and where he finished: ' + esc(nm(A.p)) + '. Tap a race to see it lap by lap.</p><div class="key"><span><i class="vuoto"></i>start</span><span><i></i>finished further up</span><span><i class="b"></i>finished further back</span><span><i class="g"></i>same place</span></div><div class="chart" id="t-gpg"></div><p class="note">The grey band is the points zone. The grid is the real one, after penalties. For the start, only starts from the grid count, not from the pits.</p></section>';
    history.replaceState(null, '', '#telemetria/piloti/' + A.p);
    strisce($('t-str'), T, A, B); garaPerGara($('t-gpg'), A.p);
    [['t-pa', 'pa'], ['t-pb', 'pb']].forEach(function (z) { $(z[0]).addEventListener('change', function (ev) { st[z[1]] = ev.target.value; if (z[1] === 'pa') st.pb = null; ridisegna(); }); });
  }
  var DISEGNA = { batteria: batteria, confronto: confronto, gara: gara, circuito: circuito, stagione: stagione, piloti: piloti, squadre: squadreForti };
  function senzaGara() { return st.s === 'stagione' || st.s === 'piloti' || st.s === 'squadre'; }
  function salta(el) {
    var H = Array.prototype.slice.call(el.querySelectorAll('.block h2, .gruppo')), n = document.createElement('nav');
    if (H.length < 5) return;
    n.className = 'salta'; n.setAttribute('aria-label', 'On this page');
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
    try { DISEGNA[st.s](el); if (senzaGara()) salta(el); } catch (e) { el.innerHTML = '<p class="errore">This screen did not load: try to reload the page (' + esc(e.message) + ').</p>'; }
  }
  function leggi(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); }); }
  function vai(r, s) {
    if (r !== st.r) st.evid = null;
    st.r = r; st.s = DISEGNA[s] ? s : SCHERMATE[0][0];
    var url = '#telemetria/' + st.s + (senzaGara() ? '' : '/' + st.r); if (location.hash !== url) history.replaceState(null, '', url);
    if (GARE[r] || senzaGara()) { D = GARE[r]; ridisegna(); return; }
    $('t-corpo').style.opacity = '.45';
    leggi('telemetria/' + (r < 10 ? '0' : '') + r + '.json').then(function (x) {
      var V = (IND.vittoria || {})[x.gp] || {}; x.g.piloti.forEach(function (p) { if (V[p.p]) p.vi = V[p.p]; });
      GARE[r] = x; if (st.r === r) { D = x; ridisegna(); } })
      .catch(function (e) { $('t-corpo').style.opacity = ''; $('t-corpo').innerHTML = '<p class="errore">The data of this race did not load (' + esc(e.message) + ').</p>'; });
  }
  function apri() {
    var h = location.hash.split('/'), el = $('s-telemetria');
    if (h[1] === 'piloti' && h[2]) { st.pa = h[2].toUpperCase(); st.pb = null; }
    if (IND) { if (h[2] && +h[2] !== st.r || h[1] && h[1] !== st.s) vai(+h[2] || st.r, h[1] || st.s); return; }
    el.innerHTML = '<p class="stato">Loading the telemetry…</p>';
    leggi('telemetria/indice.json').then(function (x) {
      IND = x;
      if (x.batteria === 'no') { SCHERMATE.shift(); delete DISEGNA.batteria; }
      if (!x.studi || !x.studi.misure) { SCHERMATE.pop(); delete DISEGNA.squadre; }
      el.innerHTML = '<div class="intro"><p class="eyebrow">Telemetry 2026</p><h1>What the cars do on track</h1><p class="lead">' + (DISEGNA.batteria ? 'Battery, speed' : 'Speed') + ', overtakes and tyres, race by race. All from public data, with the error written when it is an estimate.</p></div>'
        + '<div class="barra"><label class="vh" for="t-gp">Race</label><select class="sel" id="t-gp">' + x.gare.slice().reverse().map(function (g) { return '<option value="' + g.r + '">' + esc(gp(g.gp)) + ' · ' + P.dataBreve(g.data) + '</option>'; }).join('') + '</select>'
        + '<div class="chips" id="t-sch" role="group" aria-label="Screen">' + SCHERMATE.map(function (s) { return '<button type="button" class="chip" data-k="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div></div><div id="t-corpo"></div>'
        + '<p class="note fonte">Telemetry: <a href="https://github.com/TracingInsights/2026" target="_blank" rel="noopener">TracingInsights</a> (<a href="telemetria/LICENSE-TracingInsights.txt">Apache 2.0 licence</a>), extracted with FastF1 and processed by PoleLap. Energy limits and zones: FIA documents of each race.</p>';
      $('t-gp').addEventListener('change', function (ev) { vai(+ev.target.value, st.s); });
      $('t-sch').addEventListener('click', function (ev) { if (ev.target.dataset.k) vai(st.r, ev.target.dataset.k); });
      vai(+h[2] || x.gare[x.gare.length - 1].r, h[1]);
    }).catch(function (e) { el.innerHTML = '<p class="errore">The telemetry did not load (' + esc(e.message) + ').</p>'; });
  }
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (!$('s-telemetria').hidden) ridisegna(); }, 200); });
  window.TELEMETRIA = { apri: apri, pallini: pallini, motori: MOTORI, scia: function (el, x) { var mio = IND; IND = x; scia(el); IND = mio; } };
})();
