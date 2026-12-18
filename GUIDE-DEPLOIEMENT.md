# Guide de déploiement — Landing page « Automatisation de contenu »

Ce dossier contient trois fichiers :

| Fichier | Rôle |
| --- | --- |
| `landing-automatisations.html` | La landing page complète, autonome (HTML + CSS + JavaScript), prête à coller dans Google Sites. |
| `Code.gs` | Le script Google Apps Script à coller dans Google Sheets pour recevoir le formulaire. |
| `GUIDE-DEPLOIEMENT.md` | Ce guide. |

La page est autonome : aucune bibliothèque JavaScript, aucun fichier CSS externe, aucune image obligatoire. Les seuls contenus externes sont les vidéos YouTube et l'appel au Web App Google Sheets.

---

## 1. Ce qui est déjà prêt

La page contient :

- un hero avec accroche, promesse, lecteur vidéo principal 16:9 et CTA ;
- une section « problème / solution » (3 points de chaque côté) ;
- une grille de 3 démonstrations vidéo ;
- deux offres : Make.com (no-code) et scripts/APIs (sur-mesure) ;
- une méthode en 3 étapes ;
- un formulaire d'audit : Nom, Prénom, Email, Téléphone ;
- un CTA final et un pied de page avec liens de contact.

Tant qu'une vidéo n'est pas configurée, un emplacement de remplacement s'affiche proprement. Aucun lecteur cassé n'apparaît.

Les valeurs livrées sont des exemples à remplacer :

- marque : `Votre Marque` ;
- email : `contact@votre-domaine.com` ;
- WhatsApp : `https://wa.me/212600000000` ;
- Calendly : `https://calendly.com/votre-lien` ;
- LinkedIn et Facebook : profils d'exemple ;
- vidéos : `REMPLACER_ID_VIDEO_PRINCIPALE`, `REMPLACER_ID_DEMO_1`, etc. ;
- webhook : `REMPLACER_URL_WEB_APP`.

---

## 2. Personnaliser la page en 2 minutes

Ouvrez `landing-automatisations.html` avec un éditeur de texte (VS Code, Notepad++, etc.).
Tous les réglages sont regroupés dans le bloc **« RÉGLAGES À PERSONNALISER »**, vers la ligne 2488. Vous pouvez aussi rechercher `GOOGLE_SHEET_WEBHOOK_URL` ou `VIDEO_PRINCIPALE_URL` avec `Ctrl+F`.

| Variable | Ligne indicative | À remplacer par | Exemple |
| --- | --- | --- | --- |
| `BRAND_NAME` | 2496 | Votre nom de marque | `"Studio Nord"` |
| `VIDEO_PRINCIPALE_URL` | 2500 | ID YouTube ou URL complète | `"aBcDeFgHiJk"` ou `"https://www.youtube.com/watch?v=aBcDeFgHiJk"` |
| `VIDEO_DEMO_1` | 2501 | Démo Make.com | `"https://youtu.be/aBcDeFgHiJk"` |
| `VIDEO_DEMO_2` | 2502 | Démo script Python | `"aBcDeFgHiJk"` |
| `VIDEO_DEMO_3` | 2503 | Démo Facebook | `"aBcDeFgHiJk"` |
| `GOOGLE_SHEET_WEBHOOK_URL` | 2507 | URL du Web App Apps Script, terminée par `/exec` | `"https://script.google.com/macros/s/AKfycb.../exec"` |
| `CTA_LINK` | 2512 | `"#audit"` pour aller au formulaire, ou une URL externe | `"https://calendly.com/mon-lien"` |
| `CONTACT_EMAIL` | 2516 | Votre email | `"contact@monsite.com"` |
| `WHATSAPP_URL` | 2517 | Lien WhatsApp | `"https://wa.me/33612345678"` |
| `CALENDLY_URL` | 2518 | Votre lien de réservation | `"https://calendly.com/mon-lien"` |
| `LINKEDIN_URL` | 2519 | Votre profil LinkedIn | `"https://www.linkedin.com/in/mon-profil/"` |
| `FACEBOOK_URL` | 2520 | Votre page Facebook | `"https://www.facebook.com/mapage"` |

### Vidéos YouTube

- Vous pouvez coller **un ID de 11 caractères** ou **l'URL complète** (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`).
- L'ID se trouve après `v=` dans une URL de type `https://www.youtube.com/watch?v=ID_VIDEO`, ou après `youtu.be/`.
- Le lecteur est chargé avec `youtube-nocookie.com` (mode confidentialité renforcée).
- Si une vidéo affiche « Cette vidéo n'est pas disponible » dans le lecteur, c'est généralement que son intégration est désactivée. Dans YouTube Studio : ouvrez la vidéo > **Détails** > **Plus d'options** (ou équivalent) > activez **Autoriser l'intégration**.
- Pour supprimer une troisième démo, retirez le troisième bloc `<article class="demo-card">...</article>` dans la section `id="demos"`. La grille s'adapte automatiquement au nombre de cartes.

### CTA principal

- Avec `"#audit"`, tous les boutons « Réserver mon audit gratuit » descendent vers le formulaire.
- Avec une URL externe (Calendly, formulaire tiers, etc.), les boutons principaux s'ouvrent dans un nouvel onglet. Les boutons des deux offres, eux, continuent de pointer vers le formulaire de la page pour transmettre l'approche choisie.
- Le libellé « Audit de 20 minutes » et le contenu des offres sont modifiables directement dans le HTML si votre offre diffère.

### Liens de contact

Les liens du pied de page (Email, WhatsApp, Calendly, LinkedIn, Facebook) et les liens présents dans le formulaire et le CTA final sont tous mis à jour depuis les variables ci-dessus. Si vous ne voulez pas d'un réseau social, supprimez simplement le lien correspondant dans le `<nav class="footer-links">` ou dans le HTML.

---

## 3. Connecter le formulaire à Google Sheets

### 3.1. Créer le script dans Google Sheets

1. Créez un nouveau Google Sheets (ou ouvrez celui que vous voulez utiliser).
2. Dans le menu : **Extensions > Apps Script**.
3. Supprimez le contenu par défaut (`function myFunction() {}`).
4. Collez tout le contenu de `Code.gs`.
5. Renommez le projet si vous le souhaitez, puis cliquez sur **Enregistrer** (icône disquette).
6. Dans **Fichier > Paramètres** du classeur, vérifiez le fuseau horaire : la date/heure enregistrée sera affichée dans ce fuseau.

Vous pouvez :

- laisser le script créer la feuille à la première demande ;
- ou exécuter une fois la fonction `creerFeuilleProspects` dans l'éditeur Apps Script pour créer la feuille `Prospects` et ses en-têtes à l'avance.

La première fois, Google demandera d'autoriser le script. Cliquez sur **Autoriser l'accès**, choisissez votre compte, puis, si un avertissement apparaît, sur **Paramètres avancés > Accéder au projet (non sécurisé)**. C'est normal : vous êtes le propriétaire du script.

### 3.2. Déployer le Web App

1. En haut à droite de l'éditeur Apps Script, cliquez sur **Déployer > Nouveau déploiement**.
2. Cliquez sur l'icône engrenage / **Sélectionner le type** > **Application Web**.
3. Description : par exemple `Formulaire landing page`.
4. **Exécuter en tant que** : `Moi`.
5. **Qui a accès** : `Tout le monde`.
6. Cliquez sur **Déployer**.
7. Autorisez de nouveau l'accès si demandé.
8. Copiez l'**URL de l'application Web** affichée. Elle ressemble à :

   ```text
   https://script.google.com/macros/s/AKfycb.../exec
   ```
m
**Très important :** l'URL doit se terminer par `/exec`, pas par `/dev`. L'option `Tout le monde` est nécessaire pour que les visiteurs non connectés à Google puissent envoyer le formulaire. Ne choisissez pas « Toute personne disposant d'un compte Google » : vos prospects devraient se connecter.

### 3.3. Coller l'URL dans le HTML

Dans `landing-automatisations.html`, remplacez la ligne 2507 :

```javascript
var GOOGLE_SHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycb.../exec";
```

Enregistrez le fichier HTML. Si la page est déjà dans Google Sites, remplacez le code de l'embed par la nouvelle version.

### 3.4. Tester

1. Ouvrez l'URL du Web App dans un navigateur. Vous devez voir un JSON du type :

   ```json
   {"ok":true,"service":"Formulaire landing page","message":"Web App prêt à recevoir des demandes."}
   ```

2. Ouvrez la page depuis Google Sites ou depuis un aperçu servi en HTTP/HTTPS (pas en ouvrant simplement le fichier en `file://`), remplissez le formulaire et envoyez-le. Pour un test local, un petit serveur comme `python -m http.server` dans le dossier du fichier convient.
3. Vérifiez dans Google Sheets que la ligne apparaît dans l'onglet `Prospects`.

Autre méthode de test : dans Apps Script, exécutez la fonction `testerEnregistrement`, qui ajoute une ligne de test. Pensez à supprimer cette ligne ensuite.

### 3.5. Ce que le script enregistre

L'onglet `Prospects` est créé automatiquement avec les colonnes suivantes :

| Colonne | Contenu |
| --- | --- |
| Date et heure | Date réelle de soumission (tri et filtres fonctionnent), affichée selon le fuseau du classeur. |
| Nom | Le nom saisi. |
| Prénom | Le prénom saisi. |
| Email | L'adresse email, nettoyée et passée en minuscules. |
| Téléphone | Le numéro, conservé en texte pour garder le `+` et les zéros initiaux. |
| Approche | `Make.com`, `Scripts & APIs`, ou `Non précisée`. L'approche est présélectionnée quand le visiteur clique sur le bouton d'une offre. |
| Page d'origine | URL de la page d'où vient la demande (ou le référent Google Sites si l'URL exacte n'est pas disponible). |

Le script ajoute une protection contre les formules malveillantes dans les cellules et un verrou pour éviter deux écritures simultanées. Il ne stocke aucune donnée dans un autre endroit.

### 3.6. Modifier le script plus tard

Si vous modifiez `Code.gs` après le déploiement, ne créez pas forcément un nouveau déploiement : allez dans **Déployer > Gérer les déploiements**, cliquez sur le crayon du déploiement existant, choisissez **Nouvelle version** puis **Déployer**. L'URL reste la même.

### 3.7. Sécurité et spam

- L'URL du Web App est publique par nature. Toute personne qui la connaît techniquement peut envoyer une ligne.
- Le formulaire inclut un champ piège invisible (honeypot) qui bloque les robots simples. Ce n'est pas une protection contre une attaque ciblée.
- Ne collectez pas de données sensibles (santé, paiement, mot de passe, etc.) via ce formulaire.
- Gardez le Google Sheets en accès privé : le script s'exécute avec vos droits et écrit dans votre feuille.
- Si vous recevez du spam ciblé, ajoutez une vérification supplémentaire (reCAPTCHA, Cloudflare Turnstile ou validation manuelle). Elle n'est pas incluse ici pour garder un déploiement sans service tiers.
- Le script envoie le JSON en `Content-Type: text/plain;charset=utf-8`. C'est volontaire : cela évite la requête préflight CORS (`OPTIONS`) qu'un Web App Apps Script ne gère pas. Ne remplacez pas ce type par `application/json` sans mettre en place un proxy.

---

## 4. Publier la page dans Google Sites

### Option recommandée : intégration en page entière

C'est la présentation la plus proche d'une vraie landing page et celle qui évite le cadre trop petit.

1. Dans Google Sites, ouvrez votre site.
2. Panneau de droite **Pages** > **Nouvelle page** > **Intégration de la page entière**.
   - Selon la version de l'interface, l'option est aussi accessible via **Insérer > Intégrer > Intégration de la page entière**.
3. Donnez un nom à la page.
4. Choisissez l'option de code personnalisé (onglet **Intégrer le code** / **Embed code**).
5. Copiez **tout** le contenu de `landing-automatisations.html` et collez-le dans la zone de code.
6. Cliquez sur **Insérer** (ou **Suivant**, puis **Insérer**).
7. Cliquez sur **Publier** en haut à droite, choisissez l'adresse de publication, puis publiez.

Le fichier contient déjà le CSS dans une balise `<style>` et le JavaScript dans une balise `<script>`, comme Google Sites l'exige.

### Option alternative : widget sur une page existante

1. Dans l'éditeur Google Sites : **Insérer > Intégrer > Intégrer le code**.
2. Collez tout le code HTML, puis **Insérer**.
3. Faites glisser le cadre pour lui donner la hauteur voulue.

À savoir : Google Sites n'ajuste pas automatiquement la hauteur du cadre externe selon le mobile. Le contenu **à l'intérieur** du cadre est responsive et s'adapte à la largeur ; c'est le cadre qui peut nécessiter un réglage. L'intégration en page entière est donc préférable pour une landing page longue.

### Bon à savoir sur `?video=ID`

Le script lit le paramètre `?video=ID` (ou une URL YouTube encodée) sur l'URL de la page où il s'exécute. Il essaie aussi l'URL du parent quand l'iframe est same-origin.

Google Sites, en revanche, isole le code dans une iframe et **ne transmet pas les paramètres de l'URL de la page Google Sites** à cette iframe. Concrètement :

- si vous ouvrez `landing-automatisations.html` directement, ou si vous l'hébergez comme page autonome, `?video=ID` fonctionne et remplace la vidéo principale ;
- dans Google Sites, c'est en pratique la vidéo définie dans `VIDEO_PRINCIPALE_URL` qui s'affiche. Pour changer la vidéo d'une page Google Sites, modifiez la variable dans la copie du code utilisée sur cette page ;
- si vous voulez absolument utiliser `?video=ID` en production, hébergez le fichier HTML comme page autonome (GitHub Pages, Netlify, Firebase Hosting, etc.) et ouvrez cette URL avec le paramètre. C'est aussi une solution de repli si Google Sites refusait un collage trop volumineux.

Un ID invalide ne casse pas la page : le script revient à la vidéo par défaut configurée, ou à l'emplacement de remplacement si aucune vidéo valide n'est renseignée.

Prévisualisez toujours la page en vue mobile avant de publier, et testez le formulaire depuis la page publiée (pas seulement en local).

---

## 5. Checklist avant publication

- [ ] `BRAND_NAME` remplacé dans le HTML.
- [ ] Les 4 vidéos (principale + 3 démos) sont configurées et se lisent.
- [ ] `GOOGLE_SHEET_WEBHOOK_URL` contient l'URL `/exec`.
- [ ] Un envoi de test depuis la page crée bien une ligne dans l'onglet `Prospects`.
- [ ] Les lignes de test ont été supprimées du Google Sheets.
- [ ] `CTA_LINK` est soit `#audit`, soit votre URL externe.
- [ ] Les liens email, WhatsApp, Calendly, LinkedIn et Facebook sont les vôtres.
- [ ] Les mentions « Audit de 20 minutes », « sans engagement », les délais et le contenu des offres correspondent à votre offre réelle.
- [ ] La page a été testée sur mobile (largeur 390 px) et sur ordinateur.
- [ ] La page est publiée dans Google Sites.

---

## 6. Dépannage rapide

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Un emplacement « Vidéo principale à connecter » reste visible | `VIDEO_PRINCIPALE_URL` contient encore `REMPLACER...` ou l'ID est invalide. | Collez un ID de 11 caractères ou une URL YouTube complète, puis enregistrez. |
| Le lecteur affiche « Cette vidéo n'est pas disponible » | L'intégration de la vidéo est désactivée côté YouTube. | Dans YouTube Studio, autorisez l'intégration de la vidéo. |
| Le message « Le formulaire n'est pas encore activé » s'affiche | `GOOGLE_SHEET_WEBHOOK_URL` contient encore le texte `REMPLACER_URL_WEB_APP`. | Collez l'URL `/exec` du Web App. |
| Le formulaire affiche une erreur et aucune ligne n'est créée | Déploiement en `Tout le monde` non fait, URL `/dev`, ou autorisation manquante. | Redéployez en Application Web > Exécuter en tant que `Moi` > accès `Tout le monde`, puis utilisez l'URL `/exec`. |
| L'URL du Web App s'ouvre sur une page de connexion | Le déploiement est limité aux comptes Google. | Modifiez le déploiement : accès `Tout le monde`. |
| Une ligne est créée dans le Sheet mais le navigateur affiche une erreur | Le Web App a répondu par une redirection ou un contenu non JSON, ou un bloqueur interfère. | Vérifiez que vous utilisez bien l'URL `/exec`, redéployez une nouvelle version, testez dans une fenêtre de navigation privée et ouvrez la console (F12) pour lire l'erreur exacte. |
| `?video=ID` n'a aucun effet dans Google Sites | Google Sites ne transmet pas les paramètres de la page à l'iframe. | Utilisez `VIDEO_PRINCIPALE_URL` ou hébergez la page comme page autonome. |
| Le cadre Google Sites est trop petit | Le widget « Intégrer le code » a une hauteur fixe. | Utilisez « Intégration de la page entière » ou agrandissez le cadre manuellement. |
| Google Sites refuse de coller tout le code | Limite de taille ou de l'éditeur. | Utilisez l'intégration en page entière ; sinon, hébergez le fichier HTML comme page autonome et intégrez-le par URL. |

---

## 7. Pour une version 100 % personnalisée

La page est fonctionnelle avec les remplacements ci-dessus. Si vous voulez que je remplace tout et vous renvoie une version finale prête à publier, il me faudra :

1. votre nom de marque (et un logo si vous en avez un) ;
2. les 4 IDs ou URLs YouTube ;
3. l'URL `/exec` de votre Web App Apps Script ;
4. votre email, votre WhatsApp, votre lien Calendly, votre LinkedIn et votre Facebook ;
5. votre préférence : CTA vers le formulaire de la page ou vers Calendly ;
6. vos couleurs si elles diffèrent de la palette actuelle (fond clair, accent orange) ;
7. éventuellement, le texte exact de vos offres, vos tarifs ou votre durée d'audit réelle.

Sans ces éléments, les emplacements fournis sont déjà prêts à recevoir vos informations.

---

## Références utiles

- Google Sites — Ajouter des fichiers Google, des vidéos, du contenu de sites Web, etc. (intégration de code et intégration pleine page) : <https://support.google.com/sites/answer/90569?hl=fr>
- Google Apps Script — Service de contenu et redirections : <https://developers.google.com/apps-script/guides/content>
- Google Apps Script — Applications Web (déploiement, autorisations) : <https://developers.google.com/apps-script/guides/web>
- Tanaike — Bonnes pratiques d'accès aux Web Apps Apps Script (CORS, `ContentService`, sans jeton) : <https://github.com/tanaikech/taking-advantage-of-Web-Apps-with-google-apps-script>
- Google Sites — échange sur les limites de transmission des paramètres d'URL aux iframes intégrées : <https://support.google.com/sites/thread/150284962>

