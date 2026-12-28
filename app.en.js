/* app.en.js: scritto da sito_en.py partendo da app.js. Non si modifica a mano. */
'use strict';
const AZIONI = {};
const D = {};
(function () {
  var REPO = 'https://github.com/Roger7111/polelap';
  var NOMI = { ANT: 'Antonelli', RUS: 'Russell', LEC: 'Leclerc', HAM: 'Hamilton', NOR: 'Norris', PIA: 'Piastri', VER: 'Verstappen', HAD: 'Hadjar', HUL: 'Hülkenberg', COL: 'Colapinto', GAS: 'Gasly', BOR: 'Bortoleto', LIN: 'Lindblad', OCO: 'Ocon', BEA: 'Bearman', SAI: 'Sainz', LAW: 'Lawson', ALB: 'Albon', ALO: 'Alonso', PER: 'Pérez', BOT: 'Bottas', STR: 'Stroll', TSU: 'Tsunoda', CAM: 'Câmara', HIR: 'Hirakawa', DOO: 'Doohan', CRA: 'Crawford', BEG: 'Beganovic', VET: 'Vettel', RIC: 'Ricciardo', RAI: 'Räikkönen' };
  var TC = { 'Mercedes': '#00A88E', 'Ferrari': '#E8002D', 'McLaren': '#FF8000', 'Red Bull Racing': '#3671C6', 'Aston Martin': '#229971', 'Alpine': '#0093CC', 'Audi': '#9B1B30', 'Racing Bulls': '#6C8FF0', 'Williams': '#1868DB', 'Haas F1 Team': '#9AA0A6', 'Cadillac': '#C8A95B' };
  var SQ = { 'Haas F1 Team': 'Haas' };
  var GP = { 'Australian': 'Australia', 'Chinese': 'China', 'Japanese': 'Japan', 'Miami': 'Miami', 'Canadian': 'Canada', 'Monaco': 'Monaco', 'Barcelona-Catalunya': 'Barcelona', 'Barcelona': 'Barcelona', 'Austrian': 'Austria', 'British': 'Great Britain', 'Belgian': 'Belgium', 'Hungarian': 'Hungary', 'Dutch': 'Netherlands', 'Italian': 'Italy', 'Spanish': 'Spain', 'Azerbaijan': 'Azerbaijan', 'Malaysian': 'Malaysia', 'Singapore': 'Singapore', 'United States': 'United States', 'Mexico City': 'Mexico City', 'São Paulo': 'São Paulo', 'Sao Paulo': 'São Paulo', 'Las Vegas': 'Las Vegas', 'Qatar': 'Qatar', 'Abu Dhabi': 'Abu Dhabi', 'Bahrain': 'Bahrain', 'Saudi Arabian': 'Saudi Arabia', 'Emilia Romagna': 'Emilia-Romagna', 'Portuguese': 'Portugal', 'Turkish': 'Turkey', 'Mexican': 'Mexico' };
  var SESS = { FP1: 'Practice 1', FP2: 'Practice 2', FP3: 'Practice 3', Qualifica: 'Qualifying', Gara: 'Race', Sprint: 'Sprint', SQ: 'Sprint Qualifying', 'Sprint Qualifying': 'Sprint Qualifying', 'Sprint Shootout': 'Sprint Qualifying' };
  var PISTA = { power: 'fast', aero: 'high-downforce', balanced: 'balanced', street: 'street' };
  var MESI = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TZ = 'Europe/Rome';
  var nf0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var nf2 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fDay = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  var fTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  var fData = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  var fGiorno = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DATI = {"Sereno": "Clear sky", "Prevalentemente sereno": "Mostly clear", "Parzialmente nuvoloso": "Partly cloudy", "Coperto": "Overcast", "Nebbia": "Fog", "Nebbia con brina": "Rime fog", "Pioggerella leggera": "Light drizzle", "Pioggerella moderata": "Moderate drizzle", "Pioggerella intensa": "Heavy drizzle", "Pioggia leggera": "Light rain", "Pioggia moderata": "Moderate rain", "Pioggia intensa": "Heavy rain", "Neve leggera": "Light snow", "Neve moderata": "Moderate snow", "Neve intensa": "Heavy snow", "Rovesci leggeri": "Light showers", "Rovesci moderati": "Moderate showers", "Rovesci violenti": "Violent showers", "Temporale": "Thunderstorm", "Temporale con grandine": "Thunderstorm with hail", "Temporale con grandine intensa": "Thunderstorm with heavy hail", "N/D": "n/a", "Asciutto": "Dry", "Pioggia in gara": "Rain in the race", "Safety Car prolungata": "Long safety car", "Pioggia in qualifica": "Rain in qualifying", "Scenario nominale — condizioni secche standard.": "Normal scenario: standard dry conditions.", "Alta variabilità: il campo si comprime, i risultati diventano imprevedibili.": "High variability: the field closes up and the results become unpredictable.", "Campo compresso: svantaggio per chi ha già sorpassato, vantaggio per chi è in attacco.": "The field is closed up: bad for drivers who have already passed, good for drivers on the attack.", "Griglia mescolata: partenze anomale amplificano l'incertezza in gara.": "Mixed grid: unusual starting positions make the race more uncertain.", "Barcellona-Catalunya": "Barcelona-Catalunya", "Montecarlo": "Monte Carlo", "Per il 2027 Pirelli ha annunciato gomme che calano di più: a inizio stagione questi numeri possono essere bassi.": "For 2027 Pirelli has announced tyres that drop off more: at the start of the season these numbers can be too low.", "guasto": "failure", "incidente": "accident", "non partito": "did not start", "penalità non scontata": "penalty not served", "velocità in pit lane": "pit lane speeding", "bandiere gialle": "yellow flags", "bandiere blu": "blue flags", "vantaggio fuori pista": "off-track advantage", "rientro pericoloso": "unsafe return to the track", "limiti della pista": "track limits", "collisione": "collision", "guida scorretta": "improper driving", "ostacolo": "impeding", "safety car": "safety car", "partenza": "start", "uscita dai box": "pit exit", "motore": "engine", "parco chiuso": "parc fermé", "tecnica": "technical", "istruzioni della direzione gara": "race director's instructions", "altro": "other"};
  function dato(s) { return DATI[s] || s; }
  function nm(c) { return NOMI[c] || c; }
  function sq(t) { return SQ[t] || t || ''; }
  function col(t) { return TC[t] || 'var(--muted)'; }
  function gp(n) { var b = String(n || '').replace(/ \d{4}$/, '').replace(/ Sprint$/, '').replace(/ Grand Prix$/, '').replace(/ GP$/, ''); return GP[b] || b; }
  function pct(p) {
    if (p == null || isNaN(p)) return '–';
    var v = p * 100;
    if (v <= 0) return '0%';
    if (v < 0.1) return '<0.1%';
    if (v > 99.9 && v < 100) return '>99.9%';
    if (v > 99 && v < 100) return nf1.format(v) + '%';
    return (v >= 10 ? nf0.format(v) : nf1.format(v)) + '%';
  }
  function dpp(d) {
    if (d == null || isNaN(d)) return '';
    var v = d * 100;
    if (Math.abs(v) < 0.05) return 'unchanged';
    return (v > 0 ? '+' : '−') + nf1.format(Math.abs(v)) + ' points';
  }
  function itDT(d) { return fDay.format(d) + ', ' + fTime.format(d); }
  function dataBreve(iso) { return fData.format(new Date(String(iso).slice(0, 10) + 'T12:00:00Z')); }
  function oraLocale(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || '');
    return m ? fGiorno.format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12))) + ' at ' + m[4] + ':' + m[5] : '';
  }
  function partsIn(ms, tz) {
    var o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(ms)).forEach(function (x) { if (x.type !== 'literal') o[x.type] = +x.value; });
    return o;
  }
  function zonedToUtc(s, tz) {
    var a = String(s).split('T'), d = a[0].split('-').map(Number), t = (a[1] || '00:00').split(':').map(Number);
    var want = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]), g = want;
    for (var i = 0; i < 2; i++) { var p = partsIn(g, tz); g -= Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - want; }
    return new Date(g);
  }
  function urlCartella(nomeGara, anno) { return REPO + '/tree/main/track_record/' + encodeURIComponent(String(nomeGara).replace(/ /g, '_') + '_' + anno); }
  function drv(code, team, extra) {
    return '<div class="drv"><span class="sw" style="--c:' + col(team) + '"></span><span><b>' + esc(nm(code)) + '</b><small>' + esc(sq(team)) + (extra || '') + '</small></span></div>';
  }
  function sw(team) { return '<span class="sw" style="--c:' + col(team) + '"></span>'; }
  function pcell(p, delta) {
    var w = Math.max(0, Math.min(100, (p || 0) * 100));
    return '<div class="pc"><span class="bar"><i style="width:' + w + '%"></i></span><span class="v">' + pct(p) + (delta != null ? '<span class="dl">' + dpp(delta) + '</span>' : '') + '</span></div>';
  }
  function rcell(lo, hi, mid, n) {
    if (!lo || !hi) return '<span class="note">–</span>';
    var x = function (v) { return (v - 1) / Math.max(1, n - 1) * 100; };
    var tit = '80% range: from P' + lo + ' to P' + hi + (mid ? ', average position ' + nf1.format(mid) : '');
    return '<div class="rg" title="' + tit + '"><span class="tr"><span class="s80" style="left:' + x(lo) + '%;width:' + Math.max(x(hi) - x(lo), 1.2) + '%"></span>'
      + (mid ? '<span class="dot" style="left:' + x(mid) + '%"></span>' : '') + '</span><span class="v">P' + lo + '–P' + hi + '</span></div>';
  }
  function fascia(s) { var m = /P(\d+)\D+P(\d+)/.exec(s || ''); return m ? [+m[1], +m[2]] : [0, 0]; }
  var guida = window.PAROLE.guida;
  function barList(rows, opt) {
    opt = opt || {};
    return '<div class="bl">' + rows.map(function (r) {
      var trk;
      if (opt.div) {
        var w = Math.min(50, Math.abs(r.v) / opt.max * 50);
        trk = '<span class="mid"></span><span class="f ' + (r.v >= 0 ? 'r' : 'l b') + '" style="' + (r.v >= 0 ? 'left:50%' : 'left:' + (50 - w) + '%') + ';width:' + w + '%"></span>';
      } else if (r.parts) {
        var left = 0;
        trk = r.parts.map(function (p, i) {
          var w2 = p.v / opt.max * 100, s = '<span class="f ' + (p.cls || '') + (i === r.parts.length - 1 ? ' r' : '') + '" style="left:calc(' + left + '% + ' + (i * 2) + 'px);width:' + w2 + '%"></span>';
          left += w2; return w2 > 0 ? s : '';
        }).join('');
      } else {
        trk = '<span class="f r ' + (r.cls || '') + '" style="left:0;width:' + Math.max(0, Math.min(100, r.v / opt.max * 100)) + '%"></span>' + (r.t == null ? '' : '<span class="tacca" style="left:' + Math.max(0, Math.min(100, r.t / opt.max * 100)) + '%"></span>');
      }
      return '<div class="row"><span class="lab">' + r.lab + '</span><span class="trk">' + trk + '</span><span class="val">' + r.txt + '</span></div>';
    }).join('') + '</div>';
  }
  function chipsHtml(id, voci, aria) {
    return '<div class="chips" id="' + id + '" role="group" aria-label="' + esc(aria) + '">' + voci.map(function (v) { return '<button type="button" class="chip" data-k="' + esc(v[0]) + '">' + esc(v[1]) + '</button>'; }).join('') + '</div>';
  }
  function premuto(id, k) { document.querySelectorAll('#' + id + ' [data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); }
  function suClic(id, fn) { document.querySelectorAll('#' + id + ' [data-k]').forEach(function (b) { b.addEventListener('click', function () { fn(b.dataset.k); }); }); }
  var cal = [], corsa = null, anno = '2026';
  var CHIUSE = ['2026'], OGGI = null;
  function stagioni(id) {
    var A = CHIUSE.filter(function (a) { return a < OGGI.anno; });
    return A.length ? '<div style="margin-top:20px">' + chipsHtml(id, [OGGI.anno].concat(A).map(function (a) { return [a, a]; }), 'Season') + '</div>' : '';
  }
  function passa(a) {
    (a === OGGI.anno ? Promise.resolve(OGGI.dati) : j('data/stagione_' + a + '.json')).then(function (x) {
      Object.assign(D, x); anno = a; cal = D.calendar.races; corsa = a === OGGI.anno ? OGGI.corsa : cal[cal.length - 1]; sceltoP = sceltoC = null;
      renderCampionato(); renderTrack(); disegnaCampionato();
    }).catch(niente);
  }
  var stato = { s: 'gara', sc: 'asciutto', ord: 'arrivo' };
  function renderWeekend() {
    var wi = D.weather_info || {}, tz = wi.tz || TZ;
    var sess = (wi.sessions || []).map(function (s) { return { name: s.name, d: zonedToUtc(s.dt, tz) }; });
    var gara = sess.filter(function (s) { return s.name === 'Gara'; })[0];
    var ns = (D.calendar || {}).next_session, nsd = ns ? new Date(ns.dt) : null;
    var rp = (D.race_prediction || []).slice().sort(function (a, b) { return b.p_win - a.p_win || b.p_podio - a.p_podio; });
    var fav = rp[0];
    var pole = (D.griglia || []).slice().sort(function (a, b) { return b.p_pole - a.p_pole; })[0];
    var citta = gp(corsa ? corsa.name : D.gp);
    var finita = !!(D.gara_reale && (D.arrivo_reale || []).length);
    var h = '<div class="hero"><div class="hero-main">';
    h += '<p class="eyebrow">' + (corsa ? 'Round ' + corsa.round + ' of ' + cal.length + ' · ' : '') + (finita ? 'race finished' : 'next Grand Prix') + '</p>';
    h += '<h1>' + esc(corsa ? corsa.name : D.gp) + '</h1>';
    h += '<p class="meta"><span>' + esc(dato(D.circuito)) + '</span><span>Track type: ' + (PISTA[D.tipo] || esc(D.tipo)) + '</span>' + (D.formato === 'sprint' ? '<span>Sprint weekend</span>' : '')
      + (gara ? '<span>Race ' + itDT(gara.d) + ', Italian time</span>' : '') + '</p>';
    if (nsd && nsd.getTime() > Date.now()) {
      var altroGp = ns.gp && gp(ns.gp) !== citta;
      h += '<p class="next"><span class="eyebrow">Next session</span><b>' + (SESS[ns.name] || esc(ns.name)) + (altroGp ? ' · ' + esc(gp(ns.gp)) : '') + '</b><span>' + itDT(nsd) + '</span><span class="cd" id="cd"></span></p>';
    }
    if (D.generato_at) {
      h += '<a class="stamp" href="' + (corsa ? urlCartella(corsa.name, anno) : REPO + '/tree/main/track_record') + '" target="_blank" rel="noopener"><i></i>Prediction of '
        + oraLocale(D.generato_at) + ' · every version is frozen on GitHub ↗</a>';
    }
    h += '</div>';
    if (finita) {
      var vin = D.arrivo_reale[0], pv = rp.filter(function (r) { return r.driver === vin.driver; })[0];
      var tre = (D.race_prediction || []).slice().sort(function (a, b) { return b.p_podio - a.p_podio; }).slice(0, 3).map(function (r) { return r.driver; });
      var podio = D.arrivo_reale.slice(0, 3).map(function (r) { return r.driver; });
      var presi = tre.filter(function (c) { return podio.indexOf(c) >= 0; }).length;
      h += '<aside class="fav" aria-label="How it went"><p class="eyebrow">Winner</p><p class="who">' + sw(vin.team) + esc(nm(vin.driver)) + ' <small>' + esc(sq(vin.team)) + '</small></p>';
      h += '<p class="fig">' + (pv ? pct(pv.p_win) : '–') + '</p><p class="note">the chance of winning that we gave him</p>';
      h += '<div class="split"><div class="kv"><span>Favourite · ' + (fav ? esc(nm(fav.driver)) : '–') + '</span><b>' + (fav ? pct(fav.p_win) : '–') + '</b></div>'
        + '<div class="kv"><span>Our three most likely for the podium</span><b>' + presi + ' of 3 got there</b></div></div></aside></div>';
    } else if (fav) {
      h += '<aside class="fav" aria-label="Favourite to win"><p class="eyebrow">Favourite to win</p><p class="fig">' + pct(fav.p_win) + '</p>';
      h += '<p class="who">' + sw(fav.team) + esc(nm(fav.driver)) + ' <small>' + esc(sq(fav.team)) + '</small></p>';
      h += '<div class="split"><div class="kv"><span>Podium</span><b>' + pct(fav.p_podio) + '</b></div>'
        + (pole ? '<div class="kv"><span>Pole · ' + esc(nm(pole.driver)) + '</span><b>' + pct(pole.p_pole) + '</b></div>' : '') + '</div>';
      h += '<p class="note">Out of ' + nf0.format(D.n_sim || 0) + ' simulated races.</p></aside></div>';
    } else {
      h += '</div>';
    }
    if (finita && anno === '2026' && corsa === cal[cal.length - 1]) h += '<div class="block"><h2>The season is over</h2><p class="lead">We start again on 14 March 2027 in Bahrain. Meanwhile, you can look back at 2026 here.</p><ul class="domande">'
      + [['telemetria/stagione', '2026 in numbers', 'Records, team-mates, engines, penalties, pit stop times.'],
        ['telemetria/piloti', 'A profile of every driver', 'His numbers next to another driver\'s, and all his races.'],
        ['telemetria/gara', 'Every race, lap by lap', 'Gaps, tyres, overtakes and who was winning.'],
        ['telemetria/batteria', 'How they use the battery', 'Where each team deploys and where it charges, corner by corner.'],
        ['telemetria/squadre', 'The strengths of every car', 'Under braking, in the corners, on the straights: who gains and who loses.'],
        ['studi', 'The questions of the paddock', 'How much the driver matters, what an early stop is worth, who hides on Friday: the answer from the data.']]
        .map(function (x) { return '<li><a href="#' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a></li>'; }).join('') + '</ul></div>';
    var bottoni = [['gara', 'Race']];
    if (D.formato === 'sprint' && (D.sprint_prediction || []).length) bottoni.push(['sprint', 'Sprint']);
    if (D.formato === 'sprint' && (D.sq_griglia || []).length) bottoni.push(['sq', 'Sprint Qualifying']);
    h += '<div class="block"><div class="block-head"><div><h2>' + (finita ? 'Prediction and result' : 'The probabilities') + '</h2><p class="lead" id="pred-lead"></p></div>';
    h += (bottoni.length > 1 ? '<div class="seg" role="group" aria-label="Session" id="seg-sess">' + bottoni.map(function (b) { return '<button type="button" data-k="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
    var fav = rp[0] || {}, cento = Math.round(100 * (fav.p_win || 0));
    h += guida(['<b>Win</b> and <b>Podium</b>: how likely it is, out of a hundred.', '<b>80% range</b>: the positions where the driver finishes eight times out of ten. The dot is the average position.', 'A wide range means an uncertain race. A retirement counts as last place, so the risk of stopping also has a weight.'], cento > 5 ? esc(nm(fav.driver)) + ' at ' + pct(fav.p_win) + ' means that in a hundred races like this one he wins about ' + cento + ', and someone else wins the other ' + (100 - cento) + '.' : '');
    h += '<div class="chips" id="scen" role="group" aria-label="Race scenario"></div>';
    h += '<div class="chips" id="ord" role="group" aria-label="Table order" hidden><span class="note" style="align-self:center">Sort by</span>'
      + '<button type="button" class="chip" data-k="arrivo">Average finish</button><button type="button" class="chip" data-k="vittoria">Win</button></div>';
    h += '<div class="tbl"><table class="t" id="tpred"></table></div><p class="note" id="pred-note"></p></div><div class="block" id="b-arrivo" hidden></div>';
    h += '<div class="block" id="b-quali"><div class="block-head"><div><h2>Qualifying</h2><p class="lead" id="quali-lead"></p></div></div>'
      + '<div class="tbl"><table class="t" id="tquali"></table></div><p class="note" id="quali-note"></p></div>';
    var lr = D.long_run || {};
    if ((lr.piloti || []).length) {
      var gruppi = {};
      lr.piloti.forEach(function (p) { (gruppi[p.gruppo] = gruppi[p.gruppo] || []).push(p); });
      h += '<div class="block"><div class="block-head"><div><h2>Long-run pace</h2><p class="lead">From ' + esc(SESS[lr.sessione] || lr.sessione || 'practice') + ': who is fastest on the long runs, in groups of similar pace. Group 1 is the fastest.</p></div></div><div class="lr">';
      Object.keys(gruppi).sort(function (a, b) { return a - b; }).forEach(function (g) {
        h += '<div class="g"><span>Group ' + esc(g) + '</span><div class="ps">' + gruppi[g].map(function (p) {
          return '<span>' + sw(p.team) + esc(nm(p.driver)) + ' <small>' + esc(p.mescole || '') + (p.giri ? ', ' + p.giri + ' laps' : '') + '</small></span>';
        }).join('') + '</div></div>';
      });
      h += '</div><p class="note">Compounds: S soft, M medium, H hard. Only drivers with enough laps in a row.</p></div>';
    }
    var wx = D.weather || {}, fa = new Date(wx.fetched_at || '');
    var giorni = ['friday', 'saturday', 'sunday'].map(function (k) { return wx[k]; }).filter(function (g) { return g && g.date; });
    if (giorni.length && (!wi.race_date || wx.race_date === wi.race_date)) {
      var rw = wx.race_window || {};
      h += '<div class="block"><div class="block-head"><div><h2>Weekend weather</h2><p class="lead">Open-Meteo forecast for ' + esc(citta) + (isNaN(fa) ? '' : ', taken on ' + itDT(fa)) + '. The model uses it for rain in the race.</p></div></div><div class="sched">';
      giorni.forEach(function (g) {
        var temp = (g.tmin != null && g.tmax != null) ? nf0.format(g.tmin) + '–' + nf0.format(g.tmax) + ' °C · ' : '';
        h += '<div class="sess"><span class="n">' + esc(fGiorno.format(new Date(g.date + 'T12:00:00Z'))) + '</span><span class="it">' + esc(dato(g.weather_desc || '')) + '</span>'
          + '<span class="lo">' + temp + 'rain ' + nf0.format(g.rain_prob || 0) + '%' + (g.rain_mm ? ' (' + nf1.format(g.rain_mm) + ' mm)' : '') + (g.wind_kmh != null ? ' · wind ' + nf0.format(g.wind_kmh) + ' km/h' : '') + '</span></div>';
      });
      h += '</div>' + ((rw.prob || []).length ? '<p class="note">During the race hours: ' + (rw.massimo ? 'rain up to ' + nf0.format(rw.massimo) + '%' : 'no rain expected') + '.</p>' : '') + '</div>';
    }
    if (sess.length) {
      h += '<div class="block"><div class="block-head"><div><h2>Weekend schedule</h2><p class="lead">In large print the Italian time, below it the local time in ' + esc(citta) + '.</p></div></div><div class="sched">';
      var now = Date.now(), segnata = false;
      sess.forEach(function (s) {
        var dopo = !segnata && s.d.getTime() > now;
        if (dopo) segnata = true;
        var loc = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(s.d);
        h += '<div class="sess' + (dopo ? ' now' : '') + '"><span class="n">' + (SESS[s.name] || esc(s.name)) + (dopo ? ' <span class="st ac">next</span>' : '') + '</span>'
          + '<span class="it">' + itDT(s.d) + '</span><span class="lo">' + loc + ' in ' + esc(citta) + '</span></div>';
      });
      h += '</div></div>';
    }
    $('s-weekend').innerHTML = h;
    stato.s = 'gara';
    suClic('seg-sess', function (k) { stato.s = k; tabellaWeekend(); });
    suClic('ord', function (k) { stato.ord = k; tabellaWeekend(); });
    var cd = $('cd');
    if (cd) {
      var conto = function () {
        var ms = nsd.getTime() - Date.now();
        if (ms <= 0) { cd.textContent = 'under way or finished'; return; }
        var m = Math.floor(ms / 60000), g = Math.floor(m / 1440), o = Math.floor((m % 1440) / 60), mi = m % 60;
        cd.textContent = 'in ' + (g ? g + ' d ' + o + ' h' : (o ? o + ' h ' + mi + ' min' : mi + ' min'));
      };
      conto(); setInterval(conto, 30000);
    }
    tabellaWeekend();
    tabellaQuali();
  }
  function tabellaQuali() {
    var t = $('tquali'), lead = $('quali-lead'), nota = $('quali-note');
    var parte = {}; (D.griglia_partenza || []).forEach(function (r) { parte[r.driver] = r.pos; });
    var haParte = Object.keys(parte).length > 0;
    $('b-quali').hidden = !(D.griglia || []).length && !(D.quali_reale && (D.griglia_reale || []).length);
    var prev = {}; (D.griglia || []).forEach(function (r) { prev[r.driver] = r; });
    if (D.quali_reale && (D.griglia_reale || []).length) {
      lead.textContent = 'Real qualifying result, next to the prediction made before it.';
      t.innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Driver</th>' + (haParte ? '<th class="num">Starts</th>' : '') + '<th class="num">Predicted</th><th class="num">Pole chance</th></tr></thead><tbody>'
        + D.griglia_reale.map(function (r) {
          var p = prev[r.driver] || {}, pp = parte[r.driver];
          return '<tr><td class="rk"><span class="pos-v">' + r.pos + '</span></td><td>' + drv(r.driver, r.team || p.team) + '</td>'
            + (haParte ? '<td class="num">' + (pp ? (pp !== r.pos ? '<b>P' + pp + '</b>' : 'P' + pp) : '–') + '</td>' : '')
            + '<td class="num">' + (p.pos ? 'P' + p.pos : '–') + '</td><td>' + pcell(p.p_pole) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = haParte ? 'Starts: the grid slot after penalties, in bold when it differs from the qualifying position.' : 'The starting grid can change because of penalties.';
    } else {
      var g = (D.griglia || []).slice().sort(function (a, b) { return a.pos - b.pos; }), ng = g.length;
      lead.textContent = 'Predicted qualifying order, sorted by expected position.';
      t.innerHTML = '<thead><tr><th class="rk">Grid</th><th>Driver</th><th class="num">Pole</th><th class="num">Top 3</th><th class="num hide-s">In Q3</th><th>80% range</th></tr></thead><tbody>'
        + g.map(function (r) {
          var f = fascia(r.fascia);
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td><td>' + pcell(r.p_pole) + '</td><td>' + pcell(r.p_top3) + '</td><td class="hide-s">' + pcell(r.p_q3) + '</td><td>'
            + rcell(f[0] || r.pos, f[1] || r.pos, r.pos_exp, ng) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = '80% range: in 8 of 10 simulated qualifying sessions the driver finishes inside this range; the dot is the average position.';
    }
  }
  function tabellaArrivo() {
    var el = $('b-arrivo'), sprint = stato.s === 'sprint', A = sprint ? D.arrivo_sprint : stato.s === 'gara' ? D.arrivo : null;
    el.hidden = !A;
    if (!A) return;
    var R = ((sprint ? D.sprint_prediction : D.race_prediction) || []).filter(function (r) { return A[r.driver]; }).sort(function (a, b) { return a.pos_exp - b.pos_exp; });
    var n = A[R[0].driver].length - 1, vero = {}, top = { p: 0 }, da = 1, dal = 0, al = 0;
    ((sprint ? D.sprint_reale : D.arrivo_reale) || []).forEach(function (a) { if (!a.dns) vero[a.driver] = a.dnf || a.dsq ? n : a.pos - 1; });
    R.forEach(function (r) { A[r.driver].slice(0, n).forEach(function (p, i) { if (p > top.p) top = { p: p, i: i, d: r.driver }; }); });
    for (var k = 1; k <= n + 1; k++) if (k > n || R.some(function (r) { return A[r.driver][k - 1] >= 0.2; })) {
      if (k - da > al - dal + 1) { dal = da; al = k - 1; }
      da = k + 1;
    }
    el.innerHTML = '<div class="block-head"><div><h2>Where each driver can finish</h2><p class="lead">In a hundred races like this one, how often each driver finishes in each place. The most likely box is <b>' + esc(nm(top.d)) + ' P' + (top.i + 1) + '</b>: ' + Math.round(100 * top.p) + ' times.'
      + (al - dal > 3 ? ' From P' + dal + ' to P' + al + ' no box reaches 20: there we can tell the area, not the exact place.' : '') + '</p></div></div>'
      + guida(['Each row is a driver, each column a finishing place. The darker the box, the more likely it is.', '<b>Ret.</b>: how many times out of a hundred he does not finish the race.', 'Empty box: less than once in two hundred.', Object.keys(vero).length ? 'The frame shows where he really finished.' : ''])
      + '<div class="tbl"><table class="hm"><thead><tr><td></td>' + A[R[0].driver].map(function (_, i) { return '<th>' + (i < n ? i + 1 : 'Ret.') + '</th>'; }).join('') + '</tr></thead><tbody>'
      + R.map(function (r) {
        return '<tr><th class="r">' + sw(r.team) + esc(nm(r.driver)) + '</th>' + A[r.driver].map(function (p, i) {
          var v = Math.round(100 * p), cl = [i === n ? 'io' : '', vero[r.driver] === i ? 'vero' : ''].join(' ').trim();
          return '<td' + (cl ? ' class="' + cl + '"' : '') + (i < n && v ? ' style="' + calore(Math.sqrt(p)) + '"' : '') + '>' + (v || '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tabellaWeekend() {
    tabellaArrivo();
    premuto('seg-sess', stato.s);
    var scen = $('scen'), ord = $('ord'), t = $('tpred'), lead = $('pred-lead'), nota = $('pred-note');
    var rpred = D.race_prediction || [], n = rpred.length || 20;
    var base = {}; rpred.forEach(function (r) { base[r.driver] = r; });
    var parte = {}; (D.griglia_partenza || []).forEach(function (r) { parte[r.driver] = r.pos; });
    var haParte = Object.keys(parte).length > 0;
    var finita = !!(D.gara_reale && (D.arrivo_reale || []).length);
    var posto = function (a) { return a.dns || a.dsq || a.dnf ? '<span class="rit">' + (a.dns ? 'DNS' : a.dsq ? 'DSQ' : 'ret.') + '</span>' : '<span class="pos-v">' + a.pos + '</span>'; };
    scen.hidden = ord.hidden = true;
    if (stato.s === 'gara' && finita) {
      lead.textContent = 'Real finish next to the prediction frozen before the start.';
      t.innerHTML = '<thead><tr><th class="rk">Finish</th><th>Driver</th>' + (haParte ? '<th class="num hide-s">Start</th>' : '') + '<th class="num">Win</th><th class="num">Podium</th><th class="hide-m">80% range</th></tr></thead><tbody>'
        + D.arrivo_reale.map(function (a) {
          var r = base[a.driver] || {};
          return '<tr><td class="rk">' + posto(a) + '</td><td>' + drv(a.driver, a.team || r.team) + '</td>'
            + (haParte ? '<td class="num hide-s">' + (parte[a.driver] ? 'P' + parte[a.driver] : '–') + '</td>' : '')
            + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="hide-m">' + rcell(r.pos_p10, r.pos_p90, r.pos_exp, n) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = 'The probabilities are those of the prediction frozen before the race. “ret.” means retired, “DSQ” disqualified, “DNS” did not start.';
    } else if (stato.s === 'gara') {
      var chiavi = ['asciutto', 'pioggia_gara', 'safety_car', 'pioggia_quali'].filter(function (k) { return D.scenarios && D.scenarios[k]; });
      if (chiavi.length > 1) {
        scen.hidden = false;
        scen.innerHTML = chiavi.map(function (k) { return '<button type="button" class="chip" data-k="' + k + '">' + esc(dato(D.scenarios[k].label)) + '</button>'; }).join('');
        premuto('scen', stato.sc);
        suClic('scen', function (k) { stato.sc = k; tabellaWeekend(); });
      }
      if (stato.sc === 'asciutto' || !D.scenarios || !D.scenarios[stato.sc]) {
        ord.hidden = false;
        premuto('ord', stato.ord);
        var perArrivo = stato.ord === 'arrivo';
        var rows = rpred.slice().sort(perArrivo ? function (a, b) { return (a.pos_exp || 99) - (b.pos_exp || 99) || b.p_win - a.p_win; }
          : function (a, b) { return b.p_win - a.p_win || b.p_podio - a.p_podio; });
        lead.textContent = 'Prediction for a dry race, sorted by ' + (perArrivo ? 'average finish' : 'win probability') + '.' + (haParte ? ' Starting grid: ' + (D.griglia_partenza_fonte === 'reale' || D.griglia_partenza_fonte === 'ufficiale FIA' ? 'official.' : 'predicted.') : '');
        t.innerHTML = '<thead><tr><th>Driver</th>' + (haParte ? '<th class="num hide-s">Start</th>' : '') + '<th class="num hide-s">Average finish</th><th class="num">Win</th><th class="num">Podium</th><th class="num hide-s">In the points</th><th>80% range</th><th class="num hide-m">Retirement</th></tr></thead><tbody>'
          + rows.map(function (r) {
            return '<tr><td>' + drv(r.driver, r.team) + '</td>' + (haParte ? '<td class="num hide-s">' + (parte[r.driver] ? 'P' + parte[r.driver] : '–') + '</td>' : '')
              + '<td class="num hide-s">' + (r.pos_exp ? nf1.format(r.pos_exp) : '–') + '</td>'
              + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="num hide-s">' + pct(r.p_points) + '</td><td>'
              + rcell(r.pos_p10, r.pos_p90, r.pos_exp, n) + '</td><td class="num hide-m">' + pct(r.p_dnf) + '</td></tr>';
          }).join('') + '</tbody>';
        nota.textContent = 'Average finish: the average position in the simulated races. 80% range: in 8 of 10 simulations the driver finishes inside this range; the dot is the average position. A retirement counts as last place.';
      } else {
        var sc = D.scenarios[stato.sc];
        var rs = (sc.prediction || []).slice().sort(function (a, b) { return b.p_win - a.p_win || b.p_podio - a.p_podio; });
        lead.textContent = dato(sc.desc || '');
        t.innerHTML = '<thead><tr><th>Driver</th><th class="num">Win</th><th class="num">Podium</th><th class="num hide-s">In the points</th></tr></thead><tbody>'
          + rs.map(function (r) {
            var b = base[r.driver] || {};
            return '<tr><td>' + drv(r.driver, r.team || b.team) + '</td><td>' + pcell(r.p_win, r.delta_win) + '</td><td>' + pcell(r.p_podio, r.delta_podio) + '</td><td class="num hide-s">' + pct(r.p_points) + '</td></tr>';
          }).join('') + '</tbody>';
        nota.textContent = 'Below each probability, the difference from the dry race, in percentage points.';
      }
    } else if (stato.s === 'sprint') {
      var sp = (D.sprint_prediction || []).slice().sort(function (a, b) { return (a.pos || 99) - (b.pos || 99); });
      var vera = {}; (D.sprint_reale || []).forEach(function (a) { vera[a.driver] = a; });
      lead.textContent = D.sprint_reale ? 'Sprint prediction, with the actual result.' : 'Prediction for the sprint, sorted by expected position.';
      t.innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Driver</th>' + (D.sprint_reale ? '<th class="num">Finish</th>' : '') + '<th class="num">Win</th><th class="num">Podium</th><th class="hide-s">80% range</th><th class="num">Expected points</th></tr></thead><tbody>'
        + sp.map(function (r) {
          var f = fascia(r.fascia);
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td>' + (D.sprint_reale ? '<td class="num">' + (vera[r.driver] ? posto(vera[r.driver]) : '–') + '</td>' : '') + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="hide-s">'
            + rcell(f[0], f[1], null, sp.length) + '</td><td class="num">' + (r.exp_pts != null ? nf1.format(r.exp_pts) : '–') + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = '';
    } else {
      var reale = {}; (D.sq_reale ? (D.sq_griglia_reale || []) : []).forEach(function (r) { reale[r.driver] = r.pos; });
      var hr = Object.keys(reale).length > 0;
      lead.textContent = 'Predicted order for sprint qualifying' + (hr ? ', with the real result.' : '.');
      t.innerHTML = '<thead><tr><th class="rk">Predicted</th><th>Driver</th>' + (hr ? '<th class="num">Real</th>' : '') + '<th class="num">Pole</th></tr></thead><tbody>'
        + (D.sq_griglia || []).slice().sort(function (a, b) { return a.pos - b.pos; }).map(function (r) {
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td>' + (hr ? '<td class="num">' + (reale[r.driver] ? 'P' + reale[r.driver] : '–') + '</td>' : '')
            + '<td>' + (r.p_pole != null ? pcell(r.p_pole) : '<span class="note">–</span>') + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = '';
    }
  }
  function grafico(el, serie, scelto, nome, etichettaX) {
    if (!el || !el.clientWidth) return;
    var chiavi = Object.keys(serie).filter(function (k) { return serie[k].length; });
    var W = el.clientWidth, H = W < 560 ? 250 : 320, m = { l: 44, r: W < 560 ? 84 : 120, t: 14, b: 30 };
    var R = 0, maxY = 0;
    chiavi.forEach(function (c) { serie[c].forEach(function (p) { R = Math.max(R, p.i); maxY = Math.max(maxY, p.v); }); });
    if (!R) { el.innerHTML = '<p class="note">No data.</p>'; return; }
    var passo = maxY <= 120 ? 20 : maxY <= 300 ? 50 : maxY <= 700 ? 100 : 200, top = Math.max(passo, Math.ceil(maxY / passo) * passo);
    var x = function (r) { return m.l + (r - 1) / Math.max(1, R - 1) * (W - m.l - m.r); };
    var y = function (v) { return m.t + (1 - v / top) * (H - m.t - m.b); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Points collected; highlighted: ' + esc(nome(scelto)) + '"><g class="grid">';
    for (var v = 0; v <= top; v += passo) s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>';
    s += '</g><g class="ax">';
    for (var v2 = 0; v2 <= top; v2 += passo) s += '<text x="' + (m.l - 8) + '" y="' + (y(v2) + 4) + '" text-anchor="end">' + v2 + '</text>';
    var pr = W < 560 ? 6 : 3;
    for (var r = 1; r <= R; r++) if (r === 1 || r % pr === 0 || r === R) s += '<text x="' + x(r) + '" y="' + (H - 8) + '" text-anchor="middle">' + r + '</text>';
    s += '</g>';
    function path(c) { return serie[c].map(function (p, i) { return (i ? 'L' : 'M') + x(p.i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(''); }
    chiavi.forEach(function (c) { if (c !== scelto) s += '<path class="ln" d="' + path(c) + '"/>'; });
    var sc = serie[scelto] || [], ult = sc[sc.length - 1];
    if (ult) {
      s += '<path class="ln hi" d="' + path(scelto) + '"/><circle class="end" r="4.5" cx="' + x(ult.i) + '" cy="' + y(ult.v) + '"/>';
      s += '<text class="lab" x="' + (x(ult.i) + 10) + '" y="' + (y(ult.v) - 2) + '">' + esc(nome(scelto)) + '</text><text class="lab2" x="' + (x(ult.i) + 10) + '" y="' + (y(ult.v) + 14) + '">' + ult.v + ' points</text>';
    }
    s += '<line class="xh" y1="' + m.t + '" y2="' + (H - m.b) + '" x1="-10" x2="-10" visibility="hidden"/><rect class="hit" x="' + m.l + '" y="0" width="' + (W - m.l - m.r) + '" height="' + H + '" fill="transparent"/></svg><div class="tip" hidden></div>';
    el.innerHTML = s;
    var hit = el.querySelector('.hit'), xh = el.querySelector('.xh'), tip = el.querySelector('.tip');
    function punta(ev) {
      var b = el.getBoundingClientRect(), px = ev.clientX - b.left;
      var rr = Math.max(1, Math.min(R, Math.round((px - m.l) / (W - m.l - m.r) * (R - 1) + 1)));
      var p = sc.filter(function (q) { return q.i === rr; })[0];
      xh.setAttribute('x1', x(rr)); xh.setAttribute('x2', x(rr)); xh.setAttribute('visibility', 'visible');
      tip.hidden = false; tip.style.left = Math.max(90, Math.min(W - 90, x(rr))) + 'px'; tip.style.top = (p ? y(p.v) : m.t + 20) + 'px';
      tip.innerHTML = p ? esc(p.txt) + '<br><b>' + esc(nome(scelto)) + ' ' + p.v + ' points</b>' + (p.d != null ? ' (+' + p.d + ')' : '') : esc(etichettaX(rr)) + '<br>' + esc(nome(scelto)) + ': no data';
    }
    hit.addEventListener('pointermove', punta);
    hit.addEventListener('pointerdown', punta);
    hit.addEventListener('pointerleave', function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); });
  }
  var sceltoP = null, sceltoC = null, SERIE_P = {}, SERIE_C = {}, ETICHETTE_C = [];
  function renderCampionato() {
    var ch = D.championship || {}, ds = D.driver_standings || [], cs = D.constructor_standings || [], gd = D.gare_disputate || {};
    var p1 = (ch.piloti || [])[0], c1 = (ch.costruttori || [])[0];
    function titolo(p) { return p >= 99.95 ? '<span class="st ok">✓ decided</span>' : '<span class="st ne">' + pct(p / 100) + ' in the simulations</span>'; }
    var via = (gd.gp || 0) + (gd.sprint || 0) > 0;
    var h = '<div class="intro"><p class="eyebrow">Season ' + anno + (gd.gp != null ? ' · ' + gd.gp + ' races and ' + (gd.sprint || 0) + ' sprints run' : '') + (ch.gare_rimanenti != null ? ' · ' + ch.gare_rimanenti + ' races to go' : '') + '</p><h1>Championship</h1></div>' + stagioni('an-c'), testa = h;
    h += '<div class="tiles" style="margin-top:28px">';
    if (p1) h += '<div class="tile"><span class="l">Drivers\' title</span><span class="val">' + esc(nm(p1.driver)) + '</span>' + titolo(p1.p_title) + '</div>';
    if (c1) h += '<div class="tile"><span class="l">Constructors\' title</span><span class="val">' + esc(sq(c1.team)) + '</span>' + titolo(c1.p_title) + '</div>';
    if (ds.length > 1) h += '<div class="tile"><span class="l">Leader\'s margin over second</span><span class="val">' + (ds[0].points - ds[1].points) + ' <small>points</small></span><span class="d">' + esc(nm(ds[0].driver)) + ' ' + ds[0].points + ', ' + esc(nm(ds[1].driver)) + ' ' + ds[1].points + '</span></div>';
    h += '</div>';
    SERIE_P = {};
    Object.keys(D.points_history || {}).forEach(function (c) {
      var v = D.points_history[c];
      SERIE_P[c] = v.map(function (p, i) {
        var sprint = /Sprint$/.test(p.race) || (v[i + 1] && v[i + 1].race === p.race);
        return { i: p.round, v: p.cum, d: p.pts, txt: (sprint ? 'Sprint · ' : 'Race · ') + gp(p.race), dnf: p.dnf };
      });
    });
    sceltoP = sceltoP || (ds[0] || {}).driver;
    h += '<div class="block"><div class="block-head"><div><h2>Drivers\' points, race after race</h2><p class="lead">The points collected up to that moment, races and sprints in order. Where the line climbs steeply the driver won a lot; where it is flat he scored no points. Tap a name to highlight it.</p></div></div>';
    h += chipsHtml('sel-p', ds.slice(0, 8).map(function (r) { return [r.driver, nm(r.driver)]; }), 'Driver to highlight');
    h += '<div class="chart" id="pts"></div><details><summary>See the numbers race by race</summary><div class="tbl"><table class="t" id="pts-t"></table></div></details></div>';
    h += '<div class="block two"><div><h2>Drivers</h2><div class="tbl"><table class="t" id="t-piloti"></table></div><button type="button" class="more" id="tutti">Show all</button></div>';
    h += '<div><h2>Constructors</h2><div class="tbl"><table class="t"><thead><tr><th class="rk">Pos.</th><th>Team</th><th class="num">Points</th><th class="num">Wins</th></tr></thead><tbody>'
      + cs.map(function (r) { return '<tr><td class="rk">' + r.pos + '</td><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td><td class="num">' + r.points + '</td><td class="num">' + r.wins + '</td></tr>'; }).join('')
      + '</tbody></table></div></div></div>';
    var cb = D.constructor_battle || {};
    SERIE_C = {}; ETICHETTE_C = cb.rounds || [];
    Object.keys(cb.teams || {}).forEach(function (t) {
      SERIE_C[t] = (cb.teams[t] || []).map(function (v, i) { return { i: i + 1, v: v, txt: (ETICHETTE_C[i] || '') + '', d: i ? v - cb.teams[t][i - 1] : v }; });
    });
    if (Object.keys(SERIE_C).length) {
      sceltoC = sceltoC || (cs[0] || {}).team;
      h += '<div class="block"><div class="block-head"><div><h2>Teams\' points, race after race</h2><p class="lead">The same for the constructors.</p></div></div>';
      h += chipsHtml('sel-c', cs.slice(0, 8).map(function (r) { return [r.team, sq(r.team)]; }), 'Team to highlight') + '<div class="chart" id="pts-c"></div></div>';
    }
    h += '<div id="storia"></div>';
    if (!via && cal[0]) h = testa + '<p class="lead">The standings start after the first race: ' + esc(gp(cal[0].name)) + ', ' + dataBreve(cal[0].date) + '.</p>';
    var vinc = {}, spr = {};
    (D.race_history || []).forEach(function (r) { (r.type === 'sprint' ? spr : vinc)[gp(r.race)] = r.winner; });
    var squadra = {}; ds.forEach(function (d) { squadra[d.driver] = d.team; });
    h += '<div class="block"><div class="block-head"><div><h2>Calendar</h2><p class="lead">' + cal.length + ' Grands Prix, with the winner of every race already run.</p></div></div><div class="tbl"><table class="t"><thead><tr><th class="rk">Round</th><th>Grand Prix</th><th>Date</th><th class="hide-s">Track</th><th>Winner</th><th class="hide-m">Sprint</th></tr></thead><tbody>';
    cal.forEach(function (r) {
      var k = gp(r.name), w = vinc[k], s = spr[k];
      var esito = r.status === 'past' ? (w ? '<div class="drv">' + sw(squadra[w]) + '<b>' + esc(nm(w)) + '</b></div>' : '<span class="note">no data</span>')
        : (corsa && r.round === corsa.round ? '<span class="st ac">next</span>' : '<span class="note">scheduled</span>');
      h += '<tr><td class="rk">' + r.round + '</td><td><b>' + esc(k) + '</b></td><td>' + dataBreve(r.date) + '</td><td class="hide-s">' + (PISTA[r.circuit] || esc(r.circuit)) + '</td><td>' + esito + '</td><td class="hide-m">'
        + (r.sprint ? (s ? esc(nm(s)) : (r.status === 'past' ? '–' : 'yes')) : '') + '</td></tr>';
    });
    h += '</tbody></table></div></div>';
    $('s-campionato').innerHTML = h;
    suClic('an-c', passa); premuto('an-c', anno);
    if (!via) return;
    j('data/storia.json').then(function (x) { if ($('storia') && String(x.stagione) === anno) storia(x); }).catch(niente);
    var tutti = false;
    function piloti() {
      var rows = tutti ? ds : ds.slice(0, 10), max = (ds[0] || {}).points || 1, forma = D.driver_form || {};
      $('t-piloti').innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Driver</th><th>Points</th><th class="num">Wins</th><th class="num hide-s">Podiums</th><th class="hide-m">Last 3</th></tr></thead><tbody>'
        + rows.map(function (r) {
          var f = (forma[r.driver] || {}).positions || [];
          return '<tr><td class="rk">' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td><td><div class="pc"><span class="bar"><i style="width:' + (r.points / max * 100) + '%"></i></span><span class="v">' + r.points + '</span></div></td><td class="num">'
            + r.wins + '</td><td class="num hide-s">' + r.podiums + '</td><td class="hide-m"><span class="forma">' + f.map(function (p) { return p == null ? '<span class="rit">ret.</span>' : '<span>' + p + '</span>'; }).join('') + '</span></td></tr>';
        }).join('') + '</tbody>';
      $('tutti').textContent = tutti ? 'Show only the top 10' : 'Show all ' + ds.length + ' drivers';
      $('tutti').hidden = ds.length <= 10;
    }
    $('tutti').addEventListener('click', function () { tutti = !tutti; piloti(); });
    piloti();
    suClic('sel-p', function (k) { sceltoP = k; disegnaCampionato(); });
    suClic('sel-c', function (k) { sceltoC = k; disegnaCampionato(); });
  }
  function per(a, b) { return nf0.format(100 * a / b) + '%'; }
  function storia(X) {
    var a = X.stagione, g = X.giovani, d = X.da_dietro, V = X.vincitori, rec = Object.keys(V).reduce(function (m, k) { return V[k] > V[m] ? k : m; }), KO = X.ritiri, anni = Object.keys(KO), qui = KO[a];
    var cosi = anni.filter(function (k) { return +k < a && KO[k] >= qui; }).pop(), mio = d.findIndex(function (z) { return z[1] === a; }), T = [];
    if (g[0][1] === a) T.push(['Youngest champion ever', Math.floor(g[0][2]) + ' <small>years</small>', esc(g[0][0]) + '. Before him ' + esc(g[1][0]) + ', ' + Math.floor(g[1][2]) + ' years old in ' + g[1][1] + '.']);
    if (X.connazionale && a - X.connazionale[1] >= 20) T.push(['An Italian champion after', (a - X.connazionale[1]) + ' <small>years</small>', 'The last one was ' + esc(X.connazionale[0]) + ', in ' + X.connazionale[1] + '.']);
    if (mio >= 0) T.push(['Win from furthest back', 'P' + d[mio][3] + ' <small>on the grid</small>', esc(d[mio][0]) + ', ' + esc(d[mio][2]) + '. ' + (mio ? 'In history ' + (mio === 1 ? 'only ' + esc(d[0][0]) + ' has' : mio + ' drivers have') + ' won from further back: P' + d[0][3] + ' at ' + esc(d[0][2]) + ', in ' + d[0][1] + '.' : 'It is the all-time record.')]);
    T.push(['Different winners', String(V[a]), 'There were ' + V[a - 1] + ' in ' + (a - 1) + ' and ' + V[a - 2] + ' in ' + (a - 2) + '. The record is ' + V[rec] + ', in ' + rec + '.']);
    T.push(['Drivers\' title decided', X.deciso[1] - X.deciso[0] + ' <small>races before the end</small>', 'At race ' + X.deciso[0] + ' of ' + X.deciso[1] + '.']);
    T.push(['Cars stopped before the finish', nf0.format(qui) + '<small>%</small>', 'In ' + (a - 1) + ' it was ' + nf0.format(KO[a - 1]) + '%.' + (cosi ? ' We had not seen so many since ' + cosi + '.' : '')]);
    var M = X.mondiale['dal 1950'], M2 = X.mondiale['dal 1991'], Q = ['After the first race', 'At one quarter', 'At mid-season', 'At three quarters', 'Almost at the end'], meta = M[2];
    $('storia').innerHTML = '<section class="block"><h2>' + a + ' in history</h2><div class="tiles sei">' + T.map(function (z) { return '<div class="tile"><span class="l">' + z[0] + '</span><span class="val">' + z[1] + '</span><span class="d">' + z[2] + '</span></div>'; }).join('') + '</div></section>'
      + '<div class="block two"><section><h2>Does the half-way leader win the title?</h2><p class="lead">Usually yes: ' + meta[1] + ' times out of ' + meta[2] + ' since 1950.</p>'
      + guida(['The bar shows how many times out of a hundred the leader at that moment went on to win the title.', 'The notch is the same count from 1991 to today.', 'It is a count, not a prediction: every season has its own story.'])
      + barList(M.map(function (z, i) { return { lab: Q[i], v: z[1] / z[2], t: M2[i][1] / M2[i][2], txt: per(z[1], z[2]) }; }), { max: 1 }) + '<div class="key"><span><i></i>since 1950</span><span><i class="tc"></i>since 1991</span></div></section>'
      + '<section><h2>How many cars stop</h2><p class="lead">In the 1980s one in two did not reach the finish. Today it is about one in six.</p>'
      + guida(['Each dot is a season: the higher it is, the more cars retired, out of a hundred starters.', 'Failures and accidents count. A car that stops in the last laps counts as stopped, even if it is classified.'])
      + '<div class="chart" id="ritiri"></div></section></div>'
      + (X.punti_oggi ? '<section class="block"><h2>What if today\'s points had always been used?</h2><p class="lead">The title would have gone to another driver ' + X.punti_oggi[0].length + ' times out of ' + X.punti_oggi[1] + '.</p><div class="tbl"><table class="t"><thead><tr><th>Year</th><th>Champion</th><th>With today\'s points</th><th class="num">Margin</th></tr></thead><tbody>'
        + X.punti_oggi[0].map(function (z) { return '<tr><td>' + z[0] + '</td><td>' + esc(z[1]) + '</td><td><b>' + esc(z[2]) + '</b></td><td class="num">' + z[3] + ' points</td></tr>'; }).join('') + '</tbody></table></div><p class="note">25-18-15-12-10-8-6-4-2-1 in every race plus the Sprint points, with no dropped scores. With other points they would have raced in another way: it is a curiosity. In 1997 Schumacher was removed from the standings, and he is left out here too.</p></section>' : '')
      + '<p class="note" style="margin-top:14px">Since 1950, PoleLap counts on data from <a href="https://github.com/f1db/f1db" target="_blank" rel="noopener">f1db</a> (CC BY 4.0 licence). The Indianapolis 500, which counted for the world championship in the 1950s, is not included in the wins from furthest back.</p>';
    RITIRI = KO; disegnaRitiri();
  }
  var RITIRI = null;
  function disegnaRitiri() {
    var el = $('ritiri'); if (!el || !RITIRI || !el.clientWidth) return;
    var A = Object.keys(RITIRI).map(Number), W = el.clientWidth, H = 230, m = { l: 40, r: 44, t: 14, b: 26 }, a0 = A[0], a1 = A[A.length - 1];
    var x = function (a) { return m.l + (a - a0) / (a1 - a0) * (W - m.l - m.r); }, y = function (v) { return m.t + (1 - v / 70) * (H - m.t - m.b); };
    var s = '<g class="grid">' + [0, 20, 40, 60].map(function (v) { return '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; }).join('') + '</g><g class="ax">' + [0, 20, 40, 60].map(function (v) { return '<text x="' + (m.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '%</text>'; }).join('')
      + [1950, 1970, 1990, 2010].concat(a1).map(function (a) { return '<text x="' + x(a) + '" y="' + (H - 6) + '" text-anchor="middle">' + a + '</text>'; }).join('') + '</g><path class="ln" style="stroke:var(--s1);stroke-width:2" d="' + A.map(function (a, i) { return (i ? 'L' : 'M') + x(a).toFixed(1) + ' ' + y(RITIRI[a]).toFixed(1); }).join('') + '"/><circle cx="' + x(a1) + '" cy="' + y(RITIRI[a1]) + '" r="4.5" fill="var(--s1)"/><text class="lab" x="' + (x(a1) + 9) + '" y="' + (y(RITIRI[a1]) + 4) + '">' + nf0.format(RITIRI[a1]) + '%</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Cars retired out of a hundred starters, from ' + a0 + ' to ' + a1 + '">' + s + '<line class="xh" y1="' + m.t + '" y2="' + (H - m.b) + '" visibility="hidden"/></svg><div class="tip" hidden></div>';
    var xh = el.querySelector('.xh'), tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var a = Math.max(a0, Math.min(a1, Math.round(a0 + (ev.clientX - el.getBoundingClientRect().left - m.l) / (W - m.l - m.r) * (a1 - a0))));
      xh.setAttribute('x1', x(a)); xh.setAttribute('x2', x(a)); xh.setAttribute('visibility', 'visible'); tip.hidden = false;
      tip.innerHTML = '<b>' + a + '</b><br>' + nf0.format(RITIRI[a]) + ' stopped out of 100'; tip.style.left = Math.max(60, Math.min(W - 60, x(a))) + 'px'; tip.style.top = y(RITIRI[a]) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); };
  }
  function disegnaCampionato() {
    disegnaRitiri();
    if (!$('pts')) return;
    premuto('sel-p', sceltoP);
    grafico($('pts'), SERIE_P, sceltoP, nm, function (i) { return 'Event ' + i; });
    var sp = SERIE_P[sceltoP] || [];
    $('pts-t').innerHTML = '<thead><tr><th class="rk">No.</th><th>Event</th><th class="num">Points</th><th class="num">Total</th></tr></thead><tbody>'
      + sp.map(function (p) { return '<tr><td class="rk">' + p.i + '</td><td>' + esc(p.txt) + (p.dnf ? ' <span class="st no">retired</span>' : '') + '</td><td class="num">' + p.d + '</td><td class="num">' + p.v + '</td></tr>'; }).join('') + '</tbody>';
    if ($('pts-c')) { premuto('sel-c', sceltoC); grafico($('pts-c'), SERIE_C, sceltoC, sq, function (i) { return ETICHETTE_C[i - 1] || 'Event ' + i; }); }
  }
  function renderTrack() {
    var ma = D.model_accuracy || {}, ra = ma.race || {}, qa = ma.quali || {}, scd = ma.scorecard || {}, cb = D.calibration, ps = D.pace_skill, phs = D.pace_hist;
    var h = '<div class="intro"><p class="eyebrow">Track record ' + anno + '</p><h1>How often we are right</h1>'
      + '<p class="lead">Every prediction goes on GitHub before the session, with the date. After that we cannot change it: below is how it went, wrong ones included.</p></div>' + stagioni('an-t');
    h += '<div class="tiles" style="margin-top:28px">';
    if (ra.total) {
      h += '<div class="tile"><span class="l">Winner predicted</span><span class="val">' + ra.win_hits + ' <small>of ' + ra.total + ' races</small></span><span class="d">' + ra.win_pct + '% of the races</span></div>';
      h += '<div class="tile"><span class="l">Winner in our top three</span><span class="val">' + ra.podium_hits + ' <small>of ' + ra.total + '</small></span><span class="d">' + ra.podium_pct + '% of the races</span></div>';
    }
    if (qa.total) h += '<div class="tile"><span class="l">Pole predicted</span><span class="val">' + qa.pole_hits + ' <small>of ' + qa.total + ' qualifying sessions</small></span><span class="d">in the top three ' + qa.top3_hits + ' times out of ' + qa.total + '</span></div>';
    if (scd.mae_avg != null) h += '<div class="tile"><span class="l">Average error on the finish</span><span class="val">' + nf1.format(scd.mae_avg) + ' <small>positions</small></span><span class="d">how far a driver ends up from our prediction, on average, over ' + scd.races + ' races. Correlation ' + nf2.format(scd.spearman_avg) + '</span></div>';
    h += '</div>';
    var TA = ma.taratura;
    if (TA && TA.length) {
      var q50 = TA.filter(function (z) { return z[0] < 0.5 && z[1] > 0.5; })[0], quante = TA.reduce(function (s, z) { return s + z[2]; }, 0);
      h += '<div class="block"><h2>When we say 30%, does it happen three times out of ten?</h2><p class="lead">' + (q50 ? 'It is the most important test for a prediction. An example: ' + q50[2] + ' times we had said about ' + pct(q50[3]) + ', and it happened ' + q50[4] + ' times.' : '') + '</p>'
        + guida(['We take all the probabilities frozen before the race: win, podium and top-ten finish. We put them in groups, from almost impossible to almost certain.', 'The bar shows how often it really happened, the notch what we had said on average.', 'If bar and notch end at the same point, the probabilities are right. Shorter bar: we were too optimistic. Longer bar: too cautious.'], 'If you always say “30%” and you are right three times out of ten, you are not wrong, even if seven times the thing does not happen.')
        + '<div class="mezza">' + barList(TA.map(function (z) { return { lab: 'We said ' + (z[0] < 0.01 ? 'less than ' + nf0.format(100 * z[1]) + '%' : z[1] > 0.99 ? 'more than ' + nf0.format(100 * z[0]) + '%' : nf0.format(100 * z[0]) + '-' + nf0.format(100 * z[1]) + '%'), v: z[4] / z[2], t: z[3], txt: z[4] + ' of ' + z[2] }; }), { max: 1 }).replace('class="bl"', 'class="bl tara"') + '</div>'
        + '<div class="key"><span><i></i>how often it happened</span><span><i class="tc"></i>what we said</span></div>'
        + '<p class="note">' + quante + ' probabilities from ' + scd.frozen_count + ' races, all taken from the files frozen after qualifying. Those of the same race go together, so with so few races the numbers still move a lot.</p></div>';
    }
    var gare = (ra.races || []).slice().reverse();
    if (gare.length) {
      h += '<div class="block"><div class="block-head"><div><h2>Race by race</h2><p class="lead">The favourite of the prediction and the real winner. Frozen races had their prediction on GitHub before the start' + (anno === '2026' ? '; the first races of the season did not, because the system started in July' : '') + '.</p></div></div>';
      h += '<div class="tbl"><table class="t"><thead><tr><th>Grand Prix</th><th>Favourite</th><th>Winner</th><th>Outcome</th><th class="num hide-s">Podium overlap</th><th class="hide-m">Prediction</th></tr></thead><tbody>';
      gare.forEach(function (r) {
        var es = r.win_hit ? '<span class="st ok">✓ right</span>' : (r.podium_hit ? '<span class="st ne">in the top three</span>' : '<span class="st no">✕ missed</span>');
        var cong = r.source === 'frozen' ? '<a class="st ok" href="' + urlCartella(r.race, (r.date || anno).slice(0, 4)) + '" target="_blank" rel="noopener">frozen ↗</a>' : '<span class="note">not frozen</span>';
        h += '<tr><td><b>' + esc(gp(r.race)) + '</b><small style="display:block;color:var(--muted)">' + (r.date ? dataBreve(r.date) : '') + '</small></td><td>' + esc(nm(r.pred_winner)) + '</td><td>' + esc(nm(r.actual_winner)) + '</td><td>' + es + '</td>'
          + '<td class="num hide-s">' + r.top3_overlap + ' of 3</td><td class="hide-m">' + cong + '</td></tr>';
      });
      h += '</tbody></table></div></div>';
    }
    if (cb || ps) {
      h += '<div class="block two">';
      if (cb && cb.win) {
        var n92 = ((cb.metodo || '').match(/(\d+) gare/) || [0, ''])[1];
        h += '<div><h2>Better than guessing?</h2><p class="lead">Yes, by about a third. This is the test on ' + (n92 ? n92 + ' races' : 'races') + ' of the past seasons, made without data from the future.</p>' + guida(['The comparison is with someone who gives every driver the same probability.', 'The bar shows how much smaller our error is. We measure the error with the Brier score.']);
        h += barList([['Win', cb.win], ['Podium', cb.podium], ['Top 10', cb.top10]].filter(function (x) { return x[1]; }).map(function (x) { return { lab: x[0], v: x[1].skill, txt: nf0.format(x[1].skill * 100) + '%' }; }), { max: 0.5 }) + '<p class="note">How much smaller our error is.</p>';
        h += '</div>';
      }
      if (ps && ps.season) {
        h += '<div><h2>Race pace</h2><p class="lead">Can we say in advance who will be fast in the race? 1 means the same order as the real one, 0 no link. In ' + ((ps.metodo || '').match(/20\d\d$/) || [anno])[0] + ': ' + nf2.format(ps.season.spearman_pace) + ' over ' + ps.season.n_gare + ' races'
          + (phs && phs.spearman_pace != null ? '; in the test on past seasons ' + nf2.format(phs.spearman_pace) + ' over ' + phs.n_gare : '') + '.</p>';
        h += barList((ps.gare || []).slice().reverse().map(function (g) { return { lab: esc(gp(g.race)), v: Math.max(0, g.spearman_pace), txt: nf2.format(g.spearman_pace) }; }), { max: 1 });
        h += '</div>';
      }
      h += '</div>';
    }
    var cartelle = {};
    (ra.races || []).forEach(function (r) { if (r.source === 'frozen') cartelle[r.race] = (r.date || anno).slice(0, 4); });
    if (corsa) cartelle[corsa.name] = anno;
    h += '<div class="block two"><div><h2>How to check a prediction</h2><ol class="steps">'
      + '<li><span><b>Open the folder on GitHub.</b>The date of the commit that created it comes from GitHub: it proves that the prediction existed before the race.</span></li>'
      + '<li><span><b>Recalculate the fingerprints.</b>MANIFEST.json lists the SHA-256 of every file: if one does not match, the record is compromised.</span></li>'
      + '<li><span><b>Check that it did not see the future.</b>The manifest also records the fingerprint of the results used and how many races there were at the time of the freeze.</span></li>'
      + '</ol><div class="frz">' + Object.keys(cartelle).reverse().map(function (k) { return '<div class="gp"><b>' + esc(gp(k)) + '</b><div class="ls"><a href="' + urlCartella(k, cartelle[k]) + '" target="_blank" rel="noopener">frozen predictions ↗</a></div></div>'; }).join('') + '</div></div>';
    h += '<div><h2>Public notes and protocols</h2><p class="lead">When something goes wrong we write it down, with the date. These documents are in Italian. The protocol register<span id="n-protocolli"></span> lists every test made on the model, fixed before we see the numbers.</p><div class="links">'
      + '<a href="' + REPO + '/tree/main/track_record" target="_blank" rel="noopener"><span>Public notes</span><span>open ↗</span></a>'
      + '<a href="' + REPO + '/blob/main/track_record/PROTOCOLLI.json" target="_blank" rel="noopener"><span>Protocol register</span><span>open ↗</span></a>'
      + '<a href="' + REPO + '#readme" target="_blank" rel="noopener"><span>How to check a freeze, step by step</span><span>read ↗</span></a></div></div></div>';
    $('s-trackrecord').innerHTML = h;
    suClic('an-t', passa); premuto('an-t', anno);
    fetch('track_record/PROTOCOLLI.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
      if (p && p.protocolli && $('n-protocolli')) $('n-protocolli').textContent = ' (' + p.protocolli.length + ' so far)';
    }).catch(function () {  });
  }
  function calore(x) {
    return 'background:color-mix(in srgb, var(--s1) ' + Math.round(Math.max(0, Math.min(1, x)) * 70) + '%, transparent);color:var(--ink)';
  }
  function media(a) { var ok = (a || []).filter(function (x) { return x != null; }); return ok.length ? ok.reduce(function (s, x) { return s + x; }, 0) / ok.length : null; }
  function gomme(ts) {
    var c = ts.compounds || {}, N = ts.total_laps || 0, base = ts.base_lap || 0, pit = ts.pit_loss || 0, MIN = 5;
    var M = { SOFT: 'Soft', MEDIUM: 'Medium', HARD: 'Hard' }, k = ['SOFT', 'MEDIUM', 'HARD'].filter(function (x) { return c[x]; });
    function stint(m, n) { var g = c[m]; return n * (base + (g.delta_vs_soft || 0)) + (g.deg_per_lap || 0) * n * (n - 1) / 2; }
    var out = [];
    k.forEach(function (a) { k.forEach(function (b) {
      if (a === b) return;
      var best = null;
      for (var p = MIN; p <= N - MIN; p++) { var t = stint(a, p) + stint(b, N - p) + pit; if (!best || t < best.t) best = { t: t, giri: [p] }; }
      if (best) out.push({ seq: [a, b], t: best.t, giri: best.giri });
    }); });
    k.forEach(function (a) { k.forEach(function (b) { k.forEach(function (d) {
      if (a === b && b === d) return;
      var best = null;
      for (var p1 = MIN; p1 <= N - 2 * MIN; p1++) for (var p2 = p1 + MIN; p2 <= N - MIN; p2++) {
        var t = stint(a, p1) + stint(b, p2 - p1) + stint(d, N - p2) + 2 * pit;
        if (!best || t < best.t) best = { t: t, giri: [p1, p2] };
      }
      if (best) out.push({ seq: [a, b, d], t: best.t, giri: best.giri });
    }); }); });
    out.sort(function (x, y) { return x.t - y.t; });
    return out.map(function (r) { return { nome: r.seq.map(function (m) { return M[m]; }).join(' → '), soste: r.seq.length - 1, giri: r.giri, t: r.t }; });
  }
  function disegnaSC(x) {
    var L = x.gare.slice().sort(function (a, b) { return b.sc[0] - a.sc[0]; }), c = function (v) { return (100 * v).toFixed(0) + '%'; };
    $('a-sc-corpo').innerHTML = '<p class="lead">How likely it is to come out, virtual included, on every 2026 track. All races since 2018 count.</p>' + guida(['The dot is the estimate, the bar the 95% interval: the true value is almost certainly inside.', 'The bars are wide because every track has few races. Between one track and another, few differences are certain.', 'Next to the percentage is the count: in how many races it came out, out of how many run.'], L[0].sc[1] === L[0].sc[2] ? 'In ' + esc(gp(L[0].gp)) + ' it came out ' + L[0].sc[1] + ' times out of ' + L[0].sc[2] + ', but we do not say 100%: with so few races the estimate stays more cautious, ' + c(L[0].sc[0]) + '.' : '')
      + '<div class="bl scm">' + L.map(function (g) {
        return '<div class="row"><span class="lab">' + esc(gp(g.gp)) + '</span><span class="trk"><span class="iv" style="left:' + c(g.sc[3]) + ';right:' + c(1 - g.sc[4]) + '"></span><span class="pt" style="left:' + c(g.sc[0]) + '"></span></span><span class="val"><b>' + c(g.sc[0]) + '</b> · ' + g.sc[1] + '/' + g.sc[2] + '</span></div>';
      }).join('') + '</div><p class="note">With few races the estimate stays close to the average of all tracks. The prediction model uses its own table: in our tests, this one made the podium predictions slightly worse.</p>';
  }
  function disegnaStoria(X) {
    var K = X.periodi, P = X.griglia[0], O = X.griglia[1], somma = function (g, k, da, a) { var s = 0; for (var i = da; i <= a; i++) s += (g[i] || [])[k] || 0; return s; }, tot = somma(P, 1, 1, 20), oggi = somma(O, 1, 1, 20);
    $('a-vince-c').innerHTML = '<p class="lead">The driver starting first wins about one race in two: ' + P[1][1] + ' of ' + tot + ' in ' + K[0] + ', ' + O[1][1] + ' of ' + oggi + ' in ' + K[1] + '.</p>'
      + guida(['The bar shows how many wins out of a hundred came from that grid slot, in ' + K[0] + '.', 'The notch is the same count for ' + K[1] + '.', 'It is the starting point of every prediction: a driver who starts twentieth can win, but it almost never happens.'])
      + barList([[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 10], [11, 20]].map(function (z) { var v = somma(P, 1, z[0], z[1]); return { lab: z[0] === z[1] ? 'P' + z[0] : 'P' + z[0] + '-' + z[1], v: v / tot, t: somma(O, 1, z[0], z[1]) / oggi, txt: per(v, tot) }; }), { max: 0.7 }) + '<div class="key"><span><i></i>' + K[0] + '</span><span><i class="tc"></i>' + K[1] + '</span></div>';
    var T = X.testa[0], U = X.testa[1], Q = ['After the first lap', 'At one quarter', 'At half distance', 'At three quarters', 'With one tenth to go'];
    $('a-testa-c').innerHTML = '<p class="lead">At half distance the leader goes on to win ' + T[2][1] + ' times out of ' + T[2][2] + '. In ' + K[1] + ' it happened only ' + U[2][1] + ' times out of ' + U[2][2] + '.</p>'
      + guida(['The bar shows how many times out of a hundred the leader at that moment went on to win the race, in ' + K[0] + '.', 'The notch is ' + K[1] + ', with ' + U[2][2] + ' races: they are few, and the difference can also be chance.', 'The leader at half distance sometimes still has to stop: that is why the number is not higher.'])
      + barList(T.map(function (z, i) { return { lab: Q[i], v: z[1] / z[2], t: U[i][1] / U[i][2], txt: per(z[1], z[2]) }; }), { max: 1 }) + '<div class="key"><span><i></i>' + K[0] + '</span><span><i class="tc"></i>' + K[1] + '</span></div>';
    $('a-arriva-c').innerHTML = '<p class="lead">A driver who starts tenth usually finishes P' + P[10][5] + ', and eight times out of ten between P' + P[10][4] + ' and P' + P[10][6] + '.</p>'
      + guida(['One row per grid slot. “Finishes” is the middle finish, the same as the dot; the bar shows where drivers finish eight times out of ten, in ' + K[0] + '.', 'A retirement counts as last place: that is why the bars go far to the right even for drivers who start at the front.', 'It is the same drawing as the “80% range” in the predictions: it shows how uncertain an ordinary race is.'])
      + '<div class="tbl"><table class="t"><thead><tr><th>Starts</th><th class="num">Finishes</th><th>8 times in 10 between</th></tr></thead><tbody>' + Object.keys(P).map(function (g) { return '<tr><td class="num" style="text-align:left">P' + g + '</td><td class="num"><b>P' + P[g][5] + '</b></td><td>' + rcell(P[g][4], P[g][6], P[g][5], 20) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function renderAnalisi() {
    var h = '', indice = [], schede = {}, squadraDi = {};
    (D.race_prediction || []).forEach(function (r) { squadraDi[r.driver] = r.team; });
    function pannello(id, titolo, corpo, wide) {
      indice.push([id, titolo]);
      return schede[id] = '<article class="panel' + (wide ? ' wide' : '') + '" id="' + id + '"><h2 class="h3">' + titolo + '</h2>' + corpo + '</article>';
    }
    var pg = (D.race_pace_gare || []).filter(function (g) { return (g.drivers || []).length; });
    if (!pg.length && D.race_pace && (D.race_pace.drivers || []).length) pg = [D.race_pace];
    if (pg.length) {
      h += pannello('a-passo', 'Race pace', '<p class="lead">How many seconds per lap each driver lost to the fastest, at race pace. The top 12.</p>'
        + guida(['Only normal laps count: no stops, safety cars or ruined laps.', 'The weight of the fuel is already removed: at the start of the race the car is heavier, so slower.', 'Speed is not enough: one bad stop costs more than a few tenths per lap.'], 'Two tenths per lap look small, but over fifty laps they are ten seconds.')
        + '<label class="note" for="pg-sel">Choose the race</label><select class="sel" id="pg-sel">' + pg.map(function (g, i) { return '<option value="' + i + '">' + esc(gp(g.race)) + '</option>'; }).join('') + '</select><div id="pg"></div>');
    }
    var gf = (D.grid_finish || []).filter(function (r) { return r.race; }), gare = [];
    gf.forEach(function (r) { if (gare.indexOf(r.race) < 0) gare.push(r.race); });
    var acc = {};
    gf.forEach(function (r) { if (r.finish == null || r.grid == null || r.grid <= 0) return; var a = acc[r.driver] || (acc[r.driver] = { s: 0, n: 0, team: r.team }); a.s += r.gained; a.n++; a.team = r.team; });
    var gr = Object.keys(acc).filter(function (k) { return acc[k].n >= 5; }).map(function (k) { return { d: k, v: acc[k].s / acc[k].n, team: acc[k].team }; }).sort(function (a, b) { return b.v - a.v; });
    if (gare.length) {
      var mg = Math.max.apply(null, gr.map(function (g) { return Math.abs(g.v); }).concat([1]));
      h += pannello('a-griglia', 'Grid → Finish', '<p class="lead">Where everyone started and finished: who gained places and who lost them.</p><label class="note" for="gf-sel">Choose the race</label><select class="sel" id="gf-sel">' + gare.map(function (g, i) { return '<option value="' + i + '"' + (i === gare.length - 1 ? ' selected' : '') + '>' + esc(gp(g)) + '</option>'; }).join('') + '</select><div class="tbl" id="gf"></div>'
        + (gr.length ? '<p class="note">The season average, in races finished, for drivers with at least 5. Drivers who start at the back have more places to gain, and a retirement at the front gives places to everyone: that is why almost everyone is above zero.</p><div class="key"><span><i></i>positions gained</span><span><i class="b"></i>lost</span></div>'
          + barList(gr.map(function (g) { return { lab: sw(g.team) + esc(nm(g.d)), v: g.v, txt: (g.v > 0 ? '+' : g.v < 0 ? '−' : '') + nf1.format(Math.abs(g.v)) }; }), { max: mg, div: true }) : ''));
    }
    var stt = D.super_times || {}, cir = stt.circuits || [];
    if (cir.length) {
      var su = Object.keys(stt.drivers || {}).map(function (c) {
        var v = stt.drivers[c] || [];
        return { d: c, v: v, m: media(v), zero: v.filter(function (x) { return x === 0; }).length };
      }).filter(function (r) { return r.m != null; }).sort(function (a, b) { return a.m - b.m; });
      h += pannello('a-supertimes', 'Super Times', '<p class="lead">How close each driver came to the fastest lap of the weekend, in any session. The best is ' + esc(nm(su[0].d)) + ': on average he is ' + nf2.format(su[0].m) + '% off the best time, and ' + su[0].zero + ' times he was the fastest of all.</p>'
        + guida(['One row per driver, one column per race. The darker the cell, the closer he is to the best time.', '★ means that the fastest lap of the weekend is his.', 'The numbers are percentages: on an 80-second lap, 0.50 is four tenths.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>Average</th><th title="Times fastest of the weekend">★</th>' + cir.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + su.map(function (r) {
          return '<tr><th class="r">' + esc(nm(r.d)) + '</th><td class="io"><b>' + nf2.format(r.m) + '</b></td><td class="io">' + (r.zero || '') + '</td>' + r.v.map(function (x, i) {
            if (x == null) return '<td class="io">–</td>';
            return '<td style="' + calore(1 - Math.min(x, 2) / 2) + '" title="' + esc(nm(r.d)) + ', ' + esc(cir[i]) + ': ' + (x === 0 ? 'the fastest' : '+' + nf2.format(x) + '%') + '">' + (x === 0 ? '★' : nf2.format(x)) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>', true);
    }
    var ers = D.ers_heatmap || {}, es = ers.sessions || [], et = (ers.teams || []).filter(function (t) { return (ers.data || {})[t]; });
    if (es.length && et.length) {
      var lim = es.map(function (_, j) {
        var v = et.map(function (t) { return ers.data[t][j]; }).filter(function (x) { return x != null; });
        return [Math.min.apply(null, v), Math.max.apply(null, v)];
      });
      var bagn = ers.bagnate || [], piu = function (x) { return x == null ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + nf1.format(Math.abs(x)); };
      h += pannello('a-ers', 'ERS Deployment', '<p class="lead">How fast each car is on the straight: top speed in qualifying, in km/h, in the last ' + es.length + ' races. On average the fastest is ' + esc(sq(et[0])) + ', ' + piu(ers.avg[et[0]]) + ' km/h over the middle team.</p>'
        + guida(['It is the speed at the speed trap, a fixed point on the straight: the higher of the two cars counts.', '<b>Average</b>: how many km/h more or less than the middle team, race by race.' + (bagn.some(Boolean) ? ' Wet qualifying sessions do not count: everyone is slower there, and not in the same way.' : ''), 'The colour compares the teams in the same race: darker is faster.', 'It is only a clue about how they use the battery (ERS): drag matters too. Where each team uses it, corner by corner, is in <a href="#telemetria/batteria">Telemetry, Battery</a>.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>Average</th>' + es.map(function (s, j) { return '<th>' + esc(gp(s)) + (bagn[j] ? '<br>wet' : '') + '</th>'; }).join('') + '</tr></thead><tbody>'
        + et.map(function (t) {
          return '<tr><th class="r">' + sw(t) + esc(sq(t)) + '</th><td class="io"><b>' + piu(ers.avg[t]) + '</b></td>' + ers.data[t].map(function (x, j) {
            if (x == null || bagn[j]) return '<td class="io">' + (x == null ? '–' : nf0.format(x)) + '</td>';
            var a = lim[j][0], b = lim[j][1];
            return '<td style="' + calore(b > a ? (x - a) / (b - a) : 1) + '">' + nf0.format(x) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>', true);
    }
    var td = D.team_development || {}, tc = td.circuits || [];
    if (td.teams && Object.keys(td.teams).length) {
      var svil = Object.keys(td.teams).map(function (t) { var v = td.teams[t] || []; return { t: t, v: v, a: media(v.slice(0, 5)), b: media(v.slice(-5)) }; })
        .filter(function (r) { return r.a != null && r.b != null; }).sort(function (x, y) { return x.b - y.b; });
      h += pannello('a-sviluppo', 'Team development', '<p class="lead">' + (function () { var K = svil.slice().sort(function (x, y) { return (x.b - x.a) - (y.b - y.a); }), u = K[K.length - 1]; return 'From the first 5 races to the last 5: the team that improved most is ' + esc(sq(K[0].t)) + ', ' + nf1.format(K[0].a - K[0].b) + ' places up. The one that lost most is ' + esc(sq(u.t)) + ', ' + nf1.format(u.b - u.a) + ' back.'; })() + '</p>'
        + guida(['Each cell is the average finishing position of the two drivers in that race. The darker it is, the further ahead the team.', 'The green arrow means that in the last 5 races it finished further ahead than in the first 5.', 'Retirements do not count: a car that often breaks down looks better here than it is.', 'It is not only development: tracks and luck matter too.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>First 5</th><th>Last 5</th><th>Change</th>' + tc.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + svil.map(function (r) {
          var dlt = r.b - r.a, sgn = Math.abs(dlt) < 0.05 ? '=' : (dlt < 0 ? '<span class="st ok">▲ ' + nf1.format(-dlt) + '</span>' : '<span class="st no">▼ ' + nf1.format(dlt) + '</span>');
          return '<tr><th class="r">' + sw(r.t) + esc(sq(r.t)) + '</th><td class="io">' + nf1.format(r.a) + '</td><td class="io"><b>' + nf1.format(r.b) + '</b></td><td class="io">' + sgn + '</td>' + r.v.map(function (x, i) {
            if (x == null) return '<td class="io">–</td>';
            return '<td style="' + calore(1 - (x - 1) / 21) + '" title="' + esc(sq(r.t)) + ', ' + esc(tc[i] || '') + ': ' + nf1.format(x) + '">' + nf1.format(x) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>', true);
    }
    var fo = D.driver_form || {}, giro = [];
    Object.keys(fo).forEach(function (c) { (fo[c].races || []).forEach(function (r) { if (giro.indexOf(r) < 0) giro.push(r); }); });
    var forme = Object.keys(fo).map(function (c) { var p = fo[c].positions || []; return { d: c, p: p, m: media(p), t: fo[c].trend }; })
      .filter(function (r) { return r.m != null; }).sort(function (a, b) { return a.m - b.m; });
    if (forme.length) {
      var TR = { up: '<span class="st ok">▲ improving</span>', down: '<span class="st no">▼ falling</span>', flat: '<span class="st ne">= steady</span>' };
      h += pannello('a-forma', 'Recent form', '<p class="lead">How they finished in the last races' + (giro.length ? ' (' + esc(giro.join(', ')) + ')' : '') + ', best average first.</p><p class="note">“ret.” is a retirement. Three races are few: the trend is about the moment, not about skill.</p>'
        + '<div class="tbl"><table class="t"><thead><tr><th>Driver</th><th>Last races</th><th class="num">Average</th><th class="hide-s">Trend</th></tr></thead><tbody>'
        + forme.map(function (r) {
          return '<tr><td><div class="drv">' + sw(squadraDi[r.d]) + '<b>' + esc(nm(r.d)) + '</b></div></td><td><span class="forma">' + r.p.map(function (x) { return x == null ? '<span class="rit">ret.</span>' : '<span>' + x + '</span>'; }).join('') + '</span></td>'
            + '<td class="num">' + nf1.format(r.m) + '</td><td class="hide-s">' + (TR[r.t] || '') + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    }
    var rel = (D.reliability || []).slice().sort(function (a, b) { return b.dnf_rate - a.dnf_rate; });
    if (rel.length) {
      var mr = Math.max(10, Math.ceil(Math.max.apply(null, rel.map(function (r) { return r.dnf_rate; })) / 10) * 10);
      h += pannello('a-affidabilita', 'Reliability', '<p class="lead">How often the car did not reach the finish. ' + esc(sq(rel[0].team)) + ' stopped ' + rel[0].dnf_total + ' times out of ' + rel[0].races + ', ' + esc(sq(rel[rel.length - 1].team)) + ' ' + rel[rel.length - 1].dnf_total + ' of ' + rel[rel.length - 1].races + '.</p>'
        + '<div class="key"><span><i></i>failures</span><span><i class="b"></i>accidents</span></div>'
        + barList(rel.map(function (r) { return { lab: sw(r.team) + esc(sq(r.team)), parts: [{ v: r.dnf_mech / r.races * 100 }, { v: ((r.dnf_incident || 0) + (r.dnf_other || 0)) / r.races * 100, cls: 'b' }], txt: nf0.format(r.dnf_rate) + '% · ' + r.dnf_total + '/' + r.races }; }), { max: mr }));
    }
    h += pannello('a-sc', 'Safety car', '<div id="a-sc-corpo"><p class="stato">Loading the numbers…</p></div>');
    var ff = (D.fantaf1 || []).slice().sort(function (a, b) { return b.exp_pts - a.exp_pts; }).slice(0, 12);
    if (ff.length) {
      h += pannello('a-fantaf1', 'Fantasy F1, expected points', '<p class="lead">How many points we expect from each driver in this Grand Prix. The top 12.</p><p class="note">It is the average of all the simulated races, where a driver sometimes wins and sometimes retires: that is why the points are never round numbers.</p>'
        + barList(ff.map(function (r) { return { lab: sw(r.team) + esc(nm(r.driver)), v: r.exp_pts, txt: nf1.format(r.exp_pts) }; }), { max: Math.max(1, ff[0].exp_pts) }));
    }
    var ts = D.tyre_strategy || {};
    if (ts.compounds && ts.total_laps && ts.base_lap) {
      var st = gomme(ts).slice(0, 6), dalleLibere = /^fp/i.test(ts.source || ''), daGare = ts.source === 'gare', ct = ts.controllo;
      var ferme = ['SOFT', 'MEDIUM', 'HARD'].filter(function (m) { return ts.compounds[m] && ts.compounds[m].deg_per_lap < 0.005; });
      if (ferme.length > 1) {
        h += pannello('a-gomme', 'Tyre strategy', '<p class="lead">For this race the calculation says nothing useful.</p><p>In practice ' + ferme.map(function (m) { return { SOFT: 'the soft', MEDIUM: 'the medium', HARD: 'the hard' }[m]; }).join(' and ') + ' did not lose performance: it happens with so few test laps. With those numbers one stop is always enough, and any lap is as good as another.</p>'
          + (ts.finestra ? '' : '<p class="note">When they really stop, track by track, is in <a href="#telemetria/circuito">Telemetry, Track</a>.</p>'));
      } else if (st.length) {
        h += pannello('a-gomme', 'Tyre strategy', '<p class="lead">With nobody else on track, the fastest strategy would be ' + esc(st[0].nome.toLowerCase()) + ', with ' + (st[0].soste === 1 ? 'one stop' : st[0].soste + ' stops') + '.</p>' + guida(['It is a simple calculation: each tyre loses the same time every lap, and each stop costs ' + nf1.format(ts.pit_loss) + ' seconds (' + (ts.pit_soste ? 'median of ' + ts.pit_soste + ' stops on this track, ' + esc(ts.pit_stagioni) : 'the same value for all tracks') + ').', 'There is no traffic and no safety car: it says which strategy is best with these numbers, not which one they will use.', 'The last column is how much you lose to the best one. Less than two or three seconds is as good as “equal”.'])
          + '<p>' + (daGare ? '<span class="st ok">Values measured in races</span>' : dalleLibere ? '<span class="st ok">Values from practice</span>' : '<span class="st ne">Estimated values, not from this weekend\'s practice</span>') + '</p>'
          + '<div class="tbl"><table class="t"><thead><tr><th>Strategy</th><th class="num">Stops</th><th class="num">Stop laps</th><th class="num">Gap</th></tr></thead><tbody>'
          + st.map(function (r, i) {
            return '<tr><td>' + esc(r.nome) + '</td><td class="num">' + r.soste + '</td><td class="num">' + r.giri.join(', ') + '</td><td class="num">' + (i ? '+' + nf1.format(r.t - st[0].t) + ' s' : 'the fastest') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          + '<p class="note">Degradation per lap: ' + ['SOFT', 'MEDIUM', 'HARD'].filter(function (m) { return ts.compounds[m]; }).map(function (m) { return { SOFT: 'soft', MEDIUM: 'medium', HARD: 'hard' }[m] + ' ' + nf2.format(ts.compounds[m].deg_per_lap) + ' s'; }).join(', ') + '.'
            + (daGare ? ' Median of the last 15 dry races for each compound, the same for all tracks.' + (ts.nota ? ' ' + esc(dato(ts.nota)) : '') : '') + '</p>'
            + (ts.finestra ? '<p class="note">In dry races since 2022 the first stop comes between lap ' + ts.finestra[0] + ' and lap ' + ts.finestra[2] + ' eight times out of ten. ' + (ts.soste_edizioni ? 'On this track: ' : 'On average, on all tracks: ') + 'one stop ' + pct(ts.soste_attese[0] + ts.soste_attese[1]) + ', two ' + pct(ts.soste_attese[2]) + ', three or more ' + pct(ts.soste_attese[3]) + '.</p>' : '')
            + (daGare && ct ? '<p class="note">How often it is right: in ' + ct.gare + ' dry races from 2020 to 2026 the number of stops was right in ' + ct.giuste + '. If we always said “one stop”, we would have been right in ' + ct.sempre_una + '. In races with only one stop, the lap we give is usually ' + nf0.format(ct.errore_giri) + ' laps away from the real one.</p>' : ''));
      }
    }
    var po = (D.pit_optimizer || []).filter(function (r) { return r.box != null; });
    if (po.length) {
      h += pannello('a-pit', 'Strategies and pit stops', '<p class="lead">How each team handles its stops. The fastest in the pits is ' + esc(sq(po[0].team)) + '.</p>' + guida(['<b>In the pits</b>: seconds gained (+) or lost (−) at every stop, compared with the median stop of the same race.', '<b>1st stop</b>: at what point of the race they usually stop for the first time.', '<b>Stops</b>: how many they make on average. <b>At the start</b>: the tyre they start on most often.', 'The first column counts all races, the others only dry ones.'])
        + '<div class="tbl"><table class="t"><thead><tr><th>Team</th><th class="num">In the pits</th><th class="num">1st stop</th><th class="num">Stops</th><th class="hide-s">At the start</th></tr></thead><tbody>'
        + po.map(function (r) {
          return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td><td class="num">' + (r.box <= -0.05 ? '+' : r.box >= 0.05 ? '−' : '') + nf1.format(Math.abs(r.box)) + ' s</td><td class="num">at ' + pct(r.prima) + '</td><td class="num">' + nf1.format(r.soste) + '</td><td class="hide-s">' + ({ SOFT: 'soft', MEDIUM: 'medium', HARD: 'hard' }[r.via] || esc(r.via)) + ', ' + pct(r.via_quota) + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    }
    var hh = D.h2h || {};
    if ((hh.drivers || []).length && (hh.matrix || []).length) {
      var mat = {}; hh.matrix.forEach(function (r) { mat[r.driver] = r.vs || {}; });
      h += pannello('a-h2h', 'H2H, head to head', '<p class="lead">Who finishes ahead of whom? ' + (function () { var a = hh.drivers[0], b = hh.drivers[1], v = (mat[a] || {})[b]; return v == null ? '' : 'In a hundred races like this one ' + esc(nm(a)) + ' would finish ahead of ' + esc(nm(b)) + ' ' + Math.round(100 * v) + ' times.'; })() + '</p>' + guida(['Choose a driver on the left and follow his row: each number is the probability that he finishes ahead of the driver in the column.', 'Above 50 he is the favourite, below it is the other driver. The darker the cell, the more likely it is.']) + '<div class="tbl"><table class="hm"><thead><tr><td></td>'
        + hh.drivers.map(function (c) { return '<th title="' + esc(nm(c)) + '">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + hh.drivers.map(function (a) {
          return '<tr><th class="r">' + esc(nm(a)) + '</th>' + hh.drivers.map(function (b) {
            if (a === b) return '<td class="io">–</td>';
            var v = (mat[a] || {})[b];
            if (v == null) return '<td class="io"></td>';
            var pc = Math.round(v * 100);
            return '<td style="' + calore(v) + '" title="' + esc(nm(a)) + ' ahead of ' + esc(nm(b)) + ': ' + pc + '%">' + pc + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>');
    }
    var tr = (D.team_radar || []).slice().sort(function (a, b) { return b.race_pace - a.race_pace; });
    if (tr.length) {
      var voci = [['quali_pace', 'Qualifying'], ['race_pace', 'Finish'], ['reliability', 'Reliability'], ['pit_speed', 'Pit stops']]
        .filter(function (v) { var x = tr.map(function (r) { return r[v[0]]; }).filter(function (q) { return q != null; }); return x.length && Math.max.apply(null, x) > Math.min.apply(null, x); });
      h += pannello('a-squadre', 'Teams compared', '<p class="lead">Four marks from 0 to 100 for each team, over the races of the season.</p>' + guida(['<b>Qualifying</b> and <b>Finish</b>: 100 means always first, 0 always last. For the finish, only cars that reach the flag count.', '<b>Reliability</b>: how many cars out of a hundred reach the finish.', '<b>Pit stops</b>: 100 is the fastest team in the pits, 0 the slowest.']) + '<div class="tbl"><table class="t"><thead><tr><th>Team</th>'
        + voci.map(function (v, i) { return '<th class="' + (i > 2 ? 'hide-m' : '') + '">' + v[1] + '</th>'; }).join('') + '</tr></thead><tbody>'
        + tr.map(function (r) {
          return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td>' + voci.map(function (v, i) {
            var x = Math.max(0, Math.min(100, r[v[0]] || 0));
            return '<td class="' + (i > 2 ? 'hide-m' : '') + '"><div class="meter"><span class="bar"><i style="width:' + x + '%"></i></span><span class="v num">' + nf0.format(x) + '</span></div></td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>', true);
    }
    h += pannello('a-vince', 'Where the winners start', '<div id="a-vince-c"><p class="stato">Loading the numbers…</p></div>') + pannello('a-testa', 'Does the leader win?', '<div id="a-testa-c"></div>') + pannello('a-arriva', 'Where you start, where you finish', '<div id="a-arriva-c"></div>');
    j('data/storia.json').then(disegnaStoria).catch(function () { $('a-vince-c').innerHTML = '<p class="note">The numbers did not load.</p>'; });
    j('telemetria/indice.json').then(disegnaSC).catch(function () { $('a-sc-corpo').innerHTML = '<p class="note">The safety car numbers did not load.</p>'; });
    var ORDINE = ['a-passo', 'a-affidabilita', 'a-fantaf1', 'a-gomme', 'a-griglia', 'a-supertimes', 'a-ers', 'a-sviluppo', 'a-forma', 'a-h2h', 'a-sc', 'a-pit', 'a-squadre', 'a-vince', 'a-testa', 'a-arriva'];
    h = ORDINE.map(function (k) { return schede[k] || ''; }).join('');
    indice.sort(function (a, b) { return ORDINE.indexOf(a[0]) - ORDINE.indexOf(b[0]); });
    $('s-analisi').innerHTML = '<div class="intro"><p class="eyebrow">Analysis</p><h1>Inside the numbers</h1><p class="lead">The data that the model uses, one per card. Under each title is what they say; “How to read it” explains the chart.</p></div>'
      + (indice.length ? chipsHtml('a-indice', indice, 'Go to a card') : '') + '<div class="panels">' + h + '</div>';
    suClic('a-indice', function (k) { var el = $(k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    var sel = $('pg-sel');
    if (sel) {
      var disegna = function () {
        var g = pg[+sel.value] || pg[0];
        var dr = (g.drivers || []).filter(function (d) { return !d.pochi_giri && d.gap != null; }).slice().sort(function (a, b) { return a.gap - b.gap; }).slice(0, 12);
        var mx = Math.max.apply(null, dr.map(function (d) { return d.gap; })) || 1;
        $('pg').innerHTML = dr.length ? barList(dr.map(function (d) { return { lab: sw(d.team) + esc(nm(d.driver)), v: d.gap, txt: d.gap ? '+' + nf2.format(d.gap) + ' s' : 'reference' }; }), { max: mx }) : '<p class="note">No data for this race.</p>';
      };
      sel.addEventListener('change', disegna);
      disegna();
    }
    var gs = $('gf-sel');
    if (gs) {
      var arrivi = function () {
        var g = gare[+gs.value];
        var righe = gf.filter(function (r) { return r.race === g; }).sort(function (a, b) { return (a.finish == null) - (b.finish == null) || (a.finish || 0) - (b.finish || 0) || (a.grid || 99) - (b.grid || 99); });
        $('gf').innerHTML = '<table class="t"><thead><tr><th>Driver</th><th class="num">Start</th><th class="num">Finish</th><th class="num">±</th></tr></thead><tbody>'
          + righe.map(function (r) {
            var via = r.grid > 0 ? r.grid : 'pits', fine = r.finish == null ? '<span class="rit">ret.</span>' : r.finish;
            var d = (r.finish == null || !(r.grid > 0)) ? '' : (r.gained > 0 ? '<span class="st ok">+' + r.gained + '</span>' : r.gained < 0 ? '<span class="st no">−' + (-r.gained) + '</span>' : '=');
            return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(nm(r.driver)) + '</b></div></td><td class="num">' + via + '</td><td class="num">' + fine + '</td><td class="num">' + d + '</td></tr>';
          }).join('') + '</tbody></table>';
        var rh = (D.race_history || []).filter(function (r) { return r.race === g && (r.type || 'race') === 'race'; })[0] || {};
        var rit = (rh.dnf_mech || []).concat(rh.dnf_incident || []);
        $('gf').innerHTML += '<p class="note">' + (rit.length ? 'Retired, not in the table: ' + rit.map(nm).join(', ') + '. ' : '') + 'Drivers who did not start appear last.</p>';
      };
      gs.addEventListener('change', arrivi);
      arrivi();
    }
  }
  function renderMetodo() {
    var h = '<div class="intro"><p class="eyebrow">Method</p><h1>How the probabilities are made</h1><p class="lead">A statistical model simulates every race tens of thousands of times with the public data available at that moment, and counts how often each thing happens.</p></div><div class="prose">';
    h += '<section><h2 class="h3">What goes into the model</h2><ul><li>The starting grid, or the predicted one if qualifying has not happened yet.</li><li>The race pace from the earlier races of the season and from the weekend\'s practice.</li><li>The reliability of cars and drivers: how often they retire.</li><li>The type of track and how easy it is to overtake.</li><li>The rain forecast for the race hours, as more chaos and more safety cars.</li></ul></section>';
    h += '<section><h2 class="h3">What 30% means</h2><p>It means that in ten races like this one the event happens about three times. The model is checked on 92 races of the 2022-25 seasons, without data from the future, and on the current season: the numbers are in the Track record section.</p><p>The 80% range shows where the driver finishes in 8 of 10 simulations. It is wide when the model is uncertain: that is not a defect, it is the information.</p></section>';
    h += '<section><h2 class="h3">When it updates</h2><p>Before the weekend, after practice and after qualifying. Every version is frozen and published on GitHub before the session it predicts, with the official FIA grid when it is already out. Penalties announced after the freeze are not included.</p></section>';
    h += '<section><h2 class="h3">What it cannot do</h2><ul><li>It does not know how good each driver is in the wet: the test on past seasons did not find it.</li><li>The teams\' technical upgrades enter only when they show in the lap times.</li></ul></section>';
    h += '<section><h2 class="h3">What changes in 2027</h2><p>From the first race of 2027 the model is a different one. Every change was tested on the 92 races of 2022-25 and checked again on the 81 of 2018-21, with the rule written first.</p><ul><li>Two models share the race, the sprint and qualifying, half each. The first looks at pace, practice, tyres and the track. The second only knows where each driver starts and where he and his team have finished recently. Together they make fewer mistakes than either one alone.</li><li>Even a driver who starts at the front can have a bad day: now the simulations know it.</li><li>The risk of retiring now depends on the grid slot too: drivers who start at the front stop less often.</li><li>Before qualifying, the race is simulated on 2,000 possible grids, not just one.</li><li>The chance of winning is no longer trimmed by hand. Until now anyone above 50% was pulled down: 70% became 62.5%. In the 64 races of 2022-25 with such a clear favourite, the model gave them 64% on average, and they won 66% of the time.</li><li>The 80% range of the race is shorter and tells the truth: in the same seasons the driver finished inside it 82 times out of a hundred. In the old, wider one, 86.</li><li>The hand-written form term is gone, and so are the corrections that could not be measured.</li></ul><p>The tests are in the studies: <a href="#studi/rivale">Are three numbers enough to predict a race?</a> and <a href="#studi/storta">How often does it go wrong for those who start at the front?</a></p></section>';
    h += '<section><h2 class="h3">The rules we set for ourselves</h2><ul><li>Every test on the model is written in the protocol register before we see the numbers, and it is not changed afterwards.</li><li>During the season the model does not change: new ideas are tested in December, for the next year.</li><li>The track record is never rewritten: errors are corrected with dated public notes.</li></ul></section>';
    h += '<section><h2 class="h3">Are the times the real ones?</h2><p>Yes. We compared the 26,279 race laps of 2026 used in the telemetry screens one by one with the FIA\'s official lap history: they are all identical, to the thousandth. The 26,817 positions at the end of each lap, the 1,088 best times of Q1, Q2 and Q3 and the 1,132 of practice are also the official ones.</p><p>Penalties, pit stop times, engines used, tyres available and deleted laps come from the documents that the FIA publishes at every race.</p><p>In the earlier seasons, from 2018 to 2025, four races out of 173 had wrong laps or tyres at the source: we repaired them with the official times.</p></section>';
    h += '<section><h2 class="h3">Who we are</h2><p>PoleLap is an amateur, non-commercial project: no subscriptions, no advertising, no links to gambling operators. The data come from OpenF1, Jolpica, FastF1, TracingInsights, f1db and the FIA\'s public documents; the frozen predictions and the notes are public.</p></section>';
    h += '<section class="largo" id="parole"><h2 class="h3">The words of the site</h2><p>On every page the technical words have a dotted line under them: a tap opens the explanation. Here they all are.</p><dl class="parole"></dl></section></div>';
    $('s-metodo').innerHTML = h;
  }
  var VISTE = ['weekend', 'campionato', 'trackrecord', 'telemetria', 'analisi', 'studi', 'metodo'];
  var PANNELLI = { weekend: renderWeekend, campionato: renderCampionato, trackrecord: renderTrack, analisi: renderAnalisi, metodo: renderMetodo };
  function mostra(scorri) {
    var v = location.hash.slice(1).split('/')[0];
    if (VISTE.indexOf(v) < 0) v = 'weekend';
    document.querySelectorAll('.view').forEach(function (s) { s.hidden = s.dataset.view !== v; });
    document.querySelectorAll('.tabs a').forEach(function (a) { if (a.dataset.v === v) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
    if (v === 'campionato') disegnaCampionato();
    if (v === 'telemetria' && window.TELEMETRIA) window.TELEMETRIA.apri();
    if (v === 'studi' && window.STUDI) window.STUDI.apri();
    if (scorri) window.scrollTo(0, 0);
  }
  function j(url) {
    return fetch(url + '?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); });
  }
  function niente() { return null; }
  window.PL = { dato: dato, $: $, esc: esc, nm: nm, sq: sq, gp: gp, sw: sw, nf0: nf0, nf1: nf1, nf2: nf2, dataBreve: dataBreve };
  function versioni(doc) { return [].map.call(doc.querySelectorAll('script[src*="?v="], link[href*="?v="]'), function (e) { return e.getAttribute('src') || e.getAttribute('href'); }).join(); }
  function fresca() {
    fetch(location.pathname, { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) {
      var ora = versioni(new DOMParser().parseFromString(t, 'text/html'));
      if (ora && ora !== versioni(document)) location.reload();
    }).catch(niente);
  }
  window.addEventListener('hashchange', function () { mostra(true); fresca(); });
  ['pointerdown', 'click'].forEach(function (e) { $('lingua').addEventListener(e, function () { this.hash = location.hash; }); });
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(disegnaCampionato, 150); });
  window.addEventListener('load', function () {
    mostra(false);
    if ((performance.getEntriesByType('navigation')[0] || {}).type !== 'reload') fresca();
  });
  new MutationObserver(function () {
    document.querySelectorAll('.tbl').forEach(function (t) { if (t.scrollWidth > t.clientWidth) t.tabIndex = 0; });
  }).observe($('main'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  mostra(false);
  Promise.all([j('data/previsione.json'), j('data/calibration.json').catch(niente), j('data/pace_skill.json').catch(niente), j('data/pace_hist.json').catch(niente)])
    .then(function (x) {
      Object.assign(D, x[0], { calibration: x[1], pace_skill: x[2], pace_hist: x[3] });
      cal = (D.calendar || {}).races || [];
      var rd = (D.weather_info || {}).race_date;
      corsa = cal.filter(function (r) { return rd && r.date === rd; })[0] || cal.filter(function (r) { return r.status !== 'past'; })[0] || cal[cal.length - 1] || null;
      anno = String((corsa && corsa.date) || D.aggiornato || '2026').slice(0, 4);
      OGGI = { anno: anno, corsa: corsa, dati: {} };
      ['championship', 'driver_standings', 'constructor_standings', 'gare_disputate', 'points_history', 'constructor_battle', 'race_history', 'driver_form', 'calendar', 'model_accuracy', 'pace_skill'].forEach(function (k) { OGGI.dati[k] = D[k]; });
      [renderWeekend, renderCampionato, renderTrack, renderAnalisi, renderMetodo].forEach(function (f) {
        try { f(); } catch (e) {
          var k = Object.keys(PANNELLI).filter(function (v) { return PANNELLI[v] === f; })[0];
          if ($('s-' + k)) $('s-' + k).innerHTML = '<p class="errore">This section did not load (' + esc(e.message) + '). The frozen predictions are still on GitHub.</p>';
        }
      });
      if (D.aggiornato) $('aggiornato').textContent = 'Data updated on ' + D.aggiornato.split('-').reverse().join('/') + '.';
      mostra(false);
    })
    .catch(function (e) {
      $('s-weekend').innerHTML = '<p class="errore">The prediction did not load (' + esc(e.message) + '). Try again soon: the frozen predictions are still on <a href="' + REPO + '/tree/main/track_record">GitHub</a>.</p>';
    });
})();
