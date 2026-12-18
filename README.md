# Landing Automatisation

Landing page de vente pour une offre d'automatisation de contenu (Make.com et scripts sur mesure), prête à être déployée sur Google Sites.

## Contenu

- `landing-automatisations.html` — landing page autonome (HTML + CSS + JavaScript), responsive et configurable.
- `Code.gs` — script Google Apps Script qui enregistre les prospects dans Google Sheets.
- `GUIDE-DEPLOIEMENT.md` — guide de personnalisation, de déploiement et de publication.
- `urlappscript.md` — URL et identifiant du déploiement Google Apps Script.

## Démarrage rapide

1. Déployez `Code.gs` comme application Web depuis Google Sheets.
2. Renseignez l'URL `/exec` dans `GOOGLE_SHEET_WEBHOOK_URL` dans le fichier HTML.
3. Remplacez les vidéos, la marque et les liens de contact.
4. Collez `landing-automatisations.html` dans Google Sites (intégration de la page entière recommandée).

Tous les détails sont dans `GUIDE-DEPLOIEMENT.md`.
