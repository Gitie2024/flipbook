/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book } from '../types';

// Helper to generate elegant modern SVG images directly as Base64/Data URLs to look stunning and work offline
const createSvgUrl = (svgContent: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;

const coverSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0a28" />
      <stop offset="50%" stop-color="#18184a" />
      <stop offset="100%" stop-color="#2d124d" />
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff8d4" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#ffeaa7" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
      <stop offset="100%" stop-color="#ffb8b8" stop-opacity="0" />
    </radialGradient>
  </defs>
  
  <rect width="800" height="600" fill="url(#sky)" />
  
  <!-- Starfield background -->
  <circle cx="100" cy="80" r="1.5" fill="#fff" opacity="0.8" />
  <circle cx="150" cy="230" r="2" fill="#fff" opacity="0.6" />
  <circle cx="280" cy="150" r="1" fill="#fff" opacity="0.5" />
  <circle cx="700" cy="120" r="2.5" fill="#ffeaa7" opacity="0.9" />
  <circle cx="620" cy="400" r="1.5" fill="#fff" opacity="0.7" />
  <circle cx="120" cy="480" r="2" fill="#fff" opacity="0.6" />
  <circle cx="500" cy="200" r="1" fill="#fff" opacity="0.4" />
  
  <!-- Glowing Crescent Moon -->
  <circle cx="400" cy="280" r="180" fill="url(#moonGlow)" />
  <path d="M 450 180 A 100 100 0 1 0 450 380 A 85 85 0 1 1 450 180" fill="#fff8d4" />
  
  <!-- Main star character: Lumina -->
  <g transform="translate(370, 240)">
    <!-- Aura -->
    <circle cx="30" cy="30" r="60" fill="url(#starGlow)" />
    <!-- Character body (Cute star star) -->
    <path d="M 30 0 L 38 18 L 58 20 L 43 34 L 48 54 L 30 43 L 12 54 L 17 34 L 2 20 L 22 18 Z" fill="#ffeaa7" />
    <!-- Happy eyes -->
    <circle cx="22" cy="26" r="2" fill="#2d3436" />
    <circle cx="38" cy="26" r="2" fill="#2d3436" />
    <!-- Smiling mouth -->
    <path d="M 28 32 Q 30 35 32 32" stroke="#2d3436" stroke-width="1.8" fill="none" stroke-linecap="round" />
    <!-- Rosy cheeks -->
    <circle cx="18" cy="29" r="2.5" fill="#ff7675" opacity="0.8" />
    <circle cx="42" cy="29" r="2.5" fill="#ff7675" opacity="0.8" />
  </g>
  
  <!-- Decorative cloud shapes on bottom -->
  <path d="M -50 600 Q 150 500 350 550 Q 550 480 750 560 T 900 600 Z" fill="#1b1248" opacity="0.8" />
  <path d="M -20 600 Q 200 520 450 570 T 850 600 Z" fill="#0f0230" opacity="0.9" />
</svg>
`;

const page1Svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="sky1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0b081e" />
      <stop offset="100%" stop-color="#1c1642" />
    </linearGradient>
    <radialGradient id="earthGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#74b9ff" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#0984e3" stop-opacity="0" />
    </radialGradient>
  </defs>
  
  <rect width="800" height="600" fill="url(#sky1)" />
  
  <!-- Starfield -->
  <circle cx="200" cy="150" r="1.5" fill="#fff" opacity="0.7" />
  <circle cx="580" cy="80" r="1.5" fill="#fff" opacity="0.8" />
  <circle cx="650" cy="280" r="2" fill="#fff" opacity="0.5" />
  <circle cx="150" cy="380" r="1" fill="#fff" opacity="0.4" />
  
  <!-- Earth in the distance -->
  <circle cx="550" cy="350" r="140" fill="url(#earthGlow)" />
  <circle cx="550" cy="350" r="90" fill="#0984e3" />
  <!-- Land masses vector -->
  <path d="M 500 310 Q 520 290 540 310 Q 560 330 550 350 Q 520 370 490 350 Z" fill="#2ecc71" opacity="0.8" />
  <path d="M 570 340 Q 610 320 630 350 Q 600 390 580 410 Q 550 390 570 340 Z" fill="#2acc6b" opacity="0.8" />
  <path d="M 510 390 Q 530 420 545 400 Z" fill="#2ecc71" opacity="0.8" />

  <!-- Constellations -->
  <line x1="120" y1="100" x2="160" y2="120" stroke="#74b9ff" stroke-width="0.8" stroke-dasharray="4" opacity="0.5" />
  <line x1="160" y1="120" x2="180" y2="180" stroke="#74b9ff" stroke-width="0.8" stroke-dasharray="4" opacity="0.5" />
  <line x1="180" y1="180" x2="230" y2="190" stroke="#74b9ff" stroke-width="0.8" stroke-dasharray="4" opacity="0.5" />
  <circle cx="120" cy="100" r="3" fill="#ffeaa7" />
  <circle cx="160" cy="120" r="3" fill="#ffeaa7" />
  <circle cx="180" cy="180" r="3" fill="#ffeaa7" />
  <circle cx="230" cy="190" r="3" fill="#ffeaa7" />

  <!-- Lumina sitting on a little white cloud -->
  <g transform="translate(180, 260)">
    <!-- Back Cloud shelf -->
    <path d="M 20 110 Q 50 80 100 90 Q 150 70 200 95 Q 240 100 240 120 Z" fill="#ffffff" opacity="0.8" />
    <path d="M 40 115 Q 110 85 180 115 Z" fill="#dfe6e9" opacity="0.5" />
    
    <!-- Character in cute thoughtful pose -->
    <g transform="translate(100, 40)">
      <path d="M 30 0 L 38 18 L 58 20 L 43 34 L 48 54 L 30 43 L 12 54 L 17 34 L 2 20 L 22 18 Z" fill="#ffd32a" />
      <!-- Big dreaming eyes -->
      <path d="M 20 28 Q 23 25 26 28" fill="none" stroke="#2d3436" stroke-width="2" stroke-linecap="round" />
      <path d="M 34 28 Q 37 25 40 28" fill="none" stroke="#2d3436" stroke-width="2" stroke-linecap="round" />
      <path d="M 28 36 Q 30 38 32 36" stroke="#2d3436" stroke-width="1.5" fill="none" />
      <circle cx="16" cy="32" r="2" fill="#ff7675" opacity="0.7" />
      <circle cx="44" cy="32" r="2" fill="#ff7675" opacity="0.7" />
    </g>
  </g>
</svg>
`;

const page2Svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="sky2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070314" />
      <stop offset="70%" stop-color="#1d0a33" />
      <stop offset="100%" stop-color="#4c194c" />
    </linearGradient>
    <linearGradient id="trail" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.9" />
      <stop offset="20%" stop-color="#fdcb6e" stop-opacity="0.7" />
      <stop offset="100%" stop-color="#e17055" stop-opacity="0" />
    </linearGradient>
  </defs>
  
  <rect width="800" height="600" fill="url(#sky2)" />
  
  <!-- Shooting Star Trail -->
  <path d="M -50 -50 L 520 370" stroke="url(#trail)" stroke-dasharray="none" stroke-width="45" stroke-linecap="round" opacity="0.4" />
  <path d="M 0 -10 L 480 350" stroke="url(#trail)" stroke-dasharray="none" stroke-width="15" stroke-linecap="round" opacity="0.8" />
  
  <!-- Star explosion dust -->
  <circle cx="480" cy="350" r="40" fill="#fff" opacity="0.1" />
  <circle cx="470" cy="330" r="10" fill="#ffeaa7" opacity="0.4" />
  <circle cx="500" cy="370" r="5" fill="#fff" opacity="0.5" />
  <circle cx="440" cy="360" r="8" fill="#ffeaa7" opacity="0.3" />
  
  <!-- Star character tumbling down -->
  <g transform="translate(440, 310) rotate(45)">
    <path d="M 30 0 L 38 18 L 58 20 L 43 34 L 48 54 L 30 43 L 12 54 L 17 34 L 2 20 L 22 18 Z" fill="#ffeaa7" />
    <circle cx="21" cy="24" r="2.5" fill="#2d3436" />
    <circle cx="39" cy="24" r="2.5" fill="#2d3436" />
    <!-- Round excited mouth -->
    <circle cx="30" cy="33" r="3" fill="#2d3436" />
    <circle cx="17" cy="29" r="2" fill="#ff7675" />
    <circle cx="43" cy="29" r="2" fill="#ff7675" />
  </g>
</svg>
`;

const page3Svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="sky3" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#050119" />
      <stop offset="100%" stop-color="#14022a" />
    </linearGradient>
    <radialGradient id="starLantern" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff6cc" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#ffe66d" stop-opacity="0" />
    </radialGradient>
  </defs>
  
  <rect width="800" height="600" fill="url(#sky3)" />
  
  <!-- Silhouette of safe protective forest trees on bottom -->
  <path d="M 0 600 Q 150 420 300 600 Q 400 450 550 600 T 800 600 Z" fill="#0c011e" />
  
  <!-- Beautiful old tree branch -->
  <path d="M -50 220 C 100 200 180 280 400 260 C 450 255 520 230 600 250" fill="none" stroke="#2c1a32" stroke-width="28" stroke-linecap="round" />
  <path d="M 280 265 Q 320 320 380 340" fill="none" stroke="#2c1a32" stroke-width="12" stroke-linecap="round" />
  
  <!-- Wise Cute Owl sitting on branch -->
  <g transform="translate(300, 140)">
    <!-- Nestled shape -->
    <rect x="0" y="30" width="80" height="100" rx="40" fill="#4a3c5a" />
    <!-- Tummy white shape -->
    <ellipse cx="40" cy="95" rx="25" ry="30" fill="#fff" opacity="0.2" stroke-dasharray="4" />
    <!-- Owl ears -->
    <path d="M 0 45 L 15 15 L 30 35" fill="#4a3c5a" />
    <path d="M 80 45 L 65 15 L 50 35" fill="#4a3c5a" />
    <!-- Huge golden eyes -->
    <circle cx="23" cy="55" r="18" fill="#ffeaa7" />
    <circle cx="57" cy="55" r="18" fill="#ffeaa7" />
    <circle cx="23" cy="55" r="8" fill="#2d3436" />
    <circle cx="57" cy="55" r="8" fill="#2d3436" />
    <circle cx="20" cy="52" r="3" fill="#fff" />
    <circle cx="54" cy="52" r="3" fill="#fff" />
    <!-- Owl beak -->
    <polygon points="40,65 35,74 45,74" fill="#e17055" />
    <!-- Wing flaps -->
    <path d="M -8 80 C -5 60 5 70 5 95 C 5 110 -5 115 -8 80" fill="#3c2f4c" />
    <path d="M 88 80 C 85 60 75 70 75 95 C 75 110 85 115 88 80" fill="#3c2f4c" />
  </g>

  <!-- Lumina hovering next to the Owl -->
  <g transform="translate(100, 110)">
    <!-- Radiant light -->
    <circle cx="45" cy="45" r="90" fill="url(#starLantern)" />
    
    <g transform="translate(15, 15)">
      <path d="M 30 0 L 38 18 L 58 20 L 43 34 L 48 54 L 30 43 L 12 54 L 17 34 L 2 20 L 22 18 Z" fill="#ffeaa7" />
      <circle cx="21" cy="25" r="2.5" fill="#2d3436" />
      <circle cx="39" cy="25" r="2.5" fill="#2d3436" />
      <!-- Surprised small circle mouth -->
      <circle cx="30" cy="33" r="3.5" fill="#2d3436" />
    </g>
  </g>
</svg>
`;

const page4Svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="sky4" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0a0321" />
      <stop offset="60%" stop-color="#141a49" />
      <stop offset="100%" stop-color="#40739e" />
    </linearGradient>
    <radialGradient id="starGlowFinal" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff" stop-opacity="1" />
      <stop offset="100%" stop-color="#ffbe76" stop-opacity="0" />
    </radialGradient>
  </defs>
  
  <rect width="800" height="600" fill="url(#sky4)" />
  
  <!-- Flowery green fields on Earth -->
  <path d="M -100 600 Q 150 420 400 520 Q 600 460 900 600 Z" fill="#130f40" opacity="0.6" />
  <path d="M -50 600 Q 200 480 500 530 T 900 600 Z" fill="#20bf6b" opacity="0.8" />
  <path d="M -20 600 Q 250 510 550 560 T 850 600 Z" fill="#26de81" />
  
  <!-- Little flower dots on field -->
  <circle cx="120" cy="550" r="4" fill="#fc5c65" />
  <circle cx="125" cy="555" r="4" fill="#fc5c65" />
  <circle cx="115" cy="558" r="4" fill="#fc5c65" />
  <circle cx="120" cy="554" r="2" fill="#fed330" />
  
  <circle cx="680" cy="570" r="4" fill="#fd9644" />
  <circle cx="674" cy="573" r="4" fill="#fd9644" />
  <circle cx="678" cy="571" r="2" fill="#fff" />

  <circle cx="340" cy="565" r="4" fill="#a55eea" />
  <circle cx="345" cy="569" r="4" fill="#a55eea" />
  <circle cx="342" cy="566" r="2" fill="#fff" />
  
  <!-- Happy Star resting on grass meadow -->
  <g transform="translate(380, 440) scale(1.4)">
    <circle cx="30" cy="30" r="40" fill="url(#starGlowFinal)" opacity="0.6" />
    <path d="M 30 0 L 38 18 L 58 20 L 43 34 L 48 54 L 30 43 L 12 54 L 17 34 L 2 20 L 22 18 Z" fill="#ffeaa7" />
    <circle cx="21" cy="24" r="2.5" fill="#2d3436" />
    <circle cx="39" cy="24" r="2.5" fill="#2d3436" />
    <!-- Big cute happy crescent smile -->
    <path d="M 24 30 Q 30 38 36 30" stroke="#2d3436" stroke-width="2" fill="none" stroke-linecap="round" />
    <circle cx="16" cy="27" r="2.5" fill="#ff7675" opacity="0.8" />
    <circle cx="44" cy="27" r="2.5" fill="#ff7675" opacity="0.8" />
  </g>
</svg>
`;

export const DEMO_BOOKS: Book[] = [
  {
    id: 'lumina-star',
    title: 'Lumina la Petite Étoile',
    author: 'Aurore Céléste',
    coverImage: createSvgUrl(coverSvg),
    coverBgColor: '#0a0a28',
    coverTextColor: '#fffae6',
    coverFont: 'playfair',
    createdAt: Date.now() - 86450000,
    updatedAt: Date.now() - 86450000,
    pages: [
      {
        id: 'lumina-1',
        image: createSvgUrl(page1Svg),
        text: 'Il était une fois, tout là-haut dans le royaume de la nuit, une petite étoile nommée Lumina. Bien qu’elle brille de mille feux, elle s’ennuie un peu sur sa constellation de coton.\r\n\r\nDepuis des lustres, son regard reste suspendu à cette magnifique planète bleue qui tourne doucement en contrebas. Les autres étoiles trouvaient cela bien étrange, mais Lumina n’avait qu’un seul rêve en tête : visiter la Terre et y découvrir les secrets de ses paysages mystérieux.',
        imageAnim: 'fade',
        textAnim: 'fade-up',
      },
      {
        id: 'lumina-2',
        image: createSvgUrl(page2Svg),
        text: 'Un soir particulier, profitant du passage d’une grande comète de cristal, Lumina prit son élan et sauta courageusement du rebord du ciel.\r\n\r\n"Youpi !" s’écria-t-elle alors qu’elle filait à travers l’immensité de l’espace, laissant derrière elle une traînée d’étincelles dorées. Le vent spatial caressait ses pointes et, malgré les looping vertigineux, son cœur palpitait d’excitation. Sa grande aventure venait de commencer !',
        imageAnim: 'slide-right',
        textAnim: 'typewriter',
      },
      {
        id: 'lumina-3',
        image: createSvgUrl(page3Svg),
        text: 'Sa chute fut amortie par la canopée d’une vaste forêt. Elle s’arrêta en suspens juste devant un vieux chêne noueux. \r\n\r\nLà, posé fièrement sur une branche, un grand hibou brun nommé Barnabé la regarda avec de grands yeux tout ronds de surprise. "Par mes plumes, chuchota-t-il, un morceau de ciel vient de me rendre visite !" Lumina sourit doucement, heureuse de rencontrer son premier habitant de la Terre et impatiente de faire connaissance.',
        imageAnim: 'zoom',
        textAnim: 'zoom-in',
      },
      {
        id: 'lumina-4',
        image: createSvgUrl(page4Svg),
        text: ' Barnabé accompagna Lumina jusqu’à une splendide prairie parsemée de fleurs sauvages aux mille parfums.\r\n\r\nLumina s’allongea délicatement dans l’herbe fraîche et douce. Elle s’illumina délicieusement, constatant que la Terre était encore plus merveilleuse de près qu’elle ne l’avait imaginé là-haut. Elle sut alors qu’elle avait trouvé son havre de paix, bien au chaud au milieu de nouveaux amis terrestres sous le regard de sa famille céleste.',
        imageAnim: 'bounce',
        textAnim: 'bounce-up',
      },
    ],
  },
];
