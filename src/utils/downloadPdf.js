const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const MARGIN = 92;

function makeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PDF canvas is not available.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  return { canvas, context, y: 0 };
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Could not render the PDF page.'));
        return;
      }
      blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)), reject);
    }, 'image/jpeg', 0.94);
  });
}

function concatBytes(parts) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;
  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });
  return result;
}

function ascii(value) {
  return new TextEncoder().encode(value);
}

function buildPdf(jpegPages) {
  const objects = [
    ascii('<< /Type /Catalog /Pages 2 0 R >>'),
    ascii(`<< /Type /Pages /Kids [${jpegPages.map((_, index) => `${3 + index * 3} 0 R`).join(' ')}] /Count ${jpegPages.length} >>`),
  ];

  jpegPages.forEach((jpeg, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    objects.push(ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`));
    const stream = ascii('q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ');
    objects.push(concatBytes([ascii(`<< /Length ${stream.length} >>\nstream\n`), stream, ascii('\nendstream')]));
    objects.push(concatBytes([
      ascii(`<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH} /Height ${PAGE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
      jpeg,
      ascii('\nendstream'),
    ]));
  });

  const parts = [ascii('%PDF-1.4\n')];
  const offsets = [0];
  let position = parts[0].length;
  objects.forEach((object, index) => {
    offsets.push(position);
    const wrapped = concatBytes([ascii(`${index + 1} 0 obj\n`), object, ascii('\nendobj\n')]);
    parts.push(wrapped);
    position += wrapped.length;
  });

  const xrefOffset = position;
  const xref = [
    `xref\n0 ${objects.length + 1}\n`,
    '0000000000 65535 f \n',
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`),
  ].join('');
  parts.push(ascii(`${xref}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
  return new Blob([concatBytes(parts)], { type: 'application/pdf' });
}

export async function downloadPdf({ title, filename, sections, language = 'en' }) {
  const pages = [];
  const direction = language === 'ar' ? 'rtl' : 'ltr';
  const isRtl = direction === 'rtl';
  let page;

  const startPage = () => {
    page = makeCanvas();
    const { context } = page;
    context.direction = direction;
    context.textAlign = isRtl ? 'right' : 'left';
    context.fillStyle = '#26334f';
    context.font = '700 38px Arial, sans-serif';
    context.fillText('KINEORA', isRtl ? PAGE_WIDTH - MARGIN : MARGIN, 82);
    context.fillStyle = '#467ac5';
    context.fillRect(MARGIN, 108, PAGE_WIDTH - MARGIN * 2, 4);
    context.fillStyle = '#1f293d';
    context.font = '700 34px Arial, sans-serif';
    context.fillText(title, isRtl ? PAGE_WIDTH - MARGIN : MARGIN, 168);
    page.y = 222;
    pages.push(page);
  };

  const ensureRoom = (height) => {
    if (!page || page.y + height > PAGE_HEIGHT - MARGIN - 50) startPage();
  };

  const drawWrapped = (text, options = {}) => {
    const { font = '400 25px Arial, sans-serif', color = '#354158', lineHeight = 37, indent = 0 } = options;
    const { context } = page;
    context.font = font;
    context.fillStyle = color;
    context.direction = direction;
    context.textAlign = isRtl ? 'right' : 'left';
    const x = isRtl ? PAGE_WIDTH - MARGIN - indent : MARGIN + indent;
    const maxWidth = PAGE_WIDTH - MARGIN * 2 - indent;
    const paragraphs = String(text ?? '').split('\n');
    paragraphs.forEach((paragraph) => {
      const words = paragraph.split(/\s+/).filter(Boolean);
      let line = '';
      const lines = [];
      words.forEach((word) => {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      });
      if (line || !words.length) lines.push(line);
      lines.forEach((lineText) => {
        ensureRoom(lineHeight);
        page.context.font = font;
        page.context.fillStyle = color;
        page.context.direction = direction;
        page.context.textAlign = isRtl ? 'right' : 'left';
        page.context.fillText(lineText, x, page.y);
        page.y += lineHeight;
      });
    });
  };

  startPage();
  sections.forEach((section) => {
    ensureRoom(72);
    page.context.fillStyle = '#eef0f8';
    page.context.fillRect(MARGIN, page.y - 31, PAGE_WIDTH - MARGIN * 2, 48);
    drawWrapped(section.title, { font: '700 25px Arial, sans-serif', color: '#342658', lineHeight: 40, indent: 14 });
    section.lines.forEach((line) => drawWrapped(line, { indent: 14 }));
    page.y += 18;
  });

  for (let index = 0; index < pages.length; index += 1) {
    const current = pages[index];
    current.context.direction = direction;
    current.context.textAlign = isRtl ? 'left' : 'right';
    current.context.fillStyle = '#7b8497';
    current.context.font = '18px Arial, sans-serif';
    current.context.fillText(`${index + 1} / ${pages.length}`, isRtl ? MARGIN : PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 42);
  }

  const jpegPages = await Promise.all(pages.map(({ canvas }) => canvasToJpeg(canvas)));
  const blob = buildPdf(jpegPages);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
