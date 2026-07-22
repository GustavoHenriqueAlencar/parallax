import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { CATEGORIES, TooltipItem, TooltipRect } from '../types';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw,
  BookOpen,
  Loader2,
  Sparkles,
  Search,
  Eye,
  Settings
} from 'lucide-react';

interface PDFViewportProps {
  pdfDoc: any; // PDFDocumentProxy from pdfjs
  currentPage: number;
  totalPages: number;
  scale: number;
  onPageChange: (page: number) => void;
  onScaleChange: (scale: number) => void;
  onTextSelected: (text: string, rects: TooltipRect[]) => void;
  pageTooltips: TooltipItem[];
}

export default function PDFViewport({
  pdfDoc,
  currentPage,
  totalPages,
  scale,
  onPageChange,
  onScaleChange,
  onTextSelected,
  pageTooltips,
}: PDFViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  
  // Hover Tooltip tracking
  const [hoveredTooltip, setHoveredTooltip] = useState<TooltipItem | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  
  // Keep track of active tasks of rendering to cancel overlaps
  const renderTaskRef = useRef<any>(null);
  const textRenderTaskRef = useRef<any>(null);

  // Quick jump input
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  // Main Page renderer
  const renderPage = async () => {
    if (!pdfDoc) return;
    setIsLoading(true);
    setRenderError(null);
    setHoveredTooltip(null);

    try {
      // Cancel previous render tasks if running
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (e) {
          // Task already completed/interrupted
        }
      }
      if (textRenderTaskRef.current) {
        try {
          textRenderTaskRef.current.cancel();
        } catch (e) {
          // Task interrupted
        }
      }

      const page = await pdfDoc.getPage(currentPage);
      const viewport = page.getViewport({ scale });

      // Configure Canvas
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      if (!context) return;

      // Render canvas at devicePixelRatio for high-dpi screens (crisp SVG text & canvas rendering)
      const dpr = window.devicePixelRatio || 1;
      canvas.width = viewport.width * dpr;
      canvas.height = viewport.height * dpr;
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      const renderTask = page.render(renderContext);
      renderTaskRef.current = renderTask;
      await renderTask.promise;

      // Handle Text Layer (Camada 2 - Interativa)
      const textLayerContainer = textLayerRef.current;
      if (!textLayerContainer) return;

      textLayerContainer.innerHTML = '';
      textLayerContainer.style.width = `${viewport.width}px`;
      textLayerContainer.style.height = `${viewport.height}px`;

      const textContent = await page.getTextContent();
      const pdfjsLib = (window as any).pdfjsLib;

      const textRenderTask = pdfjsLib.renderTextLayer({
        textContentSource: textContent,
        container: textLayerContainer,
        viewport: viewport,
        textDivs: [],
      });
      textRenderTaskRef.current = textRenderTask;
      await textRenderTask.promise;

    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException' && err.name !== 'WorkerDragException') {
        console.error('Erro na renderização:', err);
        setRenderError('Erro ao carregar render do PDF.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Re-run whenever PDF document, page, or scale changes
  useEffect(() => {
    renderPage();
    return () => {
      if (renderTaskRef.current) renderTaskRef.current.cancel();
      if (textRenderTaskRef.current) textRenderTaskRef.current.cancel();
    };
  }, [pdfDoc, currentPage, scale]);

  // Capture selection (mouseup event)
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection) return;

    const selectedText = selection.toString().trim();
    if (selectedText.length === 0) return;

    const range = selection.getRangeAt(0);
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const clientRects = range.getClientRects();

    // Map each visual segment to relative float coordinates of the workspace container
    const relativeRects: TooltipRect[] = [];
    for (let i = 0; i < clientRects.length; i++) {
      const rect = clientRects[i];
      if (rect.width > 1 && rect.height > 1) {
        relativeRects.push({
          left: (rect.left - containerRect.left) / containerRect.width,
          top: (rect.top - containerRect.top) / containerRect.height,
          width: rect.width / containerRect.width,
          height: rect.height / containerRect.height,
        });
      }
    }

    if (relativeRects.length > 0) {
      onTextSelected(selectedText, relativeRects);
    }
  };

  // Hit-testing hovered elements with our array of annotations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container || pageTooltips.length === 0) return;

    const containerRect = container.getBoundingClientRect();
    // Transform coordinates into relative decimal values (0.0 to 1.0)
    const x = (e.clientX - containerRect.left) / containerRect.width;
    const y = (e.clientY - containerRect.top) / containerRect.height;

    // Tolerance margin (0.5% boundary padding) to facilitate hovering thin titles or terms
    const tolerance = 0.006;

    const matchedTooltip = pageTooltips.find((item) =>
      item.rects.some(
        (r) =>
          x >= r.left - tolerance &&
          x <= r.left + r.width + tolerance &&
          y >= r.top - tolerance &&
          y <= r.top + r.height + tolerance
      )
    );

    if (matchedTooltip) {
      setHoveredTooltip(matchedTooltip);
      
      // Calculate cursor tooltip coordinates
      let toolX = e.clientX - containerRect.left + 16;
      let toolY = e.clientY - containerRect.top + 16;

      // Boundary check to prevent floating HTML tooltips bleeding off PDF paper borders
      const tooltipEstimateWidth = 260;
      if (toolX + tooltipEstimateWidth > containerRect.width) {
        toolX = e.clientX - containerRect.left - tooltipEstimateWidth - 10;
      }

      setTooltipPosition({ x: toolX, y: toolY });
    } else {
      setHoveredTooltip(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredTooltip(null);
  };

  // Navigation handlers
  const handlePrevPage = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(pageInput, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const handleZoomIn = () => {
    if (scale < 3.0) onScaleChange(scale + 0.25);
  };

  const handleZoomOut = () => {
    if (scale > 0.5) onScaleChange(scale - 0.25);
  };

  const handleZoomReset = () => {
    onScaleChange(1.0);
  };

  return (
    <div className="flex-1 flex flex-col items-center min-w-0 bg-stone-950 p-4 overflow-hidden relative">
      {/* Upper Navigation HUD */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-xl bg-stone-900/90 border border-stone-800 shadow-lg text-sm z-10 shrink-0">
        <div className="flex items-center gap-2">
          {/* Previous page */}
          <button
            id="prev-page-hud"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg text-stone-400 hover:text-amber-400 hover:bg-stone-850 transition-all disabled:opacity-30 disabled:hover:text-stone-400 disabled:hover:bg-transparent cursor-pointer"
            title="Página Anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Quick Page input form */}
          <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono text-stone-500 uppercase tracking-wide">Pág.</span>
            <input
              type="text"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              className="w-11 px-1.5 py-0.5 text-xs text-center text-stone-100 font-mono font-semibold bg-stone-950 border border-stone-800 rounded-md focus:outline-hidden focus:ring-1 focus:ring-amber-500/50"
            />
            <span className="text-xs font-mono text-stone-500">de {totalPages}</span>
          </form>

          {/* Next page */}
          <button
            id="next-page-hud"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg text-stone-400 hover:text-amber-400 hover:bg-stone-850 transition-all disabled:opacity-30 disabled:hover:text-stone-400 disabled:hover:bg-transparent cursor-pointer"
            title="Próxima Página"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Scale Zoom controls */}
        <div className="flex items-center gap-1 bg-stone-950 border border-stone-850 px-2.5 py-1.5 rounded-xl">
          <button
            id="zoom-out-btn"
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            className="p-1 text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
            title="Afastar Zoom"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span 
            className="text-xs text-stone-300 font-mono font-semibold w-12 text-center select-none"
            title="Escala Atual"
          >
            {Math.round(scale * 100)}%
          </span>
          <button
            id="zoom-in-btn"
            onClick={handleZoomIn}
            disabled={scale >= 3.0}
            className="p-1 text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
            title="Aproximar Zoom"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-3.5 bg-stone-800 mx-1.5" />
          <button
            id="zoom-reset"
            onClick={handleZoomReset}
            className="p-1 text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
            title="Redefinir Escola para 100%"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Page status info badge */}
        <div className="flex items-center gap-1.5 text-xs text-stone-400 font-medium">
          <Eye className="w-4 h-4 text-emerald-500" />
          <span>Ativo: <strong className="text-stone-200">{pageTooltips.length} Termos</strong> nesta página</span>
        </div>
      </div>

      {/* Main Inner Book Workspace container */}
      <div className="flex-1 w-full flex justify-center overflow-auto scrollbar-thin scrollbar-track-stone-950 scrollbar-thumb-stone-850 p-2 select-text">
        <div className="relative my-auto min-h-full flex items-center justify-center">
          
          {/* Renderer Loading Spinner */}
          {isLoading && (
            <div className="absolute inset-0 bg-stone-950/40 backdrop-blur-xs flex flex-col items-center justify-center z-20">
              <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-2" />
              <p className="text-xs text-amber-100 font-mono tracking-wide">Lendo página do grimório...</p>
            </div>
          )}

          {renderError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/90 z-25 text-center p-6 border border-red-500/20 rounded-xl">
              <p className="text-sm font-semibold text-red-500 mb-2">{renderError}</p>
              <button 
                id="retry-render-btn"
                onClick={renderPage} 
                className="px-4 py-2 text-xs bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium rounded-lg"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {/* Paper Frame representation of the PDF Page container */}
          <div
            id="pdf-page-container"
            ref={containerRef}
            className="relative bg-white select-text shadow-2xl transition-all duration-150 border border-stone-850"
            style={{
              width: canvasRef.current?.style.width || 'auto',
              height: canvasRef.current?.style.height || 'auto'
            }}
          >
            {/* Camada 1: Visual (Render onto Canvas) */}
            <canvas
              ref={canvasRef}
              className="block opacity-100 logo-raster"
              style={{ display: 'block' }}
            />

            {/* Visual Underlines and Glow Layer (Safe Behind TextLayer, Clicks still pass through) */}
            <div className="pdf-highlight-layer absolute inset-0 z-5 select-none overflow-hidden">
              {pageTooltips.map((item) => {
                const catConfig = CATEGORIES.find(c => c.value === item.category) || CATEGORIES[CATEGORIES.length - 1];
                return item.rects.map((r, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className={`absolute border-b-2 border-dashed ${catConfig.borderClass} ${catConfig.bgClass} transition-colors duration-250 tooltip-pulse`}
                    style={{
                      left: `${r.left * 100}%`,
                      top: `${r.top * 100}%`,
                      width: `${r.width * 100}%`,
                      height: `${r.height * 100}%`,
                    }}
                  />
                ));
              })}
            </div>

            {/* Camada 2: Interativa (TextLayer loaded from PDF.js exactly aligned on top) */}
            <div
              ref={textLayerRef}
              className="pdf-text-layer absolute inset-0 z-10"
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            />

            {/* Floating Custom RPG Tooltip Popover (Rendered locally relative to Page container) */}
            {hoveredTooltip && (
              <div
                id="floating-rpg-tooltip"
                className="absolute z-30 w-64 p-3 border border-amber-500/40 rounded-lg bg-stone-900 shadow-2xl animate-in fade-in duration-100 select-none pointer-events-none"
                style={{
                  left: `${tooltipPosition.x}px`,
                  top: `${tooltipPosition.y}px`,
                }}
              >
                {/* Visual Accent */}
                <div className="flex items-center gap-1.5 border-b border-stone-800 pb-1.5 mb-1.5">
                  <span 
                    className="w-2.5 h-2.5 rounded-full ring-2 ring-stone-900 shrink-0" 
                    style={{ backgroundColor: CATEGORIES.find(c => c.value === hoveredTooltip.category)?.color || '#64748b' }} 
                  />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500 mb-0.5">
                    {CATEGORIES.find(c => c.value === hoveredTooltip.category)?.label || 'Outro'}
                  </span>
                </div>

                {/* Term */}
                <h5 className="text-[13px] font-bold text-stone-200 font-serif mb-1 leading-tight italic">
                  "{hoveredTooltip.text}"
                </h5>

                {/* Full Description text */}
                <p className="text-xs text-stone-300 leading-relaxed font-sans font-normal whitespace-pre-wrap">
                  {hoveredTooltip.tooltip}
                </p>
                
                {/* Created Timestamp footer */}
                <div className="mt-2 text-[9px] text-stone-500 font-mono text-right">
                  RPG Tooltip Helper
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
