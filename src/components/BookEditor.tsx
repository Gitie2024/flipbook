/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Book, BookPage } from '../types';
import { 
  Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Link, ArrowLeft, 
  Settings, Type, Layout, Sparkles, Wand2, Eye, EyeOff, Save, Check, Copy
} from 'lucide-react';

interface BookEditorProps {
  book: Book;
  onUpdateBook: (updatedBook: Book) => void;
  onBackToDashboard: () => void;
}

// Colors for cover backgrounds
const COVER_SOLID_COLORS = [
  { hex: '#0a0a28', label: 'Crépuscule' },
  { hex: '#311432', label: 'Prune royale' },
  { hex: '#1c3122', label: 'Forêt noble' },
  { hex: '#1e293b', label: 'Ardoise sombre' },
  { hex: '#2c1e14', label: 'Chocolat' },
  { hex: '#c0392b', label: 'Rouge brique' },
  { hex: '#7f8c8d', label: 'Galet' }
];

// Colors for cover text titles
const SPECIAL_TEXT_COLORS = [
  '#ffffff', '#fffae6', '#ffd32a', '#74b9ff', '#55efc4', '#fab1a0'
];

export default function BookEditor({ book, onUpdateBook, onBackToDashboard }: BookEditorProps) {
  const [activeTab, setActiveTab] = useState<'cover' | 'pages'>('pages');
  const [selectedPageIndex, setSelectedPageIndex] = useState<number>(0);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [coverUrlInput, setCoverUrlInput] = useState<string>('');
  const [showCoverUrlForm, setShowCoverUrlForm] = useState<boolean>(false);
  const [showPageUrlForm, setShowPageUrlForm] = useState<boolean>(false);
  const [showLivePreview, setShowLivePreview] = useState<boolean>(true);

  const activePage = book.pages[selectedPageIndex];

  // Helper: Trigger broad save state back to local state array
  const pushModification = (modifiedBook: Book) => {
    modifiedBook.updatedAt = Date.now();
    onUpdateBook(modifiedBook);
  };

  // COVER: Modify fields
  const handleCoverChange = (field: string, value: any) => {
    const updated = { ...book, [field]: value };
    pushModification(updated);
  };

  // Image upload with automated Canvas resizer (Max limit 1024px to prevent LocalStorage Quota Exceed)
  const processImageAndSave = (file: File, isCover: boolean, pageIdx?: number) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      const MAX_DIM = 1024;
      if (width > MAX_DIM || height > MAX_DIM) {
        if (width > height) {
          height = Math.round((height * MAX_DIM) / width);
          width = MAX_DIM;
        } else {
          width = Math.round((width * MAX_DIM) / height);
          height = MAX_DIM;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.85);
        
        if (isCover) {
          handleCoverChange('coverImage', optimizedBase64);
        } else if (pageIdx !== undefined) {
          handlePageChange(pageIdx, 'image', optimizedBase64);
        }
      }
      URL.revokeObjectURL(objectUrl);
    };
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isCover: boolean, pageIdx?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageAndSave(file, isCover, pageIdx);
  };

  // PAGES: Modify dynamic items
  const handlePageChange = (index: number, field: keyof BookPage, value: any) => {
    const copyPages = [...book.pages];
    copyPages[index] = { ...copyPages[index], [field]: value };
    const updated = { ...book, pages: copyPages };
    pushModification(updated);
  };

  const handleAddPage = () => {
    const newPage: BookPage = {
      id: `page-${Date.now()}`,
      image: '',
      text: "Écrivez les lignes de votre nouvelle histoire ici...\nVous pouvez décrire les décors et les personnages en détails.",
      imageAnim: 'fade',
      textAnim: 'fade-up',
    };
    const updated = { ...book, pages: [...book.pages, newPage] };
    pushModification(updated);
    setSelectedPageIndex(book.pages.length); // Navigate to newly added page
  };

  const handleDeletePage = (index: number) => {
    if (book.pages.length <= 1) {
      alert("Votre livre illustré doit contenir au moins une page.");
      return;
    }
    const copyPages = [...book.pages];
    copyPages.splice(index, 1);
    const updated = { ...book, pages: copyPages };
    pushModification(updated);
    
    // Readjust active page indicator
    if (selectedPageIndex >= copyPages.length) {
      setSelectedPageIndex(copyPages.length - 1);
    }
  };

  const handleClonePage = (index: number) => {
    const original = book.pages[index];
    const cloned: BookPage = {
      ...original,
      id: `page-clone-${Date.now()}`,
    };
    const copyPages = [...book.pages];
    copyPages.splice(index + 1, 0, cloned);
    const updated = { ...book, pages: copyPages };
    pushModification(updated);
    setSelectedPageIndex(index + 1);
  };

  // Reordering functions
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copyPages = [...book.pages];
    const target = copyPages[index];
    copyPages[index] = copyPages[index - 1];
    copyPages[index - 1] = target;
    const updated = { ...book, pages: copyPages };
    pushModification(updated);
    setSelectedPageIndex(index - 1);
  };

  const handleMoveDown = (index: number) => {
    if (index === book.pages.length - 1) return;
    const copyPages = [...book.pages];
    const target = copyPages[index];
    copyPages[index] = copyPages[index + 1];
    copyPages[index + 1] = target;
    const updated = { ...book, pages: copyPages };
    pushModification(updated);
    setSelectedPageIndex(index + 1);
  };

  // URL Image Loaders
  const handleApplyCoverUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (coverUrlInput.trim()) {
      handleCoverChange('coverImage', coverUrlInput.trim());
      setCoverUrlInput('');
      setShowCoverUrlForm(false);
    }
  };

  const handleApplyPageUrl = (e: React.FormEvent, index: number) => {
    e.preventDefault();
    if (imageUrlInput.trim()) {
      handlePageChange(index, 'image', imageUrlInput.trim());
      setImageUrlInput('');
      setShowPageUrlForm(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 select-none" id="editor-page-root">
      {/* Editorial Navigator Top Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-8 pb-4 border-b border-slate-800 gap-4">
        <div className="flex items-center space-x-3">
          <button
            id="editor-exit-btn"
            onClick={onBackToDashboard}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition cursor-pointer"
            title="Retour au Dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest block">Studio d'Édition</span>
            <h1 className="text-xl sm:text-2xl font-bold text-white font-playfair tracking-tight line-clamp-1">{book.title}</h1>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl p-1 self-start sm:self-auto">
          <button
            id="tab-select-pages"
            onClick={() => setActiveTab('pages')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'pages' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layout size={13} />
            <span>Pages ({book.pages.length})</span>
          </button>
          
          <button
            id="tab-select-cover"
            onClick={() => setActiveTab('cover')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'cover' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings size={13} />
            <span>Couverture</span>
          </button>
        </div>
      </div>

      {activeTab === 'cover' ? (
        /* COVER SETTINGS MODE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="cover-edit-stage">
          
          {/* Controls Sheet Left */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 space-y-5">
              <h3 className="text-base font-bold text-white flex items-center gap-1">
                <Settings size={16} className="text-indigo-400" />
                <span>Configuration de la Couverture</span>
              </h3>

              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="cover-title-input">
                  Titre Principal
                </label>
                <input
                  type="text"
                  id="cover-title-input"
                  value={book.title}
                  onChange={(e) => handleCoverChange('title', e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              {/* Author Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="cover-author-input">
                  Nom de l'auteur
                </label>
                <input
                  type="text"
                  id="cover-author-input"
                  value={book.author}
                  onChange={(e) => handleCoverChange('author', e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              {/* Cover Design Options: Fonts */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Police de caractère
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['playfair', 'grotesk', 'merriweather', 'inter'] as const).map((font) => (
                    <button
                      key={font}
                      onClick={() => handleCoverChange('coverFont', font)}
                      className={`px-3 py-2 text-xs border rounded-xl transition font-medium capitalize cursor-pointer ${
                        book.coverFont === font 
                          ? 'border-yellow-400 bg-yellow-400/5 text-yellow-400 font-bold' 
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {font === 'playfair' && 'Playfair (Serif)'}
                      {font === 'grotesk' && 'Grotesk (Moderne)'}
                      {font === 'merriweather' && 'Merriweather (Classique)'}
                      {font === 'inter' && 'Inter (Sans)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cover Colors */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Couleur d'arrière-plan de couverture
                </label>
                <div className="flex flex-wrap gap-2">
                  {COVER_SOLID_COLORS.map((col) => (
                    <button
                      key={col.hex}
                      onClick={() => handleCoverChange('coverBgColor', col.hex)}
                      className={`w-8 h-8 rounded-full border transition hover:scale-110 flex items-center justify-center cursor-pointer ${
                        book.coverBgColor === col.hex ? 'border-yellow-400 ring-2 ring-yellow-400/20' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      title={col.label}
                    >
                      {book.coverBgColor === col.hex && <Check size={14} className="text-yellow-400" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cover Title Color picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Couleur du Titre
                </label>
                <div className="flex flex-wrap gap-2">
                  {SPECIAL_TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => handleCoverChange('coverTextColor', hex)}
                      className={`w-7 h-7 rounded-lg border transition hover:scale-110 flex items-center justify-center cursor-pointer ${
                        book.coverTextColor === hex ? 'border-indigo-400 ring-2 ring-indigo-400/20' : 'border-slate-800'
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {book.coverTextColor === hex && <Check size={12} className="text-slate-900" style={{ color: hex === '#ffffff' ? '#000000' : '#ffffff' }} />}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Illustration panel card */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1">
                <ImageIcon size={15} className="text-indigo-400" />
                <span>Illustration de Couverture</span>
              </h3>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <label className="flex-grow flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold cursor-pointer text-center select-none shadow">
                    <ImageIcon size={14} />
                    <span>Choisir un fichier image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLocalImageUpload(e, true)}
                      className="hidden"
                    />
                  </label>

                  <button
                    onClick={() => setShowCoverUrlForm(!showCoverUrlForm)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1"
                  >
                    <Link size={13} />
                    <span>Adresse URL</span>
                  </button>
                </div>

                {showCoverUrlForm && (
                  <form onSubmit={handleApplyCoverUrl} className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Collez le lien URL direct: https://example.com/art.png"
                      value={coverUrlInput}
                      onChange={(e) => setCoverUrlInput(e.target.value)}
                      className="flex-grow px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-xs rounded-lg transition"
                    >
                      Appliquer
                    </button>
                  </form>
                )}

                {book.coverImage && (
                  <button
                    onClick={() => handleCoverChange('coverImage', '')}
                    className="text-xs text-red-400 hover:text-red-300 transition text-left font-medium self-start flex items-center space-x-1"
                  >
                    <Trash2 size={12} />
                    <span>Détacher l'illustration</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Cover Live Render Preview Right */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black mb-2 flex items-center gap-1.5 ml-2">
              <Eye size={12} />
              <span>Aperçu de Couverture Réel</span>
            </span>
            
            <div 
              className="w-full aspect-[4/3] max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-black/30 flex text-stone-900"
              style={{ backgroundColor: book.coverBgColor }}
            >
              <div className="w-1/2 flex items-center justify-center p-6 bg-black/10">
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden shadow-lg border border-white/5">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt="Cover Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-800/80 flex flex-col items-center justify-center text-slate-500 font-mono text-[9px] gap-1">
                      <ImageIcon size={18} />
                      <span>Aucune illustration</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="w-1/2 bg-amber-50/98 p-8 flex flex-col justify-between border-l border-black/5 relative">
                {/* Book Spine reflection shadow inside preview */}
                <div className="absolute left-0 inset-y-0 w-6 bg-gradient-to-r from-black/8 to-transparent pointer-events-none"></div>

                <div className="my-auto space-y-3">
                  <span className="text-[10px] tracking-[0.15em] font-bold text-yellow-600 uppercase">Interactive</span>
                  <h2 
                    className={`text-2xl sm:text-3xl font-bold tracking-tight leading-snug line-clamp-3 select-text`}
                    style={{ color: book.coverTextColor, fontFamily: book.coverFont === 'playfair' ? 'Playfair Display' : book.coverFont === 'grotesk' ? 'Space Grotesk' : book.coverFont === 'merriweather' ? 'Merriweather' : 'Inter' }}
                  >
                    {book.title || "Titre d'histoire"}
                  </h2>
                  <div className="w-10 h-1 bg-yellow-400 rounded"></div>
                  <p className="text-[10px] text-slate-400 italic">Par l'auteur</p>
                  <p className="text-sm sm:text-base font-bold text-slate-800 select-text line-clamp-1">
                    {book.author || "Auteur"}
                  </p>
                </div>

                <div className="text-[9px] text-slate-400 font-mono text-center">
                  COUVERTURE
                </div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* INTERIOR PAGES EDITING CANVAS */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="pages-edit-stage">
          
          {/* List Sidebar (Col Span 3) */}
          <div className="lg:col-span-3 space-y-4">
            
            {/* Action Bar Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Feuilles de pages ({book.pages.length})</h3>
              <button
                id="sidebar-add-page-btn"
                onClick={handleAddPage}
                className="p-1 px-2.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
              >
                <Plus size={13} />
                <span>Ajouter</span>
              </button>
            </div>

            {/* List Tree */}
            <div className="bg-slate-900 border border-slate-800/85 rounded-2xl overflow-hidden max-h-[50vh] lg:max-h-[70vh] overflow-y-auto space-y-1 p-2" id="sidebar-pages-list">
              {book.pages.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs italic">Aucune page.</div>
              ) : (
                book.pages.map((page, index) => {
                  const isActive = index === selectedPageIndex;
                  return (
                    <div
                      key={page.id}
                      id={`page-item-sidebar-${index}`}
                      onClick={() => {
                        setSelectedPageIndex(index);
                        setImageUrlInput('');
                      }}
                      className={`group flex items-center justify-between p-2.5 rounded-xl transition cursor-pointer text-left select-none ${
                        isActive 
                          ? 'bg-indigo-650 text-white shadow-md' 
                          : 'bg-slate-950/20 text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center space-x-2 w-[70%]">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-indigo-800 text-yellow-300' : 'bg-slate-800 text-slate-400'}`}>
                          {index + 1}
                        </span>
                        
                        <p className="text-xs font-medium truncate select-none">
                          {page.text ? page.text.substring(0, 15) + '...' : "Page vide"}
                        </p>
                      </div>

                      {/* Navigation and modifier actions */}
                      <div className="flex items-center space-x-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition duration-200">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveUp(index);
                          }}
                          disabled={index === 0}
                          className="p-0.5 hover:bg-white/10 rounded disabled:opacity-20 text-white transition"
                          title="Monter la page"
                        >
                          <ArrowUp size={11} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveDown(index);
                          }}
                          disabled={index === book.pages.length - 1}
                          className="p-0.5 hover:bg-white/10 rounded disabled:opacity-20 text-white transition"
                          title="Descendre la page"
                        >
                          <ArrowDown size={11} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClonePage(index);
                          }}
                          className="p-0.5 hover:bg-white/10 rounded text-amber-300 hover:text-amber-200 transition"
                          title="Dupliquer la page"
                        >
                          <Copy size={11} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePage(index);
                          }}
                          className="p-0.5 hover:bg-white/10 rounded text-red-400 hover:text-red-300 transition"
                          title="Supprimer la page"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="text-[10px] text-slate-500 font-mono select-none px-1">
              Rôle principal : cliquez sur une ligne pour l'éditer. Utilisez les flèches d'action pour ordonner l'histoire.
            </div>
          </div>

          {/* Form Configuration and Live Preview (Col Span 9) */}
          <div className="lg:col-span-9 space-y-6">
            
            {activePage ? (
              <div className="space-y-6" id="active-page-editor-card">
                
                {/* Form fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900 border border-slate-800/80 rounded-2xl p-6">
                  
                  {/* Left segment - Illustration options */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-indigo-400" />
                        <span>Illustration (Page {selectedPageIndex + 1})</span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        <label className="flex-grow flex items-center justify-center space-x-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold cursor-pointer transition select-none">
                          <ImageIcon size={13} />
                          <span>Importer l'image (PNG/JPG/Webp)</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleLocalImageUpload(e, false, selectedPageIndex)}
                            className="hidden"
                          />
                        </label>
                        
                        <button
                          onClick={() => setShowPageUrlForm(!showPageUrlForm)}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition flex items-center space-x-1"
                        >
                          <Link size={12} />
                          <span>Lien URL</span>
                        </button>
                      </div>

                      {showPageUrlForm && (
                        <form onSubmit={(e) => handleApplyPageUrl(e, selectedPageIndex)} className="flex gap-2">
                          <input
                            type="url"
                            placeholder="Entrez l'URL absolue de l'image"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            className="flex-grow px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-xs rounded-lg transition"
                          >
                            OK
                          </button>
                        </form>
                      )}

                      {activePage.image && (
                        <button
                          onClick={() => handlePageChange(selectedPageIndex, 'image', '')}
                          className="text-xs text-red-400 hover:text-red-300 font-medium self-start flex items-center space-x-1 transition"
                        >
                          <Trash2 size={12} />
                          <span>Retirer l'illustration</span>
                        </button>
                      )}
                    </div>

                    {/* Entrance Animations dropdown */}
                    <div className="pt-3 border-t border-slate-800/60">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="image-anim">
                        Animation d'entrée de l'image
                      </label>
                      <select
                        id="image-anim"
                        value={activePage.imageAnim || 'fade'}
                        onChange={(e) => handlePageChange(selectedPageIndex, 'imageAnim', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-yellow-500 cursor-pointer"
                      >
                        <option value="none">Aucune (Affichage instantané)</option>
                        <option value="fade">Fondu élégant (Fade)</option>
                        <option value="slide-left">Glissement élégant depuis la gauche</option>
                        <option value="slide-right">Glissement élégant depuis la droite</option>
                        <option value="zoom">Agrandissement fluide (Spring Zoom)</option>
                        <option value="bounce">Effet rebond joyeux (Elastic Bounce)</option>
                        <option value="rotate">Rotation feutrée</option>
                      </select>
                    </div>

                  </div>

                  {/* Right segment - Text and Animation parameters */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5" htmlFor="page-text-area">
                        Texte narratif
                      </label>
                      <textarea
                        id="page-text-area"
                        rows={5}
                        placeholder="Écrivez le texte du chapitre correspondant..."
                        value={activePage.text}
                        onChange={(e) => handlePageChange(selectedPageIndex, 'text', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 whitespace-pre-wrap leading-relaxed resize-y h-[115px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="text-anim">
                        Animation d'entrée du texte
                      </label>
                      <select
                        id="text-anim"
                        value={activePage.textAnim || 'fade-up'}
                        onChange={(e) => handlePageChange(selectedPageIndex, 'textAnim', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-yellow-500 cursor-pointer"
                      >
                        <option value="none">Aucune</option>
                        <option value="fade-up">Apparition remontante feutrée</option>
                        <option value="typewriter">Machine à écrire (Typewriter progressif)</option>
                        <option value="zoom-in">Zoom fluide</option>
                        <option value="bounce-up">Rebondissement joueur</option>
                      </select>
                    </div>

                  </div>

                </div>

                {/* Switch view preview button */}
                <div className="flex items-center justify-between px-2">
                  <div className="text-xs text-slate-400 font-medium">
                    Modifications sauvegardées automatiquement dans votre navigateur.
                  </div>
                  <button
                    id="toggle-preview-btn"
                    onClick={() => setShowLivePreview(!showLivePreview)}
                    className="text-xs font-bold text-yellow-400 hover:text-yellow-300 flex items-center space-x-1 select-none transition cursor-pointer"
                  >
                    {showLivePreview ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{showLivePreview ? "Masquer l'aperçu" : "Afficher l'aperçu dynamique"}</span>
                  </button>
                </div>

                {/* LIVE RENDER SHOW PREVIEW BAR */}
                {showLivePreview && (
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black mb-2 flex items-center gap-1.5 ml-2 self-start select-none">
                      <Sparkles size={11} className="text-yellow-500" />
                      <span>Aperçu de la Page {selectedPageIndex + 1} (Fidélité de Papier)</span>
                    </span>

                    <div className="w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[2.1/1] max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-black/30 flex text-stone-900 bg-slate-950/20 select-text">
                      {/* Left: Illustration */}
                      <div className="w-1/2 flex items-center justify-center p-6 bg-black/10 relative">
                        <div className="absolute right-0 inset-y-0 w-6 bg-gradient-to-l from-black/8 to-transparent pointer-events-none"></div>

                        <div className="relative w-full h-[85%] rounded-xl overflow-hidden shadow-lg border border-white/5 bg-slate-900 flex items-center justify-center">
                          {activePage.image ? (
                            <img
                              src={activePage.image}
                              alt="Page Preview"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover pointer-events-none select-none"
                            />
                          ) : (
                            <div className="text-slate-500 text-center font-mono text-[9px] flex flex-col items-center gap-1">
                              <ImageIcon size={18} />
                              <span>Illustration manquante</span>
                            </div>
                          )}
                          <div className="absolute top-2 left-2 bg-black/50 text-white/90 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded">
                            PAGE {selectedPageIndex + 1}
                          </div>
                        </div>
                      </div>

                      {/* Right: Narrative text */}
                      <div className="w-1/2 bg-[#faf6f0] p-6 sm:p-10 flex flex-col justify-between border-l border-black/5 relative overflow-y-auto">
                        <div className="absolute left-0 inset-y-0 w-6 bg-gradient-to-r from-black/8 to-transparent pointer-events-none"></div>

                        <div className="my-auto">
                          <span className="text-[9px] font-black text-yellow-600 tracking-wider uppercase mb-1.5 block">
                            Chapitre {selectedPageIndex + 1}
                          </span>
                          <p className="text-xs sm:text-sm md:text-base text-[#483c32] font-serif leading-relaxed whitespace-pre-wrap select-text">
                            {activePage.text || "Commencez à taper votre histoire pour l'afficher sur cette page..."}
                          </p>
                        </div>

                        <div className="text-[9px] text-slate-400 font-mono text-center pt-4">
                          - {selectedPageIndex + 1} -
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 select-none">
                <Layout className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                <h4 className="text-lg font-bold text-white">Aucune page présente</h4>
                <p className="text-sm text-slate-500 mt-1">Créez votre première page d'histoire interactive pour débuter l'édition.</p>
                <button
                  onClick={handleAddPage}
                  className="mt-4 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-xs rounded-lg transition"
                >
                  Ajouter ma première page
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
