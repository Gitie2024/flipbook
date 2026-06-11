/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Book, ReaderTheme } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { exportBookToHtml } from './HtmlExporter';
import { exportBookToEpub } from './EpubExporter';
import { 
  ArrowLeft, ArrowRight, Home, Download, Printer, Play, Pause, 
  RotateCcw, Sparkles, BookOpen, Scaling, Check, Monitor, Smartphone, Volume2, Info, FileJson
} from 'lucide-react';

interface BookReaderProps {
  book: Book;
  onBackToDashboard: () => void;
}

// Environment presets surrounding the physical book
const PRESETS: ReaderTheme[] = [
  {
    id: 'celestial-night',
    name: 'Nuit Constellée 🌌',
    bgType: 'gradient',
    bgValue: 'linear-gradient(135deg, #09091e 0%, #17153a 50%, #2a0b38 100%)',
    fontFamily: 'serif',
    bookColor: 'bg-amber-50/98',
    textColor: 'text-slate-900',
  },
  {
    id: 'cozy-desk',
    name: 'Bureau en Chêne 🪵',
    bgType: 'preset',
    bgValue: 'bg-[#5c4033]', // Wood look
    fontFamily: 'serif',
    bookColor: 'bg-amber-50/100',
    textColor: 'text-slate-850',
  },
  {
    id: 'forest-whisper',
    name: 'Forêt Royale 🌲',
    bgType: 'gradient',
    bgValue: 'linear-gradient(135deg, #041007 0%, #0c2310 50%, #153a1a 100%)',
    fontFamily: 'serif',
    bookColor: 'bg-stone-100/98',
    textColor: 'text-stone-900',
  },
  {
    id: 'dark-void',
    name: 'Vide Cosmique 🌑',
    bgType: 'color',
    bgValue: '#090d16',
    fontFamily: 'sans',
    bookColor: 'bg-slate-900/95 border-white/5 text-slate-100',
    textColor: 'text-slate-100',
  },
  {
    id: 'pastel-paper',
    name: 'Papier Sablé 📜',
    bgType: 'color',
    bgValue: '#ebd9b4',
    fontFamily: 'handwritten',
    bookColor: 'bg-[#faf6f0]',
    textColor: 'text-[#483c32]',
  }
];

export default function BookReader({ book, onBackToDashboard }: BookReaderProps) {
  const [currentPage, setCurrentPage] = useState<number>(0); // 0 = Cover, 1+ = Content pages
  const [currentTheme, setCurrentTheme] = useState<ReaderTheme>(PRESETS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(6); // seconds per slide
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [typewrittenText, setTypewrittenText] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  
  const touchStartX = useRef<number | null>(null);
  const autoPlayTimer = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalPages = book.pages.length + 1; // Cover + Pages

  // AutoPlay ticking
  useEffect(() => {
    if (isPlaying) {
      autoPlayTimer.current = setTimeout(() => {
        handleNext();
      }, playSpeed * 1000);
    } else if (autoPlayTimer.current) {
      clearTimeout(autoPlayTimer.current);
    }

    return () => {
      if (autoPlayTimer.current) clearTimeout(autoPlayTimer.current);
    };
  }, [isPlaying, currentPage, playSpeed]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, isFullscreen]);

  // Handle typewriter animation specifically when heading to a page that requests it
  useEffect(() => {
    if (currentPage > 0) {
      const pageIdx = currentPage - 1;
      const page = book.pages[pageIdx];
      if (page && page.textAnim === 'typewriter') {
        setTypewrittenText('');
        let i = 0;
        const text = page.text;
        const interval = setInterval(() => {
          if (i < text.length) {
            // Type standard text
            setTypewrittenText((prev) => prev + text.charAt(i));
            i++;
          } else {
            clearInterval(interval);
          }
        }, 15);
        return () => clearInterval(interval);
      }
    }
  }, [currentPage, book]);

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
    } else {
      // Loop or stop
      setIsPlaying(false);
      setCurrentPage(0); // Rollback to cover
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  // Swipes handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    const swipeThreshold = 50;

    if (diff > swipeThreshold) {
      handleNext(); // swipe left -> next page
    } else if (diff < -swipeThreshold) {
      handlePrev(); // swipe right -> prev page
    }
    touchStartX.current = null;
  };

  // Single HTML5 exporter handler
  const handleExportHtml = () => {
    try {
      const output = exportBookToHtml(book);
      const cleanFileName = book.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.html';
      const blob = new Blob([output], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', cleanFileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la génération de l\'export HTML5.');
    }
  };

  // EPUB 3 packaging exporter handler
  const handleExportEpub = async () => {
    setIsExporting(true);
    try {
      const blob = await exportBookToEpub(book);
      const cleanFileName = book.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.epub';
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', cleanFileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue lors de l\'export de l\'Epub.');
    } finally {
      setIsExporting(false);
    }
  };

  // Export to JSON file backup Handler
  const handleExportJson = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(book, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      const cleanFileName = book.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.json';
      downloadAnchor.setAttribute("download", cleanFileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error(err);
      alert("Une erreur est survenue lors de l'export JSON.");
    }
  };

  // Print & PDF Output Handler
  const handlePrintPdf = () => {
    // Generate an absolute print mode window frame to look stunning in print media
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Votre navigateur a bloqué la fenêtre d'impression. Veuillez autoriser les popups.");
      return;
    }

    const pagesHtml = book.pages.map((p, idx) => `
      <div class="print-page">
        <div class="header">Chapitre ${idx + 1}</div>
        ${p.image ? `<img class="print-img" src="${p.image}" />` : ''}
        <div class="print-text">${escapeHtml(p.text).replace(/\n/g, '<br />')}</div>
      </div>
    `).join('\n');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${escapeHtml(book.title)}</title>
        <style>
          @page {
            size: auto;
            margin: 0; /* Supprime les en-têtes et pieds de page par défaut du navigateur (about:blank, etc.) */
          }
          body {
            font-family: 'Georgia', serif;
            color: #222;
            margin: 0;
            padding: 0;
            background: white;
          }
          .cover-page {
            height: 100vh;
            box-sizing: border-box;
            padding: 2cm;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            page-break-after: always;
            page-break-inside: avoid;
          }
          .cover-title {
            font-size: 38px;
            font-weight: bold;
            margin-bottom: 20px;
          }
          .cover-author {
            font-size: 20px;
            font-style: italic;
            color: #555;
            margin-bottom: 40px;
          }
          .cover-img {
            max-width: 80%;
            max-height: 50vh;
            border-radius: 8px;
            object-fit: contain;
          }
          .print-page {
            min-height: 100vh;
            box-sizing: border-box;
            padding: 2cm;
            page-break-after: always;
            page-break-inside: avoid;
            max-width: 850px;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
          }
          .header {
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #777;
            margin-bottom: 20px;
            border-bottom: 1px solid #eee;
            padding-bottom: 5px;
          }
          .print-img {
            width: 100%;
            max-height: 48vh;
            object-fit: contain;
            border-radius: 6px;
            margin-bottom: 30px;
            display: block;
          }
          .print-text {
            font-size: 18px;
            line-height: 1.6;
            text-align: justify;
          }
          @media print {
            body { padding: 0; }
            .print-page, .cover-page { page-break-after: always; page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="cover-page">
          <div class="cover-title">${escapeHtml(book.title)}</div>
          <div class="cover-author">Par ${escapeHtml(book.author)}</div>
          ${book.coverImage ? `<img class="cover-img" src="${book.coverImage}" />` : ''}
        </div>
        ${pagesHtml}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 500);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  function escapeHtml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Generate appropriate font style class
  const getFontFamilyClass = (fontKey: string) => {
    switch (fontKey || currentTheme.fontFamily) {
      case 'serif': return 'font-serif';
      case 'sans': return 'font-sans';
      case 'mono': return 'font-mono';
      case 'handwritten': return 'font-handwritten font-bold text-xl tracking-wide';
      default: return 'font-serif';
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`min-h-[100vh] w-full flex flex-col justify-between overflow-hidden relative select-none transition-all duration-700 p-3 sm:p-5`}
      style={{ background: currentTheme.bgType === 'gradient' ? currentTheme.bgValue : undefined, backgroundColor: currentTheme.bgType !== 'gradient' ? currentTheme.bgValue : undefined }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      id="reader-stage-container"
    >
      {/* Absolute blurry backdrop banner of cover */}
      {book.coverImage && currentTheme.id === 'celestial-night' && (
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none filter blur-lg scale-105"
          style={{ backgroundImage: `url(${book.coverImage})` }}
        />
      )}

      {/* TOP DECK BAR CONTROL */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/5 shadow-2xl mb-4 w-full max-w-5xl mx-auto">
        <div className="flex items-center space-x-3">
          <button
            id="reader-back-btn"
            onClick={onBackToDashboard}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-lg transition"
          >
            <Home size={14} />
            <span className="hidden sm:inline">Bibliothèque</span>
          </button>
          
          <div className="text-white">
            <h2 className="text-xs sm:text-sm font-black line-clamp-1">{book.title}</h2>
            <p className="text-[10px] text-white/50 line-clamp-1">Par {book.author}</p>
          </div>
        </div>

        {/* Toolbar menu */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Preset Customizer */}
          <div className="relative group/theme flex items-center">
            <span className="text-[10px] sm:text-xs text-white/60 mr-1.5 hidden md:inline">Thème :</span>
            <div className="flex space-x-1">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  id={`theme-select-${p.id}`}
                  onClick={() => setCurrentTheme(p)}
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                    currentTheme.id === p.id ? 'border-yellow-400 scale-125 ring-2 ring-yellow-400/20' : 'border-transparent hover:scale-110'
                  }`}
                  style={{ background: p.bgType === 'gradient' ? p.bgValue : p.bgValue }}
                  title={p.name}
                >
                  {currentTheme.id === p.id && <Check size={10} className="text-yellow-400" />}
                </button>
              ))}
            </div>
          </div>

          <div className="w-[1px] h-5 bg-white/10 hidden sm:block"></div>

          {/* Export & Print actions */}
          <div className="flex items-center space-x-1.5">
            <button
              id="export-html-btn"
              onClick={handleExportHtml}
              className="p-1.5 sm:p-2 bg-slate-900 hover:bg-slate-850 hover:text-yellow-400 border border-slate-800 text-slate-200 rounded-lg transition flex items-center space-x-1 cursor-pointer"
              title="Exporter au format HTML5 interactif offline (1 fichier unique)"
            >
              <Download size={14} />
              <span className="hidden lg:inline text-xs font-bold">HTML5</span>
            </button>
            <button
              id="export-epub-btn"
              onClick={handleExportEpub}
              disabled={isExporting}
              className="p-1.5 sm:p-2 bg-slate-900 hover:bg-slate-850 hover:text-yellow-400 border border-slate-800 text-slate-200 rounded-lg transition flex items-center space-x-1 disabled:opacity-50 cursor-pointer"
              title="Exporter sous format E-Pub 3 complet (compatible liseuses)"
            >
              <BookOpen size={14} />
              <span className="hidden lg:inline text-xs font-bold">{isExporting ? 'Zip...' : 'E-Pub'}</span>
            </button>
            <button
              id="export-json-btn"
              onClick={handleExportJson}
              className="p-1.5 sm:p-2 bg-slate-900 hover:bg-slate-850 hover:text-yellow-400 border border-slate-800 text-slate-200 rounded-lg transition flex items-center space-x-1 cursor-pointer"
              title="Exporter au format de sauvegarde JSON (pour réimportation)"
            >
              <FileJson size={14} />
              <span className="hidden lg:inline text-xs font-bold">JSON</span>
            </button>
            <button
              id="print-pdf-btn"
              onClick={handlePrintPdf}
              className="p-1.5 sm:p-2 bg-slate-900 hover:bg-slate-850 hover:text-yellow-400 border border-slate-800 text-slate-200 rounded-lg transition flex items-center space-x-1 cursor-pointer"
              title="Imprimer ou enregistrer au format PDF"
            >
              <Printer size={14} />
              <span className="hidden lg:inline text-xs font-bold">PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* CORE BOOK DISPLAY CENTER */}
      <main className="flex-grow flex items-center justify-center relative w-full h-[65vh] md:h-[70vh] my-2 select-none">
        
        {/* Navigation Floating Handles (Desktop helper overlay clicks) */}
        <button
          id="reader-float-prev-btn"
          onClick={handlePrev}
          disabled={currentPage === 0}
          className="absolute left-2 lg:left-6 rounded-full p-3 sm:p-4 bg-slate-950/20 hover:bg-slate-950/65 border border-white/5 hover:border-white/10 text-white/50 hover:text-white transition duration-300 z-20 cursor-pointer disabled:opacity-0 pointer-events-auto"
          style={{ translate: '0 -50%' }}
        >
          <ArrowLeft size={20} />
        </button>

        <button
          id="reader-float-next-btn"
          onClick={handleNext}
          className="absolute right-2 lg:right-6 rounded-full p-3 sm:p-4 bg-slate-950/20 hover:bg-slate-950/65 border border-white/5 hover:border-white/10 text-white/50 hover:text-white transition duration-300 z-20 cursor-pointer pointer-events-auto"
          style={{ translate: '0 -50%' }}
        >
          <ArrowRight size={20} />
        </button>

        {/* Outer bounds representing physical hard cover */}
        <div 
          className="relative w-full max-w-4xl h-full flex rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden border border-black/30 pointer-events-none"
          id="physical-book-shadow-shell"
        >
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col md:flex-row items-stretch pointer-events-auto"
              id="motion-slider-view-node"
            >
              {currentPage === 0 ? (
                /* COVER MODE */
                <div className="w-full h-full flex flex-col md:flex-row items-stretch select-none">
                  {/* Left panel cover: Art frame */}
                  <div 
                    className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12 relative overflow-hidden" 
                    style={{ backgroundColor: book.coverBgColor }}
                  >
                    <div className="relative w-full max-w-xs sm:max-w-sm aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl transition hover:scale-[1.03] duration-500 border border-white/10">
                      {book.coverImage ? (
                        <img 
                          src={book.coverImage} 
                          alt={book.title} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover pointer-events-none select-none" 
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center text-slate-500 font-mono gap-2 text-xs">
                          <BookOpen size={30} className="text-slate-650 animate-bounce" />
                          <span>Illustration de couverture</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right panel cover: Text presentation */}
                  <div className={`w-full md:w-1/2 flex flex-col justify-between p-8 sm:p-12 md:p-16 ${currentTheme.bookColor} relative text-slate-850 border-l border-black/5`}>
                    {/* Spine gutter shadow effect */}
                    <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/8 to-transparent pointer-events-none hidden md:block"></div>

                    <div className="my-auto flex flex-col space-y-4 select-text">
                      <span className="text-[10px] md:text-xs tracking-[0.2em] font-bold text-yellow-600 uppercase">
                        Histoire Illustrée
                      </span>
                      <h1 
                        className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight select-text ${getFontFamilyClass(book.coverFont)}`}
                        style={{ color: book.coverTextColor }}
                      >
                        {book.title}
                      </h1>
                      <div className="w-16 h-1.5 bg-yellow-400 rounded my-1"></div>
                      
                      <div className="pt-2 select-text">
                        <p className="text-xs sm:text-sm text-slate-500 font-medium tracking-wide">
                          Écrit par le formidable auteur
                        </p>
                        <p className={`text-base sm:text-xl font-bold mt-1 tracking-wide text-slate-800 select-text ${getFontFamilyClass(book.coverFont)}`}>
                          {book.author}
                        </p>
                      </div>
                    </div>

                    <div className="text-center md:text-left mt-6 pt-4">
                      <button
                        id="start-reading-btn"
                        onClick={() => setCurrentPage(1)}
                        className="px-6 py-3 bg-slate-900 border border-slate-950 hover:bg-slate-800 text-white font-bold text-sm sm:text-base rounded-xl transition duration-300 shadow-xl hover:translate-y-[-1px] select-none cursor-pointer"
                      >
                        Commencer la lecture
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                /* INTERIOR PAGES (ILLUSTRATION LEFT / TEXT RIGHT) */
                (() => {
                  const pageIdx = currentPage - 1;
                  const page = book.pages[pageIdx];
                  if (!page) return <div className="text-white p-8">Page non trouvée.</div>;

                  // Resolve Page Entrance Motion Variants
                  const resolveImageAnim = () => {
                    switch (page.imageAnim) {
                      case 'fade': return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 1.1 } };
                      case 'slide-left': return { initial: { opacity: 0, x: -70 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.9, cubicBezier: [0.16, 1, 0.3, 1] } };
                      case 'slide-right': return { initial: { opacity: 0, x: 70 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.9, cubicBezier: [0.16, 1, 0.3, 1] } };
                      case 'zoom': return { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.8, type: 'spring' } };
                      case 'bounce': return { initial: { opacity: 0, scale: 0.65 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1.25, type: 'spring', bounce: 0.45 } };
                      case 'rotate': return { initial: { opacity: 0, rotate: -10, scale: 0.9 }, animate: { opacity: 1, rotate: 0, scale: 1 }, transition: { duration: 1.0, cubicBezier: [0.16, 1, 0.3, 1] } };
                      default: return { initial: { opacity: 1 }, animate: { opacity: 1 } };
                    }
                  };

                  const resolveTextAnim = () => {
                    switch (page.textAnim) {
                      case 'fade-up': return { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.85, delay: 0.2 } };
                      case 'zoom-in': return { initial: { opacity: 0, scale: 0.85 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.75, delay: 0.15 } };
                      case 'bounce-up': return { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.95, type: 'spring', bounce: 0.35, delay: 0.2 } };
                      case 'typewriter': return { initial: { opacity: 1 }, animate: { opacity: 1 } }; // handled separately in textNode typing state
                      default: return { initial: { opacity: 1 }, animate: { opacity: 1 } };
                    }
                  };

                  const imageAnimSettings = resolveImageAnim();
                  const textAnimSettings = resolveTextAnim();

                  return (
                    <div className="w-full h-full flex flex-col md:flex-row items-stretch select-none">
                      
                      {/* Left Column: Beautiful Illustration */}
                      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-8 bg-slate-950/20 relative">
                        {/* Center Spine shadow inside page */}
                        <div className="absolute right-0 inset-y-0 w-8 bg-gradient-to-l from-black/10 to-transparent pointer-events-none hidden md:block"></div>

                        <motion.div 
                          key={`img-${pageIdx}`}
                          initial={imageAnimSettings.initial}
                          animate={imageAnimSettings.animate}
                          transition={imageAnimSettings.transition}
                          className="relative w-full h-full max-h-[40vh] md:max-h-[58vh] aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl bg-slate-900 border border-black/15"
                        >
                          {page.image ? (
                            <img 
                              src={page.image} 
                              alt={`Illustration ${currentPage}`} 
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover select-none pointer-events-none" 
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 font-mono text-center p-4">
                              <Sparkles size={24} className="text-slate-600 mb-2 animate-bounce" />
                              <span className="text-[10px]">Aucune illustration</span>
                            </div>
                          )}
                          
                          {/* Page position tag */}
                          <div className="absolute top-3 left-3 bg-black/50 text-white/90 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full select-none">
                            Page {currentPage}
                          </div>
                        </motion.div>
                      </div>

                      {/* Right Column: Story Text Content Panel */}
                      <div className={`w-full md:w-1/2 flex flex-col justify-start p-8 sm:p-10 md:p-12 overflow-y-auto ${currentTheme.bookColor} relative text-slate-900 border-l border-black/5`}>
                        {/* Spine gutter shadow effect */}
                        <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/8 to-transparent pointer-events-none hidden md:block"></div>

                        <div className="my-auto select-text pr-2 py-2">
                          <span className="text-xs font-black text-yellow-600 tracking-wider uppercase mb-1.5 block">
                            Chapitre {currentPage}
                          </span>
                          
                          {page.textAnim === 'typewriter' ? (
                            <div className={`text-base sm:text-lg md:text-xl leading-relaxed text-slate-800 select-text whitespace-pre-wrap ${getFontFamilyClass(currentTheme.fontFamily)}`}>
                              {typewrittenText}
                              <span className="inline-block w-1.5 h-4 bg-yellow-500 ml-0.5 animate-pulse" />
                            </div>
                          ) : (
                            <motion.div
                              key={`text-${pageIdx}`}
                              initial={textAnimSettings.initial}
                              animate={textAnimSettings.animate}
                              transition={textAnimSettings.transition}
                              className={`text-base sm:text-lg md:text-xl leading-relaxed select-text whitespace-pre-wrap ${getFontFamilyClass(currentTheme.fontFamily)}`}
                              style={{ color: currentTheme.textColor.includes('white') ? '#fafafa' : undefined }}
                            >
                              {page.text}
                            </motion.div>
                          )}
                        </div>

                        {/* Pagination indicator inside paper sheet */}
                        <div className="mt-8 pt-4 border-t border-slate-200/40 text-center text-xs tracking-wider text-slate-400 font-mono">
                          - {currentPage} -
                        </div>
                      </div>

                    </div>
                  );
                })()
              )}
            </motion.div>
          </AnimatePresence>

          {/* Spine vertical depth shadow (Desktop dual center) */}
          <div className="absolute left-1/2 top-0 bottom-0 w-[3px] bg-black/15 shadow-[0_0_12px_rgba(0,0,0,0.55)] z-20 hidden md:block pointer-events-none" />

        </div>
      </main>

      {/* BOTTOM CONTROL DECK timeline */}
      <footer className="relative z-30 flex flex-col items-center gap-3 bg-slate-950/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/5 shadow-2xl w-full max-w-5xl mx-auto mt-4">
        
        {/* Navigation timelines buttons */}
        <div className="flex items-center justify-between gap-4 w-full">
          
          <div className="flex items-center space-x-2">
            <button
              id="reader-prev-btn"
              onClick={handlePrev}
              disabled={currentPage === 0}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold rounded-xl transition duration-300 disabled:opacity-30 disabled:hover:bg-white/10 flex items-center space-x-1 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Précédent</span>
            </button>
            <button
              id="reader-restart-btn"
              onClick={() => setCurrentPage(0)}
              disabled={currentPage === 0}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition disabled:opacity-30 cursor-pointer"
              title="Retourner à la couverture"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          {/* Dots Indicator list */}
          <div className="hidden sm:flex items-center space-x-1.5" id="reader-dots-list">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  currentPage === index ? 'bg-yellow-400 scale-130' : 'bg-white/20 hover:bg-white/40'
                }`}
                title={index === 0 ? 'Couverture' : `Page ${index}`}
              />
            ))}
          </div>

          <div className="text-white text-xs font-mono sm:hidden">
            Page {currentPage + 1} / {totalPages}
          </div>

          <div className="flex items-center space-x-2">
            {/* AutoPlay control deck */}
            <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1 gap-1">
              <button
                id="reader-autoplay-btn"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer ${
                  isPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-white/10 text-white/80'
                }`}
                title={isPlaying ? "Mettre en pause l'auto-play" : "Lancer la lecture automatique"}
              >
                {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                <span className="hidden md:inline">{isPlaying ? 'Pause' : 'Lecture Auto'}</span>
              </button>
              
              {isPlaying && (
                <select
                  value={playSpeed}
                  onChange={(e) => setPlaySpeed(Number(e.target.value))}
                  className="bg-transparent text-white text-[10px] sm:text-xs outline-none border-none p-1 cursor-pointer"
                  title="Vitesse du défilement automatique"
                >
                  <option value={4} className="bg-slate-900">4s/p</option>
                  <option value={6} className="bg-slate-900">6s/p</option>
                  <option value={8} className="bg-slate-900">8s/p</option>
                  <option value={11} className="bg-slate-900">11s/p</option>
                </select>
              )}
            </div>

            <button
              id="reader-next-btn"
              onClick={handleNext}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs sm:text-sm font-bold rounded-xl transition duration-300 flex items-center space-x-1"
            >
              <span>{currentPage === totalPages - 1 ? 'Recommencer' : 'Suivant'}</span>
              <ArrowRight size={14} />
            </button>
          </div>

        </div>

        {/* Swipe instructions banner */}
        <p className="text-[10px] text-white/45 text-center flex items-center gap-1">
          <Info size={10} />
          <span>Tablette ou Mobile ? Glissez le doigt latéralement pour tourner les pages. Utilisez les flèches du clavier sur PC.</span>
        </p>

      </footer>
    </div>
  );
}
