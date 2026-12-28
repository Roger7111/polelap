/* app.js - PoleLap, sito pubblico. Nuova app del 23/11/2026: Weekend, Campionato, Track record, Analisi, Metodo.
   Legge data/previsione.json (e calibration, pace_skill, pace_hist) e disegna tutto qui: nessuno script dentro le
   pagine e nessun attributo di evento nell'HTML (CSP senza 'unsafe-inline'); i controlli hanno ascoltatori propri. */
'use strict';
const AZIONI = {};   // nessun data-clic: ogni controllo ha il suo ascoltatore qui sotto (tests/test_giunzioni.py)
const D = {};        // i dati della pagina, caricati all'avvio

(function () {
  var REPO = 'https://github.com/Roger7111/polelap';
  var NOMI = { ANT: 'Antonelli', RUS: 'Russell', LEC: 'Leclerc', HAM: 'Hamilton', NOR: 'Norris', PIA: 'Piastri', VER: 'Verstappen', HAD: 'Hadjar', HUL: 'Hülkenberg', COL: 'Colapinto', GAS: 'Gasly', BOR: 'Bortoleto', LIN: 'Lindblad', OCO: 'Ocon', BEA: 'Bearman', SAI: 'Sainz', LAW: 'Lawson', ALB: 'Albon', ALO: 'Alonso', PER: 'Pérez', BOT: 'Bottas', STR: 'Stroll', TSU: 'Tsunoda', CAM: 'Câmara', HIR: 'Hirakawa', DOO: 'Doohan', CRA: 'Crawford', BEG: 'Beganovic', VET: 'Vettel', RIC: 'Ricciardo', RAI: 'Räikkönen' };
  var TC = { 'Mercedes': '#00A88E', 'Ferrari': '#E8002D', 'McLaren': '#FF8000', 'Red Bull Racing': '#3671C6', 'Aston Martin': '#229971', 'Alpine': '#0093CC', 'Audi': '#9B1B30', 'Racing Bulls': '#6C8FF0', 'Williams': '#1868DB', 'Haas F1 Team': '#9AA0A6', 'Cadillac': '#C8A95B' };
  var SQ = { 'Haas F1 Team': 'Haas' };
  var GP = { 'Australian': 'Australia', 'Chinese': 'Cina', 'Japanese': 'Giappone', 'Miami': 'Miami', 'Canadian': 'Canada', 'Monaco': 'Monaco', 'Barcelona-Catalunya': 'Barcellona', 'Barcelona': 'Barcellona', 'Austrian': 'Austria', 'British': 'Gran Bretagna', 'Belgian': 'Belgio', 'Hungarian': 'Ungheria', 'Dutch': 'Olanda', 'Italian': 'Italia', 'Spanish': 'Spagna', 'Azerbaijan': 'Azerbaigian', 'Malaysian': 'Malesia', 'Singapore': 'Singapore', 'United States': 'Stati Uniti', 'Mexico City': 'Città del Messico', 'São Paulo': 'San Paolo', 'Sao Paulo': 'San Paolo', 'Las Vegas': 'Las Vegas', 'Qatar': 'Qatar', 'Abu Dhabi': 'Abu Dhabi', 'Bahrain': 'Bahrein', 'Saudi Arabian': 'Arabia Saudita', 'Emilia Romagna': 'Emilia-Romagna', 'Portuguese': 'Portogallo', 'Turkish': 'Turchia', 'Mexican': 'Messico' };
  var SESS = { FP1: 'Libere 1', FP2: 'Libere 2', FP3: 'Libere 3', Qualifica: 'Qualifica', Gara: 'Gara', Sprint: 'Sprint', SQ: 'Qualifica sprint', 'Sprint Qualifying': 'Qualifica sprint', 'Sprint Shootout': 'Qualifica sprint' };
  var PISTA = { power: 'veloce', aero: 'aerodinamica', balanced: 'bilanciata', street: 'cittadina' };
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var TZ = 'Europe/Rome';

  var nf0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var nf2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fDay = new Intl.DateTimeFormat('it-IT', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  var fTime = new Intl.DateTimeFormat('it-IT', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  var fData = new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  var fGiorno = new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nm(c) { return NOMI[c] || c; }
  function sq(t) { return SQ[t] || t || ''; }
  function col(t) { return TC[t] || 'var(--muted)'; }
  function gp(n) { var b = String(n || '').replace(/ \d{4}$/, '').replace(/ Sprint$/, '').replace(/ Grand Prix$/, '').replace(/ GP$/, ''); return GP[b] || b; }
  function pct(p) {
    if (p == null || isNaN(p)) return '–';
    var v = p * 100;
    if (v <= 0) return '0%';
    if (v < 0.1) return '<0,1%';
    if (v > 99.9 && v < 100) return '>99,9%';
    if (v > 99 && v < 100) return nf1.format(v) + '%';
    return (v >= 10 ? nf0.format(v) : nf1.format(v)) + '%';
  }
  function dpp(d) {
    if (d == null || isNaN(d)) return '';
    var v = d * 100;
    if (Math.abs(v) < 0.05) return 'invariato';
    return (v > 0 ? '+' : '−') + nf1.format(Math.abs(v)) + ' punti';
  }
  function itDT(d) { return fDay.format(d) + ', ' + fTime.format(d); }
  function dataBreve(iso) { return fData.format(new Date(String(iso).slice(0, 10) + 'T12:00:00Z')); }
  function oraLocale(s) {        // generato_at: ora italiana senza fuso, 'AAAA-MM-GGTHH:MM:SS'
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || '');
    return m ? fGiorno.format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12))) + ' alle ' + m[4] + ':' + m[5] : '';
  }
  function partsIn(ms, tz) {
    var o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(ms)).forEach(function (x) { if (x.type !== 'literal') o[x.type] = +x.value; });
    return o;
  }
  function zonedToUtc(s, tz) {   // 'AAAA-MM-GGTHH:MM' ora locale di tz -> Date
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
    var tit = 'Fascia 80%: da P' + lo + ' a P' + hi + (mid ? ', posizione media ' + nf1.format(mid) : '');
    return '<div class="rg" title="' + tit + '"><span class="tr"><span class="s80" style="left:' + x(lo) + '%;width:' + Math.max(x(hi) - x(lo), 1.2) + '%"></span>'
      + (mid ? '<span class="dot" style="left:' + x(mid) + '%"></span>' : '') + '</span><span class="v">P' + lo + '–P' + hi + '</span></div>';
  }
  function fascia(s) { var m = /P(\d+)\D+P(\d+)/.exec(s || ''); return m ? [+m[1], +m[2]] : [0, 0]; }
  var guida = window.PAROLE.guida;
  function barList(rows, opt) {   // rows: {lab, v, txt, cls, parts, t: tacca di confronto}; scala da 0 a opt.max, o divergente intorno a 0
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

  /* Dal 2027: Campionato e Track record si rivedono anche per le stagioni chiuse (data/stagione_<anno>.json, da nuova_stagione.py) */
  var CHIUSE = ['2026'], OGGI = null;
  function stagioni(id) {
    var A = CHIUSE.filter(function (a) { return a < OGGI.anno; });
    return A.length ? '<div style="margin-top:20px">' + chipsHtml(id, [OGGI.anno].concat(A).map(function (a) { return [a, a]; }), 'Stagione') + '</div>' : '';
  }
  function passa(a) {
    (a === OGGI.anno ? Promise.resolve(OGGI.dati) : j('data/stagione_' + a + '.json')).then(function (x) {
      Object.assign(D, x); anno = a; cal = D.calendar.races; corsa = a === OGGI.anno ? OGGI.corsa : cal[cal.length - 1]; sceltoP = sceltoC = null;
      renderCampionato(); renderTrack(); disegnaCampionato();
    }).catch(niente);
  }

  /* ── Weekend ─────────────────────────────────────────────────────────────── */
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
    h += '<p class="eyebrow">' + (corsa ? 'Round ' + corsa.round + ' di ' + cal.length + ' · ' : '') + (finita ? 'gara conclusa' : 'prossimo Gran Premio') + '</p>';
    h += '<h1>' + esc(D.gp) + '</h1>';
    h += '<p class="meta"><span>' + esc(D.circuito) + '</span><span>Pista ' + (PISTA[D.tipo] || esc(D.tipo)) + '</span>' + (D.formato === 'sprint' ? '<span>Weekend con la sprint</span>' : '')
      + (gara ? '<span>Gara ' + itDT(gara.d) + ', ora italiana</span>' : '') + '</p>';
    if (nsd && nsd.getTime() > Date.now()) {
      var altroGp = ns.gp && gp(ns.gp) !== citta;
      h += '<p class="next"><span class="eyebrow">Prossima sessione</span><b>' + (SESS[ns.name] || esc(ns.name)) + (altroGp ? ' · ' + esc(gp(ns.gp)) : '') + '</b><span>' + itDT(nsd) + '</span><span class="cd" id="cd"></span></p>';
    }
    if (D.generato_at) {
      h += '<a class="stamp" href="' + (corsa ? urlCartella(corsa.name, anno) : REPO + '/tree/main/track_record') + '" target="_blank" rel="noopener"><i></i>Previsione del '
        + oraLocale(D.generato_at) + ' · ogni versione è congelata su GitHub ↗</a>';
    }
    h += '</div>';
    if (finita) {
      var vin = D.arrivo_reale[0], pv = rp.filter(function (r) { return r.driver === vin.driver; })[0];
      var tre = (D.race_prediction || []).slice().sort(function (a, b) { return b.p_podio - a.p_podio; }).slice(0, 3).map(function (r) { return r.driver; });
      var podio = D.arrivo_reale.slice(0, 3).map(function (r) { return r.driver; });
      var presi = tre.filter(function (c) { return podio.indexOf(c) >= 0; }).length;
      h += '<aside class="fav" aria-label="Com\'è andata"><p class="eyebrow">Ha vinto</p><p class="who">' + sw(vin.team) + esc(nm(vin.driver)) + ' <small>' + esc(sq(vin.team)) + '</small></p>';
      h += '<p class="fig">' + (pv ? pct(pv.p_win) : '–') + '</p><p class="note">la probabilità di vittoria che gli davamo</p>';
      h += '<div class="split"><div class="kv"><span>Favorito · ' + (fav ? esc(nm(fav.driver)) : '–') + '</span><b>' + (fav ? pct(fav.p_win) : '–') + '</b></div>'
        + '<div class="kv"><span>I tre più probabili sul podio</span><b>' + presi + ' su 3 saliti</b></div></div></aside></div>';
    } else if (fav) {
      h += '<aside class="fav" aria-label="Favorito per la vittoria"><p class="eyebrow">Favorito per la vittoria</p><p class="fig">' + pct(fav.p_win) + '</p>';
      h += '<p class="who">' + sw(fav.team) + esc(nm(fav.driver)) + ' <small>' + esc(sq(fav.team)) + '</small></p>';
      h += '<div class="split"><div class="kv"><span>Podio</span><b>' + pct(fav.p_podio) + '</b></div>'
        + (pole ? '<div class="kv"><span>Pole · ' + esc(nm(pole.driver)) + '</span><b>' + pct(pole.p_pole) + '</b></div>' : '') + '</div>';
      h += '<p class="note">Su ' + nf0.format(D.n_sim || 0) + ' gare simulate.</p></aside></div>';
    } else {
      h += '</div>';
    }
    if (finita && anno === '2026' && corsa === cal[cal.length - 1]) h += '<div class="block"><h2>La stagione è finita</h2><p class="lead">Si riparte il 14 marzo 2027 in Bahrain. Intanto il 2026 si può rivedere così.</p><ul class="domande">'
      + [['telemetria/stagione', 'Il 2026 in numeri', 'Primati, compagni di squadra, motori, penalità, tempi ai box.'],
        ['telemetria/piloti', 'La scheda di ogni pilota', 'I suoi numeri accanto a quelli di un altro, e tutte le sue gare.'],
        ['telemetria/gara', 'Ogni gara, giro per giro', 'Distacchi, gomme, sorpassi e chi stava vincendo.'],
        ['telemetria/batteria', 'Come usano la batteria', 'Dove ogni squadra spinge e dove ricarica, curva per curva.'],
        ['telemetria/squadre', 'I punti forti di ogni macchina', 'In frenata, nelle curve, in rettilineo: chi guadagna e chi perde.'],
        ['studi', 'Le domande del paddock', 'Quanto conta il pilota, quanto vale fermarsi prima, chi il venerdì si nasconde: la risposta dei dati.']]
        .map(function (x) { return '<li><a href="#' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a></li>'; }).join('') + '</ul></div>';

    var bottoni = [['gara', 'Gara']];      // 30/11, richiesta dell'owner: la qualifica ha la sua scheda, sempre in vista
    if (D.formato === 'sprint' && (D.sprint_prediction || []).length) bottoni.push(['sprint', 'Sprint']);
    if (D.formato === 'sprint' && (D.sq_griglia || []).length) bottoni.push(['sq', 'Qualifica sprint']);
    h += '<div class="block"><div class="block-head"><div><h2>' + (finita ? 'Previsione e risultato' : 'Le probabilità') + '</h2><p class="lead" id="pred-lead"></p></div>';
    h += (bottoni.length > 1 ? '<div class="seg" role="group" aria-label="Sessione" id="seg-sess">' + bottoni.map(function (b) { return '<button type="button" data-k="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
    var fav = rp[0] || {}, cento = Math.round(100 * (fav.p_win || 0));
    h += guida(['<b>Vittoria</b> e <b>Podio</b>: quanto è probabile, su cento.', '<b>Fascia 80%</b>: i posti dove il pilota finisce otto volte su dieci. Il punto è la posizione media.', 'Una fascia larga vuol dire gara incerta. Chi si ritira conta in fondo, quindi pesa anche il rischio di fermarsi.'], cento > 5 ? esc(nm(fav.driver)) + ' al ' + pct(fav.p_win) + ' vuol dire che su cento gare come questa ne vince circa ' + cento + ', e le altre ' + (100 - cento) + ' le vince qualcun altro.' : '');
    h += '<div class="chips" id="scen" role="group" aria-label="Scenario della gara"></div>';
    h += '<div class="chips" id="ord" role="group" aria-label="Ordine della tabella" hidden><span class="note" style="align-self:center">Ordina per</span>'
      + '<button type="button" class="chip" data-k="arrivo">Arrivo medio</button><button type="button" class="chip" data-k="vittoria">Vittoria</button></div>';
    h += '<div class="tbl"><table class="t" id="tpred"></table></div><p class="note" id="pred-note"></p></div><div class="block" id="b-arrivo" hidden></div>';
    h += '<div class="block" id="b-quali"><div class="block-head"><div><h2>La qualifica</h2><p class="lead" id="quali-lead"></p></div></div>'
      + '<div class="tbl"><table class="t" id="tquali"></table></div><p class="note" id="quali-note"></p></div>';

    var lr = D.long_run || {};
    if ((lr.piloti || []).length) {
      var gruppi = {};
      lr.piloti.forEach(function (p) { (gruppi[p.gruppo] = gruppi[p.gruppo] || []).push(p); });
      h += '<div class="block"><div class="block-head"><div><h2>Il passo sui giri lunghi</h2><p class="lead">Dalle ' + esc(SESS[lr.sessione] || lr.sessione || 'libere') + ': chi va più forte sulle serie di giri lunghe, a gruppi di passo simile. Il gruppo 1 è il più veloce.</p></div></div><div class="lr">';
      Object.keys(gruppi).sort(function (a, b) { return a - b; }).forEach(function (g) {
        h += '<div class="g"><span>Gruppo ' + esc(g) + '</span><div class="ps">' + gruppi[g].map(function (p) {
          return '<span>' + sw(p.team) + esc(nm(p.driver)) + ' <small>' + esc(p.mescole || '') + (p.giri ? ', ' + p.giri + ' giri' : '') + '</small></span>';
        }).join('') + '</div></div>';
      });
      h += '</div><p class="note">Mescole: S morbida, M media, H dura. Solo i piloti con abbastanza giri di fila.</p></div>';
    }

    var wx = D.weather || {}, fa = new Date(wx.fetched_at || '');
    var giorni = ['friday', 'saturday', 'sunday'].map(function (k) { return wx[k]; }).filter(function (g) { return g && g.date; });
    if (giorni.length && (!wi.race_date || wx.race_date === wi.race_date)) {     // 24/11: il meteo del sito vecchio, dai dati della previsione
      var rw = wx.race_window || {};
      h += '<div class="block"><div class="block-head"><div><h2>Meteo del weekend</h2><p class="lead">Previsione di Open-Meteo per ' + esc(citta) + (isNaN(fa) ? '' : ', presa ' + itDT(fa)) + '. Il modello la usa per la pioggia in gara.</p></div></div><div class="sched">';
      giorni.forEach(function (g) {
        var temp = (g.tmin != null && g.tmax != null) ? nf0.format(g.tmin) + '–' + nf0.format(g.tmax) + ' °C · ' : '';
        h += '<div class="sess"><span class="n">' + esc(fGiorno.format(new Date(g.date + 'T12:00:00Z'))) + '</span><span class="it">' + esc(g.weather_desc || '') + '</span>'
          + '<span class="lo">' + temp + 'pioggia ' + nf0.format(g.rain_prob || 0) + '%' + (g.rain_mm ? ' (' + nf1.format(g.rain_mm) + ' mm)' : '') + (g.wind_kmh != null ? ' · vento ' + nf0.format(g.wind_kmh) + ' km/h' : '') + '</span></div>';
      });
      h += '</div>' + ((rw.prob || []).length ? '<p class="note">Nelle ore della gara: ' + (rw.massimo ? 'pioggia fino al ' + nf0.format(rw.massimo) + '%' : 'pioggia non prevista') + '.</p>' : '') + '</div>';
    }

    if (sess.length) {
      h += '<div class="block"><div class="block-head"><div><h2>Orari del weekend</h2><p class="lead">In grande l\'ora italiana, sotto quella di ' + esc(citta) + '.</p></div></div><div class="sched">';
      var now = Date.now(), segnata = false;
      sess.forEach(function (s) {
        var dopo = !segnata && s.d.getTime() > now;
        if (dopo) segnata = true;
        var loc = new Intl.DateTimeFormat('it-IT', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(s.d);
        h += '<div class="sess' + (dopo ? ' now' : '') + '"><span class="n">' + (SESS[s.name] || esc(s.name)) + (dopo ? ' <span class="st ac">la prossima</span>' : '') + '</span>'
          + '<span class="it">' + itDT(s.d) + '</span><span class="lo">' + loc + ' a ' + esc(citta) + '</span></div>';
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
        if (ms <= 0) { cd.textContent = 'in corso o conclusa'; return; }
        var m = Math.floor(ms / 60000), g = Math.floor(m / 1440), o = Math.floor((m % 1440) / 60), mi = m % 60;
        cd.textContent = 'tra ' + (g ? g + ' g ' + o + ' h' : (o ? o + ' h ' + mi + ' min' : mi + ' min'));
      };
      conto(); setInterval(conto, 30000);
    }
    tabellaWeekend();
    tabellaQuali();
  }

  function tabellaQuali() {      // 30/11, richiesta dell'owner: la previsione della qualifica sempre in vista, come prima
    var t = $('tquali'), lead = $('quali-lead'), nota = $('quali-note');
    var parte = {}; (D.griglia_partenza || []).forEach(function (r) { parte[r.driver] = r.pos; });
    var haParte = Object.keys(parte).length > 0;
    $('b-quali').hidden = !(D.griglia || []).length && !(D.quali_reale && (D.griglia_reale || []).length);
    var prev = {}; (D.griglia || []).forEach(function (r) { prev[r.driver] = r; });
    if (D.quali_reale && (D.griglia_reale || []).length) {
      lead.textContent = 'Classifica vera della qualifica, accanto alla previsione fatta prima.';
      t.innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Pilota</th>' + (haParte ? '<th class="num">Parte</th>' : '') + '<th class="num">Prevista</th><th class="num">Pole data</th></tr></thead><tbody>'
        + D.griglia_reale.map(function (r) {
          var p = prev[r.driver] || {}, pp = parte[r.driver];
          return '<tr><td class="rk"><span class="pos-v">' + r.pos + '</span></td><td>' + drv(r.driver, r.team || p.team) + '</td>'
            + (haParte ? '<td class="num">' + (pp ? (pp !== r.pos ? '<b>P' + pp + '</b>' : 'P' + pp) : '–') + '</td>' : '')
            + '<td class="num">' + (p.pos ? 'P' + p.pos : '–') + '</td><td>' + pcell(p.p_pole) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = haParte ? 'Parte: la casella di partenza dopo le penalità, in grassetto quando è diversa dalla posizione in qualifica.' : 'La griglia di partenza può cambiare per le penalità.';
    } else {
      var g = (D.griglia || []).slice().sort(function (a, b) { return a.pos - b.pos; }), ng = g.length;
      lead.textContent = 'Griglia prevista per la qualifica, in ordine di posizione attesa.';
      t.innerHTML = '<thead><tr><th class="rk">Griglia</th><th>Pilota</th><th class="num">Pole</th><th class="num">Prime 3</th><th class="num hide-s">In Q3</th><th>Fascia 80%</th></tr></thead><tbody>'
        + g.map(function (r) {
          var f = fascia(r.fascia);
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td><td>' + pcell(r.p_pole) + '</td><td>' + pcell(r.p_top3) + '</td><td class="hide-s">' + pcell(r.p_q3) + '</td><td>'
            + rcell(f[0] || r.pos, f[1] || r.pos, r.pos_exp, ng) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = 'Fascia 80%: in 8 qualifiche simulate su 10 il pilota finisce dentro questa fascia; il punto è la posizione media.';
    }
  }

  function tabellaArrivo() {     // 28/12, M2: ogni posto d'arrivo, contato sulle gare simulate (gare_simulate.py)
    var el = $('b-arrivo'), sprint = stato.s === 'sprint', A = sprint ? D.arrivo_sprint : stato.s === 'gara' ? D.arrivo : null;
    el.hidden = !A;
    if (!A) return;
    var R = ((sprint ? D.sprint_prediction : D.race_prediction) || []).filter(function (r) { return A[r.driver]; }).sort(function (a, b) { return a.pos_exp - b.pos_exp; });
    var n = A[R[0].driver].length - 1, vero = {}, top = { p: 0 }, da = 1, dal = 0, al = 0;
    ((sprint ? D.sprint_reale : D.arrivo_reale) || []).forEach(function (a) { if (!a.dns) vero[a.driver] = a.dnf || a.dsq ? n : a.pos - 1; });
    R.forEach(function (r) { A[r.driver].slice(0, n).forEach(function (p, i) { if (p > top.p) top = { p: p, i: i, d: r.driver }; }); });
    for (var k = 1; k <= n + 1; k++) if (k > n || R.some(function (r) { return A[r.driver][k - 1] >= 0.2; })) {     // il tratto più lungo di posti dove nessuna casella arriva a 20 su cento
      if (k - da > al - dal + 1) { dal = da; al = k - 1; }
      da = k + 1;
    }
    el.innerHTML = '<div class="block-head"><div><h2>Dove può arrivare ogni pilota</h2><p class="lead">Su cento gare come questa, quante volte ogni pilota arriva in ogni posto. La casella più probabile è <b>' + esc(nm(top.d)) + ' P' + (top.i + 1) + '</b>: ' + Math.round(100 * top.p) + ' volte.'
      + (al - dal > 3 ? ' Da P' + dal + ' a P' + al + ' nessuna casella arriva a 20: lì si può dire la zona, non il posto esatto.' : '') + '</p></div></div>'
      + guida(['Ogni riga è un pilota, ogni colonna un posto d\'arrivo. Più la casella è scura, più è probabile.', '<b>Rit.</b>: quante volte su cento non finisce la gara.', 'Casella vuota: meno di una volta su duecento.', Object.keys(vero).length ? 'Il riquadro segna dove è arrivato davvero.' : ''])
      + '<div class="tbl"><table class="hm"><thead><tr><td></td>' + A[R[0].driver].map(function (_, i) { return '<th>' + (i < n ? i + 1 : 'Rit.') + '</th>'; }).join('') + '</tr></thead><tbody>'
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
    var posto = function (a) { return a.dns || a.dsq || a.dnf ? '<span class="rit">' + (a.dns ? 'n.p.' : a.dsq ? 'squal.' : 'rit.') + '</span>' : '<span class="pos-v">' + a.pos + '</span>'; };
    scen.hidden = ord.hidden = true;
    if (stato.s === 'gara' && finita) {
      lead.textContent = 'Arrivo vero accanto alla previsione congelata prima del via.';
      t.innerHTML = '<thead><tr><th class="rk">Arrivo</th><th>Pilota</th>' + (haParte ? '<th class="num hide-s">Partenza</th>' : '') + '<th class="num">Vittoria</th><th class="num">Podio</th><th class="hide-m">Fascia 80%</th></tr></thead><tbody>'
        + D.arrivo_reale.map(function (a) {
          var r = base[a.driver] || {};
          return '<tr><td class="rk">' + posto(a) + '</td><td>' + drv(a.driver, a.team || r.team) + '</td>'
            + (haParte ? '<td class="num hide-s">' + (parte[a.driver] ? 'P' + parte[a.driver] : '–') + '</td>' : '')
            + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="hide-m">' + rcell(r.pos_p10, r.pos_p90, r.pos_exp, n) + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = 'Le probabilità sono quelle della previsione congelata prima della gara. "rit." vuol dire ritirato, "squal." squalificato, "n.p." non partito.';
    } else if (stato.s === 'gara') {
      var chiavi = ['asciutto', 'pioggia_gara', 'safety_car', 'pioggia_quali'].filter(function (k) { return D.scenarios && D.scenarios[k]; });
      if (chiavi.length > 1) {
        scen.hidden = false;
        scen.innerHTML = chiavi.map(function (k) { return '<button type="button" class="chip" data-k="' + k + '">' + esc(D.scenarios[k].label) + '</button>'; }).join('');
        premuto('scen', stato.sc);
        suClic('scen', function (k) { stato.sc = k; tabellaWeekend(); });
      }
      if (stato.sc === 'asciutto' || !D.scenarios || !D.scenarios[stato.sc]) {
        ord.hidden = false;
        premuto('ord', stato.ord);
        var perArrivo = stato.ord === 'arrivo';     // 29/11, richiesta dell'owner: due ordinamenti, arrivo medio e vittoria
        var rows = rpred.slice().sort(perArrivo ? function (a, b) { return (a.pos_exp || 99) - (b.pos_exp || 99) || b.p_win - a.p_win; }
          : function (a, b) { return b.p_win - a.p_win || b.p_podio - a.p_podio; });
        lead.textContent = 'Previsione per la gara con pista asciutta, in ordine di ' + (perArrivo ? 'arrivo medio' : 'probabilità di vittoria') + '.' + (haParte ? ' Con la griglia di partenza ' + (D.griglia_partenza_fonte === 'reale' || D.griglia_partenza_fonte === 'ufficiale FIA' ? 'ufficiale.' : 'prevista.') : '');
        t.innerHTML = '<thead><tr><th>Pilota</th>' + (haParte ? '<th class="num hide-s">Partenza</th>' : '') + '<th class="num hide-s">Arrivo medio</th><th class="num">Vittoria</th><th class="num">Podio</th><th class="num hide-s">A punti</th><th>Fascia 80%</th><th class="num hide-m">Ritiro</th></tr></thead><tbody>'
          + rows.map(function (r) {
            return '<tr><td>' + drv(r.driver, r.team) + '</td>' + (haParte ? '<td class="num hide-s">' + (parte[r.driver] ? 'P' + parte[r.driver] : '–') + '</td>' : '')
              + '<td class="num hide-s">' + (r.pos_exp ? nf1.format(r.pos_exp) : '–') + '</td>'
              + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="num hide-s">' + pct(r.p_points) + '</td><td>'
              + rcell(r.pos_p10, r.pos_p90, r.pos_exp, n) + '</td><td class="num hide-m">' + pct(r.p_dnf) + '</td></tr>';
          }).join('') + '</tbody>';
        nota.textContent = 'Arrivo medio: la posizione media nelle gare simulate. Fascia 80%: in 8 simulazioni su 10 il pilota arriva dentro questa fascia; il punto è la posizione media. Chi si ritira conta in fondo.';
      } else {
        var sc = D.scenarios[stato.sc];
        var rs = (sc.prediction || []).slice().sort(function (a, b) { return b.p_win - a.p_win || b.p_podio - a.p_podio; });
        lead.textContent = sc.desc || '';
        t.innerHTML = '<thead><tr><th>Pilota</th><th class="num">Vittoria</th><th class="num">Podio</th><th class="num hide-s">A punti</th></tr></thead><tbody>'
          + rs.map(function (r) {
            var b = base[r.driver] || {};
            return '<tr><td>' + drv(r.driver, r.team || b.team) + '</td><td>' + pcell(r.p_win, r.delta_win) + '</td><td>' + pcell(r.p_podio, r.delta_podio) + '</td><td class="num hide-s">' + pct(r.p_points) + '</td></tr>';
          }).join('') + '</tbody>';
        nota.textContent = 'Sotto ogni probabilità, la differenza rispetto alla gara asciutta, in punti percentuali.';
      }
    } else if (stato.s === 'sprint') {
      var sp = (D.sprint_prediction || []).slice().sort(function (a, b) { return (a.pos || 99) - (b.pos || 99); });
      var vera = {}; (D.sprint_reale || []).forEach(function (a) { vera[a.driver] = a; });
      lead.textContent = D.sprint_reale ? 'Previsione per la sprint, con l\'arrivo vero.' : 'Previsione per la sprint, in ordine di posizione attesa.';
      t.innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Pilota</th>' + (D.sprint_reale ? '<th class="num">Arrivo</th>' : '') + '<th class="num">Vittoria</th><th class="num">Podio</th><th class="hide-s">Fascia 80%</th><th class="num">Punti attesi</th></tr></thead><tbody>'
        + sp.map(function (r) {
          var f = fascia(r.fascia);
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td>' + (D.sprint_reale ? '<td class="num">' + (vera[r.driver] ? posto(vera[r.driver]) : '–') + '</td>' : '') + '<td>' + pcell(r.p_win) + '</td><td>' + pcell(r.p_podio) + '</td><td class="hide-s">'
            + rcell(f[0], f[1], null, sp.length) + '</td><td class="num">' + (r.exp_pts != null ? nf1.format(r.exp_pts) : '–') + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = '';
    } else {
      var reale = {}; (D.sq_reale ? (D.sq_griglia_reale || []) : []).forEach(function (r) { reale[r.driver] = r.pos; });
      var hr = Object.keys(reale).length > 0;
      lead.textContent = 'Griglia prevista per la qualifica sprint' + (hr ? ', con la classifica vera.' : '.');
      t.innerHTML = '<thead><tr><th class="rk">Prevista</th><th>Pilota</th>' + (hr ? '<th class="num">Vera</th>' : '') + '<th class="num">Pole</th></tr></thead><tbody>'
        + (D.sq_griglia || []).slice().sort(function (a, b) { return a.pos - b.pos; }).map(function (r) {
          return '<tr><td class="rk">P' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td>' + (hr ? '<td class="num">' + (reale[r.driver] ? 'P' + reale[r.driver] : '–') + '</td>' : '')
            + '<td>' + (r.p_pole != null ? pcell(r.p_pole) : '<span class="note">–</span>') + '</td></tr>';
        }).join('') + '</tbody>';
      nota.textContent = '';
    }
  }

  /* ── Grafico a linee con un pilota o una squadra in evidenza ────────────── */
  function grafico(el, serie, scelto, nome, etichettaX) {
    if (!el || !el.clientWidth) return;
    var chiavi = Object.keys(serie).filter(function (k) { return serie[k].length; });
    var W = el.clientWidth, H = W < 560 ? 250 : 320, m = { l: 44, r: W < 560 ? 84 : 120, t: 14, b: 30 };
    var R = 0, maxY = 0;
    chiavi.forEach(function (c) { serie[c].forEach(function (p) { R = Math.max(R, p.i); maxY = Math.max(maxY, p.v); }); });
    if (!R) { el.innerHTML = '<p class="note">Nessun dato.</p>'; return; }
    var passo = maxY <= 120 ? 20 : maxY <= 300 ? 50 : maxY <= 700 ? 100 : 200, top = Math.max(passo, Math.ceil(maxY / passo) * passo);
    var x = function (r) { return m.l + (r - 1) / Math.max(1, R - 1) * (W - m.l - m.r); };
    var y = function (v) { return m.t + (1 - v / top) * (H - m.t - m.b); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Punti accumulati; in evidenza ' + esc(nome(scelto)) + '"><g class="grid">';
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
      s += '<text class="lab" x="' + (x(ult.i) + 10) + '" y="' + (y(ult.v) - 2) + '">' + esc(nome(scelto)) + '</text><text class="lab2" x="' + (x(ult.i) + 10) + '" y="' + (y(ult.v) + 14) + '">' + ult.v + ' punti</text>';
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
      tip.innerHTML = p ? esc(p.txt) + '<br><b>' + esc(nome(scelto)) + ' ' + p.v + ' punti</b>' + (p.d != null ? ' (+' + p.d + ')' : '') : esc(etichettaX(rr)) + '<br>' + esc(nome(scelto)) + ': nessun dato';
    }
    hit.addEventListener('pointermove', punta);
    hit.addEventListener('pointerdown', punta);
    hit.addEventListener('pointerleave', function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); });
  }

  /* ── Campionato ──────────────────────────────────────────────────────────── */
  var sceltoP = null, sceltoC = null, SERIE_P = {}, SERIE_C = {}, ETICHETTE_C = [];
  function renderCampionato() {
    var ch = D.championship || {}, ds = D.driver_standings || [], cs = D.constructor_standings || [], gd = D.gare_disputate || {};
    var p1 = (ch.piloti || [])[0], c1 = (ch.costruttori || [])[0];
    function titolo(p) { return p >= 99.95 ? '<span class="st ok">✓ deciso</span>' : '<span class="st ne">' + pct(p / 100) + ' nelle simulazioni</span>'; }
    var via = (gd.gp || 0) + (gd.sprint || 0) > 0;        // prima della prima gara non c'e' una classifica, e il titolo simulato non dice niente
    var h = '<div class="intro"><p class="eyebrow">Stagione ' + anno + (gd.gp != null ? ' · ' + gd.gp + ' gare e ' + (gd.sprint || 0) + ' sprint disputate' : '') + (ch.gare_rimanenti != null ? ' · ' + ch.gare_rimanenti + ' gare da correre' : '') + '</p><h1>Campionato</h1></div>' + stagioni('an-c'), testa = h;
    h += '<div class="tiles" style="margin-top:28px">';
    if (p1) h += '<div class="tile"><span class="l">Titolo piloti</span><span class="val">' + esc(nm(p1.driver)) + '</span>' + titolo(p1.p_title) + '</div>';
    if (c1) h += '<div class="tile"><span class="l">Titolo costruttori</span><span class="val">' + esc(sq(c1.team)) + '</span>' + titolo(c1.p_title) + '</div>';
    if (ds.length > 1) h += '<div class="tile"><span class="l">Vantaggio del primo sul secondo</span><span class="val">' + (ds[0].points - ds[1].points) + ' <small>punti</small></span><span class="d">' + esc(nm(ds[0].driver)) + ' ' + ds[0].points + ', ' + esc(nm(ds[1].driver)) + ' ' + ds[1].points + '</span></div>';
    h += '</div>';

    SERIE_P = {};
    Object.keys(D.points_history || {}).forEach(function (c) {
      var v = D.points_history[c];
      SERIE_P[c] = v.map(function (p, i) {
        var sprint = /Sprint$/.test(p.race) || (v[i + 1] && v[i + 1].race === p.race);
        return { i: p.round, v: p.cum, d: p.pts, txt: (sprint ? 'Sprint · ' : 'Gara · ') + gp(p.race), dnf: p.dnf };
      });
    });
    sceltoP = sceltoP || (ds[0] || {}).driver;
    h += '<div class="block"><div class="block-head"><div><h2>Punti dei piloti, gara dopo gara</h2><p class="lead">I punti messi insieme fino a quel momento, gare e sprint in ordine. Dove la linea sale ripida il pilota ha vinto molto, dove è piatta non ha fatto punti. Tocca un nome per metterlo in evidenza.</p></div></div>';
    h += chipsHtml('sel-p', ds.slice(0, 8).map(function (r) { return [r.driver, nm(r.driver)]; }), 'Pilota da evidenziare');
    h += '<div class="chart" id="pts"></div><details><summary>Vedi i numeri gara per gara</summary><div class="tbl"><table class="t" id="pts-t"></table></div></details></div>';

    h += '<div class="block two"><div><h2>Piloti</h2><div class="tbl"><table class="t" id="t-piloti"></table></div><button type="button" class="more" id="tutti">Mostra tutti</button></div>';
    h += '<div><h2>Costruttori</h2><div class="tbl"><table class="t"><thead><tr><th class="rk">Pos.</th><th>Squadra</th><th class="num">Punti</th><th class="num">Vittorie</th></tr></thead><tbody>'
      + cs.map(function (r) { return '<tr><td class="rk">' + r.pos + '</td><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td><td class="num">' + r.points + '</td><td class="num">' + r.wins + '</td></tr>'; }).join('')
      + '</tbody></table></div></div></div>';

    var cb = D.constructor_battle || {};
    SERIE_C = {}; ETICHETTE_C = cb.rounds || [];
    Object.keys(cb.teams || {}).forEach(function (t) {
      SERIE_C[t] = (cb.teams[t] || []).map(function (v, i) { return { i: i + 1, v: v, txt: (ETICHETTE_C[i] || '') + '', d: i ? v - cb.teams[t][i - 1] : v }; });
    });
    if (Object.keys(SERIE_C).length) {
      sceltoC = sceltoC || (cs[0] || {}).team;
      h += '<div class="block"><div class="block-head"><div><h2>Punti delle squadre, gara dopo gara</h2><p class="lead">La stessa cosa per i costruttori.</p></div></div>';
      h += chipsHtml('sel-c', cs.slice(0, 8).map(function (r) { return [r.team, sq(r.team)]; }), 'Squadra da evidenziare') + '<div class="chart" id="pts-c"></div></div>';
    }

    h += '<div id="storia"></div>';
    if (!via && cal[0]) h = testa + '<p class="lead">La classifica comincia dopo la prima gara: ' + esc(gp(cal[0].name)) + ', ' + dataBreve(cal[0].date) + '.</p>';
    var vinc = {}, spr = {};
    (D.race_history || []).forEach(function (r) { (r.type === 'sprint' ? spr : vinc)[gp(r.race)] = r.winner; });
    var squadra = {}; ds.forEach(function (d) { squadra[d.driver] = d.team; });
    h += '<div class="block"><div class="block-head"><div><h2>Calendario</h2><p class="lead">' + cal.length + ' Gran Premi, con il vincitore di ogni gara già corsa.</p></div></div><div class="tbl"><table class="t"><thead><tr><th class="rk">Round</th><th>Gran Premio</th><th>Data</th><th class="hide-s">Pista</th><th>Vincitore</th><th class="hide-m">Sprint</th></tr></thead><tbody>';
    cal.forEach(function (r) {
      var k = gp(r.name), w = vinc[k], s = spr[k];
      var esito = r.status === 'past' ? (w ? '<div class="drv">' + sw(squadra[w]) + '<b>' + esc(nm(w)) + '</b></div>' : '<span class="note">nessun dato</span>')
        : (corsa && r.round === corsa.round ? '<span class="st ac">la prossima</span>' : '<span class="note">in programma</span>');
      h += '<tr><td class="rk">' + r.round + '</td><td><b>' + esc(k) + '</b></td><td>' + dataBreve(r.date) + '</td><td class="hide-s">' + (PISTA[r.circuit] || esc(r.circuit)) + '</td><td>' + esito + '</td><td class="hide-m">'
        + (r.sprint ? (s ? esc(nm(s)) : (r.status === 'past' ? '–' : 'sì')) : '') + '</td></tr>';
    });
    h += '</tbody></table></div></div>';
    $('s-campionato').innerHTML = h;
    suClic('an-c', passa); premuto('an-c', anno);
    if (!via) return;
    j('data/storia.json').then(function (x) { if ($('storia') && String(x.stagione) === anno) storia(x); }).catch(niente);

    var tutti = false;
    function piloti() {
      var rows = tutti ? ds : ds.slice(0, 10), max = (ds[0] || {}).points || 1, forma = D.driver_form || {};
      $('t-piloti').innerHTML = '<thead><tr><th class="rk">Pos.</th><th>Pilota</th><th>Punti</th><th class="num">Vittorie</th><th class="num hide-s">Podi</th><th class="hide-m">Ultime 3</th></tr></thead><tbody>'
        + rows.map(function (r) {
          var f = (forma[r.driver] || {}).positions || [];
          return '<tr><td class="rk">' + r.pos + '</td><td>' + drv(r.driver, r.team) + '</td><td><div class="pc"><span class="bar"><i style="width:' + (r.points / max * 100) + '%"></i></span><span class="v">' + r.points + '</span></div></td><td class="num">'
            + r.wins + '</td><td class="num hide-s">' + r.podiums + '</td><td class="hide-m"><span class="forma">' + f.map(function (p) { return p == null ? '<span class="rit">rit.</span>' : '<span>' + p + '</span>'; }).join('') + '</span></td></tr>';
        }).join('') + '</tbody>';
      $('tutti').textContent = tutti ? 'Mostra solo i primi 10' : 'Mostra tutti i ' + ds.length + ' piloti';
      $('tutti').hidden = ds.length <= 10;
    }
    $('tutti').addEventListener('click', function () { tutti = !tutti; piloti(); });
    piloti();
    suClic('sel-p', function (k) { sceltoP = k; disegnaCampionato(); });
    suClic('sel-c', function (k) { sceltoC = k; disegnaCampionato(); });
  }
  /* Il 2026 accanto alle altre stagioni: conteggi dal 1950 (storia.py, dati f1db) */
  function per(a, b) { return nf0.format(100 * a / b) + '%'; }
  function storia(X) {
    var a = X.stagione, g = X.giovani, d = X.da_dietro, V = X.vincitori, rec = Object.keys(V).reduce(function (m, k) { return V[k] > V[m] ? k : m; }), KO = X.ritiri, anni = Object.keys(KO), qui = KO[a];
    var cosi = anni.filter(function (k) { return +k < a && KO[k] >= qui; }).pop(), mio = d.findIndex(function (z) { return z[1] === a; }), T = [];
    if (g[0][1] === a) T.push(['Campione più giovane di sempre', Math.floor(g[0][2]) + ' <small>anni</small>', esc(g[0][0]) + '. Prima di lui ' + esc(g[1][0]) + ', ' + Math.floor(g[1][2]) + ' anni nel ' + g[1][1] + '.']);
    if (X.connazionale && a - X.connazionale[1] >= 20) T.push(['Un italiano campione dopo', (a - X.connazionale[1]) + ' <small>anni</small>', 'L\'ultimo era ' + esc(X.connazionale[0]) + ', nel ' + X.connazionale[1] + '.']);
    if (mio >= 0) T.push(['Vittoria da più indietro', d[mio][3] + '° <small>in griglia</small>', esc(d[mio][0]) + ', ' + esc(d[mio][2]) + '. ' + (mio ? 'Nella storia ' + (mio === 1 ? 'solo ' + esc(d[0][0]) + ' ha' : mio + ' piloti hanno') + ' vinto da più indietro: ' + d[0][3] + '° a ' + esc(d[0][2]) + ', nel ' + d[0][1] + '.' : 'È il record di sempre.')]);
    T.push(['Vincitori diversi', String(V[a]), 'Erano ' + V[a - 1] + ' nel ' + (a - 1) + ' e ' + V[a - 2] + ' nel ' + (a - 2) + '. Il record è ' + V[rec] + ', nel ' + rec + '.']);
    T.push(['Titolo piloti deciso', X.deciso[1] - X.deciso[0] + ' <small>gare prima della fine</small>', 'Alla gara ' + X.deciso[0] + ' su ' + X.deciso[1] + '.']);
    T.push(['Macchine ferme prima del traguardo', nf0.format(qui) + '<small>%</small>', 'Nel ' + (a - 1) + ' erano il ' + nf0.format(KO[a - 1]) + '%.' + (cosi ? ' Tante così non si vedevano dal ' + cosi + '.' : '')]);
    var M = X.mondiale['dal 1950'], M2 = X.mondiale['dal 1991'], Q = ['Dopo la prima gara', 'A un quarto', 'A metà stagione', 'A tre quarti', 'Quasi alla fine'], meta = M[2];
    $('storia').innerHTML = '<section class="block"><h2>Il ' + a + ' nella storia</h2><div class="tiles sei">' + T.map(function (z) { return '<div class="tile"><span class="l">' + z[0] + '</span><span class="val">' + z[1] + '</span><span class="d">' + z[2] + '</span></div>'; }).join('') + '</div></section>'
      + '<div class="block two"><section><h2>Chi è primo a metà vince il mondiale?</h2><p class="lead">Di solito sì: ' + meta[1] + ' volte su ' + meta[2] + ' dal 1950.</p>'
      + guida(['La barra dice quante volte su cento chi era primo in quel momento ha poi vinto il titolo.', 'La tacca è lo stesso conto dal 1991 a oggi.', 'È un conteggio, non una previsione: ogni stagione ha la sua storia.'])
      + barList(M.map(function (z, i) { return { lab: Q[i], v: z[1] / z[2], t: M2[i][1] / M2[i][2], txt: per(z[1], z[2]) }; }), { max: 1 }) + '<div class="key"><span><i></i>dal 1950</span><span><i class="tc"></i>dal 1991</span></div></section>'
      + '<section><h2>Quante macchine si fermano</h2><p class="lead">Negli anni Ottanta una su due non arrivava in fondo. Oggi circa una su sei.</p>'
      + guida(['Ogni punto è una stagione: più è in alto, più macchine si sono ritirate, su cento partite.', 'Contano guasti e incidenti. Chi si ferma negli ultimi giri conta come fermo, anche se resta in classifica.'])
      + '<div class="chart" id="ritiri"></div></section></div>'
      + (X.punti_oggi ? '<section class="block"><h2>E se i punti fossero sempre stati quelli di oggi?</h2><p class="lead">Il mondiale sarebbe andato a un altro pilota ' + X.punti_oggi[0].length + ' volte su ' + X.punti_oggi[1] + '.</p><div class="tbl"><table class="t"><thead><tr><th>Anno</th><th>Campione</th><th>Coi punti di oggi</th><th class="num">Vantaggio</th></tr></thead><tbody>'
        + X.punti_oggi[0].map(function (z) { return '<tr><td>' + z[0] + '</td><td>' + esc(z[1]) + '</td><td><b>' + esc(z[2]) + '</b></td><td class="num">' + z[3] + ' punti</td></tr>'; }).join('') + '</tbody></table></div><p class="note">25-18-15-12-10-8-6-4-2-1 in ogni gara e i punti della Sprint, senza scarti. Con altri punti si sarebbe corso in un altro modo: è una curiosità. Nel 1997 Schumacher fu tolto dalla classifica, e qui resta fuori.</p></section>' : '')
      + '<p class="note" style="margin-top:14px">Dal 1950, conteggi di PoleLap sui dati di <a href="https://github.com/f1db/f1db" target="_blank" rel="noopener">f1db</a> (licenza CC BY 4.0). La 500 Miglia di Indianapolis, che negli anni Cinquanta valeva per il mondiale, non conta per le vittorie da più indietro.</p>';
    RITIRI = KO; disegnaRitiri();
  }
  var RITIRI = null;
  function disegnaRitiri() {                               // una linea sola, 1950-oggi
    var el = $('ritiri'); if (!el || !RITIRI || !el.clientWidth) return;
    var A = Object.keys(RITIRI).map(Number), W = el.clientWidth, H = 230, m = { l: 40, r: 44, t: 14, b: 26 }, a0 = A[0], a1 = A[A.length - 1];
    var x = function (a) { return m.l + (a - a0) / (a1 - a0) * (W - m.l - m.r); }, y = function (v) { return m.t + (1 - v / 70) * (H - m.t - m.b); };
    var s = '<g class="grid">' + [0, 20, 40, 60].map(function (v) { return '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; }).join('') + '</g><g class="ax">' + [0, 20, 40, 60].map(function (v) { return '<text x="' + (m.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '%</text>'; }).join('')
      + [1950, 1970, 1990, 2010].concat(a1).map(function (a) { return '<text x="' + x(a) + '" y="' + (H - 6) + '" text-anchor="middle">' + a + '</text>'; }).join('') + '</g><path class="ln" style="stroke:var(--s1);stroke-width:2" d="' + A.map(function (a, i) { return (i ? 'L' : 'M') + x(a).toFixed(1) + ' ' + y(RITIRI[a]).toFixed(1); }).join('') + '"/><circle cx="' + x(a1) + '" cy="' + y(RITIRI[a1]) + '" r="4.5" fill="var(--s1)"/><text class="lab" x="' + (x(a1) + 9) + '" y="' + (y(RITIRI[a1]) + 4) + '">' + nf0.format(RITIRI[a1]) + '%</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Macchine ritirate su cento partite, dal ' + a0 + ' al ' + a1 + '">' + s + '<line class="xh" y1="' + m.t + '" y2="' + (H - m.b) + '" visibility="hidden"/></svg><div class="tip" hidden></div>';
    var xh = el.querySelector('.xh'), tip = el.querySelector('.tip');
    el.onpointermove = el.onpointerdown = function (ev) {
      var a = Math.max(a0, Math.min(a1, Math.round(a0 + (ev.clientX - el.getBoundingClientRect().left - m.l) / (W - m.l - m.r) * (a1 - a0))));
      xh.setAttribute('x1', x(a)); xh.setAttribute('x2', x(a)); xh.setAttribute('visibility', 'visible'); tip.hidden = false;
      tip.innerHTML = '<b>' + a + '</b><br>' + nf0.format(RITIRI[a]) + ' ferme su 100'; tip.style.left = Math.max(60, Math.min(W - 60, x(a))) + 'px'; tip.style.top = y(RITIRI[a]) + 'px';
    };
    el.onpointerleave = function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); };
  }
  function disegnaCampionato() {
    disegnaRitiri();
    if (!$('pts')) return;
    premuto('sel-p', sceltoP);
    grafico($('pts'), SERIE_P, sceltoP, nm, function (i) { return 'Evento ' + i; });
    var sp = SERIE_P[sceltoP] || [];
    $('pts-t').innerHTML = '<thead><tr><th class="rk">N.</th><th>Evento</th><th class="num">Punti</th><th class="num">Totale</th></tr></thead><tbody>'
      + sp.map(function (p) { return '<tr><td class="rk">' + p.i + '</td><td>' + esc(p.txt) + (p.dnf ? ' <span class="st no">ritirato</span>' : '') + '</td><td class="num">' + p.d + '</td><td class="num">' + p.v + '</td></tr>'; }).join('') + '</tbody>';
    if ($('pts-c')) { premuto('sel-c', sceltoC); grafico($('pts-c'), SERIE_C, sceltoC, sq, function (i) { return ETICHETTE_C[i - 1] || 'Evento ' + i; }); }
  }

  /* ── Track record ───────────────────────────────────────────────────────── */
  function renderTrack() {
    var ma = D.model_accuracy || {}, ra = ma.race || {}, qa = ma.quali || {}, scd = ma.scorecard || {}, cb = D.calibration, ps = D.pace_skill, phs = D.pace_hist;
    var h = '<div class="intro"><p class="eyebrow">Track record ' + anno + '</p><h1>Quanto ci azzecchiamo</h1>'
      + '<p class="lead">Ogni previsione viene pubblicata su GitHub prima della sessione, con la data. Dopo non la possiamo cambiare: qui sotto c\'è com\'è andata, comprese quelle sbagliate.</p></div>' + stagioni('an-t');
    h += '<div class="tiles" style="margin-top:28px">';
    if (ra.total) {
      h += '<div class="tile"><span class="l">Vincitore previsto</span><span class="val">' + ra.win_hits + ' <small>su ' + ra.total + ' gare</small></span><span class="d">' + ra.win_pct + '% delle gare</span></div>';
      h += '<div class="tile"><span class="l">Vincitore fra i nostri primi tre</span><span class="val">' + ra.podium_hits + ' <small>su ' + ra.total + '</small></span><span class="d">' + ra.podium_pct + '% delle gare</span></div>';
    }
    if (qa.total) h += '<div class="tile"><span class="l">Pole prevista</span><span class="val">' + qa.pole_hits + ' <small>su ' + qa.total + ' qualifiche</small></span><span class="d">fra i primi tre ' + qa.top3_hits + ' volte su ' + qa.total + '</span></div>';
    if (scd.mae_avg != null) h += '<div class="tile"><span class="l">Errore medio sull\'arrivo</span><span class="val">' + nf1.format(scd.mae_avg) + ' <small>posizioni</small></span><span class="d">di quanto si sposta in media un pilota, su ' + scd.races + ' gare. Correlazione ' + nf2.format(scd.spearman_avg) + '</span></div>';
    h += '</div>';

    var TA = ma.taratura;
    if (TA && TA.length) {
      var q50 = TA.filter(function (z) { return z[0] < 0.5 && z[1] > 0.5; })[0], quante = TA.reduce(function (s, z) { return s + z[2]; }, 0);
      h += '<div class="block"><h2>Quando diciamo 30%, succede tre volte su dieci?</h2><p class="lead">' + (q50 ? 'È la prova più importante per una previsione. Un esempio: ' + q50[2] + ' volte avevamo detto circa ' + pct(q50[3]) + ', ed è successo ' + q50[4] + ' volte.' : '') + '</p>'
        + guida(['Prendiamo tutte le probabilità congelate prima della gara: vittoria, podio e arrivo fra i primi dieci. Le mettiamo in gruppi, da quelle quasi impossibili a quelle quasi sicure.', 'La barra dice quante volte è successo davvero, la tacca quanto avevamo detto in media.', 'Se barra e tacca finiscono nello stesso punto, le probabilità sono giuste. Barra più corta: eravamo troppo ottimisti. Più lunga: troppo prudenti.'], 'Chi dice sempre «30%» e ci prende tre volte su dieci non sbaglia, anche se sette volte la cosa non succede.')
        + '<div class="mezza">' + barList(TA.map(function (z) { return { lab: 'Dicevamo ' + (z[0] < 0.01 ? 'meno del ' + nf0.format(100 * z[1]) + '%' : z[1] > 0.99 ? 'più dell\'' + nf0.format(100 * z[0]) + '%' : nf0.format(100 * z[0]) + '-' + nf0.format(100 * z[1]) + '%'), v: z[4] / z[2], t: z[3], txt: z[4] + ' su ' + z[2] }; }), { max: 1 }).replace('class="bl"', 'class="bl tara"') + '</div>'
        + '<div class="key"><span><i></i>quante volte è successo</span><span><i class="tc"></i>quanto dicevamo</span></div>'
        + '<p class="note">' + quante + ' probabilità di ' + scd.frozen_count + ' gare, tutte prese dai file congelati dopo la qualifica. Quelle della stessa gara vanno insieme, quindi con così poche gare i numeri ballano ancora.</p></div>';
    }

    var gare = (ra.races || []).slice().reverse();
    if (gare.length) {
      h += '<div class="block"><div class="block-head"><div><h2>Gara per gara</h2><p class="lead">Il favorito della previsione e chi ha vinto davvero. Le gare congelate avevano la previsione su GitHub prima del via' + (anno === '2026' ? '; le prime della stagione no, perché il sistema è partito a luglio' : '') + '.</p></div></div>';
      h += '<div class="tbl"><table class="t"><thead><tr><th>Gran Premio</th><th>Favorito</th><th>Vincitore</th><th>Esito</th><th class="num hide-s">Podio in comune</th><th class="hide-m">Previsione</th></tr></thead><tbody>';
      gare.forEach(function (r) {
        var es = r.win_hit ? '<span class="st ok">✓ preso</span>' : (r.podium_hit ? '<span class="st ne">fra i primi tre</span>' : '<span class="st no">✕ mancato</span>');
        var cong = r.source === 'frozen' ? '<a class="st ok" href="' + urlCartella(r.race, (r.date || anno).slice(0, 4)) + '" target="_blank" rel="noopener">congelata ↗</a>' : '<span class="note">non congelata</span>';
        h += '<tr><td><b>' + esc(gp(r.race)) + '</b><small style="display:block;color:var(--muted)">' + (r.date ? dataBreve(r.date) : '') + '</small></td><td>' + esc(nm(r.pred_winner)) + '</td><td>' + esc(nm(r.actual_winner)) + '</td><td>' + es + '</td>'
          + '<td class="num hide-s">' + r.top3_overlap + ' su 3</td><td class="hide-m">' + cong + '</td></tr>';
      });
      h += '</tbody></table></div></div>';
    }

    if (cb || ps) {
      h += '<div class="block two">';
      if (cb && cb.win) {
        var n92 = ((cb.metodo || '').match(/(\d+) gare/) || [0, ''])[1];
        h += '<div><h2>Meglio che tirare a caso?</h2><p class="lead">Sì, di circa un terzo. È la prova su ' + (n92 ? n92 + ' gare' : 'gare') + ' delle stagioni passate, fatta senza dati dal futuro.</p>' + guida(['Il confronto è con chi dà a tutti i piloti la stessa probabilità.', 'La barra dice di quanto il nostro errore è più piccolo del suo. L\'errore si misura col punteggio di Brier.']);
        h += barList([['Vittoria', cb.win], ['Podio', cb.podium], ['Prime 10', cb.top10]].filter(function (x) { return x[1]; }).map(function (x) { return { lab: x[0], v: x[1].skill, txt: nf0.format(x[1].skill * 100) + '%' }; }), { max: 0.5 }) + '<p class="note">Di quanto sbagliamo meno.</p>';
        h += '</div>';
      }
      if (ps && ps.season) {
        h += '<div><h2>Il passo di gara</h2><p class="lead">Sappiamo dire prima chi sarà veloce in gara? 1 vuol dire ordine identico a quello vero, 0 nessun legame. Nel ' + ((ps.metodo || '').match(/20\d\d$/) || [anno])[0] + ' ' + nf2.format(ps.season.spearman_pace) + ' su ' + ps.season.n_gare + ' gare'
          + (phs && phs.spearman_pace != null ? '; nella prova sulle stagioni passate ' + nf2.format(phs.spearman_pace) + ' su ' + phs.n_gare : '') + '.</p>';
        h += barList((ps.gare || []).slice().reverse().map(function (g) { return { lab: esc(gp(g.race)), v: Math.max(0, g.spearman_pace), txt: nf2.format(g.spearman_pace) }; }), { max: 1 });
        h += '</div>';
      }
      h += '</div>';
    }

    var cartelle = {};
    (ra.races || []).forEach(function (r) { if (r.source === 'frozen') cartelle[r.race] = (r.date || anno).slice(0, 4); });
    if (corsa) cartelle[corsa.name] = anno;
    h += '<div class="block two"><div><h2>Come verificare una previsione</h2><ol class="steps">'
      + '<li><span><b>Apri la cartella su GitHub.</b>La data del commit che l\'ha creata è di GitHub: dimostra che la previsione esisteva prima della gara.</span></li>'
      + '<li><span><b>Ricalcola le impronte.</b>MANIFEST.json elenca lo SHA-256 di ogni file: se uno non combacia, il record è compromesso.</span></li>'
      + '<li><span><b>Controlla che non abbia visto il futuro.</b>Il manifest registra anche l\'impronta dei risultati usati e quante gare c\'erano al momento del congelamento.</span></li>'
      + '</ol><div class="frz">' + Object.keys(cartelle).reverse().map(function (k) { return '<div class="gp"><b>' + esc(gp(k)) + '</b><div class="ls"><a href="' + urlCartella(k, cartelle[k]) + '" target="_blank" rel="noopener">previsioni congelate ↗</a></div></div>'; }).join('') + '</div></div>';
    h += '<div><h2>Note pubbliche e protocolli</h2><p class="lead">Quando qualcosa va storto lo scriviamo, con la data. Il registro dei protocolli<span id="n-protocolli"></span> elenca ogni prova fatta sul modello, fissata prima di vedere i numeri.</p><div class="links">'
      + '<a href="' + REPO + '/tree/main/track_record" target="_blank" rel="noopener"><span>Note pubbliche</span><span>apri ↗</span></a>'
      + '<a href="' + REPO + '/blob/main/track_record/PROTOCOLLI.json" target="_blank" rel="noopener"><span>Registro dei protocolli</span><span>apri ↗</span></a>'
      + '<a href="' + REPO + '#readme" target="_blank" rel="noopener"><span>Come verificare un freeze, passo per passo</span><span>leggi ↗</span></a></div></div></div>';
    $('s-trackrecord').innerHTML = h;
    suClic('an-t', passa); premuto('an-t', anno);
    fetch('track_record/PROTOCOLLI.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
      if (p && p.protocolli && $('n-protocolli')) $('n-protocolli').textContent = ' (' + p.protocolli.length + ' finora)';
    }).catch(function () { /* fuori da GitHub Pages il registro non c'e': niente numero */ });
  }

  /* ── Analisi ────────────────────────────────────────────────────────────── */
  function calore(x) {          // x da 0 a 1: 1 = cella più carica (stessa scala del testa a testa)
    return 'background:color-mix(in srgb, var(--s1) ' + Math.round(Math.max(0, Math.min(1, x)) * 70) + '%, transparent);color:var(--ink)';   // al 70% il testo si legge ancora (contrasto 4,5) coi due temi
  }
  function media(a) { var ok = (a || []).filter(function (x) { return x != null; }); return ok.length ? ok.reduce(function (s, x) { return s + x; }, 0) / ok.length : null; }
  function gomme(ts) {          // 24/11: il simulatore di strategia del sito vecchio. Degrado lineare, niente traffico né safety car.
    var c = ts.compounds || {}, N = ts.total_laps || 0, base = ts.base_lap || 0, pit = ts.pit_loss || 0, MIN = 5;
    var M = { SOFT: 'Morbida', MEDIUM: 'Media', HARD: 'Dura' }, k = ['SOFT', 'MEDIUM', 'HARD'].filter(function (x) { return c[x]; });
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

  function disegnaSC(x) {                                  // SC e VSC misurate dal 2018 (P2, studio 2): stima e intervallo, pista per pista
    var L = x.gare.slice().sort(function (a, b) { return b.sc[0] - a.sc[0]; }), c = function (v) { return (100 * v).toFixed(0) + '%'; };
    $('a-sc-corpo').innerHTML = '<p class="lead">Quanto è probabile che esca, anche virtuale, su ogni pista del 2026. Contate tutte le gare dal 2018.</p>' + guida(['Il pallino è la stima, la barra l\'intervallo al 95%: dentro c\'è quasi di sicuro il valore vero.', 'Le barre sono larghe perché ogni pista ha poche gare. Fra una pista e l\'altra le differenze sicure sono poche.', 'Accanto alla percentuale c\'è il conto: in quante gare è uscita, su quante corse.'], L[0].sc[1] === L[0].sc[2] ? 'In ' + esc(gp(L[0].gp)) + ' è uscita ' + L[0].sc[1] + ' volte su ' + L[0].sc[2] + ', ma non diciamo 100%: con così poche gare la stima resta più prudente, ' + c(L[0].sc[0]) + '.' : '')
      + '<div class="bl scm">' + L.map(function (g) {
        return '<div class="row"><span class="lab">' + esc(gp(g.gp)) + '</span><span class="trk"><span class="iv" style="left:' + c(g.sc[3]) + ';right:' + c(1 - g.sc[4]) + '"></span><span class="pt" style="left:' + c(g.sc[0]) + '"></span></span><span class="val"><b>' + c(g.sc[0]) + '</b> · ' + g.sc[1] + '/' + g.sc[2] + '</span></div>';
      }).join('') + '</div><p class="note">Con poche gare la stima resta vicina alla media di tutte le piste. Il modello delle previsioni usa una tabella sua: nelle prove, con questa, il podio veniva un po\' peggio.</p>';
  }
  function disegnaStoria(X) {                              // quanto vale la griglia, e chi sta davanti: conteggi dal 2018
    var K = X.periodi, P = X.griglia[0], O = X.griglia[1], somma = function (g, k, da, a) { var s = 0; for (var i = da; i <= a; i++) s += (g[i] || [])[k] || 0; return s; }, tot = somma(P, 1, 1, 20), oggi = somma(O, 1, 1, 20);
    $('a-vince-c').innerHTML = '<p class="lead">Chi parte primo vince circa una volta su due: ' + P[1][1] + ' su ' + tot + ' nel ' + K[0] + ', ' + O[1][1] + ' su ' + oggi + ' nel ' + K[1] + '.</p>'
      + guida(['La barra dice quante vittorie su cento sono arrivate da quella casella, nel ' + K[0] + '.', 'La tacca è lo stesso conto per il ' + K[1] + '.', 'È il punto di partenza di ogni previsione: chi parte ventesimo può vincere, ma quasi mai succede.'])
      + barList([[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 10], [11, 20]].map(function (z) { var v = somma(P, 1, z[0], z[1]); return { lab: z[0] === z[1] ? z[0] + '°' : 'dal ' + z[0] + '° al ' + z[1] + '°', v: v / tot, t: somma(O, 1, z[0], z[1]) / oggi, txt: per(v, tot) }; }), { max: 0.7 }) + '<div class="key"><span><i></i>' + K[0] + '</span><span><i class="tc"></i>' + K[1] + '</span></div>';
    var T = X.testa[0], U = X.testa[1], Q = ['Dopo il primo giro', 'A un quarto', 'A metà gara', 'A tre quarti', 'A un decimo dalla fine'];
    $('a-testa-c').innerHTML = '<p class="lead">A metà gara chi è in testa vince ' + T[2][1] + ' volte su ' + T[2][2] + '. Nel ' + K[1] + ' è successo solo ' + U[2][1] + ' volte su ' + U[2][2] + '.</p>'
      + guida(['La barra dice quante volte su cento chi era in testa in quel momento ha poi vinto la gara, nel ' + K[0] + '.', 'La tacca è il ' + K[1] + ', con ' + U[2][2] + ' gare: sono poche, la differenza può essere anche un caso.', 'Chi è in testa a metà gara a volte deve ancora fermarsi: per questo il numero non è più alto.'])
      + barList(T.map(function (z, i) { return { lab: Q[i], v: z[1] / z[2], t: U[i][1] / U[i][2], txt: per(z[1], z[2]) }; }), { max: 1 }) + '<div class="key"><span><i></i>' + K[0] + '</span><span><i class="tc"></i>' + K[1] + '</span></div>';
    $('a-arriva-c').innerHTML = '<p class="lead">Chi parte decimo di solito arriva ' + P[10][5] + '°, e otto volte su dieci fra il ' + P[10][4] + '° e il ' + P[10][6] + '°.</p>'
      + guida(['Una riga per casella di partenza. «Arriva» è l\'arrivo di mezzo, lo stesso del pallino; la barra dice dove si finisce otto volte su dieci, nel ' + K[0] + '.', 'Chi si ritira conta in fondo: per questo le barre vanno molto a destra anche per chi parte davanti.', 'È lo stesso disegno della «Fascia 80%» nelle previsioni: serve a capire quanto è incerta una gara qualunque.'])
      + '<div class="tbl"><table class="t"><thead><tr><th>Parte</th><th class="num">Arriva</th><th>Otto volte su dieci fra</th></tr></thead><tbody>' + Object.keys(P).map(function (g) { return '<tr><td class="num" style="text-align:left">' + g + '°</td><td class="num"><b>' + P[g][5] + '°</b></td><td>' + rcell(P[g][4], P[g][6], P[g][5], 20) + '</td></tr>'; }).join('') + '</tbody></table></div>';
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
      h += pannello('a-passo', 'Passo gara', '<p class="lead">Quanti secondi al giro ha perso ognuno dal più veloce, nel ritmo di gara. I primi 12.</p>'
        + guida(['Contano solo i giri normali: niente soste, safety car o giri rovinati.', 'Il peso della benzina è già tolto: a inizio gara la macchina è più pesante, quindi più lenta.', 'Andare forte non basta: una sosta sbagliata costa più di qualche decimo al giro.'], 'Due decimi al giro sembrano pochi, ma in cinquanta giri sono dieci secondi.')
        + '<label class="note" for="pg-sel">Scegli la gara</label><select class="sel" id="pg-sel">' + pg.map(function (g, i) { return '<option value="' + i + '">' + esc(gp(g.race)) + '</option>'; }).join('') + '</select><div id="pg"></div>');
    }

    var gf = (D.grid_finish || []).filter(function (r) { return r.race; }), gare = [];
    gf.forEach(function (r) { if (gare.indexOf(r.race) < 0) gare.push(r.race); });
    var acc = {};
    gf.forEach(function (r) { if (r.finish == null || r.grid == null || r.grid <= 0) return; var a = acc[r.driver] || (acc[r.driver] = { s: 0, n: 0, team: r.team }); a.s += r.gained; a.n++; a.team = r.team; });
    var gr = Object.keys(acc).filter(function (k) { return acc[k].n >= 5; }).map(function (k) { return { d: k, v: acc[k].s / acc[k].n, team: acc[k].team }; }).sort(function (a, b) { return b.v - a.v; });
    if (gare.length) {
      var mg = Math.max.apply(null, gr.map(function (g) { return Math.abs(g.v); }).concat([1]));
      h += pannello('a-griglia', 'Griglia → Arrivo', '<p class="lead">Da dove è partito ognuno e dove è arrivato: chi ha guadagnato posti e chi ne ha persi.</p><label class="note" for="gf-sel">Scegli la gara</label><select class="sel" id="gf-sel">' + gare.map(function (g, i) { return '<option value="' + i + '"' + (i === gare.length - 1 ? ' selected' : '') + '>' + esc(gp(g)) + '</option>'; }).join('') + '</select><div class="tbl" id="gf"></div>'
        + (gr.length ? '<p class="note">La media della stagione, nelle gare finite, per chi ne ha corse almeno 5. Chi parte in fondo ha più posti da guadagnare, e chi si ritira davanti ne regala a tutti: per questo quasi tutti sono sopra lo zero.</p><div class="key"><span><i></i>posizioni guadagnate</span><span><i class="b"></i>perse</span></div>'
          + barList(gr.map(function (g) { return { lab: sw(g.team) + esc(nm(g.d)), v: g.v, txt: (g.v > 0 ? '+' : g.v < 0 ? '−' : '') + nf1.format(Math.abs(g.v)) }; }), { max: mg, div: true }) : ''));
    }

    var stt = D.super_times || {}, cir = stt.circuits || [];
    if (cir.length) {
      var su = Object.keys(stt.drivers || {}).map(function (c) {
        var v = stt.drivers[c] || [];
        return { d: c, v: v, m: media(v), zero: v.filter(function (x) { return x === 0; }).length };
      }).filter(function (r) { return r.m != null; }).sort(function (a, b) { return a.m - b.m; });
      h += pannello('a-supertimes', 'Super Times', '<p class="lead">Quanto è andato vicino ognuno al giro più veloce del weekend, in qualunque sessione. Il migliore è ' + esc(nm(su[0].d)) + ': in media è a ' + nf2.format(su[0].m) + '% dal tempo migliore, e ' + su[0].zero + ' volte il migliore è stato lui.</p>'
        + guida(['Una riga per pilota, una colonna per gara. Più la casella è scura, più è vicino al tempo migliore.', '★ vuol dire che il giro più veloce del weekend è il suo.', 'I numeri sono percentuali: su un giro di 80 secondi, 0,50 sono quattro decimi.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>Media</th><th title="Volte più veloce del weekend">★</th>' + cir.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + su.map(function (r) {
          return '<tr><th class="r">' + esc(nm(r.d)) + '</th><td class="io"><b>' + nf2.format(r.m) + '</b></td><td class="io">' + (r.zero || '') + '</td>' + r.v.map(function (x, i) {
            if (x == null) return '<td class="io">–</td>';
            return '<td style="' + calore(1 - Math.min(x, 2) / 2) + '" title="' + esc(nm(r.d)) + ', ' + esc(cir[i]) + ': ' + (x === 0 ? 'il più veloce' : '+' + nf2.format(x) + '%') + '">' + (x === 0 ? '★' : nf2.format(x)) + '</td>';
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
      h += pannello('a-ers', 'ERS Deployment', '<p class="lead">Quanto corre ogni macchina in rettilineo: la velocità massima in qualifica, in km/h, nelle ultime ' + es.length + ' gare. In media la più veloce è ' + esc(sq(et[0])) + ', ' + piu(ers.avg[et[0]]) + ' km/h sulla squadra di mezzo.</p>'
        + guida(['È la velocità misurata allo speed trap, un punto fisso del rettilineo: vale la più alta delle due macchine.', '<b>Media</b>: quanti km/h in più o in meno della squadra di mezzo, gara per gara.' + (bagn.some(Boolean) ? ' Le qualifiche bagnate non contano: lì si va tutti più piano, e non allo stesso modo.' : ''), 'Il colore confronta le squadre nella stessa gara: più scuro, più veloce.', 'È solo un indizio su come usano la batteria (ERS): conta anche quanta aria frena la macchina. Dove ogni squadra la usa, curva per curva, è in <a href="#telemetria/batteria">Telemetria, Batteria</a>.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>Media</th>' + es.map(function (s, j) { return '<th>' + esc(gp(s)) + (bagn[j] ? '<br>bagnata' : '') + '</th>'; }).join('') + '</tr></thead><tbody>'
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
      h += pannello('a-sviluppo', 'Sviluppo delle squadre', '<p class="lead">' + (function () { var K = svil.slice().sort(function (x, y) { return (x.b - x.a) - (y.b - y.a); }), u = K[K.length - 1]; return 'Dalle prime 5 gare alle ultime 5: chi è cresciuto di più è ' + esc(sq(K[0].t)) + ', ' + nf1.format(K[0].a - K[0].b) + ' posti avanti. Chi ha perso di più è ' + esc(sq(u.t)) + ', ' + nf1.format(u.b - u.a) + ' indietro.'; })() + '</p>'
        + guida(['Ogni casella è la posizione media dei due piloti all\'arrivo in quella gara. Più è scura, più la squadra è davanti.', 'La freccia verde dice che nelle ultime 5 gare è arrivata più avanti che nelle prime 5.', 'I ritiri non contano: una macchina che si rompe spesso qui sembra migliore di com\'è.', 'Non è solo lo sviluppo: contano anche le piste e la fortuna.'])
        + '<div class="tbl"><table class="hm"><thead><tr><td></td><th>Prime 5</th><th>Ultime 5</th><th>Cambio</th>' + tc.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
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
      var TR = { up: '<span class="st ok">▲ in crescita</span>', down: '<span class="st no">▼ in calo</span>', flat: '<span class="st ne">= stabile</span>' };
      h += pannello('a-forma', 'Forma recente', '<p class="lead">Come sono arrivati nelle ultime gare' + (giro.length ? ' (' + esc(giro.join(', ')) + ')' : '') + ', dal migliore in media.</p><p class="note">"rit." è un ritiro. Tre gare sono poche: la tendenza racconta il momento, non la bravura.</p>'
        + '<div class="tbl"><table class="t"><thead><tr><th>Pilota</th><th>Ultime gare</th><th class="num">Media</th><th class="hide-s">Tendenza</th></tr></thead><tbody>'
        + forme.map(function (r) {
          return '<tr><td><div class="drv">' + sw(squadraDi[r.d]) + '<b>' + esc(nm(r.d)) + '</b></div></td><td><span class="forma">' + r.p.map(function (x) { return x == null ? '<span class="rit">rit.</span>' : '<span>' + x + '</span>'; }).join('') + '</span></td>'
            + '<td class="num">' + nf1.format(r.m) + '</td><td class="hide-s">' + (TR[r.t] || '') + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    }

    var rel = (D.reliability || []).slice().sort(function (a, b) { return b.dnf_rate - a.dnf_rate; });
    if (rel.length) {
      var mr = Math.max(10, Math.ceil(Math.max.apply(null, rel.map(function (r) { return r.dnf_rate; })) / 10) * 10);
      h += pannello('a-affidabilita', 'Affidabilità', '<p class="lead">Quante volte la macchina non è arrivata in fondo. ' + esc(sq(rel[0].team)) + ' si è fermata ' + rel[0].dnf_total + ' volte su ' + rel[0].races + ', ' + esc(sq(rel[rel.length - 1].team)) + ' ' + rel[rel.length - 1].dnf_total + ' su ' + rel[rel.length - 1].races + '.</p>'
        + '<div class="key"><span><i></i>guasti</span><span><i class="b"></i>incidenti</span></div>'
        + barList(rel.map(function (r) { return { lab: sw(r.team) + esc(sq(r.team)), parts: [{ v: r.dnf_mech / r.races * 100 }, { v: ((r.dnf_incident || 0) + (r.dnf_other || 0)) / r.races * 100, cls: 'b' }], txt: nf0.format(r.dnf_rate) + '% · ' + r.dnf_total + '/' + r.races }; }), { max: mr }));
    }

    h += pannello('a-sc', 'Safety car', '<div id="a-sc-corpo"><p class="stato">Carico i numeri…</p></div>');

    var ff = (D.fantaf1 || []).slice().sort(function (a, b) { return b.exp_pts - a.exp_pts; }).slice(0, 12);
    if (ff.length) {
      h += pannello('a-fantaf1', 'FantaF1, punti attesi', '<p class="lead">Quanti punti ci aspettiamo da ogni pilota in questo Gran Premio. I primi 12.</p><p class="note">È la media di tutte le gare simulate, dove a volte vince e a volte si ritira: per questo non sono mai punti tondi.</p>'
        + barList(ff.map(function (r) { return { lab: sw(r.team) + esc(nm(r.driver)), v: r.exp_pts, txt: nf1.format(r.exp_pts) }; }), { max: Math.max(1, ff[0].exp_pts) }));
    }

    var ts = D.tyre_strategy || {};
    if (ts.compounds && ts.total_laps && ts.base_lap) {
      var st = gomme(ts).slice(0, 6), dalleLibere = /^fp/i.test(ts.source || ''), daGare = ts.source === 'gare', ct = ts.controllo;
      var ferme = ['SOFT', 'MEDIUM', 'HARD'].filter(function (m) { return ts.compounds[m] && ts.compounds[m].deg_per_lap < 0.005; });
      if (ferme.length > 1) {                              // due gomme che non calano mai: il conto direbbe di fermarsi al primo o all'ultimo giro
        h += pannello('a-gomme', 'Strategia gomme', '<p class="lead">Per questa gara il conto non dice niente di utile.</p><p>Nelle prove libere ' + ferme.map(function (m) { return { SOFT: 'la morbida', MEDIUM: 'la media', HARD: 'la dura' }[m]; }).join(' e ') + ' non calavano: su così pochi giri di prova succede. Con quei numeri una sosta sola basta sempre, e un giro vale l\'altro.</p>'
          + (ts.finestra ? '' : '<p class="note">Quando si fermano davvero, pista per pista, è in <a href="#telemetria/circuito">Telemetria, Circuito</a>.</p>'));
      } else if (st.length) {
        h += pannello('a-gomme', 'Strategia gomme', '<p class="lead">Se in pista non ci fosse nessun altro, la strategia più veloce sarebbe ' + esc(st[0].nome.toLowerCase()) + ', con ' + (st[0].soste === 1 ? 'una sosta' : st[0].soste + ' soste') + '.</p>' + guida(['È un conto semplice: ogni gomma perde lo stesso tempo a ogni giro, e ogni sosta costa ' + nf1.format(ts.pit_loss) + ' secondi (' + (ts.pit_soste ? 'mediana di ' + ts.pit_soste + ' soste su questa pista, ' + esc(ts.pit_stagioni) : 'lo stesso valore per tutte le piste') + ').', 'Non ci sono traffico né safety car: dice quale strategia conviene con questi numeri, non quale useranno.', 'L\'ultima colonna è quanto si perde rispetto alla migliore. Sotto i due o tre secondi è come dire «pari».'])
          + '<p>' + (daGare ? '<span class="st ok">Parametri misurati nelle gare</span>' : dalleLibere ? '<span class="st ok">Parametri dalle libere</span>' : '<span class="st ne">Parametri stimati, non dalle libere di questo weekend</span>') + '</p>'
          + '<div class="tbl"><table class="t"><thead><tr><th>Strategia</th><th class="num">Soste</th><th class="num">Giri delle soste</th><th class="num">Distacco</th></tr></thead><tbody>'
          + st.map(function (r, i) {
            return '<tr><td>' + esc(r.nome) + '</td><td class="num">' + r.soste + '</td><td class="num">' + r.giri.join(', ') + '</td><td class="num">' + (i ? '+' + nf1.format(r.t - st[0].t) + ' s' : 'la più veloce') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          + '<p class="note">Degrado per giro: ' + ['SOFT', 'MEDIUM', 'HARD'].filter(function (m) { return ts.compounds[m]; }).map(function (m) { return { SOFT: 'morbida', MEDIUM: 'media', HARD: 'dura' }[m] + ' ' + nf2.format(ts.compounds[m].deg_per_lap) + ' s'; }).join(', ') + '.'
            + (daGare ? ' Mediana delle ultime 15 gare asciutte di ogni mescola, uguale per tutte le piste.' + (ts.nota ? ' ' + esc(ts.nota) : '') : '') + '</p>'
            + (ts.finestra ? '<p class="note">Nelle gare asciutte dal 2022 la prima sosta arriva fra il giro ' + ts.finestra[0] + ' e il giro ' + ts.finestra[2] + ' otto volte su dieci. ' + (ts.soste_edizioni ? 'Su questa pista: ' : 'In media, su tutte le piste: ') + 'una sosta ' + pct(ts.soste_attese[0] + ts.soste_attese[1]) + ', due ' + pct(ts.soste_attese[2]) + ', tre o più ' + pct(ts.soste_attese[3]) + '.</p>' : '')
            + (daGare && ct ? '<p class="note">Quanto ci prende: in ' + ct.gare + ' gare asciutte dal 2020 al 2026 il numero di soste era giusto in ' + ct.giuste + '. Dire sempre «una sosta» ne avrebbe prese ' + ct.sempre_una + '. Nelle gare con una sosta sola, il giro indicato è di solito a ' + nf0.format(ct.errore_giri) + ' giri da quello vero.</p>' : ''));
      }
    }

    var po = (D.pit_optimizer || []).filter(function (r) { return r.box != null; });      // il più veloce ai box per primo
    if (po.length) {
      h += pannello('a-pit', 'Strategie e pit stop', '<p class="lead">Come gestisce le soste ogni squadra. Ai box la più veloce è ' + esc(sq(po[0].team)) + '.</p>' + guida(['<b>Ai box</b>: secondi guadagnati (+) o persi (−) a ogni sosta, rispetto alla sosta mediana della stessa gara.', '<b>1ª sosta</b>: a che punto della gara si fermano di solito la prima volta.', '<b>Soste</b>: quante ne fanno in media. <b>Al via</b>: la gomma con cui partono più spesso.', 'La prima colonna conta tutte le gare, le altre solo quelle asciutte.'])
        + '<div class="tbl"><table class="t"><thead><tr><th>Squadra</th><th class="num">Ai box</th><th class="num">1ª sosta</th><th class="num">Soste</th><th class="hide-s">Al via</th></tr></thead><tbody>'
        + po.map(function (r) {
          return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td><td class="num">' + (r.box <= -0.05 ? '+' : r.box >= 0.05 ? '−' : '') + nf1.format(Math.abs(r.box)) + ' s</td><td class="num">al ' + pct(r.prima) + '</td><td class="num">' + nf1.format(r.soste) + '</td><td class="hide-s">' + ({ SOFT: 'morbida', MEDIUM: 'media', HARD: 'dura' }[r.via] || esc(r.via)) + ', ' + pct(r.via_quota) + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    }

    var hh = D.h2h || {};
    if ((hh.drivers || []).length && (hh.matrix || []).length) {
      var mat = {}; hh.matrix.forEach(function (r) { mat[r.driver] = r.vs || {}; });
      h += pannello('a-h2h', 'H2H, testa a testa', '<p class="lead">Chi arriva davanti a chi? ' + (function () { var a = hh.drivers[0], b = hh.drivers[1], v = (mat[a] || {})[b]; return v == null ? '' : 'Su cento gare come questa ' + esc(nm(a)) + ' finirebbe davanti a ' + esc(nm(b)) + ' ' + Math.round(100 * v) + ' volte.'; })() + '</p>' + guida(['Scegli un pilota a sinistra e segui la sua riga: ogni numero è la probabilità che arrivi davanti al pilota della colonna.', 'Sopra 50 il favorito è lui, sotto è l\'altro. Più la casella è scura, più è probabile.']) + '<div class="tbl"><table class="hm"><thead><tr><td></td>'
        + hh.drivers.map(function (c) { return '<th title="' + esc(nm(c)) + '">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + hh.drivers.map(function (a) {
          return '<tr><th class="r">' + esc(nm(a)) + '</th>' + hh.drivers.map(function (b) {
            if (a === b) return '<td class="io">–</td>';
            var v = (mat[a] || {})[b];
            if (v == null) return '<td class="io"></td>';
            var pc = Math.round(v * 100);
            return '<td style="' + calore(v) + '" title="' + esc(nm(a)) + ' davanti a ' + esc(nm(b)) + ': ' + pc + '%">' + pc + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>');
    }

    var tr = (D.team_radar || []).slice().sort(function (a, b) { return b.race_pace - a.race_pace; });
    if (tr.length) {
      var voci = [['quali_pace', 'Qualifica'], ['race_pace', 'Arrivo'], ['reliability', 'Affidabilità'], ['pit_speed', 'Pit stop']]
        .filter(function (v) { var x = tr.map(function (r) { return r[v[0]]; }).filter(function (q) { return q != null; }); return x.length && Math.max.apply(null, x) > Math.min.apply(null, x); });
      h += pannello('a-squadre', 'Squadre a confronto', '<p class="lead">Quattro voti da 0 a 100 per ogni squadra, sulle gare della stagione.</p>' + guida(['<b>Qualifica</b> e <b>Arrivo</b>: 100 vuol dire sempre primi, 0 sempre ultimi. All\'arrivo contano solo le macchine che finiscono.', '<b>Affidabilità</b>: quante macchine su cento arrivano in fondo.', '<b>Pit stop</b>: 100 è la squadra più veloce ai box, 0 la più lenta.']) + '<div class="tbl"><table class="t"><thead><tr><th>Squadra</th>'
        + voci.map(function (v, i) { return '<th class="' + (i > 2 ? 'hide-m' : '') + '">' + v[1] + '</th>'; }).join('') + '</tr></thead><tbody>'
        + tr.map(function (r) {
          return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(sq(r.team)) + '</b></div></td>' + voci.map(function (v, i) {
            var x = Math.max(0, Math.min(100, r[v[0]] || 0));
            return '<td class="' + (i > 2 ? 'hide-m' : '') + '"><div class="meter"><span class="bar"><i style="width:' + x + '%"></i></span><span class="v num">' + nf0.format(x) + '</span></div></td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>', true);
    }

    h += pannello('a-vince', 'Da dove si vince', '<div id="a-vince-c"><p class="stato">Carico i numeri…</p></div>') + pannello('a-testa', 'Chi è in testa vince?', '<div id="a-testa-c"></div>') + pannello('a-arriva', 'Da dove si parte, dove si arriva', '<div id="a-arriva-c"></div>');
    j('data/storia.json').then(disegnaStoria).catch(function () { $('a-vince-c').innerHTML = '<p class="note">I numeri non si sono caricati.</p>'; });
    j('telemetria/indice.json').then(disegnaSC).catch(function () { $('a-sc-corpo').innerHTML = '<p class="note">I numeri della safety car non si sono caricati.</p>'; });
    var ORDINE = ['a-passo', 'a-affidabilita', 'a-fantaf1', 'a-gomme', 'a-griglia', 'a-supertimes', 'a-ers', 'a-sviluppo', 'a-forma', 'a-h2h', 'a-sc', 'a-pit', 'a-squadre', 'a-vince', 'a-testa', 'a-arriva'];
    h = ORDINE.map(function (k) { return schede[k] || ''; }).join('');
    indice.sort(function (a, b) { return ORDINE.indexOf(a[0]) - ORDINE.indexOf(b[0]); });
    $('s-analisi').innerHTML = '<div class="intro"><p class="eyebrow">Analisi</p><h1>Dentro i numeri</h1><p class="lead">I dati che il modello usa, uno per scheda. Sotto ogni titolo c\'è cosa dicono; «Come si legge» spiega il grafico.</p></div>'
      + (indice.length ? chipsHtml('a-indice', indice, 'Vai a una scheda') : '') + '<div class="panels">' + h + '</div>';
    suClic('a-indice', function (k) { var el = $(k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    var sel = $('pg-sel');
    if (sel) {
      var disegna = function () {
        var g = pg[+sel.value] || pg[0];
        var dr = (g.drivers || []).filter(function (d) { return !d.pochi_giri && d.gap != null; }).slice().sort(function (a, b) { return a.gap - b.gap; }).slice(0, 12);
        var mx = Math.max.apply(null, dr.map(function (d) { return d.gap; })) || 1;
        $('pg').innerHTML = dr.length ? barList(dr.map(function (d) { return { lab: sw(d.team) + esc(nm(d.driver)), v: d.gap, txt: d.gap ? '+' + nf2.format(d.gap) + ' s' : 'riferimento' }; }), { max: mx }) : '<p class="note">Nessun dato per questa gara.</p>';
      };
      sel.addEventListener('change', disegna);
      disegna();
    }
    var gs = $('gf-sel');
    if (gs) {
      var arrivi = function () {
        var g = gare[+gs.value];
        var righe = gf.filter(function (r) { return r.race === g; }).sort(function (a, b) { return (a.finish == null) - (b.finish == null) || (a.finish || 0) - (b.finish || 0) || (a.grid || 99) - (b.grid || 99); });
        $('gf').innerHTML = '<table class="t"><thead><tr><th>Pilota</th><th class="num">Partenza</th><th class="num">Arrivo</th><th class="num">±</th></tr></thead><tbody>'
          + righe.map(function (r) {
            var via = r.grid > 0 ? r.grid : 'box', fine = r.finish == null ? '<span class="rit">rit.</span>' : r.finish;
            var d = (r.finish == null || !(r.grid > 0)) ? '' : (r.gained > 0 ? '<span class="st ok">+' + r.gained + '</span>' : r.gained < 0 ? '<span class="st no">−' + (-r.gained) + '</span>' : '=');
            return '<tr><td><div class="drv">' + sw(r.team) + '<b>' + esc(nm(r.driver)) + '</b></div></td><td class="num">' + via + '</td><td class="num">' + fine + '</td><td class="num">' + d + '</td></tr>';
          }).join('') + '</tbody></table>';
        var rh = (D.race_history || []).filter(function (r) { return r.race === g && (r.type || 'race') === 'race'; })[0] || {};
        var rit = (rh.dnf_mech || []).concat(rh.dnf_incident || []);
        $('gf').innerHTML += '<p class="note">' + (rit.length ? 'Ritirati, non in tabella: ' + rit.map(nm).join(', ') + '. ' : '') + 'Chi non è partito compare all\'ultimo posto.</p>';
      };
      gs.addEventListener('change', arrivi);
      arrivi();
    }
  }

  /* ── Metodo ─────────────────────────────────────────────────────────────── */
  function renderMetodo() {
    var h = '<div class="intro"><p class="eyebrow">Metodo</p><h1>Come nascono le probabilità</h1><p class="lead">Un modello statistico simula ogni gara decine di migliaia di volte con i dati pubblici disponibili in quel momento, e conta quante volte succede ogni cosa.</p></div><div class="prose">';
    h += '<section><h2 class="h3">Cosa entra nel modello</h2><ul><li>La griglia di partenza, o quella prevista se la qualifica non c\'è ancora.</li><li>Il passo di gara delle gare precedenti della stagione e delle libere del weekend.</li><li>L\'affidabilità di macchine e piloti: quanto spesso si ritirano.</li><li>Il tipo di pista e quanto è facile sorpassare.</li><li>La pioggia prevista nelle ore della gara, come più caos e più safety car.</li></ul></section>';
    h += '<section><h2 class="h3">Cosa vuol dire 30%</h2><p>Che su dieci gare come questa l\'evento succede circa tre volte. Il modello è controllato su 92 gare delle stagioni 2022-25, senza dati dal futuro, e sulla stagione in corso: i numeri sono nella sezione Track record.</p><p>La fascia 80% dice dove finisce il pilota in 8 simulazioni su 10. È larga quando il modello è incerto: non è un difetto, è l\'informazione.</p></section>';
    h += '<section><h2 class="h3">Quando si aggiorna</h2><p>Prima del weekend, dopo le libere e dopo la qualifica. Ogni versione viene congelata e pubblicata su GitHub prima della sessione che prevede, con la griglia ufficiale della FIA quando è già uscita. Le penalità annunciate dopo il congelamento non ci sono.</p></section>';
    h += '<section><h2 class="h3">Cosa non sa fare</h2><ul><li>Non conosce la bravura di ogni pilota sul bagnato: la prova sulle stagioni passate non l\'ha trovata.</li><li>Gli aggiornamenti tecnici delle squadre entrano solo quando si vedono nei tempi.</li></ul></section>';
    h += '<section><h2 class="h3">Cosa cambia nel 2027</h2><p>Dalla prima gara del 2027 il modello è un altro. Ogni cambio è stato provato sulle 92 gare del 2022-25 e ricontrollato sulle 81 del 2018-21, con la regola scritta prima.</p><ul><li>Gara, sprint e qualifica le giocano in due, metà per uno. Il primo modello guarda passo, prove libere, gomme e pista. Il secondo sa solo dove parte ogni pilota e dove sono arrivati di recente lui e la sua squadra. Insieme sbagliano meno di ciascuno da solo.</li><li>Anche chi parte davanti può avere una giornata storta: adesso le simulazioni lo sanno.</li><li>Il rischio di ritiro dipende anche dalla casella: chi parte davanti si ferma meno spesso.</li><li>Prima della qualifica la gara si simula su 2.000 griglie possibili, non su una sola.</li><li>La probabilità di vittoria non si lima più a mano. Prima chi superava il 50% veniva abbassato: un 70% diventava 62,5%. Nelle 64 gare del 2022-25 con un favorito così netto il modello gli dava in media il 64%, e ha vinto il 66% delle volte.</li><li>La fascia 80% della gara è più corta e dice il vero: nelle stesse stagioni il pilota ci è finito dentro 82 volte su cento. In quella di prima, più larga, 86.</li><li>Escono il termine di forma scritto a mano e le correzioni che non si potevano misurare.</li></ul><p>Le prove sono negli studi: <a href="#studi/rivale">Bastano tre numeri per prevedere una gara?</a> e <a href="#studi/storta">Quante volte va storta a chi parte davanti?</a></p></section>';
    h += '<section><h2 class="h3">Le regole che ci diamo</h2><ul><li>Ogni prova sul modello si scrive prima di vedere i numeri, nel registro dei protocolli, e dopo non si cambia.</li><li>Durante la stagione il modello non cambia: le idee nuove si provano a dicembre, per l\'anno dopo.</li><li>Il track record non si riscrive: gli errori si correggono con note pubbliche datate.</li></ul></section>';
    h += '<section><h2 class="h3">I tempi sono quelli veri?</h2><p>Sì. I 26.279 giri di gara del 2026 usati nelle schermate della telemetria sono stati confrontati uno per uno con la cronologia ufficiale della FIA: sono tutti uguali, al millesimo. Sono quelle ufficiali anche le 26.817 posizioni a fine giro, i 1.088 tempi migliori di Q1, Q2 e Q3 e i 1.132 delle prove libere.</p><p>Penalità, tempi ai box, motori usati, gomme portate e giri cancellati vengono dai documenti che la FIA pubblica a ogni gara.</p><p>Nelle stagioni prima, dal 2018 al 2025, quattro gare su 173 avevano giri o gomme sbagliati alla fonte: le abbiamo riparate coi tempi ufficiali.</p></section>';
    h += '<section><h2 class="h3">Chi siamo</h2><p>PoleLap è un progetto amatoriale e non commerciale: niente abbonamenti, niente pubblicità, niente link a operatori di gioco. I dati vengono da OpenF1, Jolpica, FastF1, TracingInsights, f1db e dai documenti pubblici della FIA; le previsioni congelate e le note sono pubbliche.</p></section>';
    h += '<section class="largo" id="parole"><h2 class="h3">Le parole del sito</h2><p>In ogni pagina le parole tecniche hanno una riga di puntini sotto: un tocco apre la spiegazione. Eccole tutte.</p><dl class="parole"></dl></section></div>';
    $('s-metodo').innerHTML = h;
  }

  /* ── Avvio e navigazione ────────────────────────────────────────────────── */
  var VISTE = ['weekend', 'campionato', 'trackrecord', 'telemetria', 'analisi', 'studi', 'metodo'];   // telemetria: telemetria.js, con #telemetria/schermata/gara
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
  window.PL = { $: $, esc: esc, nm: nm, sq: sq, gp: gp, sw: sw, nf0: nf0, nf1: nf1, nf2: nf2, dataBreve: dataBreve };   // per telemetria.js e studi.js
  // Una pagina rimasta aperta, o ripresa dalla memoria del browser, ha il codice di allora e legge i dati di oggi: qualche
  // schermata resta vuota (25/12, Punti forti). Se in index.html le versioni ?v= sono cambiate, la pagina si ricarica da sola.
  function versioni(doc) { return [].map.call(doc.querySelectorAll('script[src*="?v="], link[href*="?v="]'), function (e) { return e.getAttribute('src') || e.getAttribute('href'); }).join(); }
  function fresca() {
    fetch(location.pathname, { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) {
      var ora = versioni(new DOMParser().parseFromString(t, 'text/html'));
      if (ora && ora !== versioni(document)) location.reload();
    }).catch(niente);
  }
  window.addEventListener('hashchange', function () { mostra(true); fresca(); });
  // il collegamento all'altra lingua si porta dietro la sezione che si sta guardando
  ['pointerdown', 'click'].forEach(function (e) { $('lingua').addEventListener(e, function () { this.hash = location.hash; }); });
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(disegnaCampionato, 150); });
  window.addEventListener('load', function () {              // telemetria.js e studi.js arrivano dopo
    mostra(false);
    if ((performance.getEntriesByType('navigation')[0] || {}).type !== 'reload') fresca();   // appena ricaricata no: non deve girare a vuoto
  });
  new MutationObserver(function () {                        // le tabelle che scorrono di lato si raggiungono anche con la tastiera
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
          if ($('s-' + k)) $('s-' + k).innerHTML = '<p class="errore">Questa sezione non si è caricata (' + esc(e.message) + '). Le previsioni congelate restano su GitHub.</p>';
        }
      });
      if (D.aggiornato) $('aggiornato').textContent = 'Dati aggiornati il ' + D.aggiornato.split('-').reverse().join('/') + '.';
      mostra(false);
    })
    .catch(function (e) {
      $('s-weekend').innerHTML = '<p class="errore">La previsione non si è caricata (' + esc(e.message) + '). Riprova tra poco: le previsioni congelate sono comunque su <a href="' + REPO + '/tree/main/track_record">GitHub</a>.</p>';
    });
})();
