/* =========================================================
   Invitación XV años · lógica
   ========================================================= */
(function () {
  'use strict';

  const CFG = window.INVITACION;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const CODIGO = (params.get('i') || '').trim();
  const movReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  let datosInvitacion = null; // respuesta del servidor
  let rsvpListo = false;     // ya envió la confirmación en esta visita

  /* ---------------- utilidades ---------------- */
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function leerRuta(obj, ruta) { return ruta.split('.').reduce((o, k) => (o ? o[k] : undefined), obj); }
  let avisoT;
  function aviso(txt) {
    const a = $('#aviso');
    a.textContent = txt;
    a.classList.add('ver');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove('ver'), 2600);
  }

  /* ---------------- SVGs decorativos ---------------- */
  function svgMariposa(tono) {
    const ala = s => `
      <g class="ala ala-${s > 0 ? 'der' : 'izq'}">
        <path class="sup" d="M0,-4 C${10 * s},-30 ${40 * s},-40 ${44 * s},-22 C${47 * s},-8 ${30 * s},2 0,2 Z"/>
        <path class="inf" d="M0,2 C${20 * s},2 ${36 * s},10 ${30 * s},26 C${24 * s},38 ${8 * s},30 0,8 Z"/>
        <circle class="punto" cx="${28 * s}" cy="-21" r="4.5"/>
        <circle class="punto" cx="${38 * s}" cy="-26" r="2"/>
        <circle class="punto" cx="${19 * s}" cy="18" r="3"/>
      </g>`;
    return `<svg class="mariposa ${tono || ''}" viewBox="-50 -50 100 100" aria-hidden="true">
      ${ala(-1)}${ala(1)}
      <ellipse class="cuerpo" cx="0" cy="3" rx="2.6" ry="13"/>
      <path class="antena" d="M-1,-9 Q-5,-22 -11,-27 M1,-9 Q5,-22 11,-27"/>
    </svg>`;
  }

  function svgFlor() {
    const flor = (cx, cy, r, color, rot) => {
      let p = '';
      for (let i = 0; i < 5; i++) {
        p += `<ellipse cx="${cx}" cy="${cy - r * .55}" rx="${r * .42}" ry="${r * .6}" fill="${color}" stroke="#9fb6cf" stroke-width=".8" transform="rotate(${rot + i * 72} ${cx} ${cy})"/>`;
      }
      return p + `<circle cx="${cx}" cy="${cy}" r="${r * .26}" fill="#f3b8cb"/><circle cx="${cx}" cy="${cy}" r="${r * .12}" fill="#fff"/>`;
    };
    const hoja = (x, y, rot) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#b9d3c6" stroke="#93b3a3" stroke-width=".7" transform="rotate(${rot} ${x} ${y})"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g class="flor-rama">
        <path d="M8,96 C26,76 40,60 64,44" stroke="#9fb6cf" stroke-width="1.6" fill="none"/>
        <path d="M34,66 C38,52 46,44 52,30" stroke="#9fb6cf" stroke-width="1.2" fill="none"/>
        ${hoja(22, 80, -40)}${hoja(46, 56, -30)}${hoja(41, 47, -70)}${hoja(58, 50, 10)}
        ${flor(66, 42, 17, '#ffffff', 10)}
        ${flor(52, 28, 12, '#d4ebfb', 30)}
        ${flor(30, 72, 13, '#eef7fd', 0)}
      </g>
    </svg>`;
  }

  function decorar() {
    // estrellas
    $$('[data-estrellas]').forEach(cielo => {
      const n = +cielo.dataset.estrellas;
      let html = '';
      for (let i = 0; i < n; i++) {
        html += `<i class="estrella" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;--t:${(Math.random() * 2 + 1).toFixed(1)}px;--dur:${(Math.random() * 3 + 2).toFixed(1)}s;--del:${(-Math.random() * 5).toFixed(1)}s"></i>`;
      }
      cielo.innerHTML = html;
    });
    $$('[data-flor]').forEach(el => { el.innerHTML = svgFlor(); });
    $$('[data-mariposa]').forEach((el, i) => { el.innerHTML = svgMariposa('tono-' + ((i % 3) + 2)); });
    $$('[data-divisor]').forEach((el, i) => { el.innerHTML = svgMariposa(i % 2 ? 'tono-3' : '') ; el.firstElementChild.style.setProperty('--vel', '.8s'); });

    // marcas del reloj
    const marcas = $('.reloj-marcas');
    if (marcas) {
      let m = '';
      for (let i = 0; i < 12; i++) {
        const a = i * 30 * Math.PI / 180, r1 = i % 3 ? 37 : 34, r2 = 40;
        m += `<line x1="${50 + r1 * Math.sin(a)}" y1="${50 - r1 * Math.cos(a)}" x2="${50 + r2 * Math.sin(a)}" y2="${50 - r2 * Math.cos(a)}"/>`;
      }
      marcas.innerHTML = m;
    }

    // confeti
    const conf = $('#confeti');
    const colores = ['#ff4fd8', '#4ff3ff', '#ffe45c', '#9d6bff', '#ffffff', '#a9d6f5'];
    let c = '';
    for (let i = 0; i < 46; i++) {
      c += `<i style="--x:${Math.random() * 100}%;--w:${(Math.random() * 6 + 5).toFixed(0)}px;--c:${colores[i % colores.length]};--dur:${(Math.random() * 4 + 4).toFixed(1)}s;--del:${(-Math.random() * 8).toFixed(1)}s;--rot:${Math.round(Math.random() * 900 - 450)}deg"></i>`;
    }
    conf.innerHTML = c;
  }

  /* ---------------- datos del config en la página ---------------- */
  function llenarConfig() {
    $$('[data-cfg]').forEach(el => {
      const v = leerRuta(CFG, el.dataset.cfg);
      if (v != null) el.textContent = v;
    });
    $('#btnMapa').href = CFG.lugar.mapa;

    const cal = new URLSearchParams({
      action: 'TEMPLATE',
      text: CFG.calendario.titulo,
      dates: CFG.calendario.inicio + '/' + CFG.calendario.fin,
      location: CFG.lugar.nombre + ', ' + CFG.lugar.direccion,
      details: '¡Te esperamos para celebrar los XV años de ' + CFG.quinceanera + '! Ubicación: ' + CFG.lugar.mapa
    });
    $('#btnCalendario').href = 'https://calendar.google.com/calendar/render?' + cal.toString();

    actualizarWhatsApp();
    if (!CFG.sinpe.whatsapp) $('#btnAvisar').remove();

    $('#btnCopiar').addEventListener('click', () => copiar(CFG.sinpe.numero));
  }

  function actualizarWhatsApp() {
    const btn = $('#btnAvisar');
    if (!btn || !CFG.sinpe.whatsapp) return;
    const quien = datosInvitacion && datosInvitacion.invitacion ? ' (' + datosInvitacion.invitacion + ')' : '';
    const txt = '¡Hola! Les cuento que realicé un SINPE Móvil como regalo para los XV años de ' + CFG.quinceanera + quien + ' 💙';
    btn.href = 'https://wa.me/' + CFG.sinpe.whatsapp + '?text=' + encodeURIComponent(txt);
  }

  function copiar(texto) {
    const ok = () => aviso('Número copiado: ' + CFG.sinpe.mostrar);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(ok, () => copiarViejo(texto, ok));
    } else copiarViejo(texto, ok);
  }
  function copiarViejo(texto, ok) {
    const t = document.createElement('textarea');
    t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); ok(); } catch (e) { aviso('Número: ' + CFG.sinpe.mostrar); }
    t.remove();
  }

  /* ---------------- cuenta regresiva ---------------- */
  function iniciarContador() {
    const meta = new Date(CFG.fechaEvento).getTime();
    const el = { d: $('#cDias'), h: $('#cHoras'), m: $('#cMin'), s: $('#cSeg') };
    const pon = (nodo, v) => {
      const t = String(v).padStart(2, '0');
      if (nodo.textContent !== t) {
        nodo.textContent = t;
        nodo.classList.remove('cambio'); void nodo.offsetWidth; nodo.classList.add('cambio');
      }
    };
    const tick = () => {
      let r = Math.max(0, meta - Date.now());
      if (r === 0) {
        $('#contador').hidden = true; $('#contadorHoy').hidden = false;
        return clearInterval(iv);
      }
      const d = Math.floor(r / 864e5); r -= d * 864e5;
      const h = Math.floor(r / 36e5); r -= h * 36e5;
      const m = Math.floor(r / 6e4); r -= m * 6e4;
      pon(el.d, d); pon(el.h, h); pon(el.m, m); pon(el.s, Math.floor(r / 1e3));
    };
    const iv = setInterval(tick, 1000);
    tick();
  }

  /* ---------------- aparición al hacer scroll ---------------- */
  function iniciarReveal() {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
        else if (!e.target.closest('#confirmar')) e.target.classList.remove('visible'); // aparecen y desaparecen
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
  }

  /* ---------------- mariposas volando ---------------- */
  const Vuelo = {
    capa: null, lista: [], activo: false,
    iniciar() {
      if (movReducido) return;
      this.capa = $('#vuelo');
      const n = window.innerWidth < 600 ? 5 : 8;
      for (let i = 0; i < n; i++) this.lista.push(this.nueva(i * 1800));
      this.activo = true;
      requestAnimationFrame(t => this.cuadro(t));
    },
    nueva(retraso, desde) {
      const div = document.createElement('div');
      div.className = 'mv';
      const tamano = desde ? 30 + Math.random() * 16 : 24 + Math.random() * 22;
      div.style.setProperty('--s', tamano + 'px');
      div.innerHTML = svgMariposa('tono-' + (1 + Math.floor(Math.random() * 4)));
      div.firstElementChild.style.setProperty('--vel', (0.22 + Math.random() * 0.2).toFixed(2) + 's');
      this.capa.appendChild(div);
      const b = { el: div, inicio: performance.now() + retraso, desde, temporal: !!desde };
      this.ruta(b);
      return b;
    },
    ruta(b) {
      const W = window.innerWidth, H = window.innerHeight;
      if (b.desde) {
        b.x0 = b.desde.x; b.y0 = b.desde.y;
        b.x1 = b.x0 + (Math.random() - .5) * W * .9; b.y1 = -80;
        b.dur = 2600 + Math.random() * 1400;
        b.desde = null;
      } else {
        const lado = Math.floor(Math.random() * 3); // 0 izq, 1 der, 2 abajo
        if (lado === 0) { b.x0 = -60; b.y0 = H * (.2 + Math.random() * .7); b.x1 = W + 60; b.y1 = H * Math.random() * .8; }
        else if (lado === 1) { b.x0 = W + 60; b.y0 = H * (.2 + Math.random() * .7); b.x1 = -60; b.y1 = H * Math.random() * .8; }
        else { b.x0 = W * Math.random(); b.y0 = H + 60; b.x1 = W * Math.random(); b.y1 = -60; }
        b.dur = 11000 + Math.random() * 9000;
      }
      b.amp = 25 + Math.random() * 45;
      b.freq = 1.5 + Math.random() * 2.5;
      b.desaparece = Math.random() < .35 ? .35 + Math.random() * .3 : 0; // algunas se desvanecen a medio vuelo
      const dx = b.x1 - b.x0, dy = b.y1 - b.y0, len = Math.hypot(dx, dy) || 1;
      b.nx = -dy / len; b.ny = dx / len;
      b.ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    },
    cuadro(ahora) {
      if (!this.activo) return;
      for (let i = this.lista.length - 1; i >= 0; i--) {
        const b = this.lista[i];
        const t = (ahora - b.inicio) / b.dur;
        if (t < 0) continue;
        if (t >= 1) {
          if (b.temporal) { b.el.remove(); this.lista.splice(i, 1); continue; }
          b.inicio = ahora + Math.random() * 3000; this.ruta(b); b.el.style.opacity = 0; continue;
        }
        const ond = Math.sin(t * Math.PI * 2 * b.freq) * b.amp;
        const x = b.x0 + (b.x1 - b.x0) * t + b.nx * ond;
        const y = b.y0 + (b.y1 - b.y0) * t + b.ny * ond;
        let op = Math.min(1, t / .1, (1 - t) / .12);
        if (b.desaparece && t > b.desaparece) op = Math.min(op, Math.max(0, 1 - (t - b.desaparece) / .08));
        const giro = b.ang + Math.cos(t * Math.PI * 2 * b.freq) * 18;
        b.el.style.opacity = op.toFixed(3);
        b.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${giro.toFixed(1)}deg)`;
      }
      requestAnimationFrame(t => this.cuadro(t));
    },
    rafaga(elemento, n) {
      if (movReducido || !this.capa) return;
      const r = elemento.getBoundingClientRect();
      for (let i = 0; i < n; i++) {
        this.lista.push(this.nueva(i * 120, { x: r.left + r.width / 2 - 20, y: r.top }));
      }
    }
  };

  /* ---------------- música ---------------- */
  const Musica = {
    ctx: null, pistas: {}, actual: null, silencio: false, oculto: false, listo: false,
    crear() {
      Object.entries(CFG.musica).forEach(([k, src]) => {
        const el = new Audio(src);
        el.loop = true;
        el.preload = k === 'principal' ? 'auto' : 'metadata';
        el.setAttribute('playsinline', '');
        this.pistas[k] = { el, gain: null, timer: null, pausaT: null };
      });
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) {
        try {
          this.ctx = new C();
          Object.values(this.pistas).forEach(p => {
            const s = this.ctx.createMediaElementSource(p.el);
            p.gain = this.ctx.createGain();
            p.gain.gain.value = 0;
            s.connect(p.gain).connect(this.ctx.destination);
          });
        } catch (e) { this.ctx = null; }
      }
    },
    // Debe llamarse dentro del toque del usuario (requisito de los celulares)
    iniciar() {
      this.crear();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      // "desbloquea" la canción de fiesta para poder sonarla después
      const f = this.pistas.fiesta && this.pistas.fiesta.el;
      if (f) {
        f.muted = true;
        const pr = f.play();
        if (pr) pr.then(() => { f.pause(); f.currentTime = 0; f.muted = false; }).catch(() => { f.muted = false; });
      }
      this.listo = true;
      this.cambiar('principal');
    },
    volumen(p, v, ms) {
      if (this.ctx && p.gain) {
        const g = p.gain.gain, t = this.ctx.currentTime;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(v, t + ms / 1000);
      } else {
        clearInterval(p.timer);
        const ini = p.el.volume, pasos = 20; let i = 0;
        p.timer = setInterval(() => {
          i++;
          p.el.volume = Math.max(0, Math.min(1, ini + (v - ini) * i / pasos));
          if (i >= pasos) clearInterval(p.timer);
        }, ms / pasos);
      }
    },
    cambiar(nombre) {
      if (!this.listo) return;
      this.actual = nombre;
      if (this.silencio || this.oculto) return;
      Object.entries(this.pistas).forEach(([k, p]) => {
        if (k === nombre) {
          clearTimeout(p.pausaT);
          if (p.el.paused) {
            if (!this.ctx) p.el.volume = 0;
            p.el.play().catch(() => {});
          }
          this.volumen(p, 1, 1400);
        } else if (!p.el.paused) {
          this.volumen(p, 0, 1100);
          clearTimeout(p.pausaT);
          p.pausaT = setTimeout(() => { if (this.actual !== k) p.el.pause(); }, 1200);
        }
      });
    },
    pausarTodo() {
      Object.values(this.pistas).forEach(p => {
        clearTimeout(p.pausaT);
        p.el.pause();
        if (this.ctx && p.gain) { p.gain.gain.cancelScheduledValues(0); p.gain.gain.value = 0; } else p.el.volume = 0;
      });
    },
    alternar() {
      this.silencio = !this.silencio;
      if (this.silencio) this.pausarTodo();
      else {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        this.cambiar(this.actual || 'principal');
      }
      return this.silencio;
    }
  };

  function iniciarControlesMusica() {
    const btn = $('#btnMusica');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const s = Musica.alternar();
      btn.classList.toggle('silencio', s);
      btn.setAttribute('aria-label', s ? 'Reproducir música' : 'Pausar música');
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { Musica.oculto = true; Musica.pausarTodo(); }
      else { Musica.oculto = false; if (!Musica.silencio) Musica.cambiar(Musica.actual || 'principal'); }
    });
  }

  /* ---------------- modo fiesta ---------------- */
  function iniciarFiesta() {
    let enFiesta = false;
    const io = new IntersectionObserver(([e]) => {
      const r = e.intersectionRatio;
      if (!enFiesta && r >= 0.4) {
        enFiesta = true;
        document.body.classList.add('modo-fiesta');
        Musica.cambiar('fiesta');
      } else if (enFiesta && r < 0.2) {
        enFiesta = false;
        document.body.classList.remove('modo-fiesta');
        Musica.cambiar('principal');
      }
    }, { threshold: [0, 0.2, 0.4, 0.6] });
    io.observe($('#fiesta'));

    // Las mariposas no vuelan sobre el formulario para no estorbar
    const ioForm = new IntersectionObserver(([e]) => {
      document.body.classList.toggle('sin-vuelo', e.isIntersecting && !rsvpListo);
    }, { threshold: 0.05 });
    ioForm.observe($('#rsvp'));
  }

  /* ---------------- portada / sobre ---------------- */
  function iniciarPortada() {
    const portada = $('#portada');
    const sobre = $('#sobre');
    let abierto = false;
    const abrir = () => {
      if (abierto) return;
      abierto = true;
      portada.classList.add('abriendo');
      Musica.iniciar();
      iniciarControlesMusica();
      setTimeout(() => {
        portada.classList.add('salir');
        document.body.classList.remove('cerrado');
        window.scrollTo(0, 0);
        iniciarReveal();
        Vuelo.iniciar();
        iniciarFiesta();
      }, 1900);
      setTimeout(() => portada.remove(), 3300);
    };
    sobre.addEventListener('click', abrir);
  }

  /* ================= CONFIRMACIÓN (RSVP) ================= */
  const caja = () => $('#rsvp');
  const MENSAJES_ERROR = {
    cerrado: 'El plazo para confirmar ya terminó.',
    no_encontrado: 'No encontramos esta invitación.',
    persona_invalida: 'Hubo un problema con la lista de personas. Recarga la página e intenta de nuevo.',
    respuesta_incompleta: 'Falta responder por alguna persona.',
    ocupado: 'Hay muchas respuestas en este momento. Intenta de nuevo en unos segundos.',
    sin_respuestas: 'Marca la respuesta de cada persona.'
  };

  async function pedir(url, opciones, ms) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms || 20000);
    try {
      const r = await fetch(url, Object.assign({ signal: ctrl.signal, redirect: 'follow' }, opciones || {}));
      return await r.json();
    } finally { clearTimeout(t); }
  }

  function cargarInvitacion() {
    return pedir(CFG.api + '?i=' + encodeURIComponent(CODIGO));
  }

  function estadoHTML(emoji, html, boton) {
    return `<div class="rsvp-estado">${emoji ? `<span class="emoji">${emoji}</span>` : ''}${html}${boton || ''}</div>`;
  }

  async function iniciarRSVP() {
    if (!CODIGO) {
      caja().innerHTML = estadoHTML('💌', '<p>Para confirmar tu asistencia, abre el enlace personal que te enviamos por WhatsApp.</p>');
      return;
    }
    caja().innerHTML = estadoHTML('', '<span class="cargando"></span><p>Cargando tu invitación…</p>');
    try {
      const d = await cargarInvitacion();
      if (!d.ok) {
        caja().innerHTML = estadoHTML('😕', '<p>No encontramos esta invitación.<br>Revisa que el enlace esté completo, tal como te lo enviamos.</p>');
        return;
      }
      datosInvitacion = d;
      personalizar(d);
      dibujarFormulario();
    } catch (e) {
      caja().innerHTML = estadoHTML('📶', '<p>No pudimos cargar tu invitación.<br>Revisa tu conexión e intenta de nuevo.</p>',
        '<button class="btn" type="button" id="btnReintentar">Reintentar</button>');
      $('#btnReintentar').addEventListener('click', iniciarRSVP);
    }
  }

  function personalizar(d) {
    $('#portadaNombre') && ($('#portadaNombre').textContent = d.invitacion);
    $('#nombreInvitacion').textContent = d.invitacion;
    $('#paraQuien').hidden = false;
    actualizarWhatsApp();
  }

  function dibujarFormulario() {
    const d = datosInvitacion;
    const yaRespondio = d.personas.some(p => p.estado !== 'pendiente');

    if (d.cerrado) {
      caja().innerHTML = estadoHTML('⏳',
        `<p>El plazo para confirmar terminó el ${esc(CFG.fechaLimiteTexto)}.</p>` +
        (yaRespondio ? '<p style="margin-top:10px">Esta es la respuesta que registramos:</p>' + listaResumen(d.personas) : '') +
        '<p style="margin-top:12px;font-size:1rem">Si necesitas hacer algún cambio, escríbenos directamente.</p>');
      return;
    }

    const varias = d.personas.length > 1;
    let html = `<div class="rsvp-encabezado"><span>Invitación para</span><strong>${esc(d.invitacion)}</strong></div>`;
    const pendientes = d.personas.filter(p => p.estado === 'pendiente').length;
    if (yaRespondio && pendientes && varias) html += `<div class="rsvp-banner">Ya recibimos parte de tu respuesta 💙 Puedes completar o cambiar la de cada persona hasta el ${esc(CFG.fechaLimiteTexto)}.</div>`;
    else if (yaRespondio) html += `<div class="rsvp-banner">Ya recibimos tu respuesta 💙 Puedes cambiarla cuando quieras hasta el ${esc(CFG.fechaLimiteTexto)}.</div>`;
    else if (varias) html += `<div class="rsvp-banner">Cada persona confirma por separado. Si alguien todavía no sabe, déjalo sin marcar y confirma después con este mismo enlace.</div>`;

    d.personas.forEach(p => {
      const si = p.estado === 'asiste', no = p.estado === 'no asiste';
      html += `
        <div class="persona ${si ? 'si' : no ? 'no' : ''}" data-id="${esc(p.id)}" data-nombre="${esc(p.nombre)}">
          <div class="persona-nombre"><span class="marca">${si ? '💙' : no ? '🤍' : '✨'}</span>${esc(p.nombre)}</div>
          <div class="opciones" role="radiogroup" aria-label="Respuesta de ${esc(p.nombre)}">
            <label class="opcion"><input type="radio" name="p-${esc(p.id)}" value="si" ${si ? 'checked' : ''}><span class="op-si">Asistiré</span></label>
            <label class="opcion"><input type="radio" name="p-${esc(p.id)}" value="no" ${no ? 'checked' : ''}><span class="op-no">No podré</span></label>
          </div>
        </div>`;
    });

    html += `
      <div class="rsvp-mensaje">
        <label for="rsvpMensaje">Un mensaje para ${esc(CFG.quinceanera)} <small style="color:var(--plata-osc)">(opcional)</small></label>
        ${d.mensaje ? '<span class="ayuda">Tu mensaje anterior está guardado aquí; puedes agregarle algo más.</span>' : ''}
        <textarea id="rsvpMensaje" class="campo" rows="3" maxlength="500" placeholder="Escribe unas palabras bonitas…">${esc(d.mensaje)}</textarea>
      </div>
      <div class="rsvp-pie">
        <button class="btn" type="button" id="btnEnviar">${yaRespondio ? 'Actualizar respuesta' : 'Enviar respuesta'}</button>
        <p class="rsvp-falta" id="rsvpFalta"></p>
        <p class="rsvp-error" id="rsvpError" role="alert"></p>
      </div>`;

    caja().innerHTML = html;

    $$('.persona', caja()).forEach(row => {
      row.addEventListener('change', e => {
        if (e.target.type !== 'radio') return;
        const si = e.target.value === 'si';
        row.classList.toggle('si', si);
        row.classList.toggle('no', !si);
        $('.marca', row).textContent = si ? '💙' : '🤍';
        validar();
      });
    });
    $('#btnEnviar').addEventListener('click', enviar);
    validar();
  }

  function leerFormulario() {
    return $$('.persona', caja()).map(row => {
      const marcado = $('input[type=radio]:checked', row);
      return {
        id: row.dataset.id,
        nombre: row.dataset.nombre,
        asiste: marcado ? marcado.value === 'si' : null,
        nota: ''
      };
    });
  }

  // Se puede enviar con al menos una persona respondida; las demás confirman después
  function validar() {
    const r = leerFormulario();
    const respondidas = r.filter(x => x.asiste !== null).length;
    const faltan = r.filter(x => x.asiste === null).map(x => x.nombre);
    $('#btnEnviar').disabled = respondidas === 0;
    let txt = '';
    if (respondidas === 0) txt = r.length > 1 ? 'Marca la respuesta de al menos una persona' : 'Elige una opción para continuar';
    else if (faltan.length) txt = 'Sin responder por ahora: ' + faltan.join(', ') + '. Podrán confirmar después con este mismo enlace.';
    $('#rsvpFalta').textContent = txt;
    return respondidas > 0;
  }

  async function enviar() {
    if (!validar()) return;
    const btn = $('#btnEnviar');
    const error = $('#rsvpError');
    const respuestas = leerFormulario().filter(r => r.asiste !== null);
    const mensaje = $('#rsvpMensaje').value.trim();
    const cuerpo = {
      codigo: CODIGO,
      respuestas: respuestas.map(r => ({ id: r.id, asiste: r.asiste, nota: r.nota })),
      mensaje: mensaje
    };

    btn.disabled = true;
    const textoBtn = btn.textContent;
    btn.innerHTML = '<span class="cargando" style="width:18px;height:18px;margin:0;border-width:2px"></span> Enviando…';
    error.textContent = '';

    let res;
    try {
      // Sin encabezado Content-Type a propósito: así Google Apps Script acepta la petición sin bloqueo CORS
      res = await pedir(CFG.api, { method: 'POST', body: JSON.stringify(cuerpo) }, 25000);
    } catch (e) {
      // Si la respuesta no se pudo leer, verificamos si sí se guardó
      try {
        const d = await cargarInvitacion();
        const guardado = d.ok && cuerpo.respuestas.every(r => {
          const p = d.personas.find(x => x.id === r.id);
          return p && p.estado === (r.asiste ? 'asiste' : 'no asiste');
        });
        res = guardado ? { ok: true } : { ok: false, error: 'red' };
      } catch (e2) { res = { ok: false, error: 'red' }; }
    }

    if (res && res.ok) {
      datosInvitacion.personas.forEach(p => {
        const r = respuestas.find(x => x.id === p.id);
        if (r) { p.estado = r.asiste ? 'asiste' : 'no asiste'; p.nota = r.nota; }
      });
      datosInvitacion.mensaje = mensaje;
      mostrarGracias(respuestas);
    } else {
      btn.disabled = false;
      btn.textContent = textoBtn;
      error.textContent = (res && MENSAJES_ERROR[res.error]) || 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.';
      if (res && res.error === 'cerrado') { datosInvitacion.cerrado = true; setTimeout(dibujarFormulario, 1500); }
    }
  }

  function bajarAlFinal() {
    const fondo = () => document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: fondo(), behavior: movReducido ? 'auto' : 'smooth' });
    // Por si la página cambió de alto mientras bajaba, se asegura de quedar abajo del todo
    setTimeout(() => {
      if (Math.abs(window.scrollY - fondo()) > 4) window.scrollTo({ top: fondo(), behavior: 'auto' });
    }, 1600);
  }

  function listaResumen(personas) {
    return '<ul class="resumen-lista">' + personas.map(p =>
      `<li><span>${esc(p.nombre)}</span><strong>${p.estado === 'asiste' ? 'Asistirá 💙' : p.estado === 'no asiste' ? 'No asistirá' : 'Pendiente'}</strong></li>`
    ).join('') + '</ul>';
  }

  function mostrarGracias(respuestas) {
    const alguno = respuestas.some(r => r.asiste);
    const hayPendientes = datosInvitacion.personas.some(p => p.estado === 'pendiente');
    caja().innerHTML = `
      <div class="rsvp-estado">
        <div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
        <p style="font-family:var(--script);font-size:2.4rem;color:var(--azul);line-height:1.1">¡Gracias!</p>
        <p>${alguno ? 'Te esperamos con mucha ilusión para celebrar juntos ✨' : 'Te vamos a extrañar mucho. Gracias por avisarnos 💙'}</p>
        ${listaResumen(datosInvitacion.personas)}
        ${hayPendientes ? `<p class="rsvp-pendiente">Quienes aún no han respondido pueden hacerlo después con este mismo enlace, hasta el ${esc(CFG.fechaLimiteTexto)}.</p>` : ''}
        <button class="btn btn-borde" type="button" id="btnModificar">${hayPendientes ? 'Completar o modificar' : 'Modificar respuesta'}</button>
      </div>`;
    $('#btnModificar').addEventListener('click', () => {
      rsvpListo = false; document.body.classList.add('sin-vuelo'); dibujarFormulario();
    });
    rsvpListo = true;
    document.body.classList.remove('sin-vuelo');
    if (alguno) Vuelo.rafaga($('.check', caja()), 6);

    // Después de ver el "¡Gracias!", baja sola hasta el final de la página (despedida completa)
    setTimeout(bajarAlFinal, 2200);
  }

  /* ---------------- arranque ---------------- */
  decorar();
  llenarConfig();
  iniciarContador();
  iniciarPortada();
  iniciarRSVP();
})();
