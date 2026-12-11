'use client';

import React, { useEffect, useRef, useState } from 'react';

interface PhotoCropperModalProps {
  imageSrc: string | null;
  fileName?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File, previewUrl: string) => void;
}

const VIEWPORT_SIZE = 280;
const EXPORT_SIZE = 600;

interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

type BrowserFaceDetector = new (options?: {
  fastMode?: boolean;
  maxDetectedFaces?: number;
}) => {
  detect: (image: HTMLImageElement) => Promise<Array<{ boundingBox: FaceBox }>>;
};

export default function PhotoCropperModal({
  imageSrc,
  fileName = 'profile-photo.jpg',
  onCancel,
  onConfirm,
}: PhotoCropperModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);

  const [natSize, setNatSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [faceDetected, setFaceDetected] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!imageSrc) {
      setNatSize(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setFaceDetected(false);
    }
  }, [imageSrc]);

  if (!imageSrc) return null;

  const baseScale = natSize
    ? Math.max(VIEWPORT_SIZE / natSize.w, VIEWPORT_SIZE / natSize.h)
    : 1;
  const totalScale = baseScale * zoom;
  const drawnW = natSize ? natSize.w * totalScale : VIEWPORT_SIZE;
  const drawnH = natSize ? natSize.h * totalScale : VIEWPORT_SIZE;

  const clampOffset = (nx: number, ny: number, targetZoom = zoom) => {
    if (!natSize) return { x: 0, y: 0 };
    const s = Math.max(VIEWPORT_SIZE / natSize.w, VIEWPORT_SIZE / natSize.h) * targetZoom;
    const w = natSize.w * s;
    const h = natSize.h * s;
    const maxX = Math.max(0, (w - VIEWPORT_SIZE) / 2);
    const maxY = Math.max(0, (h - VIEWPORT_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny)),
    };
  };

  const handleImageLoad = async (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    imgRef.current = img;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    setNatSize({ w, h });

    const bScale = Math.max(VIEWPORT_SIZE / w, VIEWPORT_SIZE / h);
    let initialZoom = 1;
    // Default portrait-friendly upper framing (center ~22% from top)
    let initialOffset = {
      x: 0,
      y: Math.max(0, (h * bScale - VIEWPORT_SIZE) * 0.28),
    };
    let detected = false;

    try {
      const Detector = (window as unknown as { FaceDetector?: BrowserFaceDetector }).FaceDetector;
      if (Detector) {
        const detector = new Detector({ fastMode: true, maxDetectedFaces: 3 });
        const faces = await detector.detect(img);
        if (faces && faces.length > 0) {
          const primary = faces.reduce((best, curr) =>
            curr.boundingBox.width * curr.boundingBox.height >
            best.boundingBox.width * best.boundingBox.height
              ? curr
              : best
          );
          const box = primary.boundingBox;
          const faceCenterX = box.x + box.width / 2;
          const faceCenterY = box.y + box.height / 2;

          // Frame face comfortably (~42% of crop viewport)
          const desiredFacePx = VIEWPORT_SIZE * 0.42;
          const idealZoom = desiredFacePx / (Math.max(box.width, box.height) * bScale);
          initialZoom = Math.min(2.6, Math.max(1, Number(idealZoom.toFixed(2))));

          const s = bScale * initialZoom;
          const rawOffsetX = (w / 2 - faceCenterX) * s;
          const rawOffsetY = (h / 2 - faceCenterY) * s;
          const maxX = Math.max(0, (w * s - VIEWPORT_SIZE) / 2);
          const maxY = Math.max(0, (h * s - VIEWPORT_SIZE) / 2);
          initialOffset = {
            x: Math.min(maxX, Math.max(-maxX, rawOffsetX)),
            y: Math.min(maxY, Math.max(-maxY, rawOffsetY)),
          };
          detected = true;
        }
      }
    } catch {
      // Fallback to upper-portrait framing if FaceDetector is unavailable
    }

    setFaceDetected(detected);
    setZoom(initialZoom);
    setOffset(initialOffset);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.origX + dx, dragStartRef.current.origY + dy));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleZoomChange = (newZoom: number) => {
    setZoom(newZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, newZoom));
  };

  const handleConfirm = async () => {
    if (!imgRef.current || !natSize) return;
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = EXPORT_SIZE;
      canvas.height = EXPORT_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Map viewport center + offset back to natural image coordinates
      const imgLeftInViewport = (VIEWPORT_SIZE - drawnW) / 2 + offset.x;
      const imgTopInViewport = (VIEWPORT_SIZE - drawnH) / 2 + offset.y;

      const srcX = Math.max(0, -imgLeftInViewport / totalScale);
      const srcY = Math.max(0, -imgTopInViewport / totalScale);
      const srcSize = Math.min(
        natSize.w - srcX,
        natSize.h - srcY,
        VIEWPORT_SIZE / totalScale
      );

      ctx.drawImage(
        imgRef.current,
        srcX,
        srcY,
        srcSize,
        srcSize,
        0,
        0,
        EXPORT_SIZE,
        EXPORT_SIZE
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setIsExporting(false);
            return;
          }
          const baseName = fileName.replace(/\.[^/.]+$/, '') || 'profile-photo';
          const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
            type: 'image/jpeg',
          });
          const previewUrl = URL.createObjectURL(blob);
          setIsExporting(false);
          onConfirm(croppedFile, previewUrl);
        },
        'image/jpeg',
        0.92
      );
    } catch {
      setIsExporting(false);
    }
  };

  return (
    <div className="sm-crop-backdrop" onClick={onCancel}>
      <div className="sm-crop-card" onClick={(e) => e.stopPropagation()}>
        <div className="sm-crop-header">
          <div>
            <h3>Adjust Profile Photo</h3>
            <p>
              {faceDetected
                ? 'Face detected & centered. Drag or zoom to fine-tune.'
                : 'Drag & zoom so your face sits inside the circle.'}
            </p>
          </div>
          <button
            type="button"
            className="sm-crop-close"
            onClick={onCancel}
            aria-label="Cancel photo crop"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div
          className="sm-crop-viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <img
            src={imageSrc}
            alt="Crop preview"
            onLoad={handleImageLoad}
            draggable={false}
            style={{
              width: `${drawnW}px`,
              height: `${drawnH}px`,
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
            }}
          />
          <div className="sm-crop-guide" aria-hidden="true" />
        </div>

        <div className="sm-crop-controls">
          <i className="fa-solid fa-magnifying-glass-minus"></i>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            aria-label="Zoom photo"
          />
          <i className="fa-solid fa-magnifying-glass-plus"></i>
        </div>

        <div className="sm-crop-actions">
          <button type="button" className="sm-crop-btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="sm-crop-btn-save"
            disabled={isExporting || !natSize}
            onClick={handleConfirm}
          >
            {isExporting ? 'Cropping...' : 'Crop & Use Photo'}
          </button>
        </div>
      </div>

      <style jsx>{`
        .sm-crop-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2500;
          background: rgba(15, 23, 42, 0.72);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .sm-crop-card {
          width: 100%;
          max-width: 380px;
          background: #fff;
          border-radius: 22px;
          padding: 20px;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.32);
          font-family: 'Poppins', sans-serif;
        }
        .sm-crop-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .sm-crop-header h3 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
          color: #1f2937;
        }
        .sm-crop-header p {
          margin: 3px 0 0;
          font-size: 12px;
          color: #6b7280;
        }
        .sm-crop-close {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #fff0f4;
          color: #ff4d79;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .sm-crop-viewport {
          position: relative;
          width: 280px;
          height: 280px;
          margin: 0 auto;
          border-radius: 16px;
          overflow: hidden;
          background: #111827;
          cursor: grab;
          touch-action: none;
          user-select: none;
        }
        .sm-crop-viewport:active {
          cursor: grabbing;
        }
        .sm-crop-viewport img {
          position: absolute;
          top: 50%;
          left: 50%;
          max-width: none;
          pointer-events: none;
        }
        .sm-crop-guide {
          position: absolute;
          inset: 14px;
          border-radius: 50%;
          border: 2px dashed rgba(255, 255, 255, 0.85);
          box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.35);
          pointer-events: none;
        }
        .sm-crop-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 16px 0 18px;
          color: #ff4d79;
          font-size: 13px;
        }
        .sm-crop-controls input[type='range'] {
          flex: 1;
          accent-color: #ff4d79;
          cursor: pointer;
        }
        .sm-crop-actions {
          display: flex;
          gap: 10px;
        }
        .sm-crop-btn-cancel {
          flex: 1;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          background: #f9fafb;
          color: #4b5563;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .sm-crop-btn-save {
          flex: 1.5;
          padding: 10px 14px;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #ff4d79, #ff7597);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .sm-crop-btn-save:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
