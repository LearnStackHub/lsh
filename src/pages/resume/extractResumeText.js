async function extractPdfText(file) {
  const pdfjsLib = await import('pdfjs-dist');
  const pdfWorkerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const parts = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (pageText) parts.push(pageText);
  }

  return parts.join('\n\n').trim();
}

async function extractDocxText(file) {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return String(result.value || '').replace(/\s+\n/g, '\n').trim();
}

export async function extractResumeTextFromFile(file) {
  const lower = (file?.name || '').toLowerCase();
  if (!file) return '';
  if (/\.(txt|md|rtf)$/i.test(lower)) {
    return (await file.text()).trim();
  }
  if (/\.pdf$/i.test(lower)) {
    return extractPdfText(file);
  }
  if (/\.docx$/i.test(lower)) {
    return extractDocxText(file);
  }
  throw new Error('Unsupported file. Upload PDF, DOCX, or TXT.');
}
