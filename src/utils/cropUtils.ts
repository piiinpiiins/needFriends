interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', reject);
    img.src = url;
  });
}

function getRadianAngle(degreeValue: number): number {
  return (degreeValue * Math.PI) / 180;
}

/**
 * Calculate the bounding box of a rotated rectangle.
 */
function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

/**
 * Crop (and optionally rotate + resize) an image.
 * @param imageSrc - source image URL
 * @param pixelCrop - crop area in pixels (from react-easy-crop)
 * @param outputWidth - if provided, resize so width = this value
 * @param rotation - rotation in degrees
 * @param quality - JPEG quality 0-1
 */
export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: CropArea,
  outputWidth?: number,
  rotation: number = 0,
  quality: number = 0.85,
): Promise<Blob> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Cannot get canvas 2d context');
  }

  // Step 1: Draw the full image rotated onto a temp canvas
  const rotRad = getRadianAngle(rotation);
  const { width: bBoxW, height: bBoxH } = rotateSize(image.width, image.height, rotation);

  canvas.width = bBoxW;
  canvas.height = bBoxH;

  ctx.translate(bBoxW / 2, bBoxH / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  // Step 2: Extract the cropped area from the rotated image
  const croppedData = ctx.getImageData(
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
  );

  // Step 3: Determine output dimensions
  let outW = pixelCrop.width;
  let outH = pixelCrop.height;

  if (outputWidth && outputWidth < pixelCrop.width) {
    const scale = outputWidth / pixelCrop.width;
    outW = outputWidth;
    outH = Math.round(pixelCrop.height * scale);
  }

  // Step 4: If no resize needed, put the cropped data directly
  if (outW === pixelCrop.width && outH === pixelCrop.height) {
    canvas.width = outW;
    canvas.height = outH;
    ctx.putImageData(croppedData, 0, 0);
  } else {
    // Need to resize: draw cropped data to a temp canvas, then draw scaled
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = pixelCrop.width;
    tmpCanvas.height = pixelCrop.height;
    const tmpCtx = tmpCanvas.getContext('2d')!;
    tmpCtx.putImageData(croppedData, 0, 0);

    canvas.width = outW;
    canvas.height = outH;
    ctx.drawImage(tmpCanvas, 0, 0, pixelCrop.width, pixelCrop.height, 0, 0, outW, outH);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      },
      'image/jpeg',
      quality,
    );
  });
}
