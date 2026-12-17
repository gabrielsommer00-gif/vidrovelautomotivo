export interface ProcessedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  trimmedMargins: boolean;
  sizeKB: number;
}

interface ProcessOptions {
  maxWidth?: number;
  maxHeight?: number;
  maxBytes?: number;
  autoTrimBorders?: boolean;
}

function isNearEdgeColor(
  r: number,
  g: number,
  b: number,
  edgeR: number,
  edgeG: number,
  edgeB: number,
  tolerance = 22
): boolean {
  return (
    Math.abs(r - edgeR) <= tolerance &&
    Math.abs(g - edgeG) <= tolerance &&
    Math.abs(b - edgeB) <= tolerance
  );
}

/**
 * Detecta bordas uniformes (ex.: barras pretas/brancas de capturas ou margens excessivas)
 * sem cortar o produto nem alterar proporções ou cores reais.
 */
function detectSafeTrimBounds(
  canvas: HTMLCanvasElement
): { sx: number; sy: number; sw: number; sh: number; trimmed: boolean } {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  if (!ctx || w < 40 || h < 40) {
    return { sx: 0, sy: 0, sw: w, sh: h, trimmed: false };
  }

  const imageData = ctx.getImageData(0, 0, w, h).data;
  const getPixel = (x: number, y: number): [number, number, number] => {
    const i = (y * w + x) * 4;
    return [imageData[i], imageData[i + 1], imageData[i + 2]];
  };

  // Amostra cantos apenas para bordas claramente uniformes (ex.: branco puro ou preto puro)
  const [tlR, tlG, tlB] = getPixel(1, 1);
  const [brR, brG, brB] = getPixel(w - 2, h - 2);
  const isUniformLight =
    tlR > 235 && tlG > 235 && tlB > 235 && brR > 235 && brG > 235 && brB > 235;
  const isUniformDark =
    tlR < 20 && tlG < 20 && tlB < 20 && brR < 20 && brG < 20 && brB < 20;

  if (!isUniformLight && !isUniformDark) {
    return { sx: 0, sy: 0, sw: w, sh: h, trimmed: false };
  }

  const edgeR = Math.round((tlR + brR) / 2);
  const edgeG = Math.round((tlG + brG) / 2);
  const edgeB = Math.round((tlB + brB) / 2);

  const isRowUniform = (y: number): boolean => {
    let matches = 0;
    const step = Math.max(1, Math.floor(w / 80));
    let total = 0;
    for (let x = 0; x < w; x += step) {
      total++;
      const [r, g, b] = getPixel(x, y);
      if (isNearEdgeColor(r, g, b, edgeR, edgeG, edgeB)) matches++;
    }
    return total > 0 && matches / total >= 0.985;
  };

  const isColUniform = (x: number): boolean => {
    let matches = 0;
    const step = Math.max(1, Math.floor(h / 80));
    let total = 0;
    for (let y = 0; y < h; y += step) {
      total++;
      const [r, g, b] = getPixel(x, y);
      if (isNearEdgeColor(r, g, b, edgeR, edgeG, edgeB)) matches++;
    }
    return total > 0 && matches / total >= 0.985;
  };

  let top = 0;
  let bottom = h - 1;
  let left = 0;
  let right = w - 1;

  const maxTrimY = Math.floor(h * 0.25);
  const maxTrimX = Math.floor(w * 0.25);

  while (top < maxTrimY && isRowUniform(top)) top++;
  while (bottom > h - 1 - maxTrimY && isRowUniform(bottom)) bottom--;
  while (left < maxTrimX && isColUniform(left)) left++;
  while (right > w - 1 - maxTrimX && isColUniform(right)) right--;

  // Aplica pequena margem de respiro (2%) para o produto nunca encostar na borda
  const padX = Math.max(4, Math.round(w * 0.02));
  const padY = Math.max(4, Math.round(h * 0.02));
  const sx = Math.max(0, left - padX);
  const sy = Math.max(0, top - padY);
  const ex = Math.min(w - 1, right + padX);
  const ey = Math.min(h - 1, bottom + padY);
  const sw = ex - sx + 1;
  const sh = ey - sy + 1;

  if (sw < w * 0.45 || sh < h * 0.45) {
    return { sx: 0, sy: 0, sw: w, sh: h, trimmed: false };
  }

  const trimmed = sx > 6 || sy > 6 || sw < w - 12 || sh < h - 12;
  return { sx, sy, sw, sh, trimmed };
}

export async function processProductImageFile(
  file: File,
  options: ProcessOptions = {}
): Promise<ProcessedImageResult> {
  const maxWidth = options.maxWidth ?? 1100;
  const maxHeight = options.maxHeight ?? 825;
  const maxBytes = options.maxBytes ?? 140000;
  const autoTrimBorders = options.autoTrimBorders ?? true;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
      img.onload = () => {
        const rawCanvas = document.createElement('canvas');
        rawCanvas.width = img.naturalWidth || img.width;
        rawCanvas.height = img.naturalHeight || img.height;
        const rawCtx = rawCanvas.getContext('2d');
        if (!rawCtx) {
          reject(new Error('Falha ao inicializar processamento de imagem.'));
          return;
        }
        rawCtx.fillStyle = '#ffffff';
        rawCtx.fillRect(0, 0, rawCanvas.width, rawCanvas.height);
        rawCtx.drawImage(img, 0, 0);

        const bounds = autoTrimBorders
          ? detectSafeTrimBounds(rawCanvas)
          : {
              sx: 0,
              sy: 0,
              sw: rawCanvas.width,
              sh: rawCanvas.height,
              trimmed: false,
            };

        const scale = Math.min(maxWidth / bounds.sw, maxHeight / bounds.sh, 1);
        const outW = Math.max(1, Math.round(bounds.sw * scale));
        const outH = Math.max(1, Math.round(bounds.sh * scale));

        const outCanvas = document.createElement('canvas');
        outCanvas.width = outW;
        outCanvas.height = outH;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          reject(new Error('Falha ao finalizar otimização da imagem.'));
          return;
        }

        outCtx.fillStyle = '#ffffff';
        outCtx.fillRect(0, 0, outW, outH);
        outCtx.imageSmoothingEnabled = true;
        outCtx.imageSmoothingQuality = 'high';
        outCtx.drawImage(
          rawCanvas,
          bounds.sx,
          bounds.sy,
          bounds.sw,
          bounds.sh,
          0,
          0,
          outW,
          outH
        );

        let quality = 0.86;
        let dataUrl = outCanvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxBytes && quality > 0.42) {
          quality -= 0.08;
          dataUrl = outCanvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > 290000) {
          reject(
            new Error(
              'A imagem excedeu o limite máximo mesmo após compressão. Escolha uma imagem menor.'
            )
          );
          return;
        }

        resolve({
          dataUrl,
          width: outW,
          height: outH,
          trimmedMargins: bounds.trimmed,
          sizeKB: Math.round(dataUrl.length / 1024),
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
