/* monARC – Funkbox-Porträt aus einem KI-Bild (SVG, kein WebGL nötig).
   Entschieden 17.12.2026 (Nutzer): Modus 'ebenen' oder 'holo' mit { emotions: false },
   also nur Mundbewegung (Kinnplatte fährt herab, Sprechlicht). Gefühle (Brauen, Visier,
   Haltung) und die Modi 'vektor' und 'signal' sind verworfen und stehen nur noch zum Vergleich hier.
   Bildkoordinaten (BROW_*, SLOT, JAW, SEAMS) gelten für monarc.png (725 × 990).
   API: MonarcPortraits.mount(host, mode, {frame:'bust'|'face', img, emotions}) →
        {setEmotion(id), setTalking(bool), say(ms), dispose()} */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  // Gefühle: Leuchtfarbe, Visierband (Dicke, Mitte, Enden, Schärfe), Brauen [dyL, rotL, dyR, rotR], Haltung
  var EMO = {
    neutral:     { col: '#8fe3f5', g: 1.0,  th: 9,  mid: 6,  eL: 0,  eR: 0,  v: 0, tk0: 1,   tk1: 1,   brow: [0, 0, 0, 0],     tilt: 0,  nod: 0,   turn: 0 },
    freude:      { col: '#e6fbff', g: 1.35, th: 12, mid: 13, eL: -4, eR: -5, v: 0, tk0: 1,   tk1: 1,   brow: [-7, 0, -7, 0],    tilt: -2, nod: -6,  turn: 0 },
    wut:         { col: '#ff5a5a', g: 1.2,  th: 5,  mid: 14, eL: -6, eR: -7, v: 1, tk0: 1,   tk1: 1,   brow: [6, 8, 6, -8],     tilt: 2,  nod: 9,   turn: -4 },
    trauer:      { col: '#5b7bd8', g: .55,  th: 6,  mid: -3, eL: 6,  eR: 8,  v: 0, tk0: 1,   tk1: 1,   brow: [2, -7, 2, 7],     tilt: 4,  nod: 14,  turn: 0 },
    ueberrascht: { col: '#ffffff', g: 1.45, th: 17, mid: 5,  eL: -2, eR: -2, v: 0, tk0: 1,   tk1: 1,   brow: [-13, 0, -13, 0],  tilt: -3, nod: -10, turn: 0 },
    skeptisch:   { col: '#b39ddb', g: .9,   th: 9,  mid: 6,  eL: 4,  eR: -3, v: 0, tk0: .4,  tk1: 1.15, brow: [6, 4, -10, -3],  tilt: -4, nod: 0,   turn: 8 }
  };
  var KEYS = ['g', 'th', 'mid', 'eL', 'eR', 'v', 'tk0', 'tk1', 'tilt', 'nod', 'turn'];

  // Rig-Formen in Bildkoordinaten (Referenz 725 × 990)
  var BROW_L = [[106, 316], [184, 349], [194, 389], [124, 387], [98, 371]];
  var BROW_R = [[260, 349], [386, 308], [399, 316], [427, 379], [250, 387]];
  var SLOT = [[127, 389], [413, 381], [419, 400], [396, 425], [355, 444], [265, 459], [191, 456], [139, 431], [126, 405]];
  var JAW = [[184, 606], [323, 607], [353, 652], [332, 686], [312, 728], [210, 714], [196, 666]];
  var SEAMS = [[[172, 884], [206, 906]], [[368, 885], [462, 867]]];

  function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
  function ctr(a) { var x = 0, y = 0; a.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / a.length, y / a.length]; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function rgb(a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; }

  // Visierband als Fläche: Bezier durch die Mitte, bei v=1 spitzes V; Enden verjüngt
  function glowPath(p, blink, scale) {
    var L = [140, 407 + p.eL], M = [262, 414 + p.mid], R = [388, 397 + p.eR];
    var C = [2 * M[0] - (L[0] + R[0]) / 2, 2 * M[1] - (L[1] + R[1]) / 2];
    var N = 28, top = [], bot = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N, u = 1 - t;
      var bx = u * u * L[0] + 2 * u * t * C[0] + t * t * R[0];
      var by = u * u * L[1] + 2 * u * t * C[1] + t * t * R[1];
      var vx = t < .5 ? L[0] + (M[0] - L[0]) * t * 2 : M[0] + (R[0] - M[0]) * (t - .5) * 2;
      var vy = t < .5 ? L[1] + (M[1] - L[1]) * t * 2 : M[1] + (R[1] - M[1]) * (t - .5) * 2;
      var x = bx + (vx - bx) * p.v, y = by + (vy - by) * p.v;
      var h = p.th * (scale || 1) * (.3 + .7 * Math.pow(Math.sin(Math.PI * t), .35)) * (p.tk0 * u + p.tk1 * t) * blink;
      h = Math.max(h, .8);
      top.push([x, y - h / 2]); bot.unshift([x, y + h / 2]);
    }
    return 'M' + top.concat(bot).map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z';
  }

  // ---------- Nachgezeichnetes Vektor-Porträt (gleiche Koordinaten wie die Referenz) ----------
  var LI = '#b9c8dc', MD = '#8799b6', DK = '#5d6e8c', DP = '#2c3653', INK = '#1a2232', HI = '#d6e0ee';
  var VEC = [
    // Körper
    [DK, [[0, 800], [100, 752], [205, 706], [225, 720], [470, 690], [530, 662], [590, 680], [645, 760], [725, 796], [725, 990], [0, 990]]],
    [DP, [[212, 720], [300, 726], [452, 700], [482, 800], [462, 884], [300, 906], [240, 884], [214, 800]]],
    [DK, [[272, 748], [352, 740], [356, 762], [276, 770]]],
    [DK, [[276, 782], [350, 776], [353, 798], [279, 805]]],
    [DK, [[279, 816], [348, 811], [350, 832], [282, 838]]],
    [DK, [[282, 850], [345, 846], [346, 866], [285, 871]]],
    [DK, [[470, 690], [530, 662], [588, 680], [604, 732], [502, 764]]],
    [MD, [[0, 822], [96, 782], [176, 800], [152, 872], [64, 872], [28, 990], [0, 990]]],
    [LI, [[62, 912], [148, 878], [214, 902], [252, 990], [48, 990]]],
    [MD, [[214, 902], [298, 884], [300, 990], [252, 990]]],
    [MD, [[298, 884], [452, 852], [560, 880], [592, 990], [300, 990]]],
    [LI, [[340, 900], [452, 872], [540, 892], [556, 948], [360, 960]]],
    [LI, [[488, 752], [562, 718], [656, 744], [725, 800], [725, 852], [642, 842], [602, 882], [520, 862], [470, 802]]],
    [MD, [[602, 882], [642, 842], [725, 852], [725, 990], [618, 990]]],
    // Hinterkopf, Hals hinter dem Kiefer
    [DK, [[438, 250], [600, 200], [606, 222], [600, 300], [592, 400], [572, 470], [532, 540], [482, 600], [452, 622], [420, 560]]],
    [DK, [[418, 556], [502, 560], [532, 664], [470, 700], [328, 722]]],
    // Kopf
    [MD, [[118, 320], [125, 215], [160, 175], [215, 125], [300, 75], [500, 52], [508, 72], [470, 100], [560, 93], [612, 117], [560, 175], [470, 215], [445, 250], [440, 330], [490, 385], [470, 470], [410, 560], [330, 610], [300, 720], [210, 720], [200, 660], [185, 610], [150, 520], [125, 460], [102, 370]]],
    [LI, [[218, 122], [300, 75], [500, 52], [506, 72], [402, 98], [332, 106], [300, 182], [272, 286], [186, 286], [186, 186]]],
    [DK, [[272, 286], [300, 182], [332, 106], [402, 98], [352, 142], [304, 206]]],
    [MD, [[186, 186], [218, 122], [262, 128], [236, 180]]],
    [HI, [[300, 182], [332, 106], [356, 104], [318, 178], [290, 262], [272, 286]]],
    [LI, [[376, 218], [410, 150], [470, 100], [560, 93], [612, 117], [560, 175], [470, 215], [424, 252], [402, 292]]],
    [DK, [[402, 292], [424, 252], [470, 215], [445, 250], [440, 330]]],
    [MD, [[125, 215], [160, 175], [186, 186], [186, 286], [118, 320]]],
    [DK, [[440, 330], [445, 250], [520, 214], [562, 236], [562, 330], [500, 350], [490, 385]]],
    // Stirn, Schläfen
    [MD, [[186, 286], [272, 286], [302, 300], [262, 348], [196, 336]]],
    [LI, [[386, 308], [440, 330], [490, 385], [427, 379]]],
    // Ohrscheibe und Antennen
    [DK, [[548, 352], [590, 370], [606, 420], [590, 470], [548, 482], [512, 452], [506, 400], [520, 366]]],
    [MD, [[548, 374], [576, 386], [586, 420], [576, 452], [548, 462], [526, 444], [522, 404], [532, 382]]],
    [DP, [[548, 398], [562, 404], [566, 420], [560, 436], [548, 440], [538, 432], [536, 410]]],
    [LI, [[580, 352], [640, 212], [654, 222], [600, 362]]],
    [LI, [[598, 388], [638, 320], [650, 330], [610, 398]]],
    [DK, [[544, 380], [576, 372], [586, 440], [556, 450]]],
    // Brauenplatten
    [LI, BROW_L], [LI, BROW_R],
    // Visierschlitz
    [DP, SLOT],
    // Wangen, Nase, Lippe
    [LI, [[120, 430], [190, 456], [202, 476], [186, 522], [150, 520], [124, 460]]],
    [LI, [[265, 460], [396, 425], [450, 470], [410, 560], [330, 610], [300, 600], [280, 540]]],
    [MD, [[300, 600], [330, 610], [410, 560], [450, 470], [470, 470], [420, 560], [340, 620]]],
    [DP, [[420, 472], [456, 482], [446, 562], [402, 600]]],
    [MD, [[204, 458], [236, 456], [246, 532], [204, 542]]],
    [DK, [[236, 456], [266, 460], [282, 540], [246, 552]]],
    [DK, [[196, 542], [246, 552], [282, 540], [272, 556], [206, 556]]],
    [MD, [[186, 524], [206, 556], [272, 556], [318, 600], [200, 594]]],
    [DP, [[186, 607], [202, 587], [290, 587], [322, 608], [287, 622], [210, 632]]],
    // Kinn und Kieferband
    [LI, [[196, 636], [320, 616], [350, 652], [330, 686], [310, 726], [212, 712], [200, 680]]],
    [MD, [[212, 676], [328, 672], [310, 726], [212, 712]]],
    [MD, [[320, 616], [410, 562], [456, 522], [470, 560], [420, 640], [310, 726], [330, 686], [350, 652]]],
    [HI, [[336, 630], [412, 574], [452, 534], [458, 548], [418, 590], [344, 646]]]
  ];
  var VEC_LINES = [
    // Mund-Lamellen, Kennzeichnung, Zierlinien
    [[204, 597], [296, 596]], [[200, 607], [306, 607]], [[206, 617], [292, 616]]
  ];

  function vectorArt() {
    var s = '';
    VEC.forEach(function (v) { s += '<polygon points="' + pts(v[1]) + '" fill="' + v[0] + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>'; });
    VEC_LINES.forEach(function (l) { s += '<line x1="' + l[0][0] + '" y1="' + l[0][1] + '" x2="' + l[1][0] + '" y2="' + l[1][1] + '" stroke="' + DK + '" stroke-width="4" stroke-linecap="round"/>'; });
    s += '<text x="0" y="0" transform="translate(462,346) rotate(-28)" font-family="Chakra Petch, sans-serif" font-weight="600" font-size="22" letter-spacing="1" fill="' + LI + '">MONARC-01</text>';
    s += '<g transform="translate(484,722) rotate(-24)"><rect width="46" height="22" fill="' + INK + '"/>';
    for (var i = 0; i < 4; i++) s += '<polygon points="' + (4 + i * 11) + ',22 ' + (12 + i * 11) + ',0 ' + (17 + i * 11) + ',0 ' + (9 + i * 11) + ',22" fill="#e8b923"/>';
    s += '</g>';
    // Kolben
    s += '<line x1="250" y1="752" x2="262" y2="880" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><line x1="250" y1="752" x2="262" y2="880" stroke="' + DK + '" stroke-width="15" stroke-linecap="round"/><line x1="247" y1="760" x2="257" y2="872" stroke="' + MD + '" stroke-width="4"/>';
    s += '<line x1="440" y1="728" x2="378" y2="880" stroke="' + INK + '" stroke-width="24" stroke-linecap="round"/><line x1="440" y1="728" x2="378" y2="880" stroke="' + DK + '" stroke-width="17" stroke-linecap="round"/><line x1="436" y1="736" x2="378" y2="872" stroke="' + MD + '" stroke-width="4"/>';
    return s;
  }

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function mount(host, mode, opts) {
    opts = opts || {};
    var id = 'mp' + (++uid), frame = opts.frame || 'bust';
    // emotions:false → nur Sprechen (Kinn + Sprechlicht), Bild bleibt sonst unverändert
    var emoOn = opts.emotions !== false;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var signal = mode === 'signal', holo = mode === 'holo';
    var vb = signal ? (frame === 'face' ? '0 0 400 400' : '-36 0 472 405.6')
      : (frame === 'face' ? '70 175 560 560' : '-110 40 945 812');
    var svg = el('svg', { viewBox: vb, width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' });
    svg.style.display = 'block';
    host.appendChild(svg);
    var defs = el('defs', {}, svg);
    defs.innerHTML =
      '<filter id="' + id + 'b" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="' + id + 'h" color-interpolation-filters="sRGB"><feColorMatrix id="' + id + 'hm" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"/></filter>' +
      '<pattern id="' + id + 's" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="#000" opacity=".35"/></pattern>' +
      '<radialGradient id="' + id + 'r" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="#1d3a66"/><stop offset="1" stop-color="#0b1222"/></radialGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22304f"/><stop offset=".55" stop-color="#121a2e"/><stop offset="1" stop-color="#2a3a5c"/></linearGradient>' +
      '<clipPath id="' + id + 'cj" clipPathUnits="userSpaceOnUse"><polygon points="' + pts(JAW) + '"/></clipPath>' +
      '<clipPath id="' + id + 'cl" clipPathUnits="userSpaceOnUse"><polygon points="' + pts(BROW_L) + '"/></clipPath>' +
      '<clipPath id="' + id + 'cr" clipPathUnits="userSpaceOnUse"><polygon points="' + pts(BROW_R) + '"/></clipPath>' +
      '<clipPath id="' + id + 'cg" clipPathUnits="userSpaceOnUse"><rect id="' + id + 'cgr" x="-200" y="0" width="1200" height="30"/></clipPath>';

    var R = { cur: {}, tgt: EMO.neutral, col: hex(EMO.neutral.col), brow: [0, 0, 0, 0], talk: false, until: 0, tv: 0, tt: 0, next: 0, blinkAt: 0, blinkT: -1, t0: performance.now(), last: performance.now() };
    KEYS.forEach(function (k) { R.cur[k] = EMO.neutral[k]; });
    var E = {};

    if (signal) {
      el('rect', { x: -60, y: -20, width: 520, height: 460, fill: 'url(#' + id + 'r)' }, svg);
      E.ring = el('circle', { cx: 200, cy: 200, r: 168, fill: 'none', stroke: '#8fe3f5', 'stroke-width': 3, 'stroke-dasharray': '22 10 4 10', opacity: .55 }, svg);
      E.ring2 = el('circle', { cx: 200, cy: 200, r: 150, fill: 'none', stroke: '#8fe3f5', 'stroke-width': 1.5, 'stroke-dasharray': '2 6', opacity: .45 }, svg);
      var lab = el('text', { x: 200, y: 88, 'text-anchor': 'middle', 'font-family': 'Chakra Petch, sans-serif', 'font-weight': 600, 'font-size': 13, 'letter-spacing': 3, fill: '#8fe3f5', opacity: .8 }, svg);
      lab.textContent = 'MONARC-01';
      E.sig = el('g', {}, svg);
      E.browL = el('line', { 'stroke-width': 6, 'stroke-linecap': 'round' }, E.sig);
      E.browR = el('line', { 'stroke-width': 6, 'stroke-linecap': 'round' }, E.sig);
      var vg = el('g', { transform: 'translate(200,170) scale(1.05) translate(-264,-407)' }, E.sig);
      E.bloom = el('path', { filter: 'url(#' + id + 'b)' }, vg);
      E.glow = el('path', {}, vg);
      E.wave = el('polyline', { fill: 'none', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      E.waveB = el('polyline', { fill: 'none', 'stroke-width': 10, opacity: .35, filter: 'url(#' + id + 'b)' }, svg);
      E.scan = el('rect', { x: -60, y: -20, width: 520, height: 460, fill: 'url(#' + id + 's)', opacity: .5 }, svg);
    } else {
      var art = el('g', { id: id + 'a' }, defs);
      if (mode === 'vektor') art.innerHTML = vectorArt();
      else el('image', { href: opts.img || '/_blob/47656cad1ada4f5e1453f31713657348', x: 0, y: 0, width: 725, height: 990 }, art);
      if (holo) {
        el('rect', { x: -200, y: 0, width: 1200, height: 1000, fill: 'url(#' + id + 'r)' }, svg);
        var cone = el('polygon', { points: '-40,1000 765,1000 560,860 160,860', fill: '#8fe3f5', opacity: .08 }, svg);
        E.cone = cone;
        el('ellipse', { cx: 362, cy: 905, rx: 300, ry: 26, fill: 'none', stroke: '#8fe3f5', 'stroke-width': 3, opacity: .5 }, svg);
      }
      var stage = el('g', { id: id + 'st' }, svg);
      E.root = el('g', {}, stage);
      var bust = el('g', { id: id + 'bu' }, E.root);
      el('use', { href: '#' + id + 'a' }, bust);
      if (emoOn) {
      // Visier neu: Schlitz abdecken, Band zeichnen
      el('polygon', { points: pts(SLOT), fill: 'url(#' + id + 'v)', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, bust);
      E.bloom = el('path', { filter: 'url(#' + id + 'b)' }, bust);
      E.glow = el('path', {}, bust);
      // Brauen: Original verdecken, ausgeschnittene Platten bewegen
      el('polygon', { points: pts(BROW_L), fill: DP }, bust);
      el('polygon', { points: pts(BROW_R), fill: DP }, bust);
      E.bL = el('g', {}, bust); el('use', { href: '#' + id + 'a', 'clip-path': 'url(#' + id + 'cl)' }, E.bL);
      E.bR = el('g', {}, bust); el('use', { href: '#' + id + 'a', 'clip-path': 'url(#' + id + 'cr)' }, E.bR);
      }
      // Kinn: Mundhöhle, Sprechlicht, ausgeschnittenes Kinn darüber
      el('polygon', { points: pts(JAW), fill: '#0d1322' }, bust);
      E.mouth = el('line', { x1: 206, y1: 611, x2: 308, y2: 611, 'stroke-width': 4, 'stroke-linecap': 'round' }, bust);
      E.mouthB = el('line', { x1: 206, y1: 612, x2: 308, y2: 612, 'stroke-width': 14, filter: 'url(#' + id + 'b)' }, bust);
      E.jaw = el('g', {}, bust); el('use', { href: '#' + id + 'a', 'clip-path': 'url(#' + id + 'cj)' }, E.jaw);
      // Leuchtfugen, Ohrring
      if (emoOn) E.seams = SEAMS.map(function (s) { return el('line', { x1: s[0][0], y1: s[0][1], x2: s[1][0], y2: s[1][1], 'stroke-width': 7, 'stroke-linecap': 'round' }, bust); });
      if (emoOn) E.ear = el('circle', { cx: 550, cy: 420, r: 24, fill: 'none', 'stroke-width': 4 }, bust);
      if (holo) {
        stage.setAttribute('filter', 'url(#' + id + 'h)');
        stage.setAttribute('opacity', '.92');
        E.ghost = el('use', { href: '#' + id + 'bu', 'clip-path': 'url(#' + id + 'cg)', opacity: 0 }, E.root);
        E.scan = el('rect', { x: -200, y: 0, width: 1200, height: 1000, fill: 'url(#' + id + 's)', opacity: .55 }, svg);
        E.sweep = el('rect', { x: -200, y: 0, width: 1200, height: 40, fill: '#8fe3f5', opacity: .08 }, svg);
      }
    }

    function frameFn(now) {
      var dt = Math.min(.05, (now - R.last) / 1000); R.last = now;
      var t = (now - R.t0) / 1000, k = reduced ? 1 : Math.min(1, dt * 7);
      KEYS.forEach(function (key) { R.cur[key] += (R.tgt[key] - R.cur[key]) * k; });
      for (var i = 0; i < 4; i++) R.brow[i] += (R.tgt.brow[i] - R.brow[i]) * k;
      var tc = hex(R.tgt.col); for (i = 0; i < 3; i++) R.col[i] += (tc[i] - R.col[i]) * k;
      var col = rgb(R.col), p = R.cur;
      // Sprechen: Silben-Hüllkurve
      var talking = R.talk || now < R.until;
      if (talking && !reduced) {
        if (now > R.next) { R.tt = Math.random() < .14 ? 0 : .3 + Math.random() * .7; R.next = now + 70 + Math.random() * 90; }
      } else R.tt = talking ? .35 : 0;
      R.tv += (R.tt - R.tv) * Math.min(1, dt * 22);
      // Blinzeln
      var blink = 1;
      if (!reduced) {
        if (!R.blinkAt) R.blinkAt = now + 1500 + Math.random() * 3000;
        if (now > R.blinkAt) { var bp = (now - R.blinkAt) / 150; if (bp >= 1) R.blinkAt = now + 2200 + Math.random() * 3200; else blink = 1 - Math.sin(Math.PI * bp) * .92; }
      }
      var breath = reduced ? 0 : Math.sin(t * 1.6);
      var pulse = 1 + R.tv * .25 + (reduced ? 0 : Math.sin(t * 2.3) * .05);

      if (signal) {
        E.glow.setAttribute('d', glowPath(p, blink, 2.1)); E.glow.setAttribute('fill', col);
        E.bloom.setAttribute('d', glowPath(p, blink, 3.2)); E.bloom.setAttribute('fill', col); E.bloom.setAttribute('opacity', Math.min(1, .55 * p.g * pulse));
        var b = R.brow;
        // Brauen-Striche: Mitte, Höhe, Winkel
        function bl(line, cx, dy, rot) {
          var a = rot * Math.PI / 180, hx = Math.cos(a) * 42, hy = Math.sin(a) * 42, cy = 128 + dy * 1.1;
          line.setAttribute('x1', cx - hx); line.setAttribute('y1', cy - hy); line.setAttribute('x2', cx + hx); line.setAttribute('y2', cy + hy); line.setAttribute('stroke', col);
        }
        bl(E.browL, 140, b[0], b[1]); bl(E.browR, 262, b[2], b[3]);
        E.sig.setAttribute('transform', 'translate(' + (p.turn * .6) + ',' + (p.nod * .5 + breath * 1.5) + ') rotate(' + p.tilt + ',200,200)');
        var pp = [], n = 48;
        for (i = 0; i <= n; i++) {
          var x = 90 + i * (220 / n), env = Math.sin(Math.PI * i / n);
          var a = R.tv * 34 * env * (.55 + .45 * Math.sin(i * 1.7 + t * 23) * Math.sin(i * .6 - t * 11)) + (reduced ? 0 : Math.sin(i * .5 + t * 3) * 2.2 * env);
          pp.push(x.toFixed(1) + ',' + (292 + a).toFixed(1));
        }
        E.wave.setAttribute('points', pp.join(' ')); E.wave.setAttribute('stroke', col);
        E.waveB.setAttribute('points', pp.join(' ')); E.waveB.setAttribute('stroke', col);
        E.ring.setAttribute('stroke', col); E.ring2.setAttribute('stroke', col);
        E.ring.setAttribute('transform', 'rotate(' + (reduced ? 0 : t * 8) + ',200,200)');
        E.ring2.setAttribute('transform', 'rotate(' + (reduced ? 0 : -t * 5) + ',200,200)');
      } else {
        if (emoOn) {
        E.glow.setAttribute('d', glowPath(p, blink)); E.glow.setAttribute('fill', col);
        E.bloom.setAttribute('d', glowPath(p, blink, 1.8)); E.bloom.setAttribute('fill', col); E.bloom.setAttribute('opacity', Math.min(1, .75 * p.g * pulse));
        var bL = ctr(BROW_L), bR = ctr(BROW_R), br = R.brow;
        E.bL.setAttribute('transform', 'translate(0,' + br[0].toFixed(2) + ') rotate(' + br[1].toFixed(2) + ',' + bL[0] + ',' + bL[1] + ')');
        E.bR.setAttribute('transform', 'translate(0,' + br[2].toFixed(2) + ') rotate(' + br[3].toFixed(2) + ',' + bR[0] + ',' + bR[1] + ')');
        }
        var jd = R.tv * 11 + (p.mid < 0 ? 1 : 0);
        E.jaw.setAttribute('transform', 'translate(' + (-jd * .12).toFixed(2) + ',' + jd.toFixed(2) + ')');
        E.mouth.setAttribute('stroke', col); E.mouth.setAttribute('opacity', Math.min(1, R.tv * 1.6));
        E.mouthB.setAttribute('stroke', col); E.mouthB.setAttribute('opacity', Math.min(.9, R.tv * 1.2));
        if (emoOn) E.seams.forEach(function (s) { s.setAttribute('stroke', col); s.setAttribute('opacity', (.55 + .35 * p.g * pulse).toFixed(2)); });
        if (emoOn) E.ear.setAttribute('stroke', col); if (emoOn) E.ear.setAttribute('opacity', (.25 + R.tv * .75).toFixed(2));
        E.root.setAttribute('transform', 'translate(' + p.turn.toFixed(2) + ',' + (p.nod + breath * 2).toFixed(2) + ') rotate(' + p.tilt.toFixed(2) + ',330,780)');
        if (holo) {
          var c = R.col.map(function (v) { return v / 255; });
          // Helligkeit → Tönung in der Gefühlsfarbe, aufgehellt
          var m = [0, 1, 2].map(function (j) { var cc = .35 + c[j] * .9; return (.3 * cc).toFixed(3) + ' ' + (.59 * cc).toFixed(3) + ' ' + (.11 * cc).toFixed(3) + ' 0 ' + (c[j] * .08).toFixed(3); });
          var fl = reduced ? 1 : (.86 + Math.random() * .08 + (Math.random() < .02 ? -.3 : 0));
          svg.querySelector('#' + id + 'hm').setAttribute('values', m.join(' ') + ' 0 0 0 ' + (.88 * fl).toFixed(3) + ' 0');
          if (!reduced && (R.tv > .55 && Math.random() < .18 || Math.random() < .01)) {
            svg.querySelector('#' + id + 'cgr').setAttribute('y', 120 + Math.random() * 760);
            svg.querySelector('#' + id + 'cgr').setAttribute('height', 8 + Math.random() * 34);
            E.ghost.setAttribute('transform', 'translate(' + ((Math.random() - .5) * 36).toFixed(1) + ',0)'); E.ghost.setAttribute('opacity', .9);
          } else E.ghost.setAttribute('opacity', 0);
          E.sweep.setAttribute('y', reduced ? -100 : ((t * 160) % 1200) - 100);
          E.sweep.setAttribute('fill', col); E.cone.setAttribute('fill', col);
        }
      }
      if (!dead && !reduced) raf = requestAnimationFrame(frameFn);
    }
    var dead = false, raf = requestAnimationFrame(frameFn);
    function kick() { if (reduced && !dead) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frameFn); } }
    return {
      setEmotion: function (e) { if (!emoOn) return; R.tgt = EMO[e] || EMO.neutral; kick(); },
      setTalking: function (v) { R.talk = !!v; kick(); },
      say: function (ms) { R.until = performance.now() + ms; kick(); },
      dispose: function () { dead = true; cancelAnimationFrame(raf); if (svg.parentNode) svg.parentNode.removeChild(svg); }
    };
  }

  window.MonarcPortraits = { mount: mount, emotions: Object.keys(EMO) };
})();
