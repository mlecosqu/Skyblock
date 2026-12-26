// Pages guides/ : dessine les icônes. Tout le reste est écrit dans la page par scripts/guides.js.
for (const e of document.querySelectorAll('[data-ic]')) e.innerHTML = Icones.image(e.dataset.ic);
