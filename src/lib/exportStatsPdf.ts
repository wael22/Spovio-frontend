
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

    const sliceImgData = sliceCanvas.toDataURL('image/png');
    const sliceHeightMm = sliceHeightPx / pxPerMm;
    pdf.addImage(sliceImgData, 'PNG', margin, topOffset, contentWidth, sliceHeightMm);

    sourceY += sliceHeightPx;
    pageIndex++;
  }

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}
