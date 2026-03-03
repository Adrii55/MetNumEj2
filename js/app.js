/* ═══════════════════════════════════════════════════
   MÉTODOS NUMÉRICOS — Errores en Predicción de Goles
   app.js
   ═══════════════════════════════════════════════════ */

/* ── Constante del problema ── */
const ED = 5.0; // Error deseado en %

/* ── Modelo matemático: G(n) = (3n² + 5n) / (n + 2) ── */
function modelo(n) {
  return parseFloat(((3 * n * n + 5 * n) / (n + 2)).toFixed(2));
}

/* ── Datos del experimento ──────────────────────────────
   G_ap: valores exactos del modelo para n = 1..15
   G_r:  datos experimentales (goles reales registrados)
         Con variaciones enteras ±0..1 gol respecto al modelo.
   ─────────────────────────────────────────────────────── */
const TEMPORADAS = Array.from({ length: 15 }, (_, i) => i + 1);

const GAP = TEMPORADAS.map(n => modelo(n));
// [2.67, 5.50, 7.20, 9.33, 11.36, 13.25, 15.22, 17.10,
//  19.00, 20.83, 22.69, 24.50, 26.35, 28.19, 30.00]

const GR = [3, 6, 8, 11, 14.58, 17, 20.44, 23, 26.36, 29.47, 31.80, 35.64, 37.75, 40.88, 44.42];

/* ── Cálculo de errores ─────────────────────────────── */
function calcularErrores(real, aprox) {
  const ea  = Math.abs(real - aprox);
  const er  = real !== 0 ? ea / Math.abs(real) : 0;
  const erp = er * 100;
  return {
    ea:     parseFloat(ea.toFixed(4)),
    er:     parseFloat(er.toFixed(4)),
    erp:    parseFloat(erp.toFixed(4)),
    cumple: erp <= ED
  };
}

/* ── Generar tabla unificada ────────────────────────── */
function generarTabla() {
  const tbody = document.getElementById('tabla-body');
  let cumplen = 0;
  const resultados = [];

  TEMPORADAS.forEach((n, i) => {
    const real  = GR[i];
    const aprox = GAP[i];
    const { ea, er, erp, cumple } = calcularErrores(real, aprox);

    if (cumple) cumplen++;
    resultados.push({ n, real, aprox, ea, er, erp, cumple });

    // Barra de progreso: escala máxima de 15%
    const pct    = Math.min((erp / 15) * 100, 100);
    const clEr   = cumple ? 'erp-cumple' : 'erp-no';
    const clBar  = cumple ? 'ok' : 'bad';
    const badge  = cumple
      ? '<span class="badge cumple">✅ Cumple</span>'
      : '<span class="badge no-cumple">❌ No cumple</span>';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="td-n">${n}</td>
      <td class="td-gap">${aprox.toFixed(2)}</td>
      <td class="td-gr">${real}</td>
      <td class="td-ea">${ea.toFixed(4)}</td>
      <td class="td-er">${er.toFixed(4)}</td>
      <td class="td-erp">
        <div class="bar-wrap">
          <span class="${clEr}">${erp.toFixed(4)}%</span>
          <div class="bar">
            <div class="bar-fill ${clBar}" style="width:${pct}%"></div>
          </div>
        </div>
      </td>
      <td class="td-ed">${ED.toFixed(1)}%</td>
      <td>${badge}</td>
    `;
    tbody.appendChild(tr);
  });

  // Actualizar stats
  document.getElementById('stat-cumplen').textContent   = cumplen;
  document.getElementById('stat-nocumplen').textContent = 15 - cumplen;
  document.getElementById('pct-display').textContent    = (cumplen / 15 * 100).toFixed(1) + '%';

  generarResumen(resultados);
  generarGrafica(resultados);
}

/* ── Resumen estadístico ────────────────────────────── */
function generarResumen(data) {
  const eas  = data.map(d => d.ea);
  const erps = data.map(d => d.erp);
  const prom = arr => arr.reduce((a, b) => a + b, 0) / arr.length;

  const fichas = [
    { title: 'E_a Máximo',    val: Math.max(...eas).toFixed(4)  + ' goles', sub: 'Temporada con mayor desviación', cls: 'rv-rojo'    },
    { title: 'E_a Mínimo',    val: Math.min(...eas).toFixed(4)  + ' goles', sub: 'Temporada con menor desviación', cls: 'rv-verde'   },
    { title: 'E_a Promedio',  val: prom(eas).toFixed(4)         + ' goles', sub: 'Promedio de 15 temporadas',      cls: 'rv-naranja' },
    { title: 'E_r% Máximo',   val: Math.max(...erps).toFixed(4) + '%',      sub: 'Mayor error porcentual',         cls: 'rv-rojo'    },
    { title: 'E_r% Mínimo',   val: Math.min(...erps).toFixed(4) + '%',      sub: 'Menor error porcentual',         cls: 'rv-verde'   },
    { title: 'E_r% Promedio', val: prom(erps).toFixed(4)        + '%',      sub: 'Promedio de 15 temporadas',      cls: 'rv-naranja' },
  ];

  const grid = document.getElementById('resumen-grid');
  fichas.forEach(f => {
    const div = document.createElement('div');
    div.className = 'rcard';
    div.innerHTML = `
      <h4>${f.title}</h4>
      <div class="rval ${f.cls}">${f.val}</div>
      <div class="rsub">${f.sub}</div>
    `;
    grid.appendChild(div);
  });
}

/* ── Gráfica de barras animada ──────────────────────── */
function generarGrafica(data) {
  const container = document.getElementById('chart-bars');
  const maxErp    = Math.max(...data.map(d => d.erp), ED + 2);

  data.forEach(({ n, erp, cumple }) => {
    const pct = (erp / maxErp) * 100;
    const cls = cumple ? 'ok' : 'bad';
    const col = document.createElement('div');
    col.className = 'chart-col';
    col.innerHTML = `
      <div class="chart-outer">
        <div class="chart-inner ${cls}" style="height:0%" data-target="${pct}"></div>
      </div>
      <div class="chart-n">${n}</div>
      <div class="chart-val">${erp.toFixed(1)}%</div>
    `;
    container.appendChild(col);
  });

  // Animar cuando entra al viewport
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll('.chart-inner').forEach((b, i) => {
          setTimeout(() => { b.style.height = b.dataset.target + '%'; }, i * 55);
        });
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  obs.observe(container);
}

/* ── Scroll reveal ──────────────────────────────────── */
function animarScroll() {
  const els = document.querySelectorAll('.section, .conclusion');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity   = '1';
        e.target.style.transform = 'translateY(0)';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.06 });

  els.forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(20px)';
    el.style.transition = `opacity 0.6s ${i * 0.05}s ease, transform 0.6s ${i * 0.05}s ease`;
    obs.observe(el);
  });
}

/* ── Contador animado para stats ────────────────────── */
function animarContador(el, fin) {
  let v = 0;
  const step  = fin / 40;
  const timer = setInterval(() => {
    v = Math.min(v + step, fin);
    el.textContent = Math.round(v);
    if (v >= fin) clearInterval(timer);
  }, 30);
}

/* ── Inicialización ─────────────────────────────────── */
window.addEventListener('load', () => {
  generarTabla();
  animarScroll();

  setTimeout(() => {
    const elC = document.getElementById('stat-cumplen');
    const elN = document.getElementById('stat-nocumplen');
    animarContador(elC, parseInt(elC.textContent));
    animarContador(elN, parseInt(elN.textContent));
  }, 400);
});
