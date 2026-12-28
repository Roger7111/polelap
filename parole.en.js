/* parole.en.js: scritto da sito_en.py partendo da parole.js. Non si modifica a mano. */
'use strict';
(function () {
  var VOCI = [
    ['Median', 'medians?', 'The middle value: half are above it, half are below. The median team is the one in the middle. One odd case, such as a twenty-second pit stop, moves the average but not the median.'],
    ['95% interval', '(?:9[59]% )?intervals?|margin of error', 'Every estimate has a margin. Repeat the test a hundred times, and 95 times the true value is in here. The wider it is, the less we know. If it includes zero, the difference may be chance.'],
    ['kW, kilowatt', 'kW', 'Power: how hard the car pushes at one instant. One kW is 1.34 horsepower. In 2026 the electric motor reaches 350 kW, about 470 horsepower.'],
    ['MJ, megajoule', 'MJ', 'Energy: how much the car pushes in total. One MJ keeps the electric motor at full power for almost three seconds.'],
    ['Safety car', '(?:[Vv]irtual )?[Ss]afety cars?|VSC', 'The official car that comes out after an incident and holds the field in line: the gaps disappear. Under the virtual safety car (VSC) everyone slows down where they are, and the gaps remain.'],
    ['Neutralisation', '[Nn]eutralisations?', 'Safety car, virtual safety car or red flag: the race slows down or stops for everyone.'],
    ['Undercut', '[Uu]ndercuts?', 'To stop before the car ahead. On new tyres you are faster, and when that car stops it comes out behind you.'],
    ['Degradation', '[Dd]egradation', 'How much lap time a tyre loses as it gets older.'],
    ['Compound', '[Cc]ompounds?', 'The type of tyre: soft, medium or hard. The soft has more grip but usually lasts less. For rain there are the intermediate and the full wet.'],
    ['Pit lane', '[Pp]it lane', 'The lane in front of the garages. It has a low speed limit: that is why a stop costs twenty seconds or more, although the tyre change takes two or three.'],
    ['Clean air, dirty air', '(?:[Cc]lean|[Dd]irty) air', 'Clean air: nobody close ahead. Dirty air: the air disturbed by the car ahead. In corners it takes grip away.'],
    ['Slipstream', '[Ss]lipstream', 'Behind another car there is less air resistance: you go faster on the straight.'],
    ['Straight Mode', 'Straight Mode', 'In 2026 the wings flatten on the straights to cut drag. Cars can use it only in the zones set by the FIA.'],
    ['Overtake', 'Overtake', 'In 2026 a driver who starts the lap less than one second behind the car ahead can use more battery to try to pass.'],
    ['Power unit', '[Pp]ower units?', 'The complete engine: the petrol part, the turbo, the electric motor, the battery and the control electronics.'],
    ['MGU-K', 'MGU-K', 'The electric motor. It charges the battery under braking and pushes the car out of the corners.'],
    ['ERS', 'ERS', 'The system that recovers energy under braking and gives it back on the straights: electric motor and battery.'],
    ['Speed trap', '[Ss]peed trap', 'The point on the straight where the speed is officially measured.'],
    ['Race pace', '[Rr]ace pace', 'The lap time that a car holds in the race, lap after lap. It matters more than one fast lap.'],
    ['Stint', '[Ss]tints?', 'The laps between one stop and the next, on the same tyres.'],
    ['Sector', '[Ss]ectors?', 'Every track is split into three parts, and each part is timed separately.'],
    ['Q1, Q2, Q3', 'Q[123]', 'The three parts of qualifying. Everyone runs in Q1. The slowest drop out, and in Q3 the top ten fight for pole.'],
    ['Straights', 'Straights', 'The fast part of the straight: full throttle above 230 km/h.'],
    ['Lift and coast', '[Ll]ift and coast', 'The driver releases the throttle before the normal braking point. It costs little time and saves energy.'],
    ['80% range', '80% range', 'The positions where the driver finishes eight times out of ten in the simulated races. If it is wide, the race is uncertain.'],
    ['Simulations', '[Ss]imulations?|simulated races?', 'The computer runs the same race thousands of times, each time with some chance in it: failures, safety cars, good or bad days. Then we count.'],
    ['Frozen prediction', '[Ff]rozen', 'Saved on GitHub before the session, with the date. After that, nobody can change it without leaving a trace.'],
    ['SHA-256 fingerprint', 'SHA-256', 'A code calculated from the contents of the file. If even one comma changes, the code changes.'],
    ['Brier', 'Brier', 'The average error of a probability. Zero is perfect. If you say 90% and you are wrong, you pay much more than if you say 55%.'],
    ['Correlation', '[Cc]orrelations?', 'How similar two rankings are. 1: identical. 0: no link. Below zero: one goes the opposite way to the other.']
  ];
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
          if (visti[k] && (visti[k].isConnected || pezzi.contains(visti[k]))) continue;
          var b = visti[k] = document.createElement('button');
          b.type = 'button'; b.className = 'voce'; b.dataset.voce = k; b.textContent = parola; b.setAttribute('aria-label', parola + ': what it means');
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
    guida: function (righe, es) {
      return '<details class="guida"><summary>How to read it</summary><ul>' + righe.filter(Boolean).map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' + (es ? '<p><b>For example.</b> ' + es + '</p>' : '') + '</details>';
    }
  };
})();
