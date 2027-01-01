'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Plus, DownloadSimple, ArrowUpRight } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface ResumeDockProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PdfRenderTask {
  promise: Promise<void>;
  cancel: () => void;
}

interface PdfPage {
  getViewport: (params: { scale: number }) => { width: number; height: number };
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
  }) => PdfRenderTask;
}

interface PdfDocumentProxy {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPage>;
  destroy: () => Promise<void>;
}

interface PdfJsLib {
  getDocument: (url: string) => { promise: Promise<PdfDocumentProxy> };
  GlobalWorkerOptions: { workerSrc: string };
}

const PDFJS_SCRIPT_ID = 'pdfjs-cdn-script';
const PDFJS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

function getPdfJs(): PdfJsLib | undefined {
  return (window as unknown as { pdfjsLib?: PdfJsLib }).pdfjsLib;
}

function loadPdfJs(): Promise<PdfJsLib> {
  const existingLib = getPdfJs();
  if (existingLib) return Promise.resolve(existingLib);

  return new Promise((resolve, reject) => {
    const existingTag = document.getElementById(PDFJS_SCRIPT_ID) as HTMLScriptElement | null;
    if (existingTag) {
      existingTag.addEventListener('load', () => {
        const lib = getPdfJs();
        if (lib) resolve(lib);
        else reject(new Error('PDF.js failed to expose global library'));
      }, { once: true });
      existingTag.addEventListener('error', () => reject(new Error('PDF.js load error')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = PDFJS_SCRIPT_ID;
    script.src = PDFJS_SRC;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = () => {
      const lib = getPdfJs();
      if (!lib) {
        script.remove();
        reject(new Error('PDF.js failed to initialize'));
        return;
      }
      lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      resolve(lib);
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('PDF.js network load failed'));
    };
    document.head.appendChild(script);
  });
}

export default function ResumeDock({ isOpen, onClose }: ResumeDockProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<PdfDocumentProxy | null>(null);
  const renderTasksRef = useRef<PdfRenderTask[]>([]);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [loading, setLoading] = useState<boolean>(false);
  const [renderFailed, setRenderFailed] = useState<boolean>(false);
  const [pdfReadyTick, setPdfReadyTick] = useState<number>(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      soundEngine.playDockSwoosh();
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Load and parse PDF once per modal open; destroy on close/unmount.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    void (async () => {
      setLoading(true);
      setRenderFailed(false);
      try {
        const lib = await loadPdfJs();
        if (cancelled) return;
        const doc = await lib.getDocument('/resume.pdf').promise;
        if (cancelled) {
          await doc.destroy().catch(() => {});
          return;
        }
        pdfDocRef.current = doc;
        setPdfReadyTick((t) => t + 1);
      } catch {
        if (!cancelled) {
          setLoading(false);
          setRenderFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      renderTasksRef.current.forEach((task) => task.cancel());
      renderTasksRef.current = [];
      const doc = pdfDocRef.current;
      pdfDocRef.current = null;
      if (doc) void doc.destroy().catch(() => {});
    };
  }, [isOpen]);

  // Re-render cached pages cleanly on zoom change, cancelling prior tasks first.
  useEffect(() => {
    const doc = pdfDocRef.current;
    const host = canvasHostRef.current;
    if (!isOpen || !doc || !host) return;

    let cancelled = false;
    renderTasksRef.current.forEach((task) => task.cancel());
    renderTasksRef.current = [];

    void (async () => {
      setLoading(true);
      try {
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const nodes: HTMLCanvasElement[] = [];

        for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
          const page = await doc.getPage(pageNum);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: zoomScale * 1.35 });
          const canvas = document.createElement('canvas');
          canvas.className = 'resume-dock-canvas';
          canvas.setAttribute('aria-label', `Shlok Tiwari Resume page ${pageNum}`);
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          ctx.scale(dpr, dpr);
          const task = page.render({ canvasContext: ctx, viewport });
          renderTasksRef.current.push(task);
          await task.promise;
          nodes.push(canvas);
        }

        if (!cancelled) {
          host.replaceChildren(...nodes);
          setLoading(false);
        }
      } catch (err) {
        const isCancel = err instanceof Error && err.name === 'RenderingCancelledException';
        if (!cancelled && !isCancel) {
          setLoading(false);
          setRenderFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      renderTasksRef.current.forEach((task) => task.cancel());
      renderTasksRef.current = [];
    };
  }, [isOpen, zoomScale, pdfReadyTick]);

  const handleClose = () => {
    soundEngine.playMechanicalClick();
    setZoomScale(1.0);
    setRenderFailed(false);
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
        if (e.target === dialogRef.current) handleClose();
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
                  setZoomScale((prev) => Math.max(0.6, Number((prev - 0.15).toFixed(2))));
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
                  setZoomScale((prev) => Math.min(2.0, Number((prev + 0.15).toFixed(2))));
                }}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-2 bg-paper hover:bg-paper-2 text-ink"
                aria-label="Zoom in resume"
              >
                <Plus size={14} aria-hidden="true" />
              </button>

              <a href="/resume.pdf" download="Shlok_Tiwari_Resume.pdf" className="arch-btn arch-btn-secondary arch-btn-compact">
                <DownloadSimple size={14} aria-hidden="true" />
                <span>PDF</span>
              </a>
              <a href="/resume.tex" download="Shlok_Tiwari_Resume.tex" className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>TEX</span>
              </a>
              <a href="/resume.txt" download="Shlok_Tiwari_Resume.txt" className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>TXT</span>
              </a>
              <a href="/resume-latex.html" target="_blank" rel="noopener noreferrer" className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>HTML</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <button type="button" onClick={handleClose} className="arch-btn arch-btn-compact" aria-label="Close resume viewer">
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
          </header>

          <div className="resume-dock-frame">
            {renderFailed ? (
              <div className="w-full max-w-3xl space-y-4">
                <iframe
                  src="/resume.pdf"
                  title="Shlok Tiwari Resume PDF"
                  className="w-full min-h-[60dvh] border border-rule bg-paper"
                />
                <div className="flex flex-wrap justify-center gap-2">
                  <a href="/resume.pdf" download="Shlok_Tiwari_Resume.pdf" className="arch-btn">Download PDF</a>
                  <a href="/resume-latex.html" target="_blank" rel="noopener noreferrer" className="arch-btn arch-btn-secondary">Open HTML</a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                {loading && <p className="font-sans text-xs text-muted">Rendering PDF preview...</p>}
                <div ref={canvasHostRef} className="flex flex-col items-center gap-4" />
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
