/* ==========================================================================
   VERAL · comportamiento de la página
   Sin dependencias. Cada bloque es independiente y falla en silencio si su
   sección no existe.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.VERAL || {};
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  var entero = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

  /* ---------------------------------------------------------- datos y WhatsApp */
  var digitosWa = (D.whatsapp || "").replace(/\D/g, "");
  D.whatsappVisible = digitosWa ? formatoTelefono(digitosWa) : "";

  function formatoTelefono(d) {
    var n = d.replace(/^521?/, "");
    return n.length === 10 ? n.replace(/(\d{2})(\d{4})(\d{4})/, "$1 $2 $3") : d;
  }
  function urlWa(texto) {
    var t = encodeURIComponent(texto || D.mensajeWhatsapp || "");
    return digitosWa ? "https://wa.me/" + digitosWa + "?text=" + t : "https://wa.me/?text=" + t;
  }
  if (!digitosWa) console.info("[VERAL] Falta el número de WhatsApp en assets/js/datos.js");

  $$("[data-veral]").forEach(function (el) {
    var k = el.getAttribute("data-veral");
    var v = D[k];
    if (v) {
      el.textContent = v;
    } else {
      var li = el.closest(".contacto__vias li");
      if (li) li.hidden = true;
      var aPie = el.closest(".pie__col a");
      if (aPie) aPie.hidden = true;
      else if (el.closest(".pie__col")) el.hidden = true;
    }
  });
  var vias = $("[data-contacto-vias]");
  var horario = $("[data-contacto-horario]");
  if (vias && !$$("li", vias).some(function (li) { return !li.hidden; })) {
    vias.hidden = true;
    if (horario) horario.hidden = false;
  }
  var pieContacto = $("[data-pie-contacto]");
  if (pieContacto && !$$("a, span[data-veral]", pieContacto).some(function (el) { return !el.hidden; })) {
    pieContacto.hidden = true;
  }
  $$("[data-veral-href]").forEach(function (el) {
    var k = el.getAttribute("data-veral-href"), v = D[k];
    if (!v) { el.removeAttribute("href"); return; }
    if (k === "correo") el.href = "mailto:" + v;
    else if (k === "telefono") el.href = "tel:+52" + v.replace(/\D/g, "").slice(-10);
  });
  $$("[data-wa]").forEach(function (el) {
    if (!digitosWa) {
      if (el.closest(".hero__ctas") || el.classList.contains("wa-flotante") || el.closest(".preguntas__intro")) {
        el.href = "#contacto";
      }
      return;
    }
    el.href = urlWa();
    el.target = "_blank";
    el.rel = "noopener";
  });
  var anio = $("[data-anio]");
  if (anio) anio.textContent = Math.max(2027, new Date().getFullYear());

  /* ---------------------------------------------------------- navegación */
  var nav = $("[data-nav]");
  var barra = $("[data-progreso]");
  var hero = $(".hero");
  var waFlota = $(".wa-flotante");
  var secContacto = $("#contacto");
  var contactoVisible = false;
  var pendiente = false;
  var botonMenu = $("[data-menu]"), panelMenu = $("[data-menu-panel]");

  if ("IntersectionObserver" in window && secContacto) {
    new IntersectionObserver(function (e) { contactoVisible = e[0].isIntersecting; alDesplazar(); }, { threshold: 0.05 }).observe(secContacto);
  }

  function alDesplazar() {
    pendiente = false;
    var y = window.scrollY;
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) {
      nav.classList.toggle("solido", y > 24);
      // La barra se aclara cuando pasa sobre una sección clara
      var bajo = document.elementFromPoint(window.innerWidth / 2, nav.offsetHeight + 2);
      var sec = bajo && bajo.closest ? bajo.closest("section, footer") : null;
      nav.classList.toggle("claro", !!sec && !sec.classList.contains("oscuro") && sec.tagName !== "FOOTER" && panelMenu && panelMenu.hidden);
    }
    if (barra) barra.style.transform = "scaleX(" + (alto > 0 ? Math.min(1, y / alto) : 0) + ")";
    if (waFlota && hero) waFlota.classList.toggle("visible", y > hero.offsetHeight * .7 && !contactoVisible);
  }
  window.addEventListener("scroll", function () {
    if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); }
  }, { passive: true });
  alDesplazar();

  // Menú móvil
  function cerrarMenu() {
    if (!botonMenu) return;
    botonMenu.setAttribute("aria-expanded", "false");
    panelMenu.hidden = true;
    alDesplazar();
  }
  if (botonMenu && panelMenu) {
    botonMenu.addEventListener("click", function () {
      var abierto = botonMenu.getAttribute("aria-expanded") === "true";
      botonMenu.setAttribute("aria-expanded", String(!abierto));
      panelMenu.hidden = abierto;
      if (!abierto) { nav.classList.add("solido"); nav.classList.remove("claro"); }
      else alDesplazar();
    });
    $$("a", panelMenu).forEach(function (a) { a.addEventListener("click", cerrarMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarMenu(); });
  }

  // Enlace activo según la sección visible
  var enlaces = $$(".nav__enlaces a");
  if ("IntersectionObserver" in window && enlaces.length) {
    var mapa = {};
    enlaces.forEach(function (a) { mapa[a.getAttribute("href").slice(1)] = a; });
    var obsNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        var a = mapa[en.target.id];
        if (a && en.isIntersecting) {
          enlaces.forEach(function (x) { x.classList.remove("activo"); });
          a.classList.add("activo");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) obsNav.observe(s); });
  }

  /* ---------------------------------------------------------- revelado */
  var revelables = $$(".revela");
  if ("IntersectionObserver" in window && !reducido) {
    var obsRev = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); obsRev.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    revelables.forEach(function (el) { obsRev.observe(el); });
  } else {
    revelables.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------------------------------------------------------- contador del hero */
  var contHero = $("[data-contador-hero]");
  var heroTotal = $("[data-hero-total]");
  var heroSubCorto = $("[data-hero-subcorto]");
  if (contHero && !reducido) {
    contHero.textContent = "1";
    setTimeout(function () { animarNumero(contHero, 1, 63, 1100, function (v) { return String(Math.round(v)); }); }, 700);
  }
  $$("[data-hero-mod]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mod = btn.getAttribute("data-hero-mod");
      $$("[data-hero-mod]").forEach(function (b) {
        var activo = b === btn;
        b.classList.toggle("activo", activo);
        b.setAttribute("aria-pressed", String(activo));
      });
      if (heroTotal) heroTotal.textContent = "de " + mod;
      if (heroSubCorto) heroSubCorto.textContent = mod === "180" ? "Hasta 6 meses en dirección" : "Hasta 3 meses, con cierre";
      if (contHero) {
        var actual = +contHero.textContent || 63;
        var meta = mod === "180" ? 112 : 63;
        animarNumero(contHero, actual, meta, 500, function (v) { return String(Math.round(v)); });
      }
    });
  });

  function animarNumero(el, desde, hasta, ms, fmt) {
    if (reducido || desde === hasta) { el.textContent = fmt(hasta); return; }
    var t0 = null;
    if (el._raf) cancelAnimationFrame(el._raf);
    function paso(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / ms);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(desde + (hasta - desde) * e);
      if (p < 1) el._raf = requestAnimationFrame(paso);
    }
    el._raf = requestAnimationFrame(paso);
  }

  /* ---------------------------------------------------------- calculadora de rotación temprana */
  var calc = $("[data-calc]");
  if (calc) {
    var DEF = { reclutamiento: 4500, meses: 1.5, factor: 1.35, productividad: 40, horas: 20, costoHora: 250 };
    var cInputs = {};
    $$("[data-c]", calc).forEach(function (el) { cInputs[el.getAttribute("data-c")] = el; });
    var ultimoCalc = {};

    function pintarRango(inp) {
      if (!inp || inp.type !== "range") return;
      var min = +inp.min, max = +inp.max, val = +inp.value;
      inp.style.setProperty("--p", ((val - min) / (max - min) * 100).toFixed(1) + "%");
    }

    function recalcular() {
      var contrataciones = Math.max(1, +cInputs.contrataciones.value || 120);
      var rotacion = Math.max(0, +cInputs.rotacion.value || 25);
      var salario = Math.max(0, +cInputs.salario.value || 12000);
      var recl = Math.max(0, +cInputs.reclutamiento.value || 0);
      var meses = Math.max(0.25, +cInputs.meses.value || 1.5);
      var factor = Math.max(1, +cInputs.factor.value || 1.35);
      var prod = Math.min(95, Math.max(0, +cInputs.productividad.value || 0));
      var horas = Math.max(0, +cInputs.horas.value || 0);
      var costoHora = Math.max(0, +cInputs.costoHora.value || 0);
      var mejora = Math.max(5, +cInputs.mejora.value || 35);

      [cInputs.contrataciones, cInputs.rotacion, cInputs.salario, cInputs.mejora].forEach(pintarRango);

      $("#o-contrataciones").textContent = entero.format(contrataciones) + (contrataciones === 1 ? " persona" : " personas");
      $("#o-rotacion").textContent = entero.format(rotacion) + " %";
      $("#o-salario").textContent = pesos.format(salario);
      $("[data-c-mejora-lbl]", calc).textContent = entero.format(mejora) + " %";

      $$("[data-c-preset]", calc).forEach(function (btn) {
        var par = btn.getAttribute("data-c-preset").split(":");
        btn.classList.toggle("activo", +par[1] === contrataciones);
      });

      var bajas = contrataciones * (rotacion / 100);
      var costoLaboralMes = salario * factor;
      var costoImprPorBaja = meses * costoLaboralMes * (1 - prod / 100);
      var costoSupPorBaja = horas * costoHora;
      var costoPorBaja = recl + costoImprPorBaja + costoSupPorBaja;

      var totalRecl = bajas * recl;
      var totalImpr = bajas * costoImprPorBaja;
      var totalSup = bajas * costoSupPorBaja;
      var totalAnual = totalRecl + totalImpr + totalSup;
      var ahorroHipotetico = totalAnual * (mejora / 100);

      $("[data-c-total]", calc).textContent = pesos.format(totalAnual);
      $("[data-c-sub]", calc).innerHTML = "<strong>" + entero.format(Math.round(bajas)) + " bajas tempranas al año</strong> · " + pesos.format(costoPorBaja) + " por cada baja";
      $("[data-c-recl]", calc).textContent = pesos.format(totalRecl);
      $("[data-c-impr]", calc).textContent = pesos.format(totalImpr);
      $("[data-c-sup]", calc).textContent = pesos.format(totalSup);
      $("[data-c-ahorro]", calc).textContent = pesos.format(ahorroHipotetico);

      if (totalAnual > 0) {
        $("[data-cb-recl]", calc).style.width = (totalRecl / totalAnual * 100).toFixed(1) + "%";
        $("[data-cb-impr]", calc).style.width = (totalImpr / totalAnual * 100).toFixed(1) + "%";
        $("[data-cb-sup]", calc).style.width = (totalSup / totalAnual * 100).toFixed(1) + "%";
      }

      ultimoCalc = {
        contrataciones: contrataciones,
        rotacion: rotacion,
        bajas: Math.round(bajas),
        salario: salario,
        totalAnual: totalAnual
      };
    }

    Object.keys(cInputs).forEach(function (k) {
      cInputs[k].addEventListener("input", recalcular);
    });
    $$("[data-c-preset]", calc).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var par = btn.getAttribute("data-c-preset").split(":");
        cInputs[par[0]].value = par[1];
        recalcular();
      });
    });
    var btnReset = $("[data-c-reset]", calc);
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        Object.keys(DEF).forEach(function (k) { cInputs[k].value = DEF[k]; });
        recalcular();
      });
    }
    var btnEnviarCalc = $("[data-c-enviar]", calc);
    if (btnEnviarCalc) {
      btnEnviarCalc.addEventListener("click", function () {
        var f = $("[data-formulario]");
        if (!f) return;
        var c = ultimoCalc.contrataciones || 120;
        var sel = f.elements.volumen;
        if (sel) {
          sel.value = c < 50 ? "Menos de 50" : c <= 200 ? "De 50 a 200" : c <= 500 ? "De 200 a 500" : "Más de 500";
        }
        var msg = f.elements.mensaje;
        if (msg) {
          msg.value = "Estimado en calculadora: " + ultimoCalc.contrataciones + " contrataciones/año, " + ultimoCalc.rotacion + "% de bajas tempranas (" + ultimoCalc.bajas + " bajas), salario promedio " + pesos.format(ultimoCalc.salario) + ", costo estimado de rotación temprana " + pesos.format(ultimoCalc.totalAnual) + "/año.";
        }
        setTimeout(function () { if (f.elements.nombre) f.elements.nombre.focus({ preventScroll: true }); }, 650);
      });
    }
    recalcular();
  }

  /* ---------------------------------------------------------- línea de tiempo */
  var cal = $("[data-calendario]");
  if (cal) {
    var contMeses = $("[data-meses]", cal);
    var elDia = $("[data-dia]", cal);
    var elTotal = $("[data-dia-total]", cal);
    var elFase = $("[data-fase]", cal);
    var selector = $(".selector");
    var etapas = $$(".etapa");
    var estado = { mod: 90, paso: 0, dia: 0 };
    var celdas = [];

    var FASES = ["Antes de iniciar", "Antes de iniciar", "Antes de iniciar", "Contratación", "Nodos en Easy Learning", "Entrenamiento y pruebas", "Opinión y decisión"];

    function construir() {
      contMeses.innerHTML = "";
      celdas = [];
      var meses = estado.mod / 30;
      for (var m = 0; m < meses; m++) {
        var fila = document.createElement("div");
        fila.className = "mes";
        var etq = document.createElement("span");
        etq.className = "mes__etq";
        etq.textContent = "Mes " + (m + 1);
        var dias = document.createElement("div");
        dias.className = "mes__dias";
        for (var d = 1; d <= 30; d++) {
          var c = document.createElement("i");
          c.className = "dia";
          var n = m * 30 + d;
          c.style.setProperty("--d", String(n % 90));
          c.dataset.n = n;
          dias.appendChild(c);
          celdas.push(c);
        }
        fila.appendChild(etq);
        fila.appendChild(dias);
        contMeses.appendChild(fila);
      }
      elTotal.textContent = "de " + estado.mod;
      etapas.forEach(function (et) {
        $$("[data-txt" + estado.mod + "]", et).forEach(function (p) { p.textContent = p.getAttribute("data-txt" + estado.mod); });
      });
      aplicar();
    }

    function aplicar() {
      var N = estado.mod, finNodos = N === 90 ? 60 : 120, p = estado.paso;
      celdas.forEach(function (c) {
        var n = +c.dataset.n;
        c.classList.toggle("uno", p === 3 && n === 1);
        c.classList.toggle("nodos", p >= 4 && n <= finNodos);
        c.classList.toggle("entr", p >= 5);
        c.classList.toggle("eval", p >= 5 && n % 30 === 0 && n !== N);
        c.classList.toggle("dec", p >= 6 && n === N);
      });
      var dia = p <= 2 ? 0 : p === 3 ? 1 : p === 4 ? finNodos : N;
      elDia.classList.toggle("cero", dia === 0);
      if (dia === 0) { elDia.textContent = "0"; }
      else animarNumero(elDia, estado.dia || 0, dia, 700, function (v) { return String(Math.round(v)); });
      estado.dia = dia;
      elFase.textContent = FASES[p];
      var pasoNum = $("[data-paso-num]", cal);
      if (pasoNum) pasoNum.textContent = "Etapa " + Math.max(1, p) + " / 6";
    }

    function fijarEtapa(p) {
      p = Math.max(1, Math.min(6, p));
      etapas.forEach(function (et) { et.classList.toggle("activa", +et.getAttribute("data-etapa") <= p); });
      if (p !== estado.paso) { estado.paso = p; aplicar(); }
    }

    etapas.forEach(function (et) {
      et.setAttribute("tabindex", "0");
      et.addEventListener("click", function () { fijarEtapa(+et.getAttribute("data-etapa")); });
      et.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fijarEtapa(+et.getAttribute("data-etapa")); }
      });
    });
    $$("[data-paso-dir]", cal).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = +btn.getAttribute("data-paso-dir");
        fijarEtapa((estado.paso || 1) + dir);
      });
    });

    if (selector) {
      $$("[data-modalidad]", selector).forEach(function (b) {
        b.addEventListener("click", function () {
          var mod = +b.getAttribute("data-modalidad");
          if (mod === estado.mod) return;
          $$("[data-modalidad]", selector).forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
          selector.setAttribute("data-sel", String(mod));
          estado.mod = mod;
          estado.dia = 0;
          construir();
        });
      });
    }

    if ("IntersectionObserver" in window) {
      var obsEt = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (!en.isIntersecting) return;
          fijarEtapa(+en.target.getAttribute("data-etapa"));
        });
      }, { rootMargin: "-40% 0px -48% 0px" });
      etapas.forEach(function (et) { obsEt.observe(et); });
    } else {
      fijarEtapa(6);
    }
    construir();
  }

  /* ---------------------------------------------------------- expediente interactivo */
  var expDemo = $("[data-expediente-demo]");
  if (expDemo) {
    var expTabs = $$('[role="tab"]', expDemo);
    var listaEnt = $$("[data-ver-exp]");
    function activarExp(clave, foco) {
      expTabs.forEach(function (t) {
        var sel = t.getAttribute("data-exp-tab") === clave;
        t.setAttribute("aria-selected", String(sel));
        t.tabIndex = sel ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !sel;
        if (sel && foco) t.focus();
      });
    }
    expTabs.forEach(function (t, i) {
      t.addEventListener("click", function () { activarExp(t.getAttribute("data-exp-tab")); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % expTabs.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + expTabs.length) % expTabs.length;
        if (j !== null) { e.preventDefault(); activarExp(expTabs[j].getAttribute("data-exp-tab"), true); }
      });
    });
    listaEnt.forEach(function (btn) {
      btn.addEventListener("click", function () {
        listaEnt.forEach(function (b) { b.classList.remove("activo"); });
        btn.classList.add("activo");
        activarExp(btn.getAttribute("data-ver-exp"));
      });
    });
  }

  /* ---------------------------------------------------------- pestañas */
  $$("[data-pestanas]").forEach(function (cont) {
    var tabs = $$('[role="tab"]', cont);
    function activar(tab, foco) {
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute("aria-selected", String(sel));
        t.tabIndex = sel ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !sel;
      });
      if (foco) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { activar(t); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); activar(tabs[j], true); }
      });
    });
  });

  /* ---------------------------------------------------------- formulario → WhatsApp */
  var form = $("[data-formulario]");
  if (form) {
    var error = $("[data-error]", form);
    var vista = $("[data-vista]", form);
    var vistaTexto = $("[data-vista-texto]", form);
    var vistaTitulo = $("[data-vista-titulo]", form);
    var btnCopiar = $("[data-copiar-msg]", form);

    if (btnCopiar && vistaTexto) {
      btnCopiar.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(vistaTexto.textContent).then(function () {
            btnCopiar.textContent = "Copiado";
            setTimeout(function () { btnCopiar.textContent = "Copiar texto"; }, 1800);
          });
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, faltan = [];
      ["nombre", "empresa"].forEach(function (k) {
        var ok = f[k].value.trim() !== "";
        f[k].setAttribute("aria-invalid", String(!ok));
        if (!ok) faltan.push(k === "nombre" ? "su nombre" : "su empresa");
      });
      if (!f.aviso.checked) faltan.push("aceptar el aviso de privacidad");
      if (faltan.length) {
        error.textContent = "Para continuar, " + (faltan.length > 1 ? "faltan " : "falta ") + faltan.join(", ").replace(/, ([^,]*)$/, " y $1") + ".";
        error.hidden = false;
        var primero = form.querySelector('[aria-invalid="true"]') || f.aviso;
        primero.focus();
        return;
      }
      error.hidden = true;
      var puestos = $$('input[name="puestos"]:checked', form).map(function (i) { return i.value.toLowerCase(); });
      var partes = ["Hola, soy " + f.nombre.value.trim() + (f.cargo.value.trim() ? ", " + f.cargo.value.trim() : "") + " de " + f.empresa.value.trim() + "."];
      if (f.volumen.value) partes.push("Contratamos " + f.volumen.value.toLowerCase() + " personas al año.");
      if (puestos.length) partes.push("Nos interesa integrar: " + puestos.join(", ") + ".");
      if (f.mensaje.value.trim()) partes.push(f.mensaje.value.trim());
      partes.push("Me gustaría agendar un diagnóstico del Modelo de Flexibilidad Laboral BCSTC.");
      var msg = partes.join(" ");
      if (vista && vistaTexto) {
        vistaTexto.textContent = msg;
        if (vistaTitulo) vistaTitulo.textContent = digitosWa ? "Abrimos WhatsApp con este mensaje" : "Mensaje listo para enviar por WhatsApp";
        vista.hidden = false;
      }
      if (digitosWa) window.open(urlWa(msg), "_blank", "noopener");
    });
    $$("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true" && el.value.trim()) el.setAttribute("aria-invalid", "false"); });
    });
  }
})();
