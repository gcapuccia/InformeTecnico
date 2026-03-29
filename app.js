// ── ESTADO GLOBAL ──
const photos = { antes: [], despues: [], otras: [], hallazgos: [] };
let logoDataUrl = null;

// ── INIT ──
const today = new Date();

document.getElementById('date-display').textContent =
  today.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

document.getElementById('fecha').value = today.toISOString().split('T')[0];

// ── LOGO ──
function loadLogo(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    logoDataUrl = e.target.result;
    const preview = document.getElementById('logo-preview');
    preview.innerHTML = `<img src="${logoDataUrl}" alt="Logo">`;
  };
  reader.readAsDataURL(file);
}

// ── FOTOS ──
function triggerUpload(section) {
  document.getElementById('input-' + section).click();
}

function handlePhotos(input, section) {
  const files = Array.from(input.files);
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      photos[section].push({ dataUrl: e.target.result, caption: '' });
      renderGrid(section);
    };
    reader.readAsDataURL(file);
  });
  input.value = '';
}

function renderGrid(section) {
  const grid = document.getElementById('grid-' + section);
  grid.innerHTML = '';

  photos[section].forEach((photo, idx) => {
    const thumb = document.createElement('div');
    thumb.className = 'photo-thumb';
    thumb.innerHTML = `
      <img src="${photo.dataUrl}" alt="foto ${idx + 1}">
      <button class="remove-btn" onclick="removePhoto('${section}', ${idx})">×</button>
      <input class="caption-input" placeholder="Leyenda..." value="${photo.caption}"
        oninput="photos['${section}'][${idx}].caption = this.value">
    `;
    grid.appendChild(thumb);
  });

  const addBtn = document.createElement('div');
  addBtn.className = 'photo-add-btn';
  addBtn.onclick = () => triggerUpload(section);
  addBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M12 5v14M5 12h14"/>
    </svg>
    Agregar
  `;
  grid.appendChild(addBtn);
}

function removePhoto(section, idx) {
  photos[section].splice(idx, 1);
  renderGrid(section);
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── HELPERS PDF ──
function val(id) {
  return document.getElementById(id)?.value?.trim() || '';
}

function loadImage(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload  = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}

function getImgFormat(dataUrl) {
  if (dataUrl.startsWith('data:image/png'))  return 'PNG';
  if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
  return 'JPEG';
}

// ── GENERAR PDF ──
async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });

  const W = 210, H = 297;
  const marginL = 18, marginR = 18, marginT = 18;
  const contentW = W - marginL - marginR;
  let y = marginT;

  const AMBER = [240, 165, 0];
  const DARK  = [20, 20, 20];
  const GRAY  = [80, 80, 80];
  const LIGHT = [245, 244, 240];
  const WHITE = [255, 255, 255];
  const BORDER= [210, 208, 200];

  // ── MEMBRETE PRIMERA PÁGINA ──
  doc.setFillColor(...DARK);
  doc.rect(0, 0, W, 38, 'F');
  doc.setFillColor(...AMBER);
  doc.rect(0, 38, W, 2, 'F');

  // Logo
  let logoX = marginL;
  if (logoDataUrl) {
    try {
      const fmt = getImgFormat(logoDataUrl);
      doc.addImage(logoDataUrl, fmt, marginL, 6, 0, 26);
      const img = await loadImage(logoDataUrl);
      const logoW = 26 * (img.width / img.height);
      logoX = marginL + logoW + 10;
    } catch (e) {}
  }

  // Nombre empresa
  const empresa = val('empresa') || 'Informe Técnico';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...WHITE);
  doc.text(empresa, logoX, 17);

  // Técnico + contacto
  const tecnico  = val('tecnico');
  const cargo    = val('cargo');
  const contacto = val('contacto');
  const email    = val('email');
  const contactLine = [contacto, email].filter(Boolean).join('  |  ');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 198, 190);
  if (tecnico) doc.text(tecnico + (cargo ? ' · ' + cargo : ''), logoX, 24);
  if (contactLine) doc.text(contactLine, logoX, 30);

  // Fecha (derecha)
  const fechaStr = val('fecha')
    ? new Date(val('fecha') + 'T12:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })
    : today.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...AMBER);
  doc.text(fechaStr, W - marginR, 24, { align: 'right' });

  y = 50;

  // ── HELPERS INTERNOS DEL PDF ──
  function checkPage(needed = 20) {
    if (y + needed > H - 20) {
      doc.addPage();
      doc.setFillColor(...DARK);
      doc.rect(0, 0, W, 10, 'F');
      doc.setFillColor(...AMBER);
      doc.rect(0, 10, W, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...WHITE);
      doc.text(empresa, marginL, 7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 178, 170);
      doc.text(fechaStr, W - marginR, 7, { align: 'right' });
      y = 20;
    }
  }

  function sectionTitle(label) {
    doc.setFillColor(...AMBER);
    doc.rect(marginL, y, 3, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...AMBER);
    doc.text(label.toUpperCase(), marginL + 6, y + 4.5);
    y += 11;
  }

  function fieldRow(label, value) {
    if (!value) return;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(label.toUpperCase(), marginL, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 30, 30);
    const lines = doc.splitTextToSize(value, contentW);
    doc.text(lines, marginL, y);
    y += lines.length * 5 + 4;
  }

  // ── SECCIÓN: DATOS DEL TRABAJO ──
  sectionTitle('Datos del trabajo');

  // Calcular altura exacta antes de dibujar el fondo de la card
  const cardStartY = y - 2;
  const sitioLines = val('sitio')        ? doc.splitTextToSize(val('sitio'),        contentW - 12) : [];
  const emplLines  = val('emplazamiento') ? doc.splitTextToSize(val('emplazamiento'), contentW - 12) : [];
  const cardH = (sitioLines.length ? 4.5 + sitioLines.length * 5 + 5 : 0)
              + (emplLines.length  ? 4.5 + emplLines.length  * 5 + 5 : 0)
              + 6;

  // Fondo dibujado PRIMERO, texto encima
  doc.setFillColor(...LIGHT);
  doc.roundedRect(marginL, cardStartY, contentW, cardH, 3, 3, 'F');
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginL, cardStartY, contentW, cardH, 3, 3, 'S');

  let yc = cardStartY + 6;
  function fieldInCard(label, value) {
    if (!value) return;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(label.toUpperCase(), marginL + 6, yc);
    yc += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 30, 30);
    const lines = doc.splitTextToSize(value, contentW - 12);
    doc.text(lines, marginL + 6, yc);
    yc += lines.length * 5 + 5;
  }
  fieldInCard('Sitio / Cliente', val('sitio'));
  fieldInCard('Emplazamiento / Dirección', val('emplazamiento'));

  y = cardStartY + cardH + 8;
  checkPage(40);

  // ── SECCIÓN: DESCRIPCIÓN ──
  sectionTitle('Descripción del trabajo');
  fieldRow('Descripción', val('descripcion'));
  checkPage(30);
  fieldRow('Reclamo / Problema detectado', val('reclamo'));
  checkPage(30);
  fieldRow('Solución aplicada', val('solucion'));

  // ── SECCIÓN: FOTOGRAFÍAS ──
  const secciones = [
    { key: 'antes',     label: 'Fotografías — Antes',                       color: [52, 160, 100]  },
    { key: 'despues',   label: 'Fotografías — Después',                     color: [220, 140, 0]   },
    { key: 'otras',     label: 'Fotografías — Detalles / Materiales',       color: [100, 120, 200] },
    { key: 'hallazgos', label: 'Fotografías — Hallazgos fuera del trabajo', color: [200, 60, 60]   },
  ];

  for (const sec of secciones) {
    const list = photos[sec.key];
    if (!list.length) continue;

    checkPage(50);
    doc.setFillColor(...sec.color);
    doc.rect(marginL, y, 3, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...sec.color);
    doc.text(sec.label.toUpperCase(), marginL + 6, y + 4.5);
    y += 13;

    const photoW = (contentW - 8) / 2;
    const photoH = photoW * 0.75;

    for (let i = 0; i < list.length; i += 2) {
      checkPage(photoH + 20);
      for (let j = 0; j < 2; j++) {
        const photo = list[i + j];
        if (!photo) continue;
        const x = marginL + j * (photoW + 8);

        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.3);
        doc.roundedRect(x, y, photoW, photoH, 2, 2, 'S');

        try {
          const fmt = getImgFormat(photo.dataUrl);
          doc.addImage(photo.dataUrl, fmt, x + 0.5, y + 0.5, photoW - 1, photoH - 1);
        } catch (e) {}

        if (photo.caption) {
          doc.setFillColor(230, 228, 220);
          doc.roundedRect(x, y + photoH - 8, photoW, 8, 0, 0, 'F');
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.5);
          doc.setTextColor(60, 60, 60);
          const cap = doc.splitTextToSize(photo.caption, photoW - 6);
          doc.text(cap[0], x + 3, y + photoH - 3.5);
        }

        // Número de foto
        doc.setFillColor(...sec.color);
        doc.circle(x + 6, y + 6, 4, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text(String(i + j + 1), x + 6, y + 6.8, { align: 'center' });
      }
      y += photoH + 10;
    }
    y += 4;
  }

  // ── FOOTER EN TODAS LAS PÁGINAS ──
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFillColor(230, 228, 220);
    doc.rect(0, H - 12, W, 12, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...GRAY);
    doc.text(empresa, marginL, H - 5.5);
    doc.text(`Pág. ${p} / ${pageCount}`, W - marginR, H - 5.5, { align: 'right' });
    if (contactLine) doc.text(contactLine, W / 2, H - 5.5, { align: 'center' });
  }

  const filename = `informe_${(val('sitio') || 'tecnico').replace(/\s+/g, '_')}_${val('fecha') || 'sin-fecha'}.pdf`;
  doc.save(filename);
  showToast('✓ PDF generado: ' + filename);
}
