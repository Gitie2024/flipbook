/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BookPage {
  id: string;
  image: string; // Base64 data URL or external URL
  text: string;
  imageAnim: 'none' | 'fade' | 'slide-left' | 'slide-right' | 'zoom' | 'bounce' | 'rotate';
  textAnim: 'none' | 'fade-up' | 'typewriter' | 'zoom-in' | 'bounce-up';
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string; // Base64 data URL or external URL
  coverBgColor: string; // Tailwind bg class or hex hex e.g. '#2d3748'
  coverTextColor: string; // Color code for title
  coverFont: 'playfair' | 'grotesk' | 'merriweather' | 'inter';
  createdAt: number;
  updatedAt: number;
  pages: BookPage[];
}

export interface ReaderTheme {
  id: string;
  name: string;
  bgType: 'color' | 'gradient' | 'image' | 'preset';
  bgValue: string; // Color value or pre-defined pattern class
  fontFamily: 'serif' | 'sans' | 'mono' | 'handwritten';
  bookColor: string; // Book paper/skin color
  textColor: string; // Reader text color
}
