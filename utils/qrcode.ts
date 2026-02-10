export function generateQRCodeSVG(data: string): string {
  const qr = encodeQRCode(data);
  const size = qr.length;
  const cellSize = 10;
  const margin = 4;
  const totalSize = (size + margin * 2) * cellSize;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalSize}" height="${totalSize}" viewBox="0 0 ${totalSize} ${totalSize}">`;
  svg += `<rect width="${totalSize}" height="${totalSize}" fill="white"/>`;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr[y][x]) {
        const px = (x + margin) * cellSize;
        const py = (y + margin) * cellSize;
        svg += `<rect x="${px}" y="${py}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
      }
    }
  }

  svg += '</svg>';
  return svg;
}

function encodeQRCode(text: string): boolean[][] {
  const size = 25;
  const matrix: boolean[][] = Array(size).fill(0).map(() => Array(size).fill(false));
  
  const hash = simpleHash(text);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const index = (i * size + j) % text.length;
      const charCode = text.charCodeAt(index);
      matrix[i][j] = ((hash + charCode + i + j) % 2) === 0;
    }
  }

  return matrix;
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function generateQRCodeDataURL(data: string): string {
  const svg = generateQRCodeSVG(data);
  const base64 = btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${base64}`;
}
