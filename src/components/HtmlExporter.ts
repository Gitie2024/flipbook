/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book } from '../types';

export function exportBookToHtml(book: Book): string {
  const serializedData = JSON.stringify(book).replace(/</g, '\\u003c');

  const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(book.title)} - Livre Interactif</title>
    <!-- Tailwind CSS Play CDN for rich styles -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts for gorgeous typography -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Space+Grotesk:wght@500;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Caveat:wght@700&display=swap" rel="stylesheet">
    <style>
        /* Fallbacks if CDN is offline */
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: #1a1a24;
            color: #ffffff;
            margin: 0;
            padding: 0;
            overflow: hidden;
            height: 100vh;
        }

        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-grotesk { font-family: 'Space Grotesk', sans-serif; }
        .font-merriweather { font-family: 'Merriweather', serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        .font-handwritten { font-family: 'Caveat', cursive, sans-serif; }

        /* Navigation Animations */
        .page-container {
            transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
            will-change: transform;
        }

        /* Direct Page Entrance Keyframes mapped to selection */
        @keyframes customFade {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes customSlideLeft {
            from { opacity: 0; transform: translateX(-60px); }
            to { opacity: 1; transform: translateX(0); }
        }
        @keyframes customSlideRight {
            from { opacity: 0; transform: translateX(60px); }
            to { opacity: 1; transform: translateX(0); }
        }
        @keyframes customZoom {
            from { opacity: 0; transform: scale(0.85); }
            to { opacity: 1; transform: scale(1); }
        }
        @keyframes customBounce {
            0% { opacity: 0; transform: scale(0.7); }
            70% { transform: scale(1.05); }
            100% { opacity: 1; transform: scale(1); }
        }
        @keyframes customRotate {
            from { opacity: 0; transform: rotate(-8deg) scale(0.9); }
            to { opacity: 1; transform: rotate(0deg) scale(1); }
        }

        /* Text Keyframes */
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes typewriter {
            from { width: 0; }
            to { width: 100%; }
        }

        .anim-fade { animation: customFade 1s ease-out forwards; }
        .anim-slide-left { animation: customSlideLeft 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-slide-right { animation: customSlideRight 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-zoom { animation: customZoom 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-bounce { animation: customBounce 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .anim-rotate { animation: customRotate 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        .anim-text-fade-up { animation: fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-text-zoom { animation: customZoom 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-text-bounce-up { animation: fadeUp 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        
        /* Realistic Book Spine & Paper Styling */
        .book-shadow {
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.61);
        }
        .page-sheet {
            background-image: linear-gradient(to right, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.0) 4%, rgba(255,255,255,0.06) 8%, rgba(255,255,255,0) 100%);
        }
        .page-sheet-left {
            background-image: linear-gradient(to left, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.01) 6%, rgba(255,255,255,0.05) 12%, rgba(255,255,255,0) 100%);
        }
    </style>
</head>
<body class="bg-slate-900 flex items-center justify-center min-h-screen text-slate-800 antialiased overflow-hidden select-none">

    <!-- Background Layer (Surrounding Environment) -->
    <div id="bg-layer" class="absolute inset-0 transition-all duration-700 bg-center bg-cover scale-105 pointer-events-none filter blur-sm opacity-50"></div>
    <div id="bg-overlay" class="absolute inset-0 bg-slate-950/45 pointer-events-none"></div>

    <!-- Active Reader UI Stage -->
    <div class="relative w-full max-w-5xl h-full md:h-[85vh] flex flex-col justify-between z-10 p-2 md:p-6">
        
        <!-- Header -->
        <header class="flex items-center justify-between text-white/80 px-4 pt-2">
            <div class="flex items-center space-x-2">
                <span class="font-bold text-lg pointer-events-none">${escapeHtml(book.title)}</span>
                <span class="text-xs px-2 py-0.5 rounded-full bg-white/10 hidden sm:inline">Livre Interactif</span>
            </div>
            <div class="flex items-center space-x-4">
                <div class="text-xs sm:text-sm font-mono" id="nav-indicator">Page 1 / 1</div>
                <button onclick="toggleDarkMode()" class="p-2 hover:bg-white/10 rounded-full transition text-white" title="Changer le thème">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                </button>
            </div>
        </header>

        <!-- Book Spine Container -->
        <main class="flex-grow flex items-center justify-center my-4 overflow-hidden">
            <div id="flip-container" class="relative w-full max-w-4xl h-[65vh] md:h-[70vh] book-shadow rounded-2xl overflow-hidden bg-amber-50/5 flex">
                
                <!-- Inner pages slider (absolute slide layer) -->
                <div id="scenes-slider" class="absolute inset-0 flex page-container">
                    <!-- Pages will be programmatically injected here -->
                </div>
                
                <!-- Clickable Page Navigation Overlays (Desktop helpers) -->
                <button id="prev-overlay-btn" class="absolute left-0 inset-y-0 w-16 md:w-24 bg-gradient-to-r from-black/20 to-transparent flex items-center justify-center text-white opacity-0 hover:opacity-100 transition duration-300 z-20">
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" class="drop-shadow-lg"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
                </button>
                <button id="next-overlay-btn" class="absolute right-0 inset-y-0 w-16 md:w-24 bg-gradient-to-l from-black/20 to-transparent flex items-center justify-center text-white opacity-0 hover:opacity-100 transition duration-300 z-20">
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" class="drop-shadow-lg"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
                </button>
                
                <!-- Realistic central page divider (shows on desktop dual content) -->
                <div class="absolute left-1/2 top-0 bottom-0 w-[2px] bg-black/15 shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 hidden md:block pointer-events-none"></div>
            </div>
        </main>

        <!-- Footer Progress and Controls -->
        <footer class="flex flex-col items-center space-y-3 px-4 pb-2 z-20">
            <!-- Navigation buttons and dot indicators -->
            <div class="flex items-center space-x-6">
                <button id="prev-btn" class="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all duration-300 disabled:opacity-35 font-medium flex items-center space-x-2" disabled>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" /></svg>
                    <span>Précédent</span>
                </button>
                
                <div id="dot-indicators" class="flex items-center space-x-2">
                    <!-- Dot items go here -->
                </div>

                <button id="next-btn" class="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-semibold rounded-lg transition-all duration-300 flex items-center space-x-2">
                    <span>Suivant</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>

            <!-- Responsive Hint -->
            <p class="text-xs text-white/50 text-center select-none pointer-events-none hidden sm:block">
                Navigation tactile disponible ou utilisez les flèches du clavier <kbd class="px-1.5 py-0.5 rounded bg-white/20 text-white font-mono text-[9px]">←</kbd> <kbd class="px-1.5 py-0.5 rounded bg-white/20 text-white font-mono text-[9px]">→</kbd>
            </p>
        </footer>

    </div>

    <!-- Script layer executing interactive logic -->
    <script>
        const BOOK = ${serializedData};
        let currentPageIndex = 0; // 0 = Cover, 1+ = content pages
        
        // Colors & backgrounds setup
        const bgColors = ["bg-slate-900", "bg-zinc-900", "bg-emerald-950", "bg-amber-950"];
        let defaultBgIndex = 0;
        
        const scenesSlider = document.getElementById('scenes-slider');
        const prevOverlayBtn = document.getElementById('prev-overlay-btn');
        const nextOverlayBtn = document.getElementById('next-overlay-btn');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const navIndicator = document.getElementById('nav-indicator');
        const dotIndicators = document.getElementById('dot-indicators');
        const bgLayer = document.getElementById('bg-layer');

        // Populate slider scenes
        function initBook() {
            // Update ambient background banner using the cover image
            if (BOOK.coverImage) {
                bgLayer.style.backgroundImage = 'url(' + BOOK.coverImage + ')';
            } else {
                bgLayer.style.backgroundColor = '#0f172a';
            }

            const totalSlides = BOOK.pages.length + 1; // Cover + pages
            scenesSlider.style.width = (totalSlides * 100) + '%';

            // Generate Cover view
            const coverDiv = document.createElement('div');
            coverDiv.style.width = (100 / totalSlides) + '%';
            coverDiv.className = 'h-full flex-shrink-0 flex flex-col md:flex-row items-stretch select-none';
            
            const coverFontClass = getFontClass(BOOK.coverFont);
            const coverBgColor = BOOK.coverBgColor || '#1e293b';
            const coverTextColor = BOOK.coverTextColor || '#f8fafc';

            coverDiv.innerHTML = \`
                <!-- Cover Design Left / Graphic -->
                <div class="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12" style="background-color: \${coverBgColor}">
                    <div class="relative w-full max-w-sm aspect-[4/3] rounded-xl overflow-hidden shadow-2xl transition hover:scale-[1.02] duration-300">
                        \${BOOK.coverImage ? 
                          \`<img src="\${BOOK.coverImage}" class="w-full h-full object-cover select-none pointer-events-none" />\` 
                          : \`<div class="w-full h-full bg-slate-800 flex items-center justify-center text-white/30 font-semibold">Illustration de Couverture</div>\`
                        }
                    </div>
                </div>
                <!-- Cover Design Right / Text content -->
                <div class="w-full md:w-1/2 flex flex-col justify-between p-8 md:p-14 bg-amber-50/95 page-sheet relative text-slate-900">
                    <div class="flex flex-col space-y-4 my-auto select-text">
                        <span class="text-xs uppercase tracking-widest font-semibold text-amber-800">Livre Interactif</span>
                        <h1 class="text-3xl md:text-5xl font-bold font-playfair tracking-tight leading-tight select-text" style="color: \${coverTextColor}">
                            \${BOOK.title}
                        </h1>
                        <div class="w-16 h-1 bg-yellow-500 rounded my-2"></div>
                        <p class="text-sm md:text-base text-slate-600 italic">
                            Par l'auteur de talent
                        </p>
                        <p class="text-lg md:text-xl font-medium font-serif text-slate-800 select-text">
                            \${BOOK.author}
                        </p>
                    </div>
                    <div class="text-center md:text-left mt-6">
                        <button onclick="goToPage(1)" class="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl hover:translate-y-[-1px] cursor-pointer">
                            Ouvrir le livre
                        </button>
                    </div>
                </div>
            \`;
            scenesSlider.appendChild(coverDiv);

            // Populate Content pages
            BOOK.pages.forEach((page, index) => {
                const pageDiv = document.createElement('div');
                pageDiv.style.width = (100 / totalSlides) + '%';
                pageDiv.className = 'h-full flex-shrink-0 flex flex-col md:flex-row items-stretch select-none';
                pageDiv.id = 'slide-page-' + index;

                pageDiv.innerHTML = \`
                    <!-- Left Column: Beautiful Illustration -->
                    <div class="w-full md:w-1/2 flex items-center justify-center p-6 md:p-10 bg-slate-950/20 page-sheet-left relative">
                        <div class="relative w-full h-full max-h-[40vh] md:max-h-[62vh] aspect-[4/3] rounded-xl overflow-hidden shadow-xl" id="img-container-\${index}">
                            \${page.image ? 
                              \`<img src="\${page.image}" class="w-full h-full object-cover pointer-events-none select-none opacity-0" id="img-node-\${index}" />\`
                              : \`<div class="w-full h-full bg-slate-800/80 flex items-center justify-center text-white/40">Pas d'image</div>\`
                            }
                        </div>
                    </div>
                    <!-- Right Column: Story Text Content -->
                    <div class="w-full md:w-1/2 flex flex-col justify-start p-8 md:p-12 overflow-y-auto bg-amber-50/95 page-sheet relative text-slate-900">
                        <div class="my-auto select-text pr-2 py-4" id="text-container-\${index}">
                            <div class="text-xs font-bold text-yellow-600 uppercase tracking-widest mb-4">Chapitre \${index + 1}</div>
                            <div class="text-base md:text-xl leading-relaxed text-slate-800 font-serif whitespace-pre-wrap select-text opacity-0" id="text-node-\${index}">
                                \${page.text}
                            </div>
                        </div>
                    </div>
                \`;
                scenesSlider.appendChild(pageDiv);
            });

            // Set up Dots Navigation
            dotIndicators.innerHTML = '';
            for (let i = 0; i < totalSlides; i++) {
                const dot = document.createElement('button');
                dot.className = \`w-2.5 h-2.5 rounded-full transition-all duration-300 \${i === 0 ? 'bg-yellow-500 scale-125' : 'bg-white/30 hover:bg-white/50'}\`;
                dot.onclick = () => goToPage(i);
                dot.title = i === 0 ? 'Couverture' : 'Page ' + i;
                dotIndicators.appendChild(dot);
            }

            updateSlidePosition();
            addTouchListeners();
        }

        function getFontClass(fontKey) {
            switch(fontKey) {
                case 'playfair': return 'font-playfair';
                case 'grotesk': return 'font-grotesk';
                case 'merriweather': return 'font-merriweather';
                case 'inter': return 'font-inter';
                default: return 'font-playfair';
            }
        }

        // Apply Entrance animations corresponding to page index change
        function triggerPageAnimations(slideIndex) {
            // Remove all existing animation classes
            for (let i = 0; i < BOOK.pages.length; i++) {
                const imgNode = document.getElementById('img-node-' + i);
                const textNode = document.getElementById('text-node-' + i);
                if (imgNode) {
                    imgNode.className = 'w-full h-full object-cover pointer-events-none select-none opacity-0';
                }
                if (textNode) {
                    textNode.className = 'text-base md:text-xl leading-relaxed text-slate-800 font-serif whitespace-pre-wrap select-text opacity-0';
                }
            }

            // If we are on a content page, apply active page animations
            if (slideIndex > 0) {
                const pageIdx = slideIndex - 1;
                const page = BOOK.pages[pageIdx];
                const imgNode = document.getElementById('img-node-' + pageIdx);
                const textNode = document.getElementById('text-node-' + pageIdx);

                if (imgNode) {
                    const animClass = 'anim-' + (page.imageAnim || 'fade');
                    imgNode.className = \`w-full h-full object-cover pointer-events-none select-none \${animClass}\`;
                }

                if (textNode) {
                    if (page.textAnim === 'typewriter') {
                        // Advanced dynamic typewriter mockup
                        textNode.className = 'text-base md:text-xl leading-relaxed text-slate-800 font-serif whitespace-pre-wrap select-text opacity-100';
                        const text = page.text;
                        textNode.innerHTML = '';
                        let charIdx = 0;
                        function type() {
                            if (charIdx < text.length) {
                                textNode.innerHTML += text.charAt(charIdx);
                                charIdx++;
                                setTimeout(type, 15);
                            }
                        }
                        type();
                    } else {
                        const animTextClass = 'anim-text-' + (page.textAnim || 'fade-up');
                        textNode.className = \`text-base md:text-xl leading-relaxed text-slate-800 font-serif whitespace-pre-wrap select-text \${animTextClass}\`;
                    }
                }
            }
        }

        // Slide core navigation
        function updateSlidePosition() {
            const totalSlides = BOOK.pages.length + 1;
            scenesSlider.style.transform = \`translateX(-\${(currentPageIndex * (100 / totalSlides))}%)\`;

            // Update Indicator
            if (currentPageIndex === 0) {
                navIndicator.innerText = "Couverture";
                prevBtn.disabled = true;
                prevBtn.style.opacity = '0.3';
            } else {
                navIndicator.innerText = "Page " + currentPageIndex + " / " + (totalSlides - 1);
                prevBtn.disabled = false;
                prevBtn.style.opacity = '1';
            }

            if (currentPageIndex === totalSlides - 1) {
                nextBtn.innerHTML = '<span>Relire</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>';
            } else {
                nextBtn.innerHTML = '<span>Suivant</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>';
            }

            // Update active dot styling
            const dots = dotIndicators.children;
            for (let i = 0; i < dots.length; i++) {
                if (i === currentPageIndex) {
                    dots[i].className = "w-2.5 h-2.5 rounded-full transition-all duration-300 bg-yellow-500 scale-125";
                } else {
                    dots[i].className = "w-2.5 h-2.5 rounded-full transition-all duration-300 bg-white/30 hover:bg-white/50";
                }
            }

            triggerPageAnimations(currentPageIndex);
        }

        function goToPage(index) {
            const totalSlides = BOOK.pages.length + 1;
            if (index < 0) {
                currentPageIndex = 0;
            } else if (index >= totalSlides) {
                currentPageIndex = 0; // Loops back to start
            } else {
                currentPageIndex = index;
            }
            updateSlidePosition();
        }

        function toggleDarkMode() {
            document.body.classList.remove(bgColors[defaultBgIndex]);
            defaultBgIndex = (defaultBgIndex + 1) % bgColors.length;
            document.body.classList.add(bgColors[defaultBgIndex]);
        }

        // Keyboard actions
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                goToPage(currentPageIndex - 1);
            } else if (e.key === 'ArrowRight') {
                goToPage(currentPageIndex + 1);
            }
        });

        // Set up click interactions
        prevBtn.addEventListener('click', () => {
            goToPage(currentPageIndex - 1);
        });
        nextBtn.addEventListener('click', () => {
            const totalSlides = BOOK.pages.length + 1;
            if (currentPageIndex === totalSlides - 1) {
                goToPage(0);
            } else {
                goToPage(currentPageIndex + 1);
            }
        });
        prevOverlayBtn.addEventListener('click', () => {
            goToPage(currentPageIndex - 1);
        });
        nextOverlayBtn.addEventListener('click', () => {
            goToPage(currentPageIndex + 1);
        });

        // Touch & Swipe Event Triggers
        let touchStartX = 0;
        let touchEndX = 0;

        function addTouchListeners() {
            const container = document.getElementById('flip-container');
            
            container.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            container.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                handleSwipeGesture();
            }, { passive: true });
        }

        function handleSwipeGesture() {
            const swipeThreshold = 50; // min distance
            if (touchStartX - touchEndX > swipeThreshold) {
                // Swiped Left -> Next page
                const totalSlides = BOOK.pages.length + 1;
                if (currentPageIndex < totalSlides - 1) {
                    goToPage(currentPageIndex + 1);
                }
            } else if (touchEndX - touchStartX > swipeThreshold) {
                // Swiped Right -> Prev page
                if (currentPageIndex > 0) {
                    goToPage(currentPageIndex - 1);
                }
            }
        }

        function escapeHtml(text) {
            if (!text) return '';
            return text.replace(/&/g, "&amp;")
                       .replace(/</g, "&lt;")
                       .replace(/>/g, "&gt;")
                       .replace(/"/g, "&quot;")
                       .replace(/'/g, "&#039;");
        }

        // Initialize App
        window.onload = () => {
            initBook();
        };
    </script>
</body>
</html>`;

  return htmlContent;
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
