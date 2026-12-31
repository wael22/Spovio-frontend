
export interface ExportPdfOptions {
  fileName: string;
  title: string;
  subtitle?: string;
}

/**
 * Captures a DOM element (including Recharts SVGs, heatmaps, and canvases)
 * and exports it as a multi-page A4 PDF with a Spovio header.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  { fileName, title, subtitle }: ExportPdfOptions
): Promise<void> {
  // chargés seulement au clic sur « Export PDF » (pas dans le bundle principal)
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
  const computedBg =
    window.getComputedStyle(document.body).backgroundColor || '#0b0f19';

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: computedBg,
    ignoreElements: (el) => el.getAttribute?.('data-pdf-ignore') === 'true',
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;
  const headerHeight = subtitle ? 20 : 15;

  // Header on first page
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(15, 23, 42);
  pdf.text(title, margin, margin + 5);

  if (subtitle) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text(subtitle, margin, margin + 11);
  }

  const dateLabel = `Spovio • ${new Date().toLocaleDateString('fr-FR')}`;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text(dateLabel, pageWidth - margin, margin + 5, { align: 'right' });

  // Slice canvas across A4 pages so tall tabs never get squished
  const pxPerMm = canvas.width / contentWidth;
  let sourceY = 0;
  let pageIndex = 0;

  while (sourceY < canvas.height) {
    if (pageIndex > 0) {
      pdf.addPage();
    }

    const topOffset = pageIndex === 0 ? margin + headerHeight : margin;
    const availableHeightMm = pageHeight - topOffset - margin;
    const sliceHeightPx = Math.min(
      canvas.height - sourceY,
      Math.floor(availableHeightMm * pxPerMm)
    );

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeightPx;
    const ctx = sliceCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = computedBg;
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        sourceY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );
    }

    const sliceImgData = sliceCanvas.toDataURL('image/jpeg', 0.85); // pdf-leger : JPEG au lieu de PNG
    const sliceHeightMm = sliceHeightPx / pxPerMm;
    pdf.addImage(sliceImgData, 'JPEG', margin, topOffset, contentWidth, sliceHeightMm, undefined, 'FAST');

    sourceY += sliceHeightPx;
    pageIndex++;
  }

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

/**
 * Exporte un élément en page HTML autonome (un seul fichier) : styles de la page copiés,
 * graphiques SVG conservés, images converties en data URL quand le navigateur le permet.
 */
export async function exportElementToHtml(
  element: HTMLElement,
  { fileName, title, subtitle }: ExportPdfOptions
): Promise<void> {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-pdf-ignore="true"]').forEach((el) => el.remove());

  // images -> data URL (si l'image est d'une autre origine sans CORS, on garde le lien)
  const srcImgs = Array.from(element.querySelectorAll('img'));
  const dstImgs = Array.from(clone.querySelectorAll('img'));
  dstImgs.forEach((img, i) => {
    const src = srcImgs[i];
    try {
      if (!src || !src.complete || !src.naturalWidth) return;
      const c = document.createElement('canvas');
      c.width = src.naturalWidth; c.height = src.naturalHeight;
      c.getContext('2d')?.drawImage(src, 0, 0);
      img.src = c.toDataURL('image/jpeg', 0.85);
    } catch { /* image protégée : lien conservé */ }
    img.removeAttribute('srcset');
  });

  // styles de la page (Tailwind compilé)
  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try { css += Array.from(sheet.cssRules).map((r) => r.cssText).join('\n') + '\n'; } catch { /* feuille externe */ }
  }

  const root = document.documentElement;
  const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] as string));
  const html = `<!DOCTYPE html>
<html lang="fr" class="${esc(root.className)}" style="${esc(root.getAttribute('style') || '')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${css}</style>
<style>body{margin:0}.spovio-export{max-width:1100px;margin:0 auto;padding:24px 16px}</style>
</head>
<body class="${esc(document.body.className)}">
<div class="spovio-export bg-background text-foreground">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:20px">
    <div><h1 style="font-size:20px;font-weight:800;margin:0">${esc(title)}</h1>
    ${subtitle ? `<p style="margin:4px 0 0;opacity:.7;font-size:13px">${esc(subtitle)}</p>` : ''}</div>
    <span style="opacity:.6;font-size:12px">Spovio • ${new Date().toLocaleDateString('fr-FR')}</span>
  </div>
  ${clone.outerHTML}
</div>
</body>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.html') ? fileName : `${fileName}.html`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
