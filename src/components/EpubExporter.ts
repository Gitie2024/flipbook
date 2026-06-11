/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import JSZip from 'jszip';
import { Book } from '../types';

/**
 * Converts a data URL (Base64 file or raw SVG) into a binary Uint8Array
 */
function parseDataUrl(dataUrl: string): { mime: string; data: Uint8Array; extension: string } | null {
  if (!dataUrl || !dataUrl.startsWith('data:')) return null;

  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;

    const header = parts[0];
    const encodedBody = parts[1];

    // Detect MIME type
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';

    // Map MIME type to a logical extension
    let extension = 'png';
    if (mime.includes('svg')) {
      extension = 'svg';
    } else if (mime.includes('jpeg') || mime.includes('jpg')) {
      extension = 'jpg';
    } else if (mime.includes('webp')) {
      extension = 'webp';
    } else if (mime.includes('gif')) {
      extension = 'gif';
    }

    const isBase64 = header.indexOf('base64') >= 0;

    if (isBase64) {
      const binaryString = atob(encodedBody);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return { mime, data: bytes, extension };
    } else {
      // Decode URL encoded text, e.g. SVG
      const decodedText = decodeURIComponent(encodedBody);
      const encoder = new TextEncoder();
      const bytes = encoder.encode(decodedText);
      return { mime, data: bytes, extension };
    }
  } catch (error) {
    console.error('Error parsing data URL:', error);
    return null;
  }
}

/**
 * Generates an EPUB 3.0 document as a Blob from a Book data object
 */
export async function exportBookToEpub(book: Book): Promise<Blob> {
  const zip = new JSZip();

  // 1. mimetype: MUST be placed first, uncompressed (STORE)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // 2. META-INF/container.xml
  const containerXml = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;
  zip.file('META-INF/container.xml', containerXml);

  // Parse images and organize them in image folders
  const manifestItems: string[] = [];
  const spineItems: string[] = [];
  const imagesFolder = zip.folder('OEBPS/images');
  
  let coverImgFilename = '';
  if (book.coverImage) {
    const imgData = parseDataUrl(book.coverImage);
    if (imgData && imagesFolder) {
      coverImgFilename = `cover.${imgData.extension}`;
      imagesFolder.file(coverImgFilename, imgData.data);
      manifestItems.push(`<item id="cover-image" href="images/${coverImgFilename}" media-type="${imgData.mime}" properties="cover-image" />`);
    }
  }

  // Handle interior pages and their images
  const pageImagesFilenames: string[] = [];
  book.pages.forEach((page, index) => {
    if (page.image && imagesFolder) {
      const imgData = parseDataUrl(page.image);
      if (imgData) {
        const filename = `page_${index + 1}.${imgData.extension}`;
        imagesFolder.file(filename, imgData.data);
        pageImagesFilenames.push(filename);
        manifestItems.push(`<item id="img-page-${index + 1}" href="images/${filename}" media-type="${imgData.mime}" />`);
      } else {
        pageImagesFilenames.push('');
      }
    } else {
      pageImagesFilenames.push('');
    }
  });

  // 3. OEBPS/styles.css stylesheet
  const stylesCss = `body {
  font-family: "Georgia", "Times New Roman", serif;
  margin: 1.5em;
  padding: 0;
  background-color: #ffffff;
  color: #1a1a1a;
  line-height: 1.6;
}
h1 {
  font-family: inherit;
  font-size: 2.2em;
  text-align: center;
  color: #2c3e50;
  margin-top: 1.5em;
}
.author {
  font-size: 1.2em;
  text-align: center;
  font-style: italic;
  color: #7f8c8d;
  margin-bottom: 2em;
}
.cover-container {
  text-align: center;
  margin: 2em auto;
}
.cover-img {
  max-width: 100%;
  max-height: 70vh;
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
  border-radius: 8px;
}
.page-container {
  display: block;
  margin: 2em auto;
  text-align: center;
}
.page-img {
  max-width: 100%;
  max-height: 50vh;
  margin: 0 auto 1.5em auto;
  border-radius: 6px;
  box-shadow: 0 3px 8px rgba(0,0,0,0.1);
}
.page-text {
  font-size: 1.15em;
  text-align: justify;
  text-indent: 1.5em;
  margin: 1.5em 0;
  white-space: pre-wrap;
}
.nav-link {
  display: block;
  text-align: center;
  margin-top: 2em;
  color: #2980b9;
  text-decoration: none;
}
`;
  zip.file('OEBPS/styles.css', stylesCss);

  // 4. Generate Book Pages XHTML elements
  // Playfair / Cover content
  const coverHtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="fr">
<head>
    <title>${escapeXml(book.title)}</title>
    <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
    <div class="cover-container">
        <h1>${escapeXml(book.title)}</h1>
        <p class="author">Par ${escapeXml(book.author)}</p>
        ${coverImgFilename ? `<img class="cover-img" src="images/${coverImgFilename}" alt="Couverture de ${escapeXml(book.title)}" />` : ''}
    </div>
</body>
</html>`;
  zip.file('OEBPS/cover.xhtml', coverHtml);
  manifestItems.push('<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml" />');
  spineItems.push('<itemref idref="cover" />');

  // Interior individual page documents
  book.pages.forEach((page, index) => {
    const pageId = `page_${index + 1}`;
    const imgFilename = pageImagesFilenames[index];
    
    const pageXhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="fr">
<head>
    <title>Page ${index + 1}</title>
    <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
    <div class="page-container">
        ${imgFilename ? `<div style="text-align:center;"><img class="page-img" src="images/${imgFilename}" alt="Illustration Page ${index + 1}" /></div>` : ''}
        <div class="page-text">
            ${escapeXml(page.text).replace(/\n/g, '<br />')}
        </div>
    </div>
</body>
</html>`;
    zip.file(`OEBPS/${pageId}.xhtml`, pageXhtml);
    manifestItems.push(`<item id="${pageId}" href="${pageId}.xhtml" media-type="application/xhtml+xml" />`);
    spineItems.push(`<itemref idref="${pageId}" />`);
  });

  // Table of Contents XHTML EPUB3
  const tocHtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="fr">
<head>
    <title>Table des Matières</title>
    <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
    <nav epub:type="toc" id="toc">
        <h1>Table des Matières</h1>
        <ol>
            <li><a href="cover.xhtml">Page de Couverture</a></li>
            ${book.pages.map((_, idx) => `            <li><a href="page_${idx + 1}.xhtml">Chapitre ${idx + 1}</a></li>`).join('\n')}
        </ol>
    </nav>
</body>
</html>`;
  zip.file('OEBPS/toc.xhtml', tocHtml);
  manifestItems.push('<item id="toc" href="toc.xhtml" media-type="application/xhtml+xml" properties="nav" />');

  // 5. OEBPS/content.opf Packaging metadata XML
  const bookUUID = `urn:uuid:${generateUUID()}`;
  const contentOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="pub-id" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">${bookUUID}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator id="creator">${escapeXml(book.author)}</dc:creator>
    <dc:language>fr</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().substring(0, 19)}Z</meta>
  </metadata>
  <manifest>
    <item id="styles" href="styles.css" media-type="text/css" />
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine>
    ${spineItems.join('\n    ')}
  </spine>
</package>`;
  zip.file('OEBPS/content.opf', contentOpf);

  // Generate EPUB package as Blob
  const dataBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  return dataBlob;
}

function escapeXml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateUUID(): string {
  // Simple RFC4122 v4 UUID generator for unique epubs client-side
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
