/* fanta.js - C1, lo strumento del fanta (28/12/2026): i punti di ogni pilota in ogni gara simulata, con le regole di una lega.
   Lo usano la pagina e la prova sulle gare passate (prova_fanta.py): si prova lo stesso codice che gira sul sito.
   Dove il regolamento di una lega non dice niente, vale sempre: chi si ritira prende il malus del ritiro e non quello dei
   posti persi; chi arriva sta davanti a chi si ritira, e fra due ritirati nessuno sta davanti. */
(function (fuori) {
  'use strict';

  /* La lega con piu' regole pubbliche: 4 piloti e una scuderia, 400 crediti. gara e sprint sono due eventi, ognuno con la sua qualifica. */
  var MODELLO = {
    gara: { posti: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], ritiro: -15, squalifica: -25, guadagnato: 0.5, perso: -0.5, sopra: 2, sotto: -1, leader: 1, ultimo: -1,
            giro: 3, quali: [10, 8, 6, 5, 4, 3, 2, 1], q2: 1, q3: 1, ultimoQuali: -1, senzaTempo: -5 },
    sprint: { posti: [8, 7, 6, 5, 4, 3, 2, 1], ritiro: -5, squalifica: -15, guadagnato: 0, perso: 0, sopra: 1, sotto: -0.5, leader: 0.5, ultimo: -1,
              giro: 1, quali: [4, 3, 2, 1], q2: 0, q3: 0, ultimoQuali: 0, senzaTempo: 0 }
  };

  /* I punti della qualifica: posto 1..n, 0 = nessun tempo. In Q2 vanno in 15, in 16 con piu' di 20 macchine. */
  function qualifica(R, posto, n) {
    if (!posto) return R.senzaTempo;
    return (R.quali[posto - 1] || 0) + (posto <= 10 ? R.q3 : 0) + (posto <= (n > 20 ? 16 : 15) ? R.q2 : 0) + (posto === n ? R.ultimoQuali : 0);
  }

  /* p, un evento di gare_simulate.json: piloti, arrivo (a = primo, - = ritirato), griglie e quale (la griglia di ogni gara),
     qualifiche (i posti in qualifica, uno per griglia o uno per tutte; se manca la qualifica non conta).
     x: squadre {pilota: squadra}, leader del mondiale, giro (chi fa il giro veloce: probabilita' per posto d'arrivo, o {pilota: 1}),
     quali (facoltativo: per pilota la probabilita' di ogni posto in qualifica, piu' precisa delle poche griglie), squalificati.
     Per pilota: media, basso e alto (un weekend su dieci sta sotto, uno su dieci sopra) e gare, i punti gara per gara. */
  function punti(p, R, x) {
    var n = p.piloti.length, K = p.arrivo.length / n, gare = new Float32Array(K * n), media = new Array(n).fill(0), pos = new Array(n), i, k;
    var socio = p.piloti.map(function (d, i) { return p.piloti.findIndex(function (e, j) { return j !== i && x.squadre[e] === x.squadre[d]; }); });
    var leader = p.piloti.indexOf(x.leader), fuoriGara = x.squalificati || [];
    function davanti(a, b) { return pos[a] > 0 && (!pos[b] || pos[a] < pos[b]); }
    for (k = 0; k < K; k++) {
      var g = p.quale ? p.quale.charCodeAt(k) - 97 : 0, ultimo = 0;
      for (i = 0; i < n; i++) {
        pos[i] = Math.max(0, p.arrivo.charCodeAt(k * n + i) - 96);
        ultimo = Math.max(ultimo, pos[i]);
      }
      for (i = 0; i < n; i++) {
        var a = pos[i], salto = p.griglie[g][i] - a;
        var v = !a ? (fuoriGara.indexOf(p.piloti[i]) < 0 ? R.ritiro : R.squalifica)
          : (R.posti[a - 1] || 0) + (salto > 0 ? salto * R.guadagnato : -salto * R.perso) + (a === ultimo ? R.ultimo : 0);
        if (socio[i] >= 0) v += davanti(i, socio[i]) ? R.sopra : davanti(socio[i], i) ? R.sotto : 0;
        if (leader >= 0 && leader !== i && davanti(i, leader)) v += R.leader;
        v += R.giro * (x.giro[p.piloti[i]] || x.giro[a] || 0);
        media[i] += v / K;
        gare[k * n + i] = v + (p.qualifiche ? qualifica(R, p.qualifiche[p.qualifiche.length > 1 ? g : 0][i], n) : 0);
      }
    }
    var basso = [], alto = [];
    for (i = 0; i < n; i++) {
      var col = new Float32Array(K), somma = 0;
      for (k = 0; k < K; k++) { col[k] = gare[k * n + i]; somma += col[k]; }
      media[i] = x.quali ? x.quali[i].reduce(function (s, q, j) { return s + q * qualifica(R, j + 1, n); }, media[i]) : somma / K;
      col.sort();
      basso.push(col[Math.floor(0.1 * K)]); alto.push(col[Math.min(K - 1, Math.floor(0.9 * K))]);
    }
    return { media: media, basso: basso, alto: alto, gare: gare };
  }

  /* Le domande si' o no, contate sulle gare simulate: [vince chi parte primo, primo e secondo della stessa squadra, ritirati a gara]. */
  function domande(p, squadre) {
    var n = p.piloti.length, K = p.arrivo.length / n, pole = 0, doppia = 0, ritirati = 0;
    for (var k = 0; k < K; k++) {
      var riga = p.arrivo.substr(k * n, n), a = riga.indexOf('a'), b = riga.indexOf('b');
      if (p.griglie[p.quale ? p.quale.charCodeAt(k) - 97 : 0][a] === 1) pole++;
      if (b >= 0 && squadre[p.piloti[a]] === squadre[p.piloti[b]]) doppia++;
      ritirati += riga.split('-').length - 1;
    }
    return [pole / K, doppia / K, ritirati / K];
  }

  /* R: per pilota d (sigla), t (squadra) e v (punti attesi). La scuderia porta la somma dei suoi due piloti. */
  function scuderie(R) {
    var o = {};
    R.forEach(function (r) { o[r.t] = (o[r.t] || 0) + r.v; });
    return o;
  }

  /* Le tre squadre con piu' punti attesi fra tutte quelle che stanno nei crediti. L: piloti (quanti), scuderia e capitano (0 o 1),
     crediti, prezzi {sigla o squadra: crediti}, miei {sigla: 1}. Coi piloti gia' presi (miei) si sceglie fra quelli e i prezzi non
     contano; senza nemmeno un prezzo si prende chi porta piu' punti. Il capitano, che vale doppio, e' il pilota con piu' punti attesi. */
  function squadre(R, L) {
    var ordine = R.slice().sort(function (a, b) { return b.v - a.v; }), miei = ordine.filter(function (r) { return L.miei[r.d]; });
    var gratis = miei.length > 0 || !Object.keys(L.prezzi).length, casa = scuderie(R), out = [], scelti = [];
    var liberi = (miei.length ? miei : ordine).filter(function (r) { return gratis || L.prezzi[r.d] > 0; });
    var case_ = L.scuderia ? Object.keys(casa).filter(function (t) { return gratis || L.prezzi[t] > 0; }) : [null];
    function vai(i, costo, v) {
      if (scelti.length === L.piloti) {
        case_.forEach(function (t) {
          var c = costo + (t && !gratis ? L.prezzi[t] : 0);
          if (gratis || c <= L.crediti) out.push({ p: scelti.slice(), t: t, costo: c, v: v + (t ? casa[t] : 0) + (L.capitano ? Math.max(0, scelti[0].v) : 0) });
        });
        if (out.length > 5000) { out.sort(function (a, b) { return b.v - a.v; }); out.length = 3; }
        return;
      }
      for (var k = i; k < liberi.length; k++) {
        var p = gratis ? 0 : L.prezzi[liberi[k].d];
        if (!gratis && costo + p > L.crediti) continue;
        scelti.push(liberi[k]); vai(k + 1, costo + p, v + liberi[k].v); scelti.pop();
      }
    }
    vai(0, 0, 0);
    return out.sort(function (a, b) { return b.v - a.v; }).slice(0, 3);
  }

  fuori.FANTA = { MODELLO: MODELLO, punti: punti, qualifica: qualifica, domande: domande, scuderie: scuderie, squadre: squadre };
})(typeof module === 'object' && module.exports ? module.exports : window);
