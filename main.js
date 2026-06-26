/* ===========================================
   PORTAFOLIO DE HARDWARE — MAIN.JS
   Efectos: cursor, tema, modal, scroll,
            partículas, typing, toast, easter egg
   =========================================== */

'use strict';

/* =====================
   1. CURSOR FOLLOWER
   ===================== */
const cursor = document.getElementById('cursor-follower');

if (cursor && window.matchMedia('(pointer: fine)').matches) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  function animateCursor() {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
    raf = requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Cursor se agranda al pasar sobre elementos interactivos
  const interactivos = 'a, button, .tarjeta, .chip, .tag';
  document.querySelectorAll(interactivos).forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width  = '34px';
      cursor.style.height = '34px';
      cursor.style.backgroundColor = 'rgba(59,130,246,0.18)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width  = '18px';
      cursor.style.height = '18px';
      cursor.style.backgroundColor = 'rgba(59,130,246,0.35)';
    });
  });
}


/* =====================
   2. MODO OSCURO / CLARO
   ===================== */
const btnTema = document.getElementById('btn-tema');
const TEMA_KEY = 'portafolio-tema';

function aplicarTema(oscuro) {
  document.body.classList.toggle('modo-oscuro', oscuro);
  btnTema.textContent = oscuro ? '☀' : '☽';
  btnTema.title = oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
  localStorage.setItem(TEMA_KEY, oscuro ? 'oscuro' : 'claro');
}

// Cargar preferencia guardada o del sistema
const temaGuardado = localStorage.getItem(TEMA_KEY);
if (temaGuardado) {
  aplicarTema(temaGuardado === 'oscuro');
} else {
  aplicarTema(window.matchMedia('(prefers-color-scheme: dark)').matches);
}

btnTema.addEventListener('click', () => {
  aplicarTema(!document.body.classList.contains('modo-oscuro'));
  spawnParticulasTema();
});


/* =====================
   3. PARTÍCULAS AL CAMBIAR TEMA
   ===================== */
function spawnParticulasTema() {
  const x = btnTema.getBoundingClientRect();
  const cx = x.left + x.width / 2;
  const cy = x.top  + x.height / 2;
  const emojis = ['✦', '✧', '·', '⊹', '★'];

  for (let i = 0; i < 10; i++) {
    const p = document.createElement('span');
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.cssText = `
      position: fixed;
      left: ${cx}px; top: ${cy}px;
      font-size: ${10 + Math.random() * 10}px;
      color: var(--accent);
      pointer-events: none;
      z-index: 9998;
      opacity: 1;
      transition: transform 0.7s ease-out, opacity 0.7s ease-out;
    `;
    document.body.appendChild(p);

    const angle = (Math.PI * 2 / 10) * i;
    const dist  = 50 + Math.random() * 60;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        p.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0)`;
        p.style.opacity   = '0';
      });
    });

    setTimeout(() => p.remove(), 750);
  }
}


/* =====================
   4. MODAL — PLACA MADRE
   ===================== */
const modal    = document.getElementById('modal-info');
const btnAbrir = document.getElementById('btn-diagnostico');
const btnCerrar = document.getElementById('btn-cerrar');

if (modal && btnAbrir) {
  btnAbrir.addEventListener('click', () => {
    modal.showModal();
    modal.setAttribute('data-visible', 'true');
  });
}

if (btnCerrar) {
  btnCerrar.addEventListener('click', () => {
    cerrarModal();
  });
}

modal?.addEventListener('click', e => {
  if (e.target === modal) cerrarModal();
});

function cerrarModal() {
  modal.removeAttribute('data-visible');
  modal.close();
}

// Cerrar con Escape ya es nativo en <dialog>, pero agregamos animación si se desea
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal?.open) cerrarModal();
});


/* =====================
   5. SCROLL REVEAL
   ===================== */
const observerOpciones = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px',
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOpciones);

// Inyectar estilos de animación dinámicamente
const styleReveal = document.createElement('style');
styleReveal.textContent = `
  .tarjeta, .caja-destacada {
    opacity: 0;
    transform: translateY(28px);
    transition: opacity 0.55s ease, transform 0.55s ease;
  }
  .tarjeta.visible, .caja-destacada.visible {
    opacity: 1;
    transform: translateY(0);
  }
`;
document.head.appendChild(styleReveal);

document.querySelectorAll('.tarjeta, .caja-destacada').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 60}ms`;
  observer.observe(el);
});


/* =====================
   6. NAV ACTIVO AL HACER SCROLL
   ===================== */
const secciones  = document.querySelectorAll('main section[id]');
const navLinks   = document.querySelectorAll('nav a');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.classList.toggle(
          'nav-activo',
          a.getAttribute('href') === `#${entry.target.id}`
        );
      });
    }
  });
}, { rootMargin: '-30% 0px -60% 0px' });

secciones.forEach(s => navObserver.observe(s));

// Estilos para nav-activo
const styleNav = document.createElement('style');
styleNav.textContent = `
  nav a.nav-activo {
    color: #fff;
    background-color: rgba(59,130,246,0.18);
  }
`;
document.head.appendChild(styleNav);


/* =====================
   7. EFECTO TYPING EN H1
   ===================== */
const h1 = document.querySelector('#inicio h1');
if (h1) {
  const textoOriginal = h1.innerHTML; // conserva el <span class="accent">
  const textoPlano    = h1.textContent;
  h1.innerHTML = '';
  h1.style.minHeight = h1.offsetHeight + 'px';

  let i = 0;
  const cursor2 = document.createElement('span');
  cursor2.textContent = '|';
  cursor2.style.cssText = 'color: var(--accent); animation: parpadeo 0.85s step-end infinite;';

  const styleParpadeo = document.createElement('style');
  styleParpadeo.textContent = `
    @keyframes parpadeo { 50% { opacity: 0; } }
  `;
  document.head.appendChild(styleParpadeo);

  h1.appendChild(cursor2);

  function escribir() {
    if (i < textoPlano.length) {
      const char = document.createTextNode(textoPlano[i]);
      h1.insertBefore(char, cursor2);
      i++;
      setTimeout(escribir, 60 + Math.random() * 40);
    } else {
      // Al terminar: reemplazar con HTML original (con colores) y quitar cursor
      setTimeout(() => {
        h1.innerHTML = textoOriginal;
        h1.style.minHeight = '';
      }, 400);
    }
  }

  // Arrancar después de un momento
  setTimeout(escribir, 600);
}


/* =====================
   8. CONTADOR ANIMADO (chips / specs)
   ===================== */
function animarContador(el, desde, hasta, duracion, sufijo = '') {
  const inicio = performance.now();
  function paso(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const ease = 1 - Math.pow(1 - progreso, 3); // ease-out cubic
    el.textContent = Math.round(desde + (hasta - desde) * ease) + sufijo;
    if (progreso < 1) requestAnimationFrame(paso);
  }
  requestAnimationFrame(paso);
}

// Agregar bloque de stats al hero dinámicamente
const heroSection = document.querySelector('#inicio');
if (heroSection) {
  const statsDiv = document.createElement('div');
  statsDiv.className = 'hero-stats';
  statsDiv.innerHTML = `
    <div class="stat-item">
      <span class="stat-num" data-to="8">0</span>
      <span class="stat-lbl">Componentes</span>
    </div>
    <div class="stat-item">
      <span class="stat-num" data-to="2">0</span>
      <span class="stat-lbl">Proyectos IoT</span>
    </div>
    <div class="stat-item">
      <span class="stat-num" data-to="16" data-sufijo="GB">0</span>
      <span class="stat-lbl">RAM analizada</span>
    </div>
    <div class="stat-item">
      <span class="stat-num" data-to="600" data-sufijo="W">0</span>
      <span class="stat-lbl">Potencia PSU</span>
    </div>
  `;

  const styleStats = document.createElement('style');
  styleStats.textContent = `
    .hero-stats {
      display: flex;
      gap: 32px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 36px;
      padding: 24px 32px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      transition: background 0.35s, border-color 0.35s;
    }
    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .stat-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 2rem;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: -0.04em;
    }
    .stat-lbl {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
  `;
  document.head.appendChild(styleStats);
  heroSection.appendChild(statsDiv);

  // Observar para disparar contadores cuando sea visible
  const statsObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      statsDiv.querySelectorAll('.stat-num').forEach(el => {
        const hasta   = parseInt(el.dataset.to, 10);
        const sufijo  = el.dataset.sufijo || '';
        animarContador(el, 0, hasta, 1200, sufijo);
      });
      statsObserver.disconnect();
    }
  }, { threshold: 0.5 });
  statsObserver.observe(statsDiv);
}


/* =====================
   9. TOAST / NOTIFICACIÓN
   ===================== */
function mostrarToast(msg, tipo = 'info') {
  const toast = document.createElement('div');
  toast.textContent = msg;
  const colores = { info: '#3b82f6', ok: '#22c55e', warn: '#f59e0b' };
  toast.style.cssText = `
    position: fixed;
    bottom: 28px; left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: ${colores[tipo] || colores.info};
    color: white;
    padding: 10px 22px;
    border-radius: 8px;
    font-size: 0.85rem;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.3s, transform 0.3s;
    pointer-events: none;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity   = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
  });

  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(12px)';
    setTimeout(() => toast.remove(), 350);
  }, 2800);
}

// Toast al hacer clic en "Ver Ficha Técnica Completa" y otros pendientes
document.querySelectorAll('a[href="#"]').forEach(a => {
  if (!a.classList.contains('boton-accion') && !a.classList.contains('boton-secundario')) return;
  a.addEventListener('click', e => {
    e.preventDefault();
    mostrarToast('📄 Documento en preparación, próximamente disponible.', 'warn');
  });
});


/* =====================
   10. EFECTO GLITCH EN LOGO AL HACER HOVER
   ===================== */
const styleGlitch = document.createElement('style');
styleGlitch.textContent = `
  .nav-logo {
    cursor: default;
    position: relative;
    display: inline-block;
  }
  .nav-logo.glitch::before,
  .nav-logo.glitch::after {
    content: attr(data-text);
    position: absolute;
    top: 0; left: 0;
    color: #e2e8f0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.95rem;
    font-weight: 500;
  }
  .nav-logo.glitch::before {
    color: #f87171;
    clip-path: polygon(0 0, 100% 0, 100% 35%, 0 35%);
    transform: translate(-2px, 0);
    animation: glitch-top 0.3s steps(2) forwards;
  }
  .nav-logo.glitch::after {
    color: #60a5fa;
    clip-path: polygon(0 65%, 100% 65%, 100% 100%, 0 100%);
    transform: translate(2px, 0);
    animation: glitch-bot 0.3s steps(2) forwards;
  }
  @keyframes glitch-top {
    0%   { transform: translate(-2px, -1px); }
    50%  { transform: translate(2px, 1px); }
    100% { transform: translate(0, 0); }
  }
  @keyframes glitch-bot {
    0%   { transform: translate(2px, 1px); }
    50%  { transform: translate(-2px, -1px); }
    100% { transform: translate(0, 0); }
  }
`;
document.head.appendChild(styleGlitch);

const navLogo = document.querySelector('.nav-logo');
if (navLogo) {
  navLogo.dataset.text = navLogo.textContent;

  navLogo.addEventListener('mouseenter', () => {
    navLogo.classList.add('glitch');
    setTimeout(() => navLogo.classList.remove('glitch'), 320);
  });

  // Easter egg: doble clic en logo
  let clickCount = 0;
  navLogo.addEventListener('click', () => {
    clickCount++;
    if (clickCount === 2) {
      clickCount = 0;
      activarMatrixMode();
    }
    setTimeout(() => { clickCount = 0; }, 500);
  });
}


/* =====================
   11. EASTER EGG — MODO MATRIX (doble clic en logo)
   ===================== */
function activarMatrixMode() {
  const canvas = document.createElement('canvas');
  canvas.id = 'matrix-canvas';
  canvas.style.cssText = `
    position: fixed; inset: 0;
    z-index: 10000;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.4s;
  `;
  document.body.appendChild(canvas);

  requestAnimationFrame(() => { canvas.style.opacity = '0.15'; });

  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const cols   = Math.floor(canvas.width / 16);
  const drops  = Array(cols).fill(1);
  const chars  = 'ABCDEF01ΔΩπ∑∇λ∫μ≈≠';

  let matrixRaf;
  function dibujar() {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#3b82f6';
    ctx.font = '14px JetBrains Mono, monospace';

    drops.forEach((y, i) => {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * 16, y * 16);
      if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });

    matrixRaf = requestAnimationFrame(dibujar);
  }
  matrixRaf = requestAnimationFrame(dibujar);

  mostrarToast('🖥️  MODO MATRIX ACTIVADO — click para salir', 'info');

  document.addEventListener('click', function salir() {
    cancelAnimationFrame(matrixRaf);
    canvas.style.opacity = '0';
    setTimeout(() => canvas.remove(), 500);
    document.removeEventListener('click', salir);
  }, { once: false });

  setTimeout(() => {
    cancelAnimationFrame(matrixRaf);
    canvas.style.opacity = '0';
    setTimeout(() => canvas.remove(), 500);
  }, 8000);
}


/* =====================
   12. BOTÓN "VOLVER ARRIBA" FLOTANTE
   ===================== */
const btnTop = document.createElement('button');
btnTop.innerHTML = '↑';
btnTop.title = 'Volver al inicio';
btnTop.style.cssText = `
  position: fixed;
  bottom: 28px; right: 24px;
  width: 42px; height: 42px;
  background: var(--accent);
  color: white;
  border: none; border-radius: 50%;
  font-size: 1.1rem; font-weight: 700;
  cursor: pointer;
  z-index: 1050;
  opacity: 0;
  transform: scale(0.7);
  transition: opacity 0.3s, transform 0.3s, background-color 0.2s;
  box-shadow: 0 4px 16px rgba(59,130,246,0.4);
  line-height: 1;
`;
document.body.appendChild(btnTop);

btnTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

btnTop.addEventListener('mouseenter', () => {
  btnTop.style.background = 'var(--accent-dk)';
  btnTop.style.transform  = 'scale(1.1)';
});
btnTop.addEventListener('mouseleave', () => {
  btnTop.style.background = 'var(--accent)';
  btnTop.style.transform  = 'scale(1)';
});

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    btnTop.style.opacity   = '1';
    btnTop.style.transform = 'scale(1)';
  } else {
    btnTop.style.opacity   = '0';
    btnTop.style.transform = 'scale(0.7)';
  }
}, { passive: true });


/* =====================
   13. HIGHLIGHT DINÁMICO EN TARJETAS (mouse spotlight)
   ===================== */
document.querySelectorAll('.tarjeta').forEach(tarjeta => {
  tarjeta.addEventListener('mousemove', e => {
    const rect = tarjeta.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    tarjeta.style.background = `
      radial-gradient(circle at ${x}% ${y}%,
        rgba(59,130,246,0.06) 0%,
        var(--surface) 70%)
    `;
  });
  tarjeta.addEventListener('mouseleave', () => {
    tarjeta.style.background = '';
  });
});


/* =====================
   14. INDICADOR DE PROGRESO DE LECTURA
   ===================== */
const progressBar = document.createElement('div');
progressBar.style.cssText = `
  position: fixed; top: 0; left: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--accent), #a78bfa);
  width: 0%; z-index: 9000;
  transition: width 0.1s linear;
  pointer-events: none;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
  const total   = document.documentElement.scrollHeight - window.innerHeight;
  const progreso = total > 0 ? (window.scrollY / total) * 100 : 0;
  progressBar.style.width = progreso + '%';
}, { passive: true });


/* =====================
   15. INIT — mensaje de consola geek
   ===================== */
console.log('%c⚙ Portafolio de Hardware :: PC Tamy', 'color:#3b82f6;font-family:monospace;font-size:14px;font-weight:bold;');
console.log('%c Doble clic en el logo para activar el easter egg 👾', 'color:#64748b;font-family:monospace;font-size:11px;');