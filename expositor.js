/* Expositor de gafas en 3D dibujado en un canvas. Lo usan la web y el vídeo. Función pura: mismo dibujo para los mismos datos. */
(function () {
  "use strict";
  var LIMA = "#acd13f", CARBON = "#1c1e1a", HUESO = "#eff0e8", GRIS = "#b9bdb4";
  var FILAS = 4, COLS = 5, AN = 2.7, AL = 3.5, FO = .5, HX = AN / COLS, HY = .745;
  var lente = []; for (var i = 0; i < 20; i++) { var a = i / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); lente.push([Math.sign(c) * Math.pow(Math.abs(c), .62), Math.sign(s) * Math.pow(Math.abs(s), .72)]); }
  var CRISTAL = [LIMA, CARBON, HUESO, "#7d8f45"];
  function dibuja(ctx, w, h, o) {
    o = o || {};
    var yaw = o.giro || 0, cab = o.cabeceo === undefined ? .1 : o.cabeceo, zoom = o.zoom || 1, esc = Math.min(w / 3.9, h / 5.1) * zoom, cx = w * (o.cx || .5), cy = h * (o.cy || .5), D = 9;
    var sy = Math.sin(yaw), cyw = Math.cos(yaw), sp = Math.sin(cab), cp = Math.cos(cab), linea = Math.max(1.2, esc * .017), fondo = o.fondo || GRIS;
    function P(x, y, z) { var X = x * cyw + z * sy, Z = -x * sy + z * cyw, Y = y * cp - Z * sp; Z = y * sp + Z * cp; var k = D / (D - Z) * esc; return [cx + X * k, cy - Y * k]; }
    /* o.zona = {x, y, w, h}: el expositor entero cabe siempre ahí, gire lo que gire hasta o.tope */
    if (o.zona) {
      var ex = AN / 2 + .1, sue = -AL / 2 - .5, le = o.lectura ? .27 : 0, lim = [1e9, -1e9, 1e9, -1e9], tp = o.tope || 0; esc = 1; cx = cy = 0;
      for (var g0 = -3; g0 <= 3; g0++) { sy = Math.sin(tp * g0 / 3); cyw = Math.cos(tp * g0 / 3); [[ex, AL / 2 + .62, -.34], [ex, AL / 2 + .62, .16], [ex + le, AL / 2, .4], [ex + le, -AL / 2, .4], [ex * .8, sue, .62], [ex * .8, sue, -.5], [ex + .35, sue, -.7], [ex + .4, sue, 1]].forEach(function (p) { [-1, 1].forEach(function (k) { var q = P(p[0] * k, p[1], p[2]); lim[0] = Math.min(lim[0], q[0]); lim[1] = Math.max(lim[1], q[0]); lim[2] = Math.min(lim[2], q[1]); lim[3] = Math.max(lim[3], q[1]); }); }); }
      sy = Math.sin(yaw); cyw = Math.cos(yaw); esc = Math.min((o.zona.w - 8) / (lim[1] - lim[0]), (o.zona.h - 8) / (lim[3] - lim[2])) * zoom; linea = Math.max(1.2, esc * .017);
      cx = o.zona.x + o.zona.w / 2 - esc * (lim[0] + lim[1]) / 2; cy = o.zona.y + o.zona.h / 2 - esc * (lim[2] + lim[3]) / 2;
    }
    function cara(pts, relleno, borde, g) { ctx.beginPath(); pts.forEach(function (p, i) { var q = P(p[0], p[1], p[2]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); if (relleno) { ctx.fillStyle = relleno; ctx.fill(); } if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = g || linea; ctx.stroke(); } }
    function caja(x0, x1, y0, y1, z0, z1, f, l, t) {
      if (yaw < 0) cara([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], l, CARBON); else cara([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], l, CARBON);
      cara(cab > 0 ? [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] : [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], t, CARBON);
      cara([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], f, CARBON);
    }
    function gafas(x, y, z, color, a, hueco) {
      ctx.globalAlpha = a; ctx.lineJoin = "round"; var r = HX * .172, ry = r * .8, sep = r * 1.2;
      if (!hueco) [-1, 1].forEach(function (k) { var A = P(x + k * (sep + r), y + ry * .4, z), B = P(x + k * (sep + r * .95), y + ry * .3, z - .3); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.strokeStyle = CARBON; ctx.lineWidth = linea * 1.5; ctx.stroke(); });
      [-1, 1].forEach(function (k) { if (hueco) ctx.setLineDash([linea * 2.6, linea * 2.6]); cara(lente.map(function (p) { return [x + k * sep + p[0] * r, y + p[1] * ry, z]; }), hueco ? null : color, hueco ? "rgba(28,30,26,.5)" : CARBON, hueco ? linea : linea * 1.9); ctx.setLineDash([]); });
      if (!hueco) { var a1 = P(x - sep + r, y + ry * .35, z), a2 = P(x + sep - r, y + ry * .35, z), m = P(x, y + ry * .75, z); ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.quadraticCurveTo(m[0], m[1], a2[0], a2[1]); ctx.lineWidth = linea * 1.9; ctx.strokeStyle = CARBON; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    /* sombra, pie, fondo y cabecera */
    var X = AN / 2 + .1, B = -AL / 2;
    ctx.globalAlpha = .16; cara([[-X - .35, B - .5, -.7], [X + .35, B - .5, -.7], [X + .4, B - .5, 1], [-X - .1, B - .5, 1]], CARBON); ctx.globalAlpha = 1;
    caja(-X * .8, X * .8, B - .5, B - .36, -.5, .62, CARBON, CARBON, "#3b3f36"); caja(-.35, .35, B - .36, B, -.3, .05, "#3b3f36", CARBON, CARBON);
    caja(-X, X, B, AL / 2, -.34, -.12, o.panel || HUESO, CARBON, HUESO);
    for (var f = 0; f < FILAS; f++) {
      var y = AL / 2 - .66 - f * HY * 1.06;
      if (cab <= 0) caja(-X, X, y - .34, y - .28, -.12, .3, CARBON, CARBON, "#d8dace");
      else { cara([[-X, y - .28, -.12], [X, y - .28, -.12], [X, y - .28, .3], [-X, y - .28, .3]], "#d8dace", CARBON); }
      for (var c = 0; c < COLS; c++) {
        var n = f * COLS + c, x = (c - (COLS - 1) / 2) * HX, st = o.estado ? o.estado(n, f, c) : 1, v = typeof st === "number" ? st : 1;
        if (v < 1) gafas(x, y, .12, null, 1 - v * .7, true);
        if (v > 0) gafas(x, y + (1 - v) * (o.sube || 0), .12 + (1 - v) * (o.entra === undefined ? 1.6 : o.entra), CRISTAL[f % 4], Math.min(1, v * 1.6));
      }
      if (cab > 0) cara([[-X, y - .36, .3], [X, y - .36, .3], [X, y - .28, .3], [-X, y - .28, .3]], CARBON, CARBON);
    }
    caja(-X, X, AL / 2, AL / 2 + .62, -.34, .16, LIMA, CARBON, "#c9e27a");
    if (window.BADS_LOGO) { /* logo sobre la cabecera, siguiendo la perspectiva */
      var p0 = P(-.62, AL / 2 + .52, .17), p1 = P(.62, AL / 2 + .52, .17), p2 = P(-.62, AL / 2 + .1, .17); ctx.save(); ctx.transform((p1[0] - p0[0]) / 103, (p1[1] - p0[1]) / 103, (p2[0] - p0[0]) / 34, (p2[1] - p0[1]) / 34, p0[0], p0[1]); ctx.translate(-2, -2); ctx.fillStyle = CARBON; ctx.fill(new Path2D(window.BADS_LOGO), "evenodd"); ctx.restore();
    }
    /* lectura: línea que baja y marcos en lo ya leído */
    if (o.lee !== undefined && o.lee !== null && o.lee > 0 && o.lee < 1.12) {
      var ly = AL / 2 - .3 - o.lee * (FILAS * HY * 1.06 + .15);
      for (f = 0; f < FILAS; f++) { y = AL / 2 - .66 - f * HY * 1.06; if (ly < y) for (c = 0; c < COLS; c++) { x = (c - (COLS - 1) / 2) * HX; var hay = (o.estado ? o.estado(f * COLS + c, f, c) : 1) > .5, q = .235, t = .17; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var A = P(x + e[0] * q, y + e[1] * (t - .09), .34), M = P(x + e[0] * q, y + e[1] * t, .34), Z = P(x + e[0] * (q - .09), y + e[1] * t, .34); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(M[0], M[1]); ctx.lineTo(Z[0], Z[1]); ctx.strokeStyle = hay ? CARBON : "#d5372b"; ctx.lineWidth = linea * 1.7; ctx.stroke(); }); } }
      if (o.lee < 1) { cara([[-X - .25, ly + .34, .4], [X + .25, ly + .34, .4], [X + .25, ly, .4], [-X - .25, ly, .4]], "rgba(172,209,63,.38)"); cara([[-X - .25, ly + .03, .4], [X + .25, ly + .03, .4], [X + .25, ly - .03, .4], [-X - .25, ly - .03, .4]], LIMA, CARBON); }
    }
  }
  window.Expositor = { dibuja: dibuja, FILAS: FILAS, COLS: COLS, LIMA: LIMA, CARBON: CARBON, HUESO: HUESO, GRIS: GRIS };
})();
