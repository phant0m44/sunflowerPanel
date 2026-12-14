import 'katex/dist/katex.min.css';
import renderMathInElement from 'katex/dist/contrib/auto-render.mjs';
import './presentation.css';
import { initDeck } from './deck.js';
import { initSlides } from './slides.js';

renderMathInElement(document.body, {
  delimiters: [
    { left: '\\[', right: '\\]', display: true },
    { left: '\\(', right: '\\)', display: false }
  ],
  throwOnError: false,
  strict: 'ignore'
});

const slidesController = initSlides();
initDeck({
  onEnterSlide: (slideNum) => slidesController.onEnterSlide(slideNum)
});
