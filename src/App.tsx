/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Book } from './types';
import { DEMO_BOOKS } from './components/DemoBooks';
import BookDashboard from './components/BookDashboard';
import BookEditor from './components/BookEditor';
import BookReader from './components/BookReader';
import { BookOpen, Sparkles, Github, Moon } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'inter_illustrated_books';

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [currentBookId, setCurrentBookId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'editor' | 'reader'>('dashboard');

  // Load books from local storage on initial render
  useEffect(() => {
    try {
      const persisted = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (persisted) {
        const parsed = JSON.parse(persisted) as Book[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBooks(parsed);
          return;
        }
      }
    } catch (e) {
      console.error('Error restoring localStorage data:', e);
    }

    // Seed file if empty
    setBooks(DEMO_BOOKS);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEMO_BOOKS));
  }, []);

  const saveBooks = (updatedBooks: Book[]) => {
    setBooks(updatedBooks);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedBooks));
    } catch (e) {
      console.error('Local storage quota limit reached or failed saving:', e);
    }
  };

  const handleCreateBook = (title: string, author: string) => {
    const newBook: Book = {
      id: `book-${Date.now()}`,
      title,
      author,
      coverImage: '',
      coverBgColor: '#0a0a28',
      coverTextColor: '#fffae6',
      coverFont: 'playfair',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      pages: [
        {
          id: `page-${Date.now()}-1`,
          image: '',
          text: "Il était une fois...\n\nCommencez à composer votre merveilleux conte illustré ici. Modifiez la couverture et ajoutez de nouvelles pages d'histoire depuis l'éditeur !",
          imageAnim: 'fade',
          textAnim: 'fade-up',
        }
      ],
    };

    const updated = [newBook, ...books];
    saveBooks(updated);
    
    // Auto navigate to Editor mode immediately upon creation
    setCurrentBookId(newBook.id);
    setViewMode('editor');
  };

  const handleSelectBook = (id: string, mode: 'editor' | 'reader') => {
    setCurrentBookId(id);
    setViewMode(mode);
  };

  const handleDeleteBook = (id: string) => {
    const updated = books.filter((b) => b.id !== id);
    saveBooks(updated);
    if (currentBookId === id) {
      setCurrentBookId(null);
      setViewMode('dashboard');
    }
  };

  const handleUpdateBook = (updatedBook: Book) => {
    const updated = books.map((b) => (b.id === updatedBook.id ? updatedBook : b));
    saveBooks(updated);
  };

  const handleImportBook = (imported: Book) => {
    // If the imported book has an ID that matches an existing book, update it; otherwise add to top
    const exists = books.some((b) => b.id === imported.id);
    let updated: Book[];
    if (exists) {
      updated = books.map((b) => (b.id === imported.id ? imported : b));
    } else {
      updated = [imported, ...books];
    }
    saveBooks(updated);
  };

  const handleLoadDemo = () => {
    // Clone and seed the demo book with a fresh unique timestamp ID
    const cloned = DEMO_BOOKS.map(b => ({
      ...b,
      id: `${b.id}-clone-${Date.now()}`,
      title: `${b.title} (Copie)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }));
    const updated = [...cloned, ...books];
    saveBooks(updated);
  };

  // Resolve current active book
  const activeBook = books.find((b) => b.id === currentBookId) || null;

  return (
    <div className="min-h-screen bg-[#0d1117] text-white flex flex-col justify-between" id="app-viewport">
      {/* HEADER BAR */}
      {viewMode === 'dashboard' && (
        <nav className="border-b border-slate-800 bg-slate-900/65 backdrop-blur-md px-6 py-4 sticky top-0 z-40 shadow-sm select-none">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-yellow-500 rounded-xl text-slate-950 flex items-center justify-center shadow-lg shadow-yellow-500/10">
                <BookOpen size={20} />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight font-playfair flex items-center gap-1.5">
                  <span>Plume &amp; Étoiles</span>
                  <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">Créateur de Livres Illustrés Interactifs</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-1 text-slate-400 text-xs">
                <span>Format de lecture tactile optimisé</span>
              </div>
              <div className="p-1 px-2 text-[10px] uppercase font-mono rounded bg-slate-800 border border-slate-700 text-slate-300">
                Studio Local
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* CORE FRAME INNER VIEWPORT */}
      <main className="flex-grow flex flex-col items-center">
        {viewMode === 'dashboard' && (
          <BookDashboard
            books={books}
            onCreateBook={handleCreateBook}
            onSelectBook={handleSelectBook}
            onDeleteBook={handleDeleteBook}
            onImportBook={handleImportBook}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {viewMode === 'editor' && activeBook && (
          <BookEditor
            book={activeBook}
            onUpdateBook={handleUpdateBook}
            onBackToDashboard={() => {
              setViewMode('dashboard');
              setCurrentBookId(null);
            }}
          />
        )}

        {viewMode === 'reader' && activeBook && (
          <BookReader
            book={activeBook}
            onBackToDashboard={() => {
              setViewMode('dashboard');
              setCurrentBookId(null);
            }}
          />
        )}
      </main>

      {/* FOOTER BAR */}
      {viewMode === 'dashboard' && (
        <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-5 select-none text-center sm:text-left">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
            <div>
              <p>&copy; {new Date().getFullYear()} Plume &amp; Étoiles. Tous droits réservés.</p>
              <p className="text-[10px] text-slate-600 mt-0.5">La créativité sans limite pour smartphones, tablettes et ordinateurs.</p>
            </div>
            
            <p className="font-mono text-[9px] text-slate-600">
              Compatible HTML5, PDF Print, Epub 3.0 Standard
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
