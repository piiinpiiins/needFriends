/**
 * 4-point perspective transform.
 *
 * Given 4 source corners (a quadrilateral on the original image) and
 * the desired output rectangle dimensions, produces a corrected image
 * by computing the inverse projective mapping for every output pixel.
 */

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Solve an 8x8 linear system using Gaussian elimination.
 * A is an 8x9 augmented matrix (8 rows, 9 cols).
 * Returns the 8 solution values.
 */
function solve8x8(A: number[][]): number[] {
  const n = 8;

  // Forward elimination with partial pivoting
  for (let col = 0; col < n; col++) {
    // Find pivot
    let maxVal = Math.abs(A[col][col]);
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > maxVal) {
        maxVal = Math.abs(A[row][col]);
        maxRow = row;
      }
    }
    // Swap rows
    [A[col], A[maxRow]] = [A[maxRow], A[col]];

    // Eliminate below
    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / A[col][col];
      for (let j = col; j <= n; j++) {
        A[row][j] -= factor * A[col][j];
      }
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = A[i][n];
    for (let j = i + 1; j < n; j++) {
      x[i] -= A[i][j] * x[j];
    }
    x[i] /= A[i][i];
  }
  return x;
}

/**
 * Compute the 8 perspective coefficients that map
 * destination rectangle → source quadrilateral.
 *
 * For each output pixel (u,v):
 *   x = (a*u + b*v + c) / (g*u + h*v + 1)
 *   y = (d*u + e*v + f) / (g*u + h*v + 1)
 *
 * @param src - 4 source corners [topLeft, topRight, bottomRight, bottomLeft]
 * @param dstW - destination width
 * @param dstH - destination height
 */
function computeCoefficients(src: Point2D[], dstW: number, dstH: number): number[] {
  // Destination corners
  const dst: Point2D[] = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  // Build the 8x9 augmented matrix
  // For each point pair (u_i, v_i) → (x_i, y_i):
  //   a*u + b*v + c + 0 + 0 + 0 - g*u*x - h*v*x = x
  //   0 + 0 + 0 + d*u + e*v + f - g*u*y - h*v*y = y
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const u = dst[i].x, v = dst[i].y;
    const x = src[i].x, y = src[i].y;
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x]);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  }

  return solve8x8(A);
}

/**
 * Apply perspective transform: warp the source quadrilateral into a rectangle.
 *
 * @param sourceCanvas - canvas containing the source image
 * @param corners - 4 corners on the source image [TL, TR, BR, BL] in pixel coordinates
 * @param outputWidth - desired output width
 * @param outputHeight - desired output height (if 0, auto-calculated from aspect)
 * @param quality - JPEG quality 0-1
 */
export async function perspectiveCrop(
  imageSrc: string,
  corners: Point2D[],
  outputWidth: number,
  outputHeight?: number,
  quality: number = 0.85,
): Promise<Blob> {
  const image = await loadImage(imageSrc);

  // Calculate output height from the quadrilateral if not specified
  if (!outputHeight) {
    // Average of left and right edge heights
    const leftH = Math.hypot(corners[3].x - corners[0].x, corners[3].y - corners[0].y);
    const rightH = Math.hypot(corners[2].x - corners[1].x, corners[2].y - corners[1].y);
    const topW = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
    const bottomW = Math.hypot(corners[2].x - corners[3].x, corners[2].y - corners[3].y);
    const avgH = (leftH + rightH) / 2;
    const avgW = (topW + bottomW) / 2;
    outputHeight = Math.round(outputWidth * (avgH / avgW));
  }

  // Get source image data
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = image.width;
  srcCanvas.height = image.height;
  const srcCtx = srcCanvas.getContext('2d')!;
  srcCtx.drawImage(image, 0, 0);
  const srcData = srcCtx.getImageData(0, 0, image.width, image.height);

  // Compute perspective coefficients (maps dst → src)
  const [a, b, c, d, e, f, g, h] = computeCoefficients(corners, outputWidth, outputHeight);

  // Create output
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outputWidth;
  outCanvas.height = outputHeight;
  const outCtx = outCanvas.getContext('2d')!;
  const outData = outCtx.createImageData(outputWidth, outputHeight);

  const srcW = image.width;
  const srcH = image.height;

  // For each output pixel, find the source pixel via inverse mapping
  for (let v = 0; v < outputHeight; v++) {
    for (let u = 0; u < outputWidth; u++) {
      const denom = g * u + h * v + 1;
      const srcX = (a * u + b * v + c) / denom;
      const srcY = (d * u + e * v + f) / denom;

      // Bilinear interpolation
      const x0 = Math.floor(srcX);
      const y0 = Math.floor(srcY);
      const x1 = x0 + 1;
      const y1 = y0 + 1;

      if (x0 < 0 || y0 < 0 || x1 >= srcW || y1 >= srcH) {
        // Out of bounds → transparent
        continue;
      }

      const fx = srcX - x0;
      const fy = srcY - y0;

      const outIdx = (v * outputWidth + u) * 4;

      for (let ch = 0; ch < 4; ch++) {
        const v00 = srcData.data[(y0 * srcW + x0) * 4 + ch];
        const v10 = srcData.data[(y0 * srcW + x1) * 4 + ch];
        const v01 = srcData.data[(y1 * srcW + x0) * 4 + ch];
        const v11 = srcData.data[(y1 * srcW + x1) * 4 + ch];

        outData.data[outIdx + ch] = Math.round(
          v00 * (1 - fx) * (1 - fy) +
          v10 * fx * (1 - fy) +
          v01 * (1 - fx) * fy +
          v11 * fx * fy,
        );
      }
    }
  }

  outCtx.putImageData(outData, 0, 0);

  return new Promise((resolve, reject) => {
    outCanvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      },
      'image/jpeg',
      quality,
    );
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', reject);
    img.src = url;
  });
}
