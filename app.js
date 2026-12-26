/* Lo único que hay que tocar cuando cambien los datos. Lo que esté vacío no se enseña. */
const CONTACTO = { correo: "andressebas006@gmail.com", whatsapp: "525515043526", telefono: "+52 55 1504 3526", instagram: "", facebook: "https://www.facebook.com/profile.php?id=61597845278051", tiktok: "https://www.tiktok.com/@quesevea7", youtube: "https://www.youtube.com/@queseveaestudio" };

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement, quieto = matchMedia("(prefers-reduced-motion: reduce)");
const EN = raiz.lang === "en", di = (es, en) => (EN ? en : es);      // en/index.html la hace idioma.py; aquí van los textos que escribe el programa
const guarda = { lee: (k) => { try { return sessionStorage[k]; } catch { } }, pon: (k, v) => { try { sessionStorage[k] = v; } catch { } }, quita: (k) => { try { delete sessionStorage[k]; } catch { } } };

/* de dónde llegó: los enlaces de cada red llevan ?de=ig, ?de=yt…  y se dice en el mensaje, para saber qué red trae clientes */
const REDES = { ig: "Instagram", yt: "YouTube", fb: "Facebook", tt: "TikTok", li: "LinkedIn", ch: "CiberHub", g: "Google", tarjeta: di("su tarjeta", "your card") }, deRed = new URLSearchParams(location.search).get("de"); if (Object.hasOwn(REDES, deRed ?? "")) guarda.pon("de", deRed);
const desde = () => { const r = REDES[guarda.lee("de")]; return r ? `\n\n${di("Los encontré en", "I found you on")} ${r}.` : ""; };

/* ---------- el color: una sola forma que se transforma al bajar ---------- */
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R,O;uniform float T,K,X,Y,W,H,Ra,Hard,Depth,Reed,Ref,Max,A;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float sd(vec2 q,vec2 b,float r){r=min(r,min(b.x,b.y));vec2 d=abs(q)-b+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
vec3 ramp(float v){vec3 c=mix(vec3(.01,.09,.045),vec3(.02,.23,.10),smoothstep(0.,.22,v));
c=mix(c,vec3(.12,.07,.04),smoothstep(.20,.38,v));c=mix(c,vec3(.55,.03,.08),smoothstep(.34,.56,v));
c=mix(c,vec3(.89,.12,.17),smoothstep(.56,.80,v));return mix(c,vec3(1.,.44,.27),smoothstep(.84,1.08,v));}
void main(){
vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*K-vec2(X,Y),q0=q,b=vec2(W,H);
float cx=q.x/Reed,id=floor(cx),f=fract(cx);
float dy=sin(id*1.9+T*1.1)*70.+(h1(id+3.)-.5)*60.;
vec2 g=q;g.x=(id+.5)*Reed+(f-.5)*Reed*mix(1.,.35,Ref)+(f-.5)*Ref*Reed*.9;g.y+=Ref*(dy+(f-.5)*36.);
vec2 n0=g+vec2(540.,900.),wob;float v=0.,aS=0.,dh=0.,vin=0.,hu=(1.-Hard)*(1.-Hard)*300.,aH=1.;
// el borde primero: lo que queda fuera no se calcula
if(Hard>0.){dh=sd(q0,b,Ra);aH=smoothstep(1.4+hu*.25,-1.4-hu*.25,dh-hu);if(Hard>=.08&&aH<=0.){gl_FragColor=vec4(0.);return;}}
if(Hard<1.){wob=vec2(ns(n0*.0028+T*.35),ns(n0*.0028+9.-T*.3))-.5;float soft=clamp(.42-sd(g+wob*150.,b,Ra)/Depth,0.,1.);
if(soft<=0.&&Hard<=0.){gl_FragColor=vec4(0.);return;}
v=soft*(.86+.5*(ns(n0*.0032+vec2(T*.4,-T*.25))-.35));aS=smoothstep(0.,.30,soft);}
if(Hard>0.){vin=clamp(.62+.75*(ns(n0*.0036+vec2(T*.45,T*.2))-.5)+.25*sin(n0.x*.004+T)-.25*smoothstep(-90.,0.,dh),.12,1.02);
vin=mix(.86,.40+.62*vin,smoothstep(16.,60.,min(W,H)));}
v=min(mix(v,vin,Hard),Max);float a=mix(aS,1.,Hard*Hard*Hard)*mix(1.,aH,smoothstep(0.,.08,Hard));
vec3 c=ramp(clamp(v,0.,1.05));c+=Ref*.05*(f-.5);
// grano fino, pegado a la forma: no parpadea ni se arrastra al bajar
vec2 gp=floor(gl_FragCoord.xy)-O+4096.;float gr=(gn(gp)+gn(gp+511.)-1.)*Ref;c+=gr*.085;a+=gr*.16*a*(1.-a)*4.;a=clamp(a,0.,1.)*A;gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`;

/* cómo se pone la forma en cada parada: sx, sy = medio ancho y alto respecto al elemento */
const FORMAS = {
  nube:    { max: 1.05, sx: 1.02, sy: .44, r: 900, hard: 0, depth: 560, reed: 150, ref: 1 },
  marco:   { max: 1.05, sx: .5, sy: .5, mas: 34, abajo: 0, r: 70, hard: 1, depth: 480, reed: 176, ref: 1 },
  // max: el color no llega al naranja, para que el texto blanco siempre se lea
  final:   { max: .78, sx: .56, sy: .27, r: 900, hard: 0, depth: 600, reed: 150, ref: 1 },
};
const inout = (x) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), corta = (x) => Math.min(1, Math.max(0, x));

let ligero = false;            // equipo justo: sin grano en el papel y sin desenfoque en el vidrio
const aligera = (si) => { ligero = si; raiz.classList.toggle("ligero", si); };
(function color() {
  const lienzo = $("#color"), gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return raiz.classList.add("sincolor");
  const u = {};
  const arma = () => {
    const pr = gl.createProgram();
    for (const [tipo, txt] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { raiz.classList.add("sincolor"); return false; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.SCISSOR_TEST);
    "R O T K X Y W H Ra Hard Depth Reed Ref Max A".split(" ").forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
    return true;
  };
  if (!arma()) return;

  /* El lienzo vive dentro de la página, no fijo en la pantalla: al bajar lo mueve el navegador junto con el contenido,
     así que nunca va un cuadro atrasado. Sobra un poco arriba y abajo (SOBRA) para los bajones rápidos. */
  const SOBRA = .22, dpr = Math.min(devicePixelRatio || 1, 1.5);
  // nitidez y cada cuántos ms se mueve el color en reposo; se baja de nivel solo si el equipo no alcanza
  const NIVELES = [[dpr, 32], [Math.min(dpr, 1), 32], [.66, 50], [.5, Infinity]];
  const info = gl.getExtension("WEBGL_debug_renderer_info"), tarjeta = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  let nivel = /swiftshader|llvmpipe|software|basic render/i.test(tarjeta) ? 3 : 0; aligera(nivel > 1);
  let paradas = [], borde = 20, radio = 7, escala = 1, k = 1, alto = 1, sobra = 0, ancho = 0, reloj = 5, yVisto = -1, cima = -1e9;

  const mide = () => {            // dónde está cada forma; barato, se puede llamar cuando sea
    ancho = lienzo.clientWidth; const H = lienzo.clientHeight; alto = H / (1 + 2 * SOBRA); sobra = alto * SOBRA; const chico = ancho < 900;
    k = chico ? 1080 / Math.max(ancho, 360) * .86 : 1.7; radio = chico ? 4 : 7; escala = NIVELES[nivel][0];
    const b = $(".barra"); borde = chico ? 10 : Math.max(20, b.getBoundingClientRect().left + parseFloat(getComputedStyle(b).paddingLeft) * .45);
    paradas = $$("[data-forma]").map((e) => { const r = e.getBoundingClientRect(), f = FORMAS[e.dataset.forma], m = f.mas ? (chico ? 14 : f.mas) : 0;
      return { ...f, x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width * f.sx + m, h: r.height * f.sy + m }; });
    cima = -1e9;
    // rehacer el lienzo es caro: solo si de verdad cambió de tamaño
    const w = Math.round(ancho * escala), h = Math.round(H * escala);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h); }
    pinta();
  };
  const estado = (y0) => {
    const ojo = y0 + alto * .5; let a = paradas[0], b = a, q = 0;
    for (let i = 0; i < paradas.length - 1; i++) {
      // empieza cuando la parada de arriba ya casi salió y termina cuando la de abajo está entrando
      const A = paradas[i], B = paradas[i + 1], a0 = A.y + A.h + alto * .44, b0 = B.y - B.h - alto * .3, medio = (a0 + b0) / 2, largo = Math.max(260, b0 - a0) / 2, sale = medio - largo, entra = medio + largo;
      const z = corta((ojo - sale) / (entra - sale));
      if (z > 0) { a = A; b = B; q = z; }
    }
    // en medio del viaje es un punto que baja por el margen, sin cruzar el texto
    const va = corta(Math.min(q, 1 - q) / .12), e = inout(corta((q - .12) / .76)), s = va * va * (3 - 2 * va), n = (c) => a[c] + (b[c] - a[c]) * e, punto = 1 - s;
    return { x: n("x") + (borde - n("x")) * s, y: (n("y") - y0) * punto + alto * (.2 + .6 * q) * s, w: n("w") * punto + radio * s, h: n("h") * punto + radio * s, r: n("r"), hard: Math.max(n("hard"), Math.min(1, s * 1.6)), depth: n("depth"), reed: n("reed"), max: Math.max(n("max"), s * 1.05), ref: n("ref") * punto, a: 1 - .88 * Math.sin(Math.PI * s) }; // al crecer o encogerse se aclara, para no tapar lo que se lee
  };
  const pinta = () => {
    if (gl.isContextLost() || !paradas.length) return;
    const y0 = scrollY, g = estado(y0), s = (n, x) => gl.uniform1f(u[n], x);
    // recolocar el lienzo obliga al navegador a rehacer cuentas: solo cuando ya se gastó la mitad de lo que sobra
    if (Math.abs(y0 - sobra - cima) > sobra * .55) { cima = Math.round((y0 - sobra) * dpr) / dpr; lienzo.style.transform = `translate3d(0,${cima}px,0)`; }
    g.y += y0 - cima; yVisto = y0;
    // solo se dibuja el rectángulo donde hay color
    const hu = (1 - g.hard) ** 2 * 375 + 4, [ex, ey] = g.hard >= .08 ? [hu, hu] : [g.depth * .42 + 75 + g.reed, g.depth * .42 + 195], W = lienzo.width, H = lienzo.height;
    const x1 = Math.max(0, Math.floor((g.x - g.w - ex / k) * escala)), x2 = Math.min(W, Math.ceil((g.x + g.w + ex / k) * escala)), y1 = Math.max(0, Math.floor((g.y - g.h - ey / k) * escala)), y2 = Math.min(H, Math.ceil((g.y + g.h + ey / k) * escala));
    gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (x2 <= x1 || y2 <= y1) return;
    gl.scissor(x1, H - y2, x2 - x1, y2 - y1);
    gl.uniform2f(u.R, W, H); gl.uniform2f(u.O, Math.round(g.x * escala), Math.round(H - g.y * escala)); s("K", k / escala); s("T", reloj); s("X", g.x * k); s("Y", g.y * k); s("W", g.w * k); s("H", g.h * k);
    s("Ra", g.r); s("Hard", g.hard); s("Depth", g.depth); s("Reed", g.reed); s("Ref", g.ref); s("Max", g.max); s("A", g.a); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let antes = 0, dibujo = 0, media = 16, cuenta = 0, mediaVieja = 0, fijo = nivel === 3;
  // si va lento de forma sostenida (un tirón suelto no cuenta), menos nitidez en el fondo; nunca en el texto
  const vigila = (dt) => {
    if (fijo || dt > 400) return;
    media += (Math.min(dt, 50) - media) * .06; if (++cuenta < 45) return;
    if (mediaVieja && media > mediaVieja * .9) { nivel = 0; fijo = true; aligera(false); return mide(); }     // bajar no sirvió: el límite no era el fondo
    if (media > 24 && nivel < 3) { mediaVieja = media; nivel++; aligera(nivel > 1); cuenta = 0; media = 16; mide(); } else if (media < 20) mediaVieja = 0;
  };
  const cuadro = (ms) => {
    if (quieto.matches) return; requestAnimationFrame(cuadro);
    const dt = ms - antes; antes = ms; vigila(dt);
    const mueve = scrollY !== yVisto, espera = mueve ? (nivel === 3 ? 80 : 12) : NIVELES[nivel][1] - 3;
    if (ms - dibujo < espera) return;
    if (NIVELES[nivel][1] < 1e3) reloj += Math.min(ms - dibujo, 100) / 1000 * .55;
    dibujo = ms; pinta();
  };
  const arranca = () => { mide(); if (!quieto.matches) requestAnimationFrame((t) => { antes = dibujo = t; requestAnimationFrame(cuadro); }); };
  lienzo.addEventListener("webglcontextlost", (e) => e.preventDefault());
  lienzo.addEventListener("webglcontextrestored", () => { if (arma()) { lienzo.width = 0; mide(); } });
  const ro = new ResizeObserver(mide); ro.observe(document.body); ro.observe(lienzo); document.fonts?.ready.then(mide);
  addEventListener("scroll", () => quieto.matches && requestAnimationFrame(pinta), { passive: true });
  quieto.addEventListener("change", arranca); arranca();
})();

/* ---------- el teléfono: cada pregunta cambia el video; solo corre el que se ve ---------- */
const casa = $(".telefono"), demos = $$("video", casa), dudas = $$(".preguntas button"), cine = $("#cine"), vCine = $("video", cine); let cual = 0, enCasa = false;
const anda = (v) => { if (enCasa && !quieto.matches && !cine.open) v.play().catch(() => {}); };
const contesta = (i) => {
  cual = i; const v = demos[i]; dudas.forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  const listo = () => { if (v !== demos[cual]) return; demos.forEach((o) => { o.classList.toggle("va", o === v); if (o !== v) o.pause(); }); if (v.currentTime) v.currentTime = 0; anda(v); };
  if (v.readyState > 1) return listo();
  v.addEventListener("loadeddata", listo, { once: true }); v.preload = "auto"; if (v.networkState === 0 || v.networkState === 3) v.load();
};
dudas.forEach((b, i) => b.addEventListener("click", () => contesta(i)));
new IntersectionObserver(([e]) => { enCasa = e.isIntersecting; enCasa ? anda(demos[cual]) : demos[cual].pause(); }, { threshold: .25 }).observe(casa);
$("[data-ver]").addEventListener("click", () => { const v = demos[cual]; v.pause(); vCine.poster = v.poster; vCine.src = v.dataset.largo; cine.showModal(); vCine.play().catch(() => {}); });
const cierra = () => cine.close();
$(".cerrar", cine).addEventListener("click", cierra); cine.addEventListener("click", (e) => e.target === cine && cierra());
cine.addEventListener("close", () => { vCine.pause(); anda(demos[cual]); });

/* ---------- el stickman mira a donde vas y parpadea; la hoja trae 5x3 miradas y un parpadeo ---------- */
(() => {
  const asoma = $(".asoma"), ojos = $("i", asoma); let mira = "50% 33.333%", cierto = false, pide = 0, x = 0, y = 0;
  const pon = (p) => { if (ojos.dataset.p !== p) { ojos.dataset.p = p; ojos.style.backgroundPosition = p; } };
  const paso = (v, a, b) => (v < -b ? 0 : v < -a ? 1 : v <= a ? 2 : v <= b ? 3 : 4);
  const sigue = () => {
    pide = 0; const r = asoma.getBoundingClientRect(), dx = (x - r.left - r.width * .48) / innerWidth, dy = (y - r.top - r.height * .5) / innerHeight;
    mira = `${paso(dx, .05, .22) * 25}% ${(dy < -.12 ? 0 : dy < .16 ? 1 : 2) * 33.3333}%`; pon(mira);
  };
  const oye = (e) => { x = e.clientX; y = e.clientY; if (cierto && !pide) pide = requestAnimationFrame(sigue); };
  addEventListener("pointermove", oye, { passive: true }); addEventListener("pointerdown", oye, { passive: true });
  const parpadea = () => { if (cierto && !quieto.matches && !document.hidden) { pon("0% 100%"); setTimeout(() => pon(mira), 130); } setTimeout(parpadea, 2600 + Math.random() * 3400); };
  setTimeout(parpadea, 2200); new IntersectionObserver(([e]) => (cierto = e.isIntersecting)).observe(asoma);
})();

/* ---------- las capas del video: a la izquierda huesos, en la franja volumen, a la derecha el final ---------- */
(() => {
  const c = $(".compara"), r = $("input", c), huesos = $(".huesos", c), volumen = $(".volumen", c), raya = $(".raya", c), F = 15;   // media franja, en % del ancho
  const pon = () => { const v = +r.value, x = -F + (100 + 2 * F) * v / 100; huesos.style.clipPath = `inset(0 ${Math.min(100, 100 - x + F)}% 0 0)`; volumen.style.clipPath = `inset(0 ${Math.max(0, 100 - x - F)}% 0 0)`; raya.style.transform = `translateX(${v - 50}%)`; };
  r.addEventListener("input", pon); pon();   // al volver atrás el navegador recuerda dónde se quedó
})();

/* ---------- el stickman que se mueve: su programa se baja al acercarse ---------- */
(() => {
  const mesa = $(".mesa"), hace = $$("[data-haz]", mesa), viste = $$("[data-viste]", mesa), ver = $("[data-huesos]", mesa); let cola = [], T = null;
  const pide = (f) => (T ? f(T) : cola.push(f));
  hace.forEach((b) => b.addEventListener("click", () => pide((t) => t.haz(b.dataset.haz))));
  viste.forEach((b) => b.addEventListener("click", () => { viste.forEach((o) => o.setAttribute("aria-pressed", o === b)); pide((t) => t.viste(b.dataset.viste)); }));
  ver.addEventListener("click", () => { const v = ver.getAttribute("aria-pressed") !== "true"; ver.setAttribute("aria-pressed", v); mesa.classList.toggle("abierto", v); pide((t) => t.huesos(v)); });
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const s = document.createElement("script"); s.src = (EN ? "../" : "") + "titere.js"; s.onload = () => { T = window.titere($("canvas", mesa)); cola.forEach((f) => f(T)); cola = []; }; document.head.append(s); }, { rootMargin: "700px 0px" }).observe(mesa);
})();

/* ---------- tipos de video: los cuatro se bajan antes de llegar, para que cambien al instante ---------- */
const tabs = $$("#videos [role=tab]"), caja = $("#pieza"), piezas = $$("video", caja); let act = 0, tocado = false, visto = false, vueltas = 0;
const corre = (v) => { if (quieto.matches) { if (v.duration) v.currentTime = Math.max(0, v.duration - .1); } else if (visto) v.play().catch(() => {}); };
const ensena = (v) => { piezas.forEach((o) => { o.classList.toggle("va", o === v); if (o !== v) o.pause(); }); corre(v); };
const muestra = (i, foco) => {
  act = (i + tabs.length) % tabs.length; const t = tabs[act], v = piezas[act];
  tabs.forEach((o, j) => { o.setAttribute("aria-selected", j === act); o.tabIndex = j === act ? 0 : -1; });
  if (foco) t.focus(); caja.setAttribute("aria-labelledby", t.id); $("#detalle").textContent = t.dataset.texto;
  const lista = v.readyState > 1; if (v.currentTime) v.currentTime = 0;   // se mira antes: al regresar al inicio el navegador la da por no lista un instante
  if (lista) return ensena(v);
  v.preload = "auto"; v.addEventListener("canplay", () => v === piezas[act] && ensena(v), { once: true });
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => { tocado = true; muestra(i); });
  t.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tocado = true; muestra(act + d, true); } });
});
// recorre las cuatro una vez y se queda quieta en cuanto alguien elige
piezas.forEach((v) => v.addEventListener("ended", () => setTimeout(() => { if (!tocado && visto && v === piezas[act] && ++vueltas < 5) muestra(act + 1); }, 1500)));
new IntersectionObserver(([e]) => { visto = e.isIntersecting; const v = piezas[act]; if (!visto) v.pause(); else if (!v.ended) corre(v); }, { threshold: .5 }).observe(caja);
const cerca = (e, haz) => new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); haz(); } }, { rootMargin: "900px 0px" }).observe(e);
const calma = window.requestIdleCallback ? (haz) => requestIdleCallback(haz, { timeout: 1500 }) : (haz) => setTimeout(haz, 120);
// de uno en uno y en los ratos libres, para que bajar la página no dé tirones
const baja = (i) => { const v = piezas[i]; if (!v) return; const sigue = () => calma(() => baja(i + 1)); if (v.readyState > 1) return sigue(); v.addEventListener("loadeddata", sigue, { once: true }); v.preload = "auto"; };
cerca(caja, () => calma(() => baja(0)));

/* ---------- la tienda abre y cierra ---------- */
const llave = $("#interruptor"), escena = $(".escena"), turno = $("#turno"), abre = (si) => { turno.classList.toggle("es-abierta", si); llave.setAttribute("aria-checked", si); const [a, b] = $$("img", escena); a.setAttribute("aria-hidden", si); b.setAttribute("aria-hidden", !si); };
llave.addEventListener("click", () => abre(!turno.classList.contains("es-abierta")));
cerca(escena, () => $$("img", escena).forEach((m) => calma(() => { m.loading = "eager"; m.decode().catch(() => {}); })));

/* ---------- el elenco ---------- */
const gente = $$(".elenco button"), dicho = $(".dicho");
const habla = (b) => { gente.forEach((o) => o.setAttribute("aria-pressed", o === b)); dicho.textContent = di("«", "“") + b.dataset.texto + di("»", "”"); };
gente.forEach((b) => b.addEventListener("click", () => habla(b))); habla(gente[0]);

/* ---------- proyectos ---------- */
const fichas = $$(".fichas article"), nombres = $$(".cuales button");
cerca($(".fichas"), () => $$(".fichas img").forEach((m) => calma(() => { m.loading = "eager"; m.decode().catch(() => {}); })));
nombres.forEach((b, i) => b.addEventListener("click", () => { nombres.forEach((o, j) => o.setAttribute("aria-pressed", j === i)); fichas.forEach((f, j) => f.classList.toggle("va", j === i)); }));

/* ---------- CiberHub: el reproductor de YouTube se carga solo al tocar un video, para no pesar antes ---------- */
const corto = $("#corto"), marco = document.createElement("iframe");
marco.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture"; marco.referrerPolicy = "strict-origin-when-cross-origin";
$$(".canal li a").forEach((a) => a.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;      // quien quiere otra pestaña, la abre
  e.preventDefault(); marco.title = $("b", a).textContent;
  marco.src = `https://www.youtube-nocookie.com/embed/${a.href.split("/").pop()}?autoplay=1&playsinline=1&rel=0`; corto.prepend(marco); corto.showModal();
}));
$(".cerrar", corto).addEventListener("click", () => corto.close()); corto.addEventListener("click", (e) => e.target === corto && corto.close());
corto.addEventListener("close", () => corto.replaceChildren($(".cerrar", corto)));   // quita el reproductor: se calla al cerrar

/* ---------- moneda: en Nicaragua se abre en dólares ---------- */
const moneda = (m) => { $$("[data-mxn]").forEach((e) => (e.textContent = e.dataset[m])); $$("[data-moneda]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.moneda === m)); };
$$("[data-moneda]").forEach((b) => b.addEventListener("click", () => moneda(b.dataset.moneda)));
const zona = Intl.DateTimeFormat().resolvedOptions().timeZone; moneda(EN || /Managua/.test(zona) ? "usd" : "mxn");

/* ---------- cambiar de idioma sin perder el lugar ---------- */
const partes = () => $$("main>section");
$(".idioma").addEventListener("click", () => { const i = partes().findLastIndex?.((s) => s.getBoundingClientRect().top <= 120) ?? -1; if (i >= 0) { const r = partes()[i].getBoundingClientRect(); guarda.pon("lugar", `${i} ${(120 - r.top) / r.height}`); } });
const lugar = guarda.lee("lugar");
if (lugar) { guarda.quita("lugar"); const [i, q] = lugar.split(" ").map(Number), r = partes()[i].getBoundingClientRect(); scrollTo({ top: r.top + scrollY + r.height * q - 120, behavior: "instant" }); }

/* ---------- contacto ---------- */
const forma = $("#forma"), aviso = $("#aviso");
$$("[data-elige]").forEach((a) => a.addEventListener("click", () => (forma.que.value = a.dataset.elige)));
if (CONTACTO.whatsapp) { $("button", forma).textContent = di("Escribir por WhatsApp", "Message us on WhatsApp"); aviso.textContent = di("Se abre WhatsApp con el mensaje escrito; solo le das enviar.", "WhatsApp opens with your message written; just press send."); }
forma.addEventListener("submit", (e) => {
  e.preventDefault();
  const faltan = [forma.nombre, forma.negocio].filter((c) => { const mal = !c.value.trim(); c.setAttribute("aria-invalid", mal); return mal; });
  aviso.classList.toggle("mal", faltan.length > 0);
  if (faltan.length) { aviso.textContent = faltan.length > 1 ? di("Escribe tu nombre y el de tu negocio.", "Enter your name and your business name.") : faltan[0].name === "nombre" ? di("Escribe tu nombre.", "Enter your name.") : di("Escribe el nombre de tu negocio.", "Enter your business name."); return faltan[0].focus(); }
  const txt = `${di("Hola, soy", "Hi, I’m")} ${forma.nombre.value.trim()}${di(", de", " from")} ${forma.negocio.value.trim()}.\n\n${di("Me interesa", "I’m interested in")}: ${forma.que.value}.\n\n${forma.texto.value.trim()}`.trim() + desde();
  const destino = CONTACTO.whatsapp ? `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(txt)}` : `mailto:${CONTACTO.correo}?subject=${encodeURIComponent(`${forma.que.value} ${di("para", "for")} ${forma.negocio.value.trim()}`)}&body=${encodeURIComponent(txt)}`;
  Object.assign(document.createElement("a"), { href: destino, target: CONTACTO.whatsapp ? "_blank" : "", rel: "noopener" }).click();
  aviso.textContent = CONTACTO.whatsapp ? `${di("Si no se abrió WhatsApp, escríbenos al", "If WhatsApp didn’t open, message us at")} ${CONTACTO.telefono}.` : `${di("Si no se abrió tu correo, escríbenos a", "If your email didn’t open, write to")} ${CONTACTO.correo}.`;
});
$("#redes").innerHTML = [[CONTACTO.correo, CONTACTO.correo && `mailto:${CONTACTO.correo}`], [`WhatsApp ${CONTACTO.telefono}`, CONTACTO.whatsapp && `https://wa.me/${CONTACTO.whatsapp}`], ["Instagram", CONTACTO.instagram], ["Facebook", CONTACTO.facebook], ["TikTok", CONTACTO.tiktok], ["YouTube", CONTACTO.youtube]].filter(([, h]) => h).map(([n, h]) => `<a href="${h}"${h.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${n}</a>`).join("");
