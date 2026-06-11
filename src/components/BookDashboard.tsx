/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Book } from '../types';
import { BookOpen, Plus, FileUp, Sparkles, Trash2, Calendar, Edit2, Download, Copy } from 'lucide-react';

interface BookDashboardProps {
  books: Book[];
  onCreateBook: (title: string, author: string) => void;
  onSelectBook: (id: string, mode: 'editor' | 'reader') => void;
  onDeleteBook: (id: string) => void;
  onImportBook: (book: Book) => void;
  onLoadDemo: () => void;
}

export default function BookDashboard({
  books,
  onCreateBook,
  onSelectBook,
  onDeleteBook,
  onImportBook,
  onLoadDemo,
}: BookDashboardProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    onCreateBook(
      newTitle.trim(),
      newAuthor.trim() || 'Auteur Anonyme'
    );
    setNewTitle('');
    setNewAuthor('');
    setShowCreateModal(false);
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string) as Book;
        if (imported && imported.title && Array.isArray(imported.pages)) {
          // Provide a new ID to avoid duplicates if imported multiple times
          imported.id = imported.id ? `${imported.id}-dup-${Date.now()}` : `book-${Date.now()}`;
          imported.createdAt = Date.now();
          imported.updatedAt = Date.now();
          onImportBook(imported);
          alert('Livre importé avec succès !');
        } else {
          alert('Format de fichier invalide. Assurez-vous d\'importer un fichier JSON de livre correct.');
        }
      } catch (err) {
        console.error(err);
        alert('Erreur lors du décodage du fichier JSON de sauvegarde.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExportJson = (bookToExport: Book) => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bookToExport, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      const cleanFileName = bookToExport.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.json';
      downloadAnchor.setAttribute("download", cleanFileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error(e);
      alert("Erreur lors de l'exportation du livre.");
    }
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 select-none" id="dashboard-root">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden mb-12 flex flex-col md:flex-row items-center justify-between gap-6 border border-white/5">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>
        <div className="relative z-10 text-center md:text-left max-w-xl">
          <div className="inline-flex items-center space-x-2 bg-yellow-400/10 text-yellow-300 font-semibold px-3.5 py-1 rounded-full text-xs mb-4">
            <Sparkles size={13} />
            <span>Studio de Création Interactif v1.2</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white font-playfair tracking-tight leading-tight">
            Racontez vos histoires en images
          </h1>
          <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
            Créez des livres illustrés magiques avec du texte, des images personnalisées et des animations interactives. Exportez-les en HTML5, PDF ou EPUB prêtes pour tablettes et mobiles.
          </p>
        </div>
        
        <div className="relative z-10 flex flex-wrap justify-center gap-3">
          <button
            id="create-book-btn"
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-950 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 shadow-lg shadow-yellow-500/10 active:scale-95 cursor-pointer"
          >
            <Plus size={18} />
            <span>Créer un livre</span>
          </button>
          
          <button
            id="import-json-btn"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 border border-white/10"
          >
            <FileUp size={16} />
            <span>Importer (.json)</span>
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleJsonImport}
            className="hidden"
            accept=".json"
            id="json-file-input"
          />
        </div>
      </div>

      {/* Book Catalog Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white font-playfair">Votre Bibliothèque</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
            {books.length === 0 ? "Aucun livre enregistré" : `${books.length} histoire${books.length > 1 ? 's' : ''} disponible${books.length > 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search box */}
          <input
            type="text"
            placeholder="Rechercher par titre, auteur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 w-full sm:w-64"
            id="library-search-input"
          />

          {books.length === 0 && (
            <button
              id="load-demo-btn"
              onClick={onLoadDemo}
              className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 hover:text-white rounded-xl text-sm font-semibold transition-all duration-300 border border-indigo-500/25 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer"
            >
              <Sparkles size={14} />
              <span>Charger la démo</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Books */}
      {filteredBooks.length === 0 ? (
        <div className="text-center py-24 bg-slate-900/30 border border-dashed border-slate-800 rounded-3xl p-8" id="empty-library-state">
          <BookOpen className="mx-auto h-16 w-16 text-slate-600 mb-4 animate-pulse" />
          <h3 className="text-xl font-semibold text-slate-300">Votre bibliothèque est vide</h3>
          <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
            Commencez par créer votre premier livre de contes illustré ou importez un modèle de démo pour voir le résultat.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-sm font-bold rounded-lg transition"
            >
              Créer maintenant
            </button>
            <button
              onClick={onLoadDemo}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition"
            >
              Charger Lumina (Démo)
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="books-grid">
          {filteredBooks.map((book) => {
            return (
              <div
                key={book.id}
                id={`book-card-${book.id}`}
                className="group bg-slate-900/80 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 hover:shadow-xl transition-all duration-300"
              >
                {/* Visual Cover Top Banner */}
                <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col justify-between p-6 text-white"
                      style={{ backgroundColor: book.coverBgColor || '#1e293b' }}
                    >
                      <span className="text-[10px] font-mono tracking-widest uppercase opacity-75">Couverture</span>
                      <p className="text-xl font-bold line-clamp-2 leading-snug">{book.title}</p>
                      <p className="text-xs italic tracking-wide opacity-80">Par {book.author}</p>
                    </div>
                  )}
                  {/* Floating Reading Button */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
                    <button
                      id={`read-btn-${book.id}`}
                      onClick={() => onSelectBook(book.id, 'reader')}
                      className="p-3 bg-yellow-500 hover:bg-yellow-400 text-slate-950 rounded-full transition-transform active:scale-95 shadow-lg font-bold flex items-center justify-center"
                      title="Lire l'histoire"
                    >
                      <BookOpen size={20} />
                    </button>
                    <button
                      id={`edit-btn-${book.id}`}
                      onClick={() => onSelectBook(book.id, 'editor')}
                      className="p-3 bg-white text-slate-950 hover:bg-slate-150 rounded-full transition-transform active:scale-95 shadow-lg font-bold flex items-center justify-center"
                      title="Éditer l'histoire"
                    >
                      <Edit2 size={20} />
                    </button>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-yellow-400 transition-colors line-clamp-1 pointer-events-none select-text">
                      {book.title}
                    </h3>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1 select-text">
                      Auteur : <span className="font-medium text-slate-300">{book.author}</span>
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center space-x-1.5">
                      <Calendar size={13} className="text-slate-500" />
                      <span>{new Date(book.updatedAt).toLocaleDateString('fr-FR')}</span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono font-bold">
                        {book.pages.length} {book.pages.length > 1 ? 'pages' : 'page'}
                      </span>
                      <button
                        id={`export-btn-${book.id}`}
                        onClick={() => handleExportJson(book)}
                        className="text-slate-500 hover:text-yellow-400 transition cursor-pointer"
                        title="Exporter ce livre en JSON"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        id={`delete-btn-${book.id}`}
                        onClick={() => {
                          if (confirm(`Voulez-vous vraiment supprimer le livre "${book.title}" ?`)) {
                            onDeleteBook(book.id);
                          }
                        }}
                        className="text-slate-500 hover:text-red-400 transition cursor-pointer"
                        title="Supprimer ce livre"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create New Book Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            id="create-book-modal"
            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative"
          >
            <h3 className="text-2xl font-bold text-white font-playfair mb-2">Nouveau Livre Illustré</h3>
            <p className="text-slate-400 text-xs sm:text-sm mb-6">
              Renseignez ces détails initiaux pour lancer le canevas d'édition. Vous pourrez les modifier à tout moment.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5" htmlFor="book-title">
                  Titre du livre *
                </label>
                <input
                  type="text"
                  id="book-title"
                  required
                  placeholder="Ex: Le Secret du Phare d'Ambre"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-850/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5" htmlFor="book-author">
                  Nom de l'auteur
                </label>
                <input
                  type="text"
                  id="book-author"
                  placeholder="Ex: Juliette Verne"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-850/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-755 text-slate-300 hover:text-white rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  id="modal-submit-btn"
                  className="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold rounded-xl transition shadow-lg shadow-yellow-500/10"
                >
                  Créer le livre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
