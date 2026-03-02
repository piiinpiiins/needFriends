import { useState, useRef, useEffect, useCallback } from 'react';
import { perspectiveCrop, type Point2D } from '../../utils/perspectiveTransform';

interface PerspectiveCropperProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

const WIDTH_PRESETS = [
  { label: '小 (600px)', value: 600 },
  { label: '中 (800px)', value: 800 },
  { label: '大 (1200px)', value: 1200 },
];

const HANDLE_RADIUS = 12;
const CORNER_LABELS = ['左上', '右上', '右下', '左下'];

export function PerspectiveCropper({ imageSrc, onCropComplete, onCancel }: PerspectiveCropperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageSize, setImageSize] = useState({ w: 0, h: 0 });
  const [displaySize, setDisplaySize] = useState({ w: 0, h: 0 });
  const [corners, setCorners] = useState<Point2D[]>([]);
  const [dragging, setDragging] = useState<number | null>(null);
  const [outputWidth, setOutputWidth] = useState(800);
  const [customWidth, setCustomWidth] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Load image to get natural dimensions and set initial corners
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSize({ w: img.width, h: img.height });

      // Initial corners: slightly inset (10% from edges)
      const inset = 0.1;
      setCorners([
        { x: img.width * inset, y: img.height * inset },           // TL
        { x: img.width * (1 - inset), y: img.height * inset },     // TR
        { x: img.width * (1 - inset), y: img.height * (1 - inset) }, // BR
        { x: img.width * inset, y: img.height * (1 - inset) },     // BL
      ]);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Calculate display scale when container is available
  useEffect(() => {
    if (!containerRef.current || !imageSize.w) return;

    const updateDisplaySize = () => {
      const rect = containerRef.current!.getBoundingClientRect();
      const scaleX = rect.width / imageSize.w;
      const scaleY = rect.height / imageSize.h;
      const scale = Math.min(scaleX, scaleY);
      setDisplaySize({
        w: imageSize.w * scale,
        h: imageSize.h * scale,
      });
    };

    updateDisplaySize();
    const observer = new ResizeObserver(updateDisplaySize);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [imageSize]);

  const scale = displaySize.w > 0 ? displaySize.w / imageSize.w : 1;

  // Convert image coords → display coords
  const toDisplay = (p: Point2D): Point2D => ({
    x: p.x * scale,
    y: p.y * scale,
  });

  // Convert display coords → image coords
  const toImage = (x: number, y: number): Point2D => ({
    x: Math.max(0, Math.min(imageSize.w, x / scale)),
    y: Math.max(0, Math.min(imageSize.h, y / scale)),
  });

  const handlePointerDown = useCallback((index: number) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(index);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (dragging === null || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    // Calculate offset to center the image
    const offsetX = (rect.width - displaySize.w) / 2;
    const offsetY = (rect.height - displaySize.h) / 2;

    const displayX = e.clientX - rect.left - offsetX;
    const displayY = e.clientY - rect.top - offsetY;

    const imagePoint = toImage(displayX, displayY);

    setCorners((prev) => {
      const next = [...prev];
      next[dragging] = imagePoint;
      return next;
    });
  }, [dragging, displaySize, scale, imageSize]);

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  const handleConfirm = async () => {
    if (corners.length !== 4) return;

    setIsProcessing(true);
    try {
      const blob = await perspectiveCrop(imageSrc, corners, outputWidth);
      onCropComplete(blob);
    } catch (err) {
      console.error('Perspective crop failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWidthPreset = (value: number) => {
    setOutputWidth(value);
    setCustomWidth('');
  };

  const handleCustomWidth = (val: string) => {
    setCustomWidth(val);
    const num = parseInt(val, 10);
    if (num > 0) setOutputWidth(num);
  };

  // Compute estimated output size
  const estimatedSize = corners.length === 4
    ? (() => {
        const leftH = Math.hypot(corners[3].x - corners[0].x, corners[3].y - corners[0].y);
        const rightH = Math.hypot(corners[2].x - corners[1].x, corners[2].y - corners[1].y);
        const topW = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
        const bottomW = Math.hypot(corners[2].x - corners[3].x, corners[2].y - corners[3].y);
        const avgH = (leftH + rightH) / 2;
        const avgW = (topW + bottomW) / 2;
        const h = Math.round(outputWidth * (avgH / avgW));
        return `${outputWidth} x ${h}`;
      })()
    : null;

  if (corners.length !== 4) return null;

  const displayCorners = corners.map(toDisplay);

  // SVG polygon points string
  const polygonPoints = displayCorners.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-4">
      {/* Image + overlay area */}
      <div
        ref={containerRef}
        className="relative h-[60vh] bg-[#111] rounded-md overflow-hidden flex items-center justify-center"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <img
          src={imageSrc}
          alt="名片"
          style={{ width: displaySize.w, height: displaySize.h }}
          className="select-none pointer-events-none"
          draggable={false}
        />

        {/* SVG overlay */}
        <svg
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
          style={{ overflow: 'visible' }}
        >
          {/* Darkened area outside the quad */}
          <defs>
            <mask id="cropMask">
              <rect width="100%" height="100%" fill="white" />
              <polygon
                points={displayCorners.map((p) => {
                  const ox = (containerRef.current ? (containerRef.current.getBoundingClientRect().width - displaySize.w) / 2 : 0);
                  const oy = (containerRef.current ? (containerRef.current.getBoundingClientRect().height - displaySize.h) / 2 : 0);
                  return `${p.x + ox},${p.y + oy}`;
                }).join(' ')}
                fill="black"
              />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="rgba(0,0,0,0.5)" mask="url(#cropMask)" />

          {/* Quad outline */}
          <g transform={`translate(${containerRef.current ? (containerRef.current.getBoundingClientRect().width - displaySize.w) / 2 : 0}, ${containerRef.current ? (containerRef.current.getBoundingClientRect().height - displaySize.h) / 2 : 0})`}>
            <polygon
              points={polygonPoints}
              fill="none"
              stroke="var(--fg)"
              strokeWidth="2"
            />

            {/* Edge lines with dashed style */}
            {displayCorners.map((p, i) => {
              const next = displayCorners[(i + 1) % 4];
              return (
                <line
                  key={i}
                  x1={p.x} y1={p.y}
                  x2={next.x} y2={next.y}
                  stroke="var(--fg)"
                  strokeWidth="2"
                />
              );
            })}

            {/* Corner handles */}
            {displayCorners.map((p, i) => (
              <g key={i}>
                {/* Larger invisible hit area */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={HANDLE_RADIUS * 2}
                  fill="transparent"
                  className="pointer-events-auto cursor-grab active:cursor-grabbing"
                  onPointerDown={handlePointerDown(i)}
                />
                {/* Visible handle */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={HANDLE_RADIUS}
                  fill="white"
                  stroke="var(--fg)"
                  strokeWidth="2"
                  className="pointer-events-none"
                />
                {/* Label */}
                <text
                  x={p.x}
                  y={p.y + 1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--fg)"
                  fontSize="10"
                  fontWeight="bold"
                  className="pointer-events-none select-none"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Corner labels */}
      <div className="flex gap-4 text-[11px] text-[var(--muted)] justify-center">
        {CORNER_LABELS.map((label, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-[var(--border)] text-[var(--fg)] font-bold text-[11px]">
              {i + 1}
            </span>
            {label}
          </span>
        ))}
      </div>

      {/* Output width control */}
      <div className="space-y-2">
        <label className="text-[12px] text-[var(--muted)]">輸出寬度</label>
        <div className="flex flex-wrap gap-2">
          {WIDTH_PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => handleWidthPreset(p.value)}
              className={`px-3 py-1 text-[12px] rounded-full transition-colors cursor-pointer ${
                outputWidth === p.value && !customWidth
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--fg)]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <input
            type="number"
            placeholder="自訂 px"
            value={customWidth}
            onChange={(e) => handleCustomWidth(e.target.value)}
            className="w-24 px-3 py-1 text-[12px] border border-[var(--card-border)] rounded-full bg-transparent text-[var(--fg)] focus:outline-none focus:border-[var(--border)] transition-colors text-center"
          />
        </div>
        {estimatedSize && (
          <p className="text-[11px] text-[var(--muted2)]">輸出尺寸: {estimatedSize} px</p>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="px-4 py-1.5 text-[12px] text-[var(--muted)] border border-[var(--card-border)] rounded-md hover:border-[var(--border)] hover:text-[var(--fg)] transition-colors cursor-pointer disabled:opacity-50"
        >
          取消
        </button>
        <button
          onClick={handleConfirm}
          disabled={isProcessing}
          className="px-4 py-1.5 text-[12px] bg-[var(--fg)] text-[var(--bg)] rounded-md hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? '處理中...' : '確認裁切'}
        </button>
      </div>
    </div>
  );
}
