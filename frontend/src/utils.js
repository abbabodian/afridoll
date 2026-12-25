// Formatage des prix en FCFA (séparateur de milliers avec espace).
export const formatPrice = (n) =>
  (n ?? 0).toLocaleString('fr-FR').replace(/,/g, ' ') + ' FCFA';

// Hook simple pour révéler les éléments au défilement (animation .reveal -> .visible)
import { useEffect } from 'react';
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.visible)');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}
