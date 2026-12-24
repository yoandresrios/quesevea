/* Lo único que hay que tocar cuando cambien los datos. Lo que esté vacío no se enseña. */
const CONTACTO = { correo: "andresriosch06@gmail.com", whatsapp: "525515043526", telefono: "+52 55 1504 3526", instagram: "https://www.instagram.com/queseveaestudio/", youtube: "https://www.youtube.com/@queseveaestudio" };

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement, quieto = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- el color: una sola forma que se transforma al bajar ---------- */
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R;uniform float T,K,X,Y,W,H,Ra,Hard,Depth,Reed,Ref,Max,A;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float sd(vec2 q,vec2 b,float r){r=min(r,min(b.x,b.y));vec2 d=abs(q)-b+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
vec3 ramp(float v){vec3 c=mix(vec3(.80,.90,1.),vec3(.36,.55,1.),smoothstep(0.,.22,v));
c=mix(c,vec3(.72,.33,.93),smoothstep(.20,.40,v));c=mix(c,vec3(1.,.18,.42),smoothstep(.36,.56,v));
c=mix(c,vec3(1.,.42,.12),smoothstep(.56,.80,v));return mix(c,vec3(1.,.74,.26),smoothstep(.82,1.05,v));}
void main(){
vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*K-vec2(X,Y),q0=q,b=vec2(W,H);
if(abs(q.x)>W+Depth+260.||abs(q.y)>H+Depth+420.){gl_FragColor=vec4(0.);return;}
float cx=q.x/Reed,id=floor(cx),f=fract(cx);
float dy=sin(id*1.9+T*1.1)*70.+(h1(id+3.)-.5)*60.;
vec2 g=q;g.x=(id+.5)*Reed+(f-.5)*Reed*mix(1.,.35,Ref)+(f-.5)*Ref*Reed*.9;g.y+=Ref*(dy+(f-.5)*36.);
vec2 n0=g+vec2(540.,900.),wob=vec2(ns(n0*.0028+T*.35),ns(n0*.0028+9.-T*.3))-.5;
float ds=sd(g+wob*150.,b,Ra),soft=clamp(.42-ds/Depth,0.,1.);
float v=soft*(.86+.5*(ns(n0*.0032+vec2(T*.4,-T*.25))-.35)),aS=smoothstep(0.,.30,soft);
float dh=sd(q0,b,Ra),vin=clamp(.62+.75*(ns(n0*.0036+vec2(T*.45,T*.2))-.5)+.25*sin(n0.x*.004+T)-.25*smoothstep(-90.,0.,dh),.12,1.02);
vin=mix(.86,vin,smoothstep(16.,60.,min(W,H)));
float hu=(1.-Hard)*(1.-Hard)*300.,aH=smoothstep(1.4+hu*.25,-1.4-hu*.25,dh-hu);
v=min(mix(v,vin,Hard),Max);float a=mix(aS,1.,Hard*Hard*Hard)*mix(1.,aH,smoothstep(0.,.08,Hard));
vec3 c=ramp(clamp(v,0.,1.05));c+=Ref*.05*(f-.5);c+=(h2(q0+T)-.5)*.012;a*=A;gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`;

/* cómo se pone la forma en cada parada: sx, sy = medio ancho y alto respecto al elemento */
const FORMAS = {
  nube:    { max: 1.05, sx: .78, sy: .40, r: 900, hard: 0, depth: 560, reed: 150, ref: 1 },
  marco:   { max: 1.05, sx: .5, sy: .5, mas: 34, abajo: 0, r: 70, hard: 1, depth: 480, reed: 176, ref: 1 },
  pildora: { max: 1.05, sx: .5, sy: .5, r: 900, hard: 1, depth: 480, reed: 130, ref: 1 },
  // max: el color no pasa del rosa, para que el texto blanco siempre se lea
  final:   { max: .57, sx: .56, sy: .27, r: 900, hard: 0, depth: 600, reed: 150, ref: 1 },
};
const inout = (x) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), corta = (x) => Math.min(1, Math.max(0, x));

(function color() {
  const lienzo = $("#color"), gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return raiz.classList.add("sincolor");
  const pr = gl.createProgram();
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return raiz.classList.add("sincolor");
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const u = {}; "R T K X Y W H Ra Hard Depth Reed Ref Max A".split(" ").forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
  lienzo.addEventListener("webglcontextlost", () => raiz.classList.add("sincolor"));

  let paradas = [], margen = 60, radio = 7, escala = 1, k = 1, alto = 1, ultimo = "", nitidez = Math.min(devicePixelRatio || 1, 1.5);
  const mide = () => {
    const ancho = lienzo.clientWidth; alto = innerHeight; k = ancho < 900 ? 1080 / Math.max(ancho, 360) * .86 : 1.7;
    margen = parseFloat(getComputedStyle($(".barra")).paddingLeft); radio = ancho < 900 ? 4 : 7; escala = nitidez; lienzo.width = Math.round(ancho * escala); lienzo.height = Math.round(lienzo.clientHeight * escala);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    paradas = $$("[data-forma]").map((e) => { const r = e.getBoundingClientRect(), f = FORMAS[e.dataset.forma], m = f.mas ? (ancho < 900 ? 14 : f.mas) : 0;
      return { ...f, x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width * f.sx + m, h: r.height * f.sy + m }; });
    ultimo = "";
  };
  const estado = () => {
    const ojo = scrollY + alto * .5; let a = paradas[0], b = a, q = 0;
    for (let i = 0; i < paradas.length - 1; i++) {
      // empieza cuando la parada de arriba ya casi salió y termina cuando la de abajo está entrando
      const A = paradas[i], B = paradas[i + 1], a0 = A.y + A.h + alto * .44, b0 = B.y - B.h - alto * .3, medio = (a0 + b0) / 2, largo = Math.max(260, b0 - a0) / 2, sale = medio - largo, entra = medio + largo;
      const z = corta((ojo - sale) / (entra - sale));
      if (z > 0) { a = A; b = B; q = z; }
    }
    // en medio del viaje es un punto que baja por el margen, sin cruzar el texto
    const va = corta(Math.min(q, 1 - q) / .12), e = inout(corta((q - .12) / .76)), s = va * va * (3 - 2 * va), n = (c) => a[c] + (b[c] - a[c]) * e, punto = 1 - s, borde = innerWidth < 900 ? 10 : Math.max(20, ($(".barra").getBoundingClientRect().left + margen * .45));
    return { x: n("x") + (borde - n("x")) * s, y: (n("y") - scrollY) * punto + alto * (.2 + .6 * q) * s, w: n("w") * punto + radio * s, h: n("h") * punto + radio * s, r: n("r"), hard: Math.max(n("hard"), Math.min(1, s * 1.6)), depth: n("depth"), reed: n("reed"), max: Math.max(n("max"), s * 1.05), ref: n("ref") * punto, a: 1 - .88 * Math.sin(Math.PI * s) }; // al crecer o encogerse se aclara, para no tapar lo que se lee
  };
  const pinta = (t) => {
    const g = estado(), s = (n, x) => gl.uniform1f(u[n], x);
    if (g.y + g.h + 420 < 0 || g.y - g.h - 420 > alto) { if (ultimo !== "vacio") { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); ultimo = "vacio"; } return; }
    ultimo = "";
    gl.uniform2f(u.R, lienzo.width, lienzo.height); s("K", k / escala); s("T", t); s("X", g.x * k); s("Y", g.y * k); s("W", g.w * k); s("H", g.h * k);
    s("Ra", g.r); s("Hard", g.hard); s("Depth", g.depth); s("Reed", g.reed); s("Ref", g.ref); s("Max", g.max); s("A", g.a); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  let lento = 0, antes = 0;
  const cuadro = (ms) => {
    if (!quieto.matches) requestAnimationFrame(cuadro);
    // si el equipo no alcanza, baja la nitidez del fondo en vez de trabarse
    if (antes && ms - antes > 34 && ms - antes < 200) lento++; else lento = Math.max(0, lento - .5); antes = ms;
    if (lento > 24 && nitidez > .6) { nitidez = Math.max(.6, nitidez * .7); lento = 0; mide(); }
    pinta(ms / 1000 * .55 + 3);
  };
  mide(); new ResizeObserver(mide).observe(document.body); addEventListener("resize", mide); document.fonts?.ready.then(mide);
  const una = () => requestAnimationFrame(() => pinta(5));
  addEventListener("scroll", () => quieto.matches && una(), { passive: true });
  quieto.addEventListener("change", () => (quieto.matches ? una() : requestAnimationFrame(cuadro)));
  quieto.matches ? una() : requestAnimationFrame(cuadro);
})();

/* ---------- videos: solo corren cuando se ven ---------- */
const demo = $("#demo"), cine = $("#cine"), vCine = $("video", cine);
new IntersectionObserver(([e]) => { e.isIntersecting && !quieto.matches && !cine.open ? demo.play().catch(() => {}) : demo.pause(); }, { threshold: .25 }).observe(demo);
$$("[data-ver]").forEach((b) => b.addEventListener("click", () => { demo.pause(); cine.showModal(); vCine.currentTime = 0; vCine.play().catch(() => {}); }));
const cierra = () => cine.close();
$(".cerrar").addEventListener("click", cierra); cine.addEventListener("click", (e) => e.target === cine && cierra());
cine.addEventListener("close", () => { vCine.pause(); if (!quieto.matches) demo.play().catch(() => {}); });

/* ---------- tipos de video ---------- */
const tabs = $$("[role=tab]"), caja = $("#pieza"), capas = $$("video", caja); let act = 0, capa = 0, tocado = false, visto = false;
capas[0].classList.add("va");
const muestra = (i, foco) => {
  act = (i + tabs.length) % tabs.length;
  tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === act); t.tabIndex = j === act ? 0 : -1; });
  const t = tabs[act]; if (foco) t.focus(); caja.setAttribute("aria-labelledby", t.id); $("#detalle").textContent = t.dataset.texto;
  const vieja = capas[capa], nueva = capas[(capa = 1 - capa)], src = `medios/${t.dataset.pieza}.mp4`;
  nueva.src = src; nueva.load();
  nueva.addEventListener("loadeddata", () => { if (capas[capa] !== nueva) return; nueva.classList.add("va"); vieja.classList.remove("va"); vieja.pause();
    if (quieto.matches) nueva.currentTime = Math.max(0, nueva.duration - .1); else if (visto) nueva.play().catch(() => {}); }, { once: true });
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => { tocado = true; muestra(i); });
  t.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tocado = true; muestra(act + d, true); } });
});
// recorre las cuatro una vez y se queda quieta en cuanto alguien elige
let vueltas = 0;
capas.forEach((v) => v.addEventListener("ended", () => setTimeout(() => { if (!tocado && visto && v === capas[capa] && ++vueltas < 5) muestra(act + 1); }, 1500)));
new IntersectionObserver(([e]) => { visto = e.isIntersecting; const v = capas[capa]; if (visto && !quieto.matches) { if (!v.ended) v.play().catch(() => {}); } else v.pause(); }, { threshold: .5 }).observe(caja);

/* ---------- proyectos ---------- */
const imgs = $$(".pantallas img"), pies = ["Panel para un negocio de renta de autos.", "Sitio y tabla de posiciones de una liga de fútbol."]; let cual = 0;
$("#otra").addEventListener("click", () => { cual = 1 - cual; imgs.forEach((m, i) => (m.hidden = i !== cual)); $("#pie").textContent = pies[cual]; });

/* ---------- de día y de noche ---------- */
const llave = $("#interruptor");
const noche = (si) => { raiz.toggleAttribute("data-noche", si); llave.setAttribute("aria-checked", si); $("meta[name=theme-color]").content = si ? "#07070B" : "#FDFDFE"; };
llave.addEventListener("click", () => {
  const si = !raiz.hasAttribute("data-noche");
  if (!document.startViewTransition || quieto.matches) return noche(si);
  const r = llave.getBoundingClientRect(), x = r.left + r.width * (si ? .74 : .26), y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => noche(si)).ready.then(() => raiz.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 620, easing: "cubic-bezier(.77,0,.175,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
});

/* ---------- moneda: en Nicaragua se abre en dólares ---------- */
const moneda = (m) => { $$("[data-mxn]").forEach((e) => (e.textContent = e.dataset[m])); $$("[data-moneda]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.moneda === m)); };
$$("[data-moneda]").forEach((b) => b.addEventListener("click", () => moneda(b.dataset.moneda)));
const zona = Intl.DateTimeFormat().resolvedOptions().timeZone; moneda(/Managua/.test(zona) ? "usd" : "mxn");

/* ---------- contacto ---------- */
const forma = $("#forma"), aviso = $("#aviso");
$$("[data-elige]").forEach((a) => a.addEventListener("click", () => (forma.que.value = a.dataset.elige)));
if (CONTACTO.whatsapp) { $("button", forma).textContent = "Escribir por WhatsApp"; aviso.textContent = "Se abre WhatsApp con el mensaje escrito; solo le das enviar."; }
forma.addEventListener("submit", (e) => {
  e.preventDefault();
  const faltan = [forma.nombre, forma.negocio].filter((c) => { const mal = !c.value.trim(); c.setAttribute("aria-invalid", mal); return mal; });
  aviso.classList.toggle("mal", faltan.length > 0);
  if (faltan.length) { aviso.textContent = faltan.length > 1 ? "Escribe tu nombre y el de tu negocio." : faltan[0].name === "nombre" ? "Escribe tu nombre." : "Escribe el nombre de tu negocio."; return faltan[0].focus(); }
  const txt = `Hola, soy ${forma.nombre.value.trim()}, de ${forma.negocio.value.trim()}.\n\nMe interesa: ${forma.que.value}.\n\n${forma.texto.value.trim()}`.trim();
  const destino = CONTACTO.whatsapp ? `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(txt)}` : `mailto:${CONTACTO.correo}?subject=${encodeURIComponent(`${forma.que.value} para ${forma.negocio.value.trim()}`)}&body=${encodeURIComponent(txt)}`;
  Object.assign(document.createElement("a"), { href: destino, target: CONTACTO.whatsapp ? "_blank" : "", rel: "noopener" }).click();
  aviso.textContent = CONTACTO.whatsapp ? `Si no se abrió WhatsApp, escríbenos al ${CONTACTO.telefono}.` : `Si no se abrió tu correo, escríbenos a ${CONTACTO.correo}.`;
});
$("#redes").innerHTML = [[CONTACTO.correo, CONTACTO.correo && `mailto:${CONTACTO.correo}`], [`WhatsApp ${CONTACTO.telefono}`, CONTACTO.whatsapp && `https://wa.me/${CONTACTO.whatsapp}`], ["Instagram", CONTACTO.instagram], ["YouTube", CONTACTO.youtube]].filter(([, h]) => h).map(([n, h]) => `<a href="${h}"${h.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${n}</a>`).join("");
