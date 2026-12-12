'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Plus, DownloadSimple, ArrowUpRight } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface ResumeDockProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeDock({ isOpen, onClose }: ResumeDockProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [loading, setLoading] = useState<boolean>(true);
  const [renderFailed, setRenderFailed] = useState<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      soundEngine.playDockSwoosh();
      setLoading(true);
      setRenderFailed(false);
      setZoomScale(1.0);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let isCancelled = false;

    interface PdfJsLib {
      getDocument: (url: string) => {
        promise: Promise<{
          getPage: (pageNumber: number) => Promise<{
            getViewport: (params: { scale: number }) => { width: number; height: number };
            render: (params: {
              canvasContext: CanvasRenderingContext2D;
              viewport: { width: number; height: number };
            }) => { promise: Promise<void> };
          }>;
        }>;
      };
      GlobalWorkerOptions: { workerSrc: string };
    }

    const getPdfJs = (): PdfJsLib | undefined =>
      (window as unknown as { pdfjsLib?: PdfJsLib }).pdfjsLib;

    const renderPdfToCanvas = async () => {
      try {
        if (!getPdfJs()) {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          script.async = true;
          document.head.appendChild(script);

          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load PDF viewer'));
          });

          const loaded = getPdfJs();
          if (loaded) {
            loaded.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          }
        }

        const pdfLib = getPdfJs();
        if (isCancelled || !pdfLib) return;

        const pdf = await pdfLib.getDocument('/resume.pdf').promise;
        const page = await pdf.getPage(1);
        if (isCancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const viewport = page.getViewport({ scale: zoomScale * 1.4 });

        canvas.width = viewport.width * dpr;
        canvas.height = viewport.height * dpr;
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        ctx.scale(dpr, dpr);

        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!isCancelled) setLoading(false);
      } catch {
        if (!isCancelled) {
          setLoading(false);
          setRenderFailed(true);
        }
      }
    };

    renderPdfToCanvas();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, zoomScale]);

  const handleClose = () => {
    soundEngine.playMechanicalClick();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="arch-dialog arch-dialog--wide"
      aria-labelledby="resume-dock-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
    >
      {isOpen && (
        <div className="resume-dock-body">
          <header className="px-5 py-3 border-b border-rule-strong bg-paper-2 flex flex-wrap items-center justify-between gap-3">
            <h2 id="resume-dock-title" className="font-sans text-xs font-bold uppercase tracking-wider text-ink">
              Shlok Tiwari · Resume
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setZoomScale((prev) => Math.max(prev - 0.15, 0.6));
                }}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-2 bg-paper hover:bg-paper-2 text-ink"
                aria-label="Zoom out resume"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="font-mono text-xs tabular px-2 text-ink-2">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setZoomScale((prev) => Math.min(prev + 0.15, 2.0));
                }}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-2 bg-paper hover:bg-paper-2 text-ink"
                aria-label="Zoom in resume"
              >
                <Plus size={14} aria-hidden="true" />
              </button>

              <a
                href="/resume.pdf"
                download="Shlok_Tiwari_Resume.pdf"
                onClick={() => soundEngine.playMechanicalClick()}
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <DownloadSimple size={14} aria-hidden="true" />
                <span>PDF</span>
              </a>

              <a
                href="/resume.tex"
                download="Shlok_Tiwari_Resume.tex"
                onClick={() => soundEngine.playMechanicalClick()}
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <span>TEX</span>
              </a>

              <a
                href="/resume-latex.html"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playMechanicalClick()}
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <span>HTML</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="arch-btn arch-btn-compact"
                aria-label="Close resume viewer"
              >
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
          </header>

          <div className="resume-dock-frame">
            {renderFailed ? (
              <div className="max-w-md border border-rule bg-paper p-6 text-center space-y-4">
                <p className="text-sm text-ink">
                  Inline PDF canvas preview could not load in this environment.
                </p>
                <div className="flex justify-center gap-2">
                  <a href="/resume.pdf" download="Shlok_Tiwari_Resume.pdf" className="arch-btn">
                    Download PDF
                  </a>
                  <a href="/resume-latex.html" target="_blank" rel="noopener noreferrer" className="arch-btn arch-btn-secondary">
                    Open HTML
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                {loading && (
                  <p className="font-sans text-xs text-muted">Loading PDF preview...</p>
                )}
                <canvas
                  ref={canvasRef}
                  className="resume-dock-canvas"
                  aria-label="Shlok Tiwari 1-Page Resume"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
