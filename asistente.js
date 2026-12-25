/* Asistente de la página: contesta lo que más preguntan y pasa a WhatsApp con el mensaje ya escrito.
   No es una IA ni guarda nada: son respuestas fijas. Usa CONTACTO, di(), $ y desde() de app.js. */
(() => {
  const PRECIO = (mxn, usd) => ($("[data-moneda=usd]").getAttribute("aria-pressed") === "true" ? usd : mxn);
  const pide = { que: "", negocio: "", idea: "" };
  const TEMAS = {
    video: [di("Quiero un video", "I want a video"), () => pregunta(di("Un video para mi negocio", "A video for my business"))],
    pagina: [di("Quiero una página", "I want a website"), () => pregunta(di("Una página web o sistema", "A website or system"))],
    precios: [di("Precios", "Prices"), () => dice(di(
      `Una promo de 15 segundos cuesta ${PRECIO("$900", "US$45")} y un lanzamiento de 30 segundos, ${PRECIO("$1,900", "US$95")} (los primeros tres clientes pagan ${PRECIO("$1,200", "US$60")}). Cuatro promos al mes, ${PRECIO("$2,900", "US$145")}. Las páginas se cotizan sin costo.`,
      `A 15-second promo is ${PRECIO("$900 MXN", "US$45")} and a 30-second launch video is ${PRECIO("$1,900 MXN", "US$95")} (the first three clients pay ${PRECIO("$1,200 MXN", "US$60")}). Four promos a month are ${PRECIO("$2,900 MXN", "US$145")}. Website quotes are free.`), ["video", "pagina", "tiempo", "persona"])],
    tiempo: [di("¿Cuánto tardan?", "How long does it take?"), () => dice(di("Depende de lo que pidas. La fecha de entrega va por escrito en la propuesta, antes de que pagues.", "It depends on what you order. The delivery date is written in the proposal, before you pay."), ["precios", "video", "pagina", "persona"])],
    material: [di("¿Qué tengo que mandar?", "What do I need to send?"), () => dice(di("Tu logo, de 6 a 10 fotos y lo que quieres anunciar. No hace falta grabar nada.", "Your logo, 6 to 10 photos and what you want to announce. No filming needed."), ["precios", "video", "persona"])],
    persona: [di("Hablar con una persona", "Talk to a person"), () => { dice(di("Claro. Te contesta Andrés en su WhatsApp en cuanto pueda.", "Of course. Andrés will answer on his WhatsApp as soon as he can.")); pasa(di("Hola, tengo una pregunta sobre Que Se Vea.", "Hi, I have a question about Que Se Vea.")); }],
  };
  const caja = document.createElement("div"); caja.className = "asiste";
  caja.innerHTML = `<section id="charla" class="charla" role="dialog" aria-label="${di("Asistente de Que Se Vea", "Que Se Vea assistant")}" hidden><header><strong>Que Se Vea</strong><span>${di("Asistente automático", "Automatic assistant")}</span></header><div class="hilo" role="log" tabindex="0"></div><div class="elige"></div></section>
<button type="button" class="abre" aria-expanded="false" aria-controls="charla"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="globo" d="M20 11.500a8 8 0 0 1-11.700 7.100L4 20l1.400-4.300A8 8 0 1 1 20 11.500z"/><path class="equis" d="M6 6l12 12M18 6L6 18"/></svg><span>${di("¿Dudas?", "Questions?")}</span></button>`;
  document.body.append(caja);
  const charla = $(".charla", caja), hilo = $(".hilo", caja), elige = $(".elige", caja), abre = $(".abre", caja);
  const burbuja = (txt, mia) => { const p = document.createElement("p"); p.textContent = txt; if (mia) p.className = "mia"; hilo.append(p); hilo.scrollTop = hilo.scrollHeight; };
  const opciones = (ids) => { elige.replaceChildren(...ids.map((id) => { const b = document.createElement("button"); b.type = "button"; b.textContent = TEMAS[id][0]; b.addEventListener("click", () => { burbuja(TEMAS[id][0], true); TEMAS[id][1](); primero(); }); return b; })); };
  const primero = () => { hilo.scrollTop = hilo.scrollHeight; $("input,button,a", elige)?.focus({ preventScroll: true }); };
  const dice = (txt, ids) => { burbuja(txt); if (ids) opciones(ids); };
  const campo = (ayuda, sigue) => {
    const f = document.createElement("form"), i = document.createElement("input"), b = document.createElement("button");
    i.setAttribute("aria-label", ayuda); i.placeholder = ayuda; i.maxLength = 200; b.textContent = di("Seguir", "Next"); f.append(i, b); elige.replaceChildren(f);
    f.addEventListener("submit", (e) => { e.preventDefault(); const v = i.value.trim(); if (!v) return i.focus(); burbuja(v, true); sigue(v); primero(); });
  };
  const pregunta = (que) => {
    pide.que = que; dice(di("Va. ¿Cómo se llama tu negocio?", "Great. What’s your business called?"));
    campo(di("Nombre de tu negocio", "Your business name"), (v) => {
      pide.negocio = v; dice(di("¿Y qué te gustaría anunciar o resolver?", "And what would you like to announce or solve?"));
      campo(di("Una frase basta", "One sentence is enough"), (w) => { pide.idea = w; dice(di("Listo. Pásalo a WhatsApp y Andrés te manda una idea, sin costo.", "All set. Send it on WhatsApp and Andrés will reply with an idea, free of charge."));
        pasa(di(`Hola, soy de ${pide.negocio}.\n\nMe interesa: ${pide.que}.\n\n${pide.idea}`, `Hi, I’m from ${pide.negocio}.\n\nI’m interested in: ${pide.que}.\n\n${pide.idea}`)); });
    });
  };
  const pasa = (txt) => {
    const a = document.createElement("a"), b = document.createElement("button"); a.className = "va"; a.textContent = di("Seguir en WhatsApp", "Continue on WhatsApp"); a.target = "_blank"; a.rel = "noopener"; a.href = `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(txt + desde())}`;
    b.type = "button"; b.textContent = di("Otra pregunta", "Another question"); b.addEventListener("click", () => { opciones(["precios", "tiempo", "material", "video", "pagina"]); primero(); }); elige.replaceChildren(a, b);
  };
  const abrir = (si) => {
    charla.hidden = !si; caja.classList.toggle("abierto", si); abre.setAttribute("aria-expanded", si); $("#dudas").setAttribute("aria-expanded", si);
    if (si && !hilo.children.length) dice(di("Hola. Soy el asistente automático de Que Se Vea. ¿En qué te ayudo?", "Hi. I’m Que Se Vea’s automatic assistant. How can I help?"), ["precios", "video", "pagina", "tiempo", "material", "persona"]);
    si ? primero() : (abre.offsetWidth ? abre : $("#dudas")).focus({ preventScroll: true });
  };
  abre.addEventListener("click", () => abrir(charla.hidden));
  const movil = $("#dudas"), barra = $(".abajo"); movil.addEventListener("click", () => abrir(charla.hidden));   // en el celular se abre desde la barra de abajo
  caja.addEventListener("keydown", (e) => e.key === "Escape" && !charla.hidden && abrir(false));
  // pasada la portada se queda en un círculo, para no tapar títulos ni botones
  new IntersectionObserver(([e]) => caja.classList.toggle("corto", !e.isIntersecting), { rootMargin: "-45% 0px 0px 0px" }).observe($("#inicio"));
  // junto al formulario de contacto estorba: ahí ya está lo mismo
  new IntersectionObserver(([e]) => { const f = e.isIntersecting && charla.hidden; caja.classList.toggle("fuera", f); barra.classList.toggle("fuera", f); }, { rootMargin: "0px 0px -15% 0px" }).observe($("#forma"));
})();
