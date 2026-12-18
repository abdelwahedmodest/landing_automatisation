# Landing Automatisation

Landing page de vente pour une offre d'automatisation de contenu (Make.com et scripts sur mesure), prête à être déployée sur Google Sites ou GitHub Pages.

## Contenu

- `landing-automatisations.html` — landing page autonome (HTML + CSS + JavaScript), responsive et configurable, avec le sélecteur de langue **FR / EN / ES / AR** et le formulaire d'audit.
- `index.html` — point d'entrée GitHub Pages : redirige vers `landing-automatisations.html` en conservant `?lang=`, `?video=` et l'ancre, et transmet la langue mémorisée dans `localStorage`.
- `Code.gs` — script Google Apps Script qui enregistre les prospects dans Google Sheets, valide l'URL du blog et l'email, envoie un email de remerciement et suit l'état de l'audit.
- `GUIDE-DEPLOIEMENT.md` — guide de personnalisation, de déploiement et de publication.
- `urlappscript.md` — URL et identifiant du déploiement Google Apps Script.

## Nouvelles fonctionnalités

- Champ obligatoire **URL blog client** (validation HTTP/HTTPS et normalisation automatique).
- Formulaire : Nom, Prénom, Email, Téléphone et URL blog client, envoyés dans le payload JSON du Web App.
- Emails automatiques : remerciement immédiat au prospect (dans sa langue), avec annonce du deuxième email contenant l'audit de son blog.
- Colonnes de suivi dans Google Sheets : `URL blog client`, `Langue`, `Email remerciement`, `Statut audit`.
- Sélecteur de langue **Français / English / Español / العربية**, persistance `localStorage`, prise en charge de `?lang=`, RTL arabe.
- Vérification DNS/MX optionnelle (`VERIFY_EMAIL_MX`) avec repli si le réseau Apps Script est restreint.

## Démarrage rapide

1. Déployez `Code.gs` comme application Web depuis Google Sheets. Exécutez `testerEnregistrement()` et autorisez `MailApp` (et l'accès externe si `VERIFY_EMAIL_MX` est activé).
2. Renseignez l'URL `/exec` dans `GOOGLE_SHEET_WEBHOOK_URL` dans le fichier HTML si votre déploiement produit une autre URL.
3. Remplacez les vidéos, la marque et les liens de contact.
4. Collez `landing-automatisations.html` dans Google Sites (intégration de la page entière recommandée) ou publiez le dossier sur GitHub Pages.

Tous les détails sont dans `GUIDE-DEPLOIEMENT.md`.
