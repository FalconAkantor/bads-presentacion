(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, E = window.Expositor, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, parado = quieto;
  document.querySelectorAll(".logo").forEach(function (p) { p.setAttribute("d", window.BADS_LOGO); });
  var limita = function (v) { return Math.max(0, Math.min(1, v)); }, sal = function (v) { v = limita(v); return 1 - Math.pow(1 - v, 4); };

  var barra = $(".barra"), alto = function () { barra.classList.toggle("baja", scrollY > 30); }; addEventListener("scroll", alto, { passive: true }); alto();

  /* Cada canvas se dibuja solo cuando se ve. */
  var lienzos = [];
  function lienzo(sel, pinta) {
    var c = $(sel), l = { c: c, ctx: c.getContext("2d"), pinta: pinta, visto: false, sucio: true, w: 0, h: 0, t: 0 };
    new ResizeObserver(function () { var r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; l.w = r.width; l.h = r.height; c.width = r.width * d; c.height = r.height * d; l.ctx.setTransform(d, 0, 0, d, 0, 0); l.sucio = true; }).observe(c);
    new IntersectionObserver(function (e) { l.visto = e[0].isIntersecting; }, { rootMargin: "80px" }).observe(c);
    lienzos.push(l); return l;
  }
  var antes = 0;
  function bucle(t) {
    var dt = Math.min(60, t - antes); antes = t;
    lienzos.forEach(function (l) { if (!l.visto || !l.w || (!l.sucio && parado && !l.vivo)) return; if (!parado || l.vivo) l.t += dt / 1000; l.ctx.clearRect(0, 0, l.w, l.h); l.sucio = l.pinta(l.ctx, l.w, l.h, l.t, l) === true; });
    requestAnimationFrame(bucle);
  }

  var hueco = { 6: 1, 8: 1, 12: 1, 19: 1 };
  lienzo("#c-portada", function (ctx, w, h, t) {
    var c = t % 11, lee = (c - 1) / 4, llega = function (n) { return hueco[n] ? sal((c - 5.6 - [6, 8, 12, 19].indexOf(n) * .3) / .9) * (1 - limita((c - 10.3) / .6)) : 1; };
    E.dibuja(ctx, w, h, { giro: quieto ? -.42 : Math.sin(t / 3.2 - .8) * .55, cabeceo: .13, tope: .55, lectura: 1, zona: { x: 14, y: h * .05, w: w - 28, h: h * .9 }, lee: quieto ? null : lee, estado: llega });
  });
  $(".parar").addEventListener("click", function () { parado = !parado; this.setAttribute("aria-pressed", parado); this.textContent = parado ? "Seguir movimiento" : "Parar movimiento"; });
  if (quieto) $(".parar").hidden = true;

  /* Lista que se va encendiendo y lectura de ejemplo */
  var li = [].slice.call(document.querySelectorAll("#lista li")), k = 0, mod = ["BD10 verde", "BD20 negro", "BD30 hueso", "BD40 oliva"], filas = [];
  function pasa() { li.forEach(function (x, i) { x.classList.toggle("on", i === k); }); filas.push(mod[k % 4].padEnd(12) + (3 + (k * 7) % 3) + " de 5"); if (filas.length > 5) filas.shift(); $("#lectura").textContent = filas.join("\n"); k = (k + 1) % li.length; }
  pasa(); setInterval(function () { if (!parado && !document.hidden) pasa(); }, 1300);

  /* Demostración: foto, lectura y reposición */
  var MOD = [["BD10 verde", 5], ["BD20 negro", 3], ["BD30 hueso", 4], ["BD40 oliva", 4]], fase = 0, t0 = 0, cuerpo = $("#demo-tabla tbody"), boton = $("#demo-boton"), guia = $("#demo-guia");
  function tabla(n, lleno) { cuerpo.textContent = ""; MOD.forEach(function (m, i) { var tr = document.createElement("tr"), v = i < n, hay = lleno ? 5 : m[1]; [m[0], v ? String(hay) : "…", v ? String(5 - hay) : "…"].forEach(function (x, j) { var td = document.createElement("td"); td.textContent = x; if (j === 2 && v && hay < 5) td.className = "falta"; tr.appendChild(td); }); cuerpo.appendChild(tr); }); }
  tabla(0);
  var demo = lienzo("#c-demo", function (ctx, w, h, t, l) {
    var s = (performance.now() - t0) / 1000, o = { giro: quieto ? -.3 : -.3 + Math.sin(t / 2.6) * .07, cabeceo: .1, tope: .38, lectura: 1, zona: { x: 14, y: 72, w: w - 28, h: h - 96 } };
    if (fase === 1) { o.giro *= 1 - sal(s / .6); o.lee = quieto ? 1.05 : (s - .5) / 2.6; } if (fase === 2) { o.giro = 0; o.lee = 1.05; } if (fase === 3 || fase === 4) o.giro *= sal(s / 1.4);
    o.estado = function (n) { return !hueco[n] ? 1 : fase < 3 ? 0 : quieto || fase === 4 ? 1 : sal((s - [6, 8, 12, 19].indexOf(n) * .28) / .9); };
    E.dibuja(ctx, w, h, o); return fase === 1 || fase === 3;
  });
  var espera = function (f, ms) { setTimeout(f, quieto ? 0 : ms); };
  boton.addEventListener("click", function () {
    t0 = performance.now(); demo.sucio = true;
    if (fase === 0) {
      fase = 1; demo.vivo = true; boton.disabled = true; boton.textContent = "Leyendo"; guia.textContent = "Mira cada caja: código, color y cuántas hay."; var f = $("#flash"), dispara = function () { f.classList.remove("on"); void f.offsetWidth; if (!quieto) f.classList.add("on"); }; dispara(); espera(dispara, 620);
      [1, 2, 3, 4].forEach(function (n) { espera(function () { tabla(n); }, 500 + n * 620); });
      espera(function () { fase = 2; demo.sucio = true; boton.disabled = false; boton.textContent = "Preparar la reposición"; guia.textContent = "Faltan 4: dos negras, una hueso y una oliva. Y tú no has contado nada."; boton.focus({ preventScroll: true }); }, 3350);
    } else if (fase === 2) {
      fase = 3; boton.disabled = true; boton.textContent = "Reponiendo"; espera(function () { fase = 4; demo.vivo = false; demo.sucio = true; tabla(4, true); boton.disabled = false; boton.textContent = "Otra vez"; guia.textContent = "Listo. Expositor completo otra vez."; boton.focus({ preventScroll: true }); }, 2100);
    } else { fase = 0; tabla(0); boton.textContent = "Hacer las dos fotos"; guia.textContent = "Este expositor tiene huecos. Pulsa y mira lo que tarda en encontrarlos."; }
  });

  /* Cámara: el expositor entero y el recuadro baja de la mitad de arriba a la de abajo */
  lienzo("#c-camara", function (ctx, w, h, t) {
    var c = t % 6, a = quieto ? 0 : sal((c - 2.2) / 1) * (1 - sal((c - 5.2) / .8)), alto = Math.min(h * .76, w * 1.32), z0 = (h * .84 - alto) / 2 + 6, m = 12, f = alto * .56, y0 = z0 + a * (alto - f), y1 = y0 + f;
    E.dibuja(ctx, w, h, { giro: 0, cabeceo: .06, tope: 0, zona: { x: 22, y: z0, w: w - 44, h: alto }, estado: function (n) { return hueco[n] ? 0 : 1; } });
    ctx.fillStyle = "rgba(28,30,26,.5)"; ctx.fillRect(0, 0, w, y0); ctx.fillRect(0, y1, w, h - y1); ctx.fillRect(0, y0, m, f); ctx.fillRect(w - m, y0, m, f);
    ctx.strokeStyle = E.HUESO; ctx.lineWidth = 4; [[m, y0, 1, 1], [w - m, y0, -1, 1], [m, y1, 1, -1], [w - m, y1, -1, -1]].forEach(function (e) { ctx.beginPath(); ctx.moveTo(e[0] + e[2] * 30, e[1]); ctx.lineTo(e[0], e[1]); ctx.lineTo(e[0], e[1] + e[3] * 30); ctx.stroke(); });
    ctx.font = "14px DM, monospace"; ctx.textAlign = "center"; ctx.fillStyle = E.HUESO; ctx.fillText(a < .5 ? "Foto 1 de 2: arriba" : "Foto 2 de 2: abajo", w / 2, h * .84 - 4);
  });
  lienzo("#c-lleno", function (ctx, w, h, t) { E.dibuja(ctx, w, h, { giro: Math.sin(t / 2.4) * .5, cabeceo: .13, tope: .5, zona: { x: 8, y: 14, w: w - 16, h: h - 22 }, panel: E.HUESO }); });
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { e[0].target.classList.add("ve"); o.disconnect(); } }, { threshold: .4 }).observe($(".chat"));

  /* Mapa de festivos: fechas reales de 2027 */
  var M = window.MAPA, dia = 1, cambio = 0, puntos = M.puntos;
  var mapa = lienzo("#c-mapa", function (ctx, w, h, t) {
    var x0 = -5.6, x1 = 7, y0 = -5.3, y1 = 4.5, s = Math.min(w / (x1 - x0), h / (y1 - y0)), ox = (w - s * (x1 - x0)) / 2, oy = (h - s * (y1 - y0)) / 2, X = function (x) { return ox + (x - x0) * s; }, Y = function (y) { return oy + (y1 - y) * s; };
    var g = Math.max(1.6, s * .036); ctx.fillStyle = "#b3b8a8"; for (var i = 0; i < puntos.length; i += 2) ctx.fillRect(X(puntos[i]) - g / 2, Y(puntos[i + 1]) - g / 2, g, g);
    ctx.beginPath(); M.costa.forEach(function (l) { for (var i = 0; i < l.length; i += 2) i ? ctx.lineTo(X(l[i] / 1000), Y(l[i + 1] / 1000)) : ctx.moveTo(X(l[0] / 1000), Y(l[1] / 1000)); }); ctx.strokeStyle = E.CARBON; ctx.lineWidth = Math.max(1.4, s * .022); ctx.lineJoin = "round"; ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(M.marco[0]), Y(M.marco[2])); ctx.lineTo(X(M.marco[0]), Y(M.marco[1])); ctx.lineTo(X(x1 - .2), Y(M.marco[1])); ctx.stroke();
    var u = quieto ? 9 : (performance.now() - cambio) / 1000; ctx.textBaseline = "middle"; var cajas = [];
    M.sitios.forEach(function (p, i) {
      var fiesta = p.f[dia], v = sal((u - i * .012) / .5), r = s * .12 * v, x = X(p.x), y = Y(p.y); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.42, 1, 0, 0);
      ctx.fillStyle = fiesta ? E.CARBON : E.LIMA; ctx.strokeStyle = E.CARBON; ctx.lineWidth = Math.max(1.2, s * .02); ctx.beginPath(); ctx.rect(-r * .75, -r, r * 1.5, r * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      if (!fiesta && !quieto) { var z = (t * .5 + i * .37) % 1; ctx.globalAlpha = (1 - z) * .5; ctx.beginPath(); ctx.arc(x, y, r + z * s * .3, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      if (fiesta && s > 42) { ctx.font = "500 " + Math.max(12, s * .2) + "px SG, Arial, sans-serif"; var an = ctx.measureText(p.n).width, tx = x + s * .2, ty = y; if (!cajas.some(function (b) { return tx < b[0] + b[2] && tx + an > b[0] && Math.abs(ty - b[1]) < s * .23; })) { cajas.push([tx, ty, an]); ctx.lineWidth = 5; ctx.strokeStyle = E.HUESO; ctx.strokeText(p.n, tx, ty); ctx.fillStyle = E.CARBON; ctx.fillText(p.n, tx, ty); } }
    });
    return u < 1.4;
  });
  function elige(i) {
    dia = i; cambio = performance.now(); mapa.sucio = true; [].forEach.call($("#dias").children, function (b, j) { b.setAttribute("aria-pressed", j === i); });
    var n = M.sitios.filter(function (p) { return p.f[i]; }).length, T = M.sitios.length;
    $("#mapa-res").textContent = n === 0 ? "Ese día no es fiesta en ninguna de estas " + T + " ciudades. Podemos escribir a todas." : n === T ? "Es fiesta en toda España. No escribimos a nadie." : "Es fiesta en " + n + " de estas " + T + " ciudades. Ahí esperamos, y al resto sí le escribimos.";
  }
  M.dias.forEach(function (d, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = d; b.addEventListener("click", function () { elige(i); }); $("#dias").appendChild(b); }); elige(1);

  /* Vídeo: vertical en el móvil, horizontal en lo demás */
  var v = $("video"), movil = matchMedia("(max-width:900px)");
  function pon() { var f = movil.matches ? "movil" : "pc"; if (v.dataset.f === f || !v.paused) return; v.dataset.f = f; v.poster = "video/portada-" + f + ".jpg?v=4"; v.src = "video/bads-" + f + ".mp4?v=4"; } pon(); movil.addEventListener("change", pon);
  if (window.AJUSTES && AJUSTES.contacto) { $("#contacto").href = AJUSTES.contacto; $("#contacto").hidden = false; }
  document.fonts.ready.then(function () { lienzos.forEach(function (l) { l.sucio = true; }); }); requestAnimationFrame(bucle);
})();
