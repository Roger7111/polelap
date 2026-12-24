/* studi.js - PoleLap, pagina Studi (24/12/2026): sette domande con risposta, grafico, controlli e dubbi. I testi e i numeri
   fissi vengono dagli esiti scritti in VALIDATION.md (studi 1-8); il resto da telemetria/indice.json. Si disegna quando si apre la
   scheda, come telemetria.js. */
'use strict';
(function () {
  var P = window.PL, $ = P.$, esc = P.esc, sq = P.sq, gp = P.gp, n1 = P.nf1.format, n2 = P.nf2.format, IND = null;

  function svg(el, W, H, dentro, aria) { el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + esc(aria) + '">' + dentro + '</svg>'; }
  function barre(el, R, f, aria) {                         // R: [nome, [[valore, classe, etichetta], ...]]; una barra sotto l'altra
    var W = Math.max(280, el.clientWidth), l = 12 + 7.2 * Math.max.apply(null, R.map(function (r) { return r[0].length; })), y = 4, s = '';
    var mx = Math.max.apply(null, R.map(function (r) { return Math.max.apply(null, r[1].map(function (b) { return b[0]; })); }));
    R.forEach(function (r) {
      s += '<text class="nome" x="0" y="' + (y + 8 * r[1].length + 4) + '">' + esc(r[0]) + '</text>';
      r[1].forEach(function (b) {
        var w = b[0] / mx * (W - l - 64);
        s += '<rect class="' + b[1] + '" x="' + l + '" y="' + y + '" width="' + w.toFixed(1) + '" height="13" rx="3"/><text class="num" x="' + (l + w + 7) + '" y="' + (y + 11) + '">' + f(b[0]) + '</text>'; y += 16;
      });
      y += R[0][1].length > 1 ? 14 : 6;
    });
    svg(el, W, y, s, aria);
  }
  function gradini(el) {                                   // letture a potenza ferma da Miami in poi, millesimi del totale per fascia di 25 kW
    var V = [1, 3, 32, 151, 192, 60, 12, 11, 18, 25, 28, 29, 30, 33, 33, 41, 70, 106, 85, 29, 9], da = -100;
    var W = Math.max(300, el.clientWidth), H = 210, m = { l: 8, r: 8, t: 30, b: 26 }, b = (W - m.l - m.r) / V.length, x = function (kw) { return m.l + (kw - da) / 25 * b; }, y = function (v) { return m.t + (1 - v / 200) * (H - m.t - m.b); };
    var s = V.map(function (v, i) { var c = da + 25 * i + 12; return '<rect class="' + (Math.abs(c) < 76 || Math.abs(c - 350) < 76 ? 'q1' : 'q0') + '" x="' + (m.l + i * b + 1).toFixed(1) + '" y="' + y(v).toFixed(1) + '" width="' + (b - 2).toFixed(1) + '" height="' + (H - m.b - y(v)).toFixed(1) + '" rx="2"/>'; }).join('');
    s += '<g class="ax">' + [0, 100, 200, 300].map(function (k) { return '<text x="' + x(k) + '" y="' + (H - 8) + '" text-anchor="middle">' + k + '</text>'; }).join('') + '<text x="' + (W - m.r) + '" y="' + (H - 8) + '" text-anchor="end">kW</text></g>';
    s += '<text class="nome" x="' + x(0) + '" y="16" text-anchor="middle">solo motore termico</text><text class="nome" x="' + Math.min(x(350), W - m.r - 52) + '" y="' + (y(106) - 10) + '" text-anchor="middle">spinta piena</text>';
    svg(el, W, H, s, 'Quante letture a potenza ferma cadono in ogni fascia di potenza della batteria: due montagne, a zero e a 350 kW');
  }
  function scambio(el) {                                   // curve contro allungo, una squadra per punto
    var M = {}; IND.studi.misure.forEach(function (m) { M[m.id] = m.squadre; });
    var R = Object.keys(M.allungo).map(function (s) { return { s: s, x: M.lente[s][0] + M.medie[s][0], y: M.allungo[s][0] }; });
    var W = Math.max(300, el.clientWidth), H = 330, m = { l: 46, r: 14, t: 14, b: 40 }, lx = 420, ly = 600;
    var X = function (v) { return m.l + (v + lx) / (2 * lx) * (W - m.l - m.r); }, Y = function (v) { return m.t + (ly - v) / (2 * ly) * (H - m.t - m.b); };
    var s = '<g class="grid">' + [-300, 0, 300].map(function (v) { return '<line' + (v ? '' : ' class="zero"') + ' x1="' + X(v) + '" x2="' + X(v) + '" y1="' + m.t + '" y2="' + (H - m.b) + '"/>'; }).join('') + [-400, 0, 400].map(function (v) { return '<line' + (v ? '' : ' class="zero"') + ' x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/>'; }).join('') + '</g>';
    var seg = function (v) { return v ? (v > 0 ? '+' : '−') + n1(Math.abs(v) / 1000) : '0'; };
    s += '<g class="ax">' + [-300, 0, 300].map(function (v) { return '<text x="' + X(v) + '" y="' + (H - 22) + '" text-anchor="middle">' + seg(v) + '</text>'; }).join('') + [-400, 0, 400].map(function (v) { return '<text x="' + (m.l - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + seg(v) + '</text>'; }).join('')
      + '<text x="' + (W - m.r) + '" y="' + (H - 5) + '" text-anchor="end">secondi guadagnati nelle curve lente e medie →</text><text x="' + m.l + '" y="10">↑ in allungo</text></g>';
    var messi = [];
    R.sort(function (a, b) { return a.x - b.x; }).forEach(function (r) {
      var px = X(r.x), py = Y(r.y), n = esc(sq(r.s)), w = 7 * n.length, posti = [[px + 9, py + 4, 'start'], [px - 9, py + 4, 'end'], [px, py - 11, 'middle'], [px, py + 20, 'middle']];
      var libero = posti.filter(function (q) {
        var a = q[2] === 'start' ? q[0] : q[2] === 'end' ? q[0] - w : q[0] - w / 2;
        return a >= m.l - 6 && a + w <= W && !messi.some(function (z) { return a < z[1] && a + w > z[0] && Math.abs(q[1] - z[2]) < 15; }) && !R.some(function (z) { return z !== r && X(z.x) > a - 5 && X(z.x) < a + w + 5 && Math.abs(Y(z.y) - q[1] + 4) < 10; });
      })[0] || posti[0], a = libero[2] === 'start' ? libero[0] : libero[2] === 'end' ? libero[0] - w : libero[0] - w / 2;
      messi.push([a, a + w, libero[1]]);
      s += '<circle class="ps" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="6"/><text class="nome" x="' + libero[0].toFixed(1) + '" y="' + libero[1].toFixed(1) + '" text-anchor="' + libero[2] + '">' + n + '</text>';
    });
    svg(el, W, H, s, 'Secondi guadagnati in curva contro secondi guadagnati in allungo, squadra per squadra: chi guadagna da una parte perde dall\'altra');
  }

  function finestre(el) {                                  // studio 7: la finestra scritta prima e i giri veri delle prime soste, gare 2026
    var F = IND.finestre, G = IND.gare.filter(function (g) { return F[g.gp]; }), W = Math.max(300, el.clientWidth), l = W < 420 ? 104 : 128, r = 8, H = G.length * 22 + 28, mx = 60, s = '';
    var x = function (n) { return l + Math.min(n, mx) / mx * (W - l - r); };
    G.forEach(function (g, i) {
      var f = F[g.gp], y = 12 + i * 22;
      s += '<text class="nome" x="0" y="' + (y + 4) + '">' + esc(gp(g.gp)) + '</text><rect class="fa" x="' + x(f[0]).toFixed(1) + '" y="' + (y - 7) + '" width="' + (x(f[1]) - x(f[0])).toFixed(1) + '" height="14" rx="3"/>'
        + f[2].map(function (n) { return '<circle class="' + (n >= f[0] && n <= f[1] ? 'den' : 'fuo') + '" cx="' + x(n).toFixed(1) + '" cy="' + y + '" r="3.5"/>'; }).join('');
    });
    s += '<g class="ax">' + [10, 20, 30, 40, 50].map(function (n) { return '<text x="' + x(n) + '" y="' + (H - 4) + '" text-anchor="middle">' + n + '</text>'; }).join('') + '</g>';
    svg(el, W, H, s, 'Per ogni gara del 2026 la finestra calcolata prima e il giro della prima sosta di ogni macchina');
  }

  var STUDI = [
    { id: 'gomme', chip: 'Gomme', t: 'Quanto calano davvero le gomme?', r: 'Circa sei centesimi al giro. E nel 2026 la morbida non cala più delle altre.',
      testo: ['Ogni giro in più sulla stessa gomma costa tempo. Nelle gare asciutte del 2026 sono 0,064 secondi con la morbida, 0,069 con la media e 0,061 con la dura. Dal conto abbiamo tolto il carburante e i giri nel traffico.', 'Dal 2022 al 2025 la morbida calava molto di più, 0,091. Oggi è anche molto più usata: è montata nel 32% degli stint, contro il 19% del 2025 e il 12% del 2024.'],
      fig: [['Secondi persi al giro, per ogni giro di età', '2026', '2022-25', function (el) { barre(el, [['Morbida', [[0.064, 'q1'], [0.091, 'q0']]], ['Media', [[0.069, 'q1'], [0.059, 'q0']]], ['Dura', [[0.061, 'q1'], [0.047, 'q0']]]], function (v) { return v.toFixed(3).replace('.', ','); }, 'Calo delle gomme per mescola, 2026 contro 2022-25'); }]],
      come: 'I valori misurati in gara prevedono le gare dopo meglio di quelli presi dalle libere. L\'abbiamo provato sul 2023-25 e poi, per conferma, sul 2020-21. Ora li usa il simulatore delle strategie.',
      dubbi: ['Il numero di una gara sola è poco sicuro: è solida la mediana di tante gare.', 'Il caldo non pesa in modo misurabile: 0,011 secondi al giro ogni 10 gradi di asfalto, meno dell\'errore.', 'Nel 2027 Pirelli porta gomme che calano di più: questi numeri vanno rifatti.'], vai: ['#analisi', 'Le strategie, in Analisi'] },
    { id: 'sosta', chip: 'Pit stop', t: 'Quanto costa una sosta?', r: 'Fra 19 e 27 secondi, secondo la pista. Con la safety car circa il 30% in meno.',
      testo: ['Il costo è il tempo perso rispetto a chi resta in pista. L\'abbiamo misurato su 2.602 soste dal 2022 al 2026. A Spa fermarsi costa 18,9 secondi, in Qatar 27,4.', 'Sotto safety car una sosta costa 0,71 volte quella normale, sotto virtual safety car 0,79: gli altri vanno piano e si perde meno.'],
      fig: [['Secondi persi per una sosta in gara normale', null, null, function (el) { barre(el, IND.gare.filter(function (g) { return g.pit; }).sort(function (a, b) { return a.pit - b.pit; }).map(function (g) { return [gp(g.gp), [[g.pit, 'q1']]]; }), n1, 'Costo di una sosta, pista per pista'); }]],
      come: 'Prendendo solo le stagioni prima, il valore di ogni pista prevede la stagione dopo meglio di un numero uguale per tutte: errore medio di 0,75 secondi contro 1,85 (gare 2019-21).',
      dubbi: ['L\'errore tipico su una pista è di 0,4 secondi, di più dove le soste sono poche.', 'L\'undercut nel 2026 non è dimostrato: in 28 tentativi il guadagno mediano è 0,8 secondi, ma potrebbe anche essere zero.', 'A Zandvoort e Singapore contano solo le soste dal 2025, quando il limite in corsia box è salito da 60 a 80 km/h.'], vai: ['#telemetria/circuito', 'Ogni pista, in Telemetria'] },
    { id: 'finestre', chip: 'Quando si fermano', t: 'Si può dire prima quando si fermano?', r: 'Sì, con una finestra larga. E simulare la gara col computer non fa meglio che guardare le gare passate.',
      testo: ['Prima della gara diciamo una finestra di giri che deve contenere la prima sosta otto volte su dieci. Abbiamo provato tre modi: tutte le gare passate, le stesse dando più peso a quelle sulla stessa pista, e un Monte Carlo che simula migliaia di gare con gomme, costo della sosta e safety car misurati.', 'Il modo più semplice non è stato battuto. La finestra va da un sesto a poco meno del 60% della gara: su 57 giri, dal 10 al 33. Per il numero di soste, invece, conta la pista: a Miami una sosta sola nel 72% dei casi, a Barcellona nel 13%.', 'Con le finestre calcolate dal 2022-25, nel 2026 ci sono cadute 281 prime soste su 318.'],
      fig: [['Prime soste del 2026 e finestra calcolata prima, giri', null, null, finestre, 'In azzurro la finestra. In arancione le soste fuori: a Baku quasi tutti si sono fermati al giro 30 o 31, appena dopo.']],
      come: 'La regola diceva di partire dal modo più semplice e di cambiarlo solo se un altro vinceva due volte: sul 2023-25 e poi sul 2020-21. Nel 2023-25 la finestra ha contenuto il 75% delle prime soste, nel 2020-21 l\'80%.',
      dubbi: ['Per la prima sosta, dare più peso alla stessa pista va un po\' meglio in tutte le prove, ma non abbastanza da esserne sicuri. Lo riproviamo sulle gare del 2027.', 'Anche per il numero di soste la pista vince di poco.', 'Nel 2027 le gomme calano di più: le prime finestre potrebbero essere troppo lunghe. Dopo ogni gara diremo quante soste ci sono cadute.'], vai: ['#telemetria/circuito', 'La finestra di ogni pista'] },
    { id: 'batteria', chip: 'Batteria', t: 'Si può vedere la batteria di ogni squadra?', r: 'Sì, quando il pilota è a gas pieno. E ogni software ha il suo modo di usarla.',
      testo: ['Le squadre non dicono quando usano la batteria. A gas pieno, però, la velocità dice quanta potenza arriva alle ruote. Tolti il motore termico e la resistenza dell\'aria, il resto è batteria.', 'Come si sa se è vero? Il regolamento fissa i livelli: 350 kW quando spinge al massimo, zero quando lavora solo il motore termico. Dove la potenza resta ferma deve stare lì, e ci sta 90 volte su 100.', 'L\'Alpine tiene la spinta piena 70 metri più della mediana, l\'Aston Martin 174 metri meno. Ferrari, Aston Martin, Audi, Red Bull e Mercedes ricaricano di più a gas pieno: la macchina rallenta a fine rettilineo e si ritrova energia per dopo.', 'Cambia anche la velocità a cui spingono. Racing Bulls, Red Bull, McLaren e Mercedes mettono di più in uscita di curva, Cadillac e Haas tengono l\'energia per la fine del rettilineo. In quale settore la mettono, invece, non è una firma: la stessa squadra cambia da pista a pista.'],
      fig: [['Dove cade la potenza della batteria quando resta ferma', null, null, gradini, 'Le qualifiche da Miami in poi, 110.000 letture. In grigio quelle lontane dai due livelli: in parte sono il massimo consentito sopra i 337 km/h, dove la FIA toglie potenza un po\' alla volta, in parte errori di lettura.']],
      come: 'Su giri simulati, dove la risposta è nota, l\'errore medio è di 21 kW. La potenza cala alla velocità massima che la FIA permette in 18 gare su 19. E la classifica delle squadre nelle gare dispari si ritrova nelle pari.',
      dubbi: ['In frenata e in curva la batteria lavora, ma da fuori non si vede.', 'Scia e vento spostano la lettura di qualche decina di kW.', 'In Australia la lettura è meno sicura che altrove: 59 volte su 100.'], vai: ['#telemetria/batteria', 'La batteria curva per curva'] },
    { id: 'dna', chip: 'DNA delle macchine', t: 'Ogni macchina ha un suo carattere?', r: 'Sì, e si ripete da pista a pista. Chi guadagna in curva lo paga in rettilineo.',
      testo: ['Abbiamo diviso ogni pista in sei tipi di tratto e confrontato le macchine, tolto quanto ognuna è veloce in generale.', 'La Ferrari guadagna due decimi a giro nelle curve lente e un decimo e mezzo nelle medie, e ne perde quattro in allungo. La Cadillac fa il contrario. La spiegazione più semplice è il carico aerodinamico: più presa in curva, più resistenza in rettilineo.', 'Il pilota si distingue solo in frenata: Ocon su Bearman, Lindblad su Lawson, Pérez su Bottas.'],
      fig: [['Secondi guadagnati o persi in un giro di 90 secondi', null, null, scambio]],
      come: 'La classifica delle gare dispari si ritrova nelle pari quasi identica: correlazione 0,95 nelle curve lente, 0,98 nelle medie e in allungo. I due compagni di squadra si somigliano, quindi è la macchina e non chi la guida.',
      dubbi: ['Nelle curve veloci e in uscita di curva la prova non è passata: niente classifica.', 'È il carattere medio della stagione: gli aggiornamenti non si vedono.', 'Non sappiamo se aiuta a prevedere la qualifica dopo.'], vai: ['#telemetria/squadre', 'La scheda di ogni squadra'] },
    { id: 'dietro', chip: 'Stare dietro', t: 'Quanto costa stare dietro a un\'altra macchina?', r: 'Quattro decimi al giro se si è entro un secondo. Dai due secondi in poi, quasi niente.',
      testo: ['Abbiamo confrontato i giri dello stesso pilota, nello stesso stint, quando comincia il giro vicino a un\'altra macchina e quando ha pista libera.', 'Entro un secondo perde 0,39 secondi al giro, fra uno e due 0,12. Più lontano la differenza sparisce. Dal 2022 al 2025 fra due e tre secondi si perdeva ancora 0,12.'],
      fig: [['Secondi persi al giro, per distacco dalla macchina davanti', '2026', '2022-25', function (el) { window.TELEMETRIA.scia(el, IND); }]],
      come: 'Che stare vicino costi lo dicono sia le gare dispari (0,23 secondi) sia le pari (0,60), sempre sopra lo zero.',
      dubbi: ['Se entro un secondo costi meno di prima non si può dire: le gare dispari dicono di sì, le pari di no.', 'Nel numero ci sono due cose insieme: l\'aria sporca e il tappo di una macchina più lenta davanti.'], vai: ['#telemetria/stagione', 'I numeri della stagione'] },
    { id: 'gara', chip: 'Scia ed energia in gara', t: 'Quanto aiuta la scia, e chi spende di più in gara?', r: 'A meno di un secondo la scia toglie circa un settimo della resistenza dell\'aria. A cinque secondi se ne sente ancora il 2%.',
      testo: ['In gara la macchina davanti apre l\'aria: sul dritto chi segue ne trova di meno. L\'abbiamo misurato dove la batteria è ferma, così si vede solo la scia.', 'Chi passa a meno di un secondo ha anche l\'Overtake, cioè più batteria nel giro dopo. Lo usa: ma quanta energia vale di preciso resta incerto, da quasi niente a 0,2 MJ a giro.', 'Le squadre spendono in gara come in qualifica. Williams e Racing Bulls spingono di più, Aston Martin, Audi e Ferrari meno. In fondo alla gara si alza il piede un po\' meno che all\'inizio: pochi metri a giro.'],
      fig: [['Resistenza tolta dalla macchina davanti, in percento, per distacco', null, null, function (el) { barre(el, [['Da 0,5 a 1 s', [[13.6, 'q1']]], ['Da 1 a 1,5 s', [[10.2, 'q1']]], ['Da 1,5 a 2 s', [[8.5, 'q1']]], ['Da 2 a 3 s', [[5.7, 'q1']]], ['Da 3 a 4 s', [[3.8, 'q1']]], ['Da 4 a 6 s', [[2.1, 'q1']]]], n1, 'Resistenza dell\'aria tolta dalla scia, per distacco'); }, 'Contro chi ha più di 6 secondi di pista libera. L\'incertezza è di circa due punti fino a un secondo e mezzo, di uno più lontano.']],
      come: 'La scia si ritrova sia nelle gare dispari sia nelle pari, a ogni distacco, e un secondo conto fatto in un altro modo dà gli stessi numeri. Dove non c\'è nessuna regola, a un secondo e mezzo, il vantaggio dell\'Overtake sparisce, come deve.',
      dubbi: ['La lettura della batteria in gara deve superare tre controlli: ci riesce in 14 gare su 21, ne volevamo 16. Per questo l\'energia giro per giro non la mostriamo.', 'Chi ha qualcuno alle spalle usa la batteria in modo diverso? Non si vede: se una differenza c\'è, è meno di 0,06 MJ a giro.', 'Sotto i 0,3 secondi non si legge: le macchine si affiancano.'], vai: ['#telemetria/stagione', 'Quanto costa stare dietro'] }
  ];

  function disegna() { STUDI.forEach(function (s) { s.fig.forEach(function (f, i) { f[3]($('st-' + s.id + '-' + i)); }); }); }
  function apri() {
    var el = $('s-studi');
    if (IND) { disegna(); return; }
    el.innerHTML = '<p class="stato">Carico gli studi…</p>';
    fetch('telemetria/indice.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('indice.json: ' + r.status); return r.json(); }).then(function (x) {
      IND = x;
      el.innerHTML = '<div class="intro"><p class="eyebrow">Studi</p><h1>Cosa abbiamo misurato</h1><p class="lead">Sette domande sulla Formula 1 di oggi, con la risposta, i dati e i dubbi. La regola di ogni studio è scritta prima dei conti, e una seconda prova su gare mai guardate deve dire la stessa cosa.</p></div>'
        + '<div class="chips" id="st-indice" role="group" aria-label="Vai a uno studio">' + STUDI.map(function (s) { return '<button type="button" class="chip" data-k="' + s.id + '">' + s.chip + '</button>'; }).join('') + '</div>'
        + STUDI.map(function (s) {
          return '<article class="block studio" id="st-' + s.id + '"><h2>' + s.t + '</h2><p class="risposta">' + s.r + '</p><div class="two"><div>' + s.testo.map(function (p) { return '<p>' + p + '</p>'; }).join('')
            + '<h3>Come l\'abbiamo controllato</h3><p>' + s.come + '</p><h3>Cosa resta aperto</h3><ul class="punti">' + s.dubbi.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></div><div>'
            + s.fig.map(function (f, i) { return '<p class="tit">' + f[0] + '</p>' + (f[1] ? '<div class="key"><span><i></i>' + f[1] + '</span><span><i class="g"></i>' + f[2] + '</span></div>' : '') + '<div class="chart" id="st-' + s.id + '-' + i + '"></div>' + (f[4] ? '<p class="note">' + f[4] + '</p>' : ''); }).join('')
            + '<p class="vai"><a href="' + s.vai[0] + '">' + s.vai[1] + '</a></p></div></div></article>';
        }).join('');
      $('st-indice').addEventListener('click', function (ev) { var k = ev.target.dataset.k; if (k) $('st-' + k).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      disegna();
      var v = location.hash.split('/')[1]; if (v && $('st-' + v)) $('st-' + v).scrollIntoView();
    }).catch(function (e) { IND = null; el.innerHTML = '<p class="errore">Gli studi non si sono caricati (' + esc(e.message) + ').</p>'; });
  }
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (IND && !$('s-studi').hidden) disegna(); }, 150); });
  window.STUDI = { apri: apri };
})();
