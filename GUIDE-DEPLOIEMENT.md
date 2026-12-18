# Guide de déploiement — Landing page « Automatisation de contenu »

## Fichiers du dossier

| Fichier | Rôle |
| --- | --- |
| `landing-automatisations.html` | La landing page complète et autonome (HTML + CSS + JavaScript), avec le sélecteur FR/EN/ES/AR et le formulaire. C'est le fichier à personnaliser, à coller dans Google Sites ou à héberger. |
| `index.html` | Point d'entrée de GitHub Pages. Il redirige vers `landing-automatisations.html` en conservant `?lang=`, `?video=`, les autres paramètres et l'ancre, et transmet la langue mémorisée dans `localStorage` si l'URL n'en fournit pas. Il ne duplique pas le contenu de la page. |
| `Code.gs` | Le script Google Apps Script à coller dans Google Sheets : réception du formulaire, email de remerciement et suivi. |
| `GUIDE-DEPLOIEMENT.md` | Ce guide. |
| `README.md` | Présentation rapide du projet. |
| `urlappscript.md` | URL et identifiant du déploiement Apps Script existant. |

La page est autonome : aucune bibliothèque JavaScript, aucun fichier CSS externe, aucune image obligatoire. Les seuls contenus externes sont les vidéos YouTube et les appels au Web App Google Sheets.

Le sélecteur de langue se trouve dans le header de `landing-automatisations.html`, la page réellement affichée à l'URL racine après la redirection de `index.html`.

---

## 1. Ce qui est déjà prêt

La page contient :

- un hero avec accroche, promesse, vidéo principale 16:9 et CTA ;
- une section problème/solution avec 3 points de chaque côté ;
- une grille de 3 démonstrations vidéo ;
- deux offres : Make.com (no-code) et scripts/APIs (sur-mesure) ;
- une méthode en 3 étapes ;
- un formulaire d'audit : **Nom, Prénom, Email, Téléphone, URL blog client** ;
- un sélecteur de langue **Français / English / Español / العربية** dans le header ;
- un CTA final et un pied de page avec liens de contact.

La page traduit tous les textes, titres, placeholders, boutons, messages du formulaire, `<title>`, `<meta name="description">`, légendes vidéo et footer. L'arabe passe automatiquement en `dir="rtl"` et `lang="ar"` ; le français, l'anglais et l'espagnol restent en `dir="ltr"`.

Le formulaire est entièrement fonctionnel :

- il valide les champs côté navigateur, avec des messages localisés ;
- il normalise l'URL du blog (ajout de `https://` si le visiteur saisit seulement `mon-blog.fr`) ;
- il envoie un JSON au Web App Apps Script en `Content-Type: text/plain;charset=utf-8` (pour éviter le préflight CORS) ;
- il affiche les états « Envoi en cours… », succès et erreur.

Tant qu'une vidéo n'est pas configurée, un emplacement de remplacement s'affiche proprement.

Les valeurs livrées sont des exemples à remplacer, sauf l'URL du Web App dont un déploiement existe déjà :

- marque : `Votre Marque` ;
- email : `contact@votre-domaine.com` ;
- WhatsApp : `https://wa.me/212600000000` ;
- Calendly : `https://calendly.com/votre-lien` ;
- LinkedIn et Facebook : profils d'exemple ;
- vidéos : `REMPLACER_ID_VIDEO_PRINCIPALE`, `REMPLACER_ID_DEMO_1`, etc. ;
- webhook : valeur `/exec` déployée dans le projet Google Apps Script.

---

## 2. Personnaliser la page

Ouvrez `landing-automatisations.html` avec un éditeur de texte (VS Code, Notepad++, etc.).
Tous les réglages sont regroupés dans le bloc **« RÉGLAGES À PERSONNALISER »**, vers la ligne 2748. Vous pouvez aussi rechercher `GOOGLE_SHEET_WEBHOOK_URL` ou `VIDEO_PRINCIPALE_URL` avec `Ctrl+F`.

| Variable | Ligne indicative | À remplacer par | Exemple |
| --- | --- | --- | --- |
| `BRAND_NAME` | 2748 | Votre nom de marque | `"Studio Nord"` |
| `VIDEO_PRINCIPALE_URL` | 2752 | ID YouTube ou URL complète | `"aBcDeFgHiJk"` ou `"https://www.youtube.com/watch?v=aBcDeFgHiJk"` |
| `VIDEO_DEMO_1` | 2753 | Démo Make.com | `"https://youtu.be/aBcDeFgHiJk"` |
| `VIDEO_DEMO_2` | 2754 | Démo script Python | `"aBcDeFgHiJk"` |
| `VIDEO_DEMO_3` | 2755 | Démo Facebook | `"aBcDeFgHiJk"` |
| `GOOGLE_SHEET_WEBHOOK_URL` | 2759 | URL du Web App Apps Script, terminée par `/exec` | `"https://script.google.com/macros/s/AKfycb.../exec"` |
| `CTA_LINK` | 2764 | `"#audit"` pour aller au formulaire, ou une URL externe | `"https://calendly.com/mon-lien"` |
| `CONTACT_EMAIL` | 2768 | Votre email | `"contact@monsite.com"` |
| `WHATSAPP_URL` | 2769 | Lien WhatsApp | `"https://wa.me/33612345678"` |
| `CALENDLY_URL` | 2770 | Votre lien de réservation | `"https://calendly.com/mon-lien"` |
| `LINKEDIN_URL` | 2771 | Votre profil LinkedIn | `"https://www.linkedin.com/in/mon-profil/"` |
| `FACEBOOK_URL` | 2772 | Votre page Facebook | `"https://www.facebook.com/mapage"` |
| `DEFAULT_LANGUAGE` | 2776 | Langue par défaut : `"fr"`, `"en"`, `"es"` ou `"ar"` | `"fr"` |

### Vidéos YouTube

- Vous pouvez coller **un ID de 11 caractères** ou **l'URL complète** (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`).
- L'ID se trouve après `v=` dans une URL de type `https://www.youtube.com/watch?v=ID_VIDEO`, ou après `youtu.be/`.
- Le lecteur est chargé avec `youtube-nocookie.com` (mode confidentialité renforcée).
- Si une vidéo affiche « Cette vidéo n'est pas disponible » dans le lecteur, c'est généralement que son intégration est désactivée. Dans YouTube Studio : ouvrez la vidéo > **Détails** > **Plus d'options** > activez **Autoriser l'intégration**.
- Pour supprimer une troisième démo, retirez le troisième bloc `<article class="demo-card">...</article>` dans la section `id="demos"`. La grille s'adapte automatiquement au nombre de cartes.

### CTA principal

- Avec `"#audit"`, tous les boutons « Réserver mon audit gratuit » descendent vers le formulaire.
- Avec une URL externe (Calendly, formulaire tiers, etc.), les boutons principaux s'ouvrent dans un nouvel onglet. Les boutons des deux offres continuent de pointer vers le formulaire de la page pour transmettre l'approche choisie.
- Le libellé « Audit de 20 minutes » et le contenu des offres sont modifiables directement dans le HTML si votre offre diffère.

### Liens de contact

Les liens du pied de page (Email, WhatsApp, Calendly, LinkedIn, Facebook) et les liens présents dans le formulaire et le CTA final sont tous mis à jour depuis les variables ci-dessus. Si vous ne voulez pas d'un réseau social, supprimez simplement le lien correspondant dans le `<nav class="footer-links">`.

### Langues, RTL et paramètre `?lang=`

Le sélecteur se trouve dans le header de `landing-automatisations.html`, juste avant le bouton « Audit gratuit » (recherchez `id="languageSwitcher"` vers la ligne 2128).

Langues disponibles :

- `fr` — Français ;
- `en` — English ;
- `es` — Español ;
- `ar` — العربية (RTL automatique).

Ordre de priorité de la langue au chargement :

1. paramètre d'URL valide `?lang=fr|en|es|ar` ;
2. choix enregistré dans `localStorage` (clé `landing-automatisations-langue`) ;
3. `DEFAULT_LANGUAGE`.

Le sélecteur :

- met à jour `<html lang="…">` et `<html dir="rtl|ltr">` ;
- traduit le titre et la description de l'onglet ;
- met à jour l'URL avec le paramètre `lang` (sans recharger la page) ;
- conserve l'approche sélectionnée (`Make.com` ou `Scripts & APIs`), les valeurs déjà saisies et la soumission du formulaire ;
- ne modifie jamais les valeurs internes `Make.com` et `Scripts & APIs` envoyées au script, seulement leurs libellés visibles.

En arabe, les champs Email, URL et Téléphone restent en écriture LTR, pour éviter les erreurs de copier-coller.

**Modifier les traductions :** le script contient deux objets de traduction :

- `I18N_SOURCE` (vers la ligne 2783) : textes statiques et attributs. La clé est le texte français affiché (par exemple `"Nom"`, `"URL blog client"`). Chaque entrée contient les versions anglaise, espagnole et arabe.
- `I18N_KEYS` (vers la ligne 3137) : titres HTML mis en forme, métadonnées, titres des vidéos et messages dynamiques du formulaire (dont le libellé du bouton « Recevoir mon audit gratuit » et les erreurs).

Recherchez le texte français ou la clé concernée dans ces objets pour adapter la formulation. Les valeurs internes utilisées par le formulaire ne doivent pas être modifiées.

Le paramètre `?lang=` fonctionne comme `?video=` en hébergement autonome. Dans Google Sites, les paramètres de l'URL externe ne sont en général pas transmis à l'iframe : le sélecteur intégré reste utilisable, mais pour ouvrir directement une page dans une langue précise, hébergez-la comme page autonome (GitHub Pages, Netlify, etc.).

---

## 3. Connecter le formulaire à Google Sheets

### 3.1. Coller le nouveau `Code.gs`

1. Ouvrez votre Google Sheets.
2. Dans le menu : **Extensions > Apps Script**.
3. Remplacez tout le contenu existant par celui de `Code.gs`.
4. Renommez le projet si vous le souhaitez, puis cliquez sur **Enregistrer** (icône disquette).
5. Vérifiez le fuseau horaire du classeur (**Fichier > Paramètres**) : la date/heure enregistrée sera affichée dans ce fuseau.

Vous pouvez laisser le script créer la feuille à la première demande, ou exécuter une fois `creerFeuilleProspects` dans l'éditeur pour créer l'onglet `Prospects` et ses en-têtes à l'avance.

### 3.2. Configurer les options du script

En haut de `Code.gs` :

| Variable | Ligne indicative | Rôle |
| --- | --- | --- |
| `SHEET_NAME` | 30 | Nom de l'onglet de destination (`Prospects` par défaut). |
| `BRAND_NAME` | 34 | Nom affiché dans la signature et comme expéditeur des emails. À remplacer par votre vraie marque. |
| `TEST_EMAIL` | 39 | Adresse utilisée **uniquement** par `testerEnregistrement()` pour tester l'envoi. Laisser vide pour ne pas envoyer d'email de test. |
| `EMAIL_REPLY_TO` | 42 | Adresse de réponse facultative. Vide = adresse du compte qui exécute le script. |
| `VERIFY_EMAIL_MX` | 48 | `false` par défaut. Mettre `true` pour vérifier l'existence du domaine email (DNS/MX). |
| `DNS_MX_ENDPOINT` | 52 | Service DNS interrogé si `VERIFY_EMAIL_MX` vaut `true` (`https://dns.google/resolve` par défaut). |

### 3.3. Autoriser les nouvelles permissions, puis tester

Une seule autorisation ne suffit plus pour les nouvelles fonctionnalités : le script a besoin de **MailApp** (envoyer les emails) et, si `VERIFY_EMAIL_MX` est activé, d'un service externe (UrlFetchApp).

Procédure recommandée :

1. Pour tester l'email, mettez temporairement VOTRE adresse dans `TEST_EMAIL` (exemple : `var TEST_EMAIL = "mon-email@gmail.com";`).
2. Dans l'éditeur Apps Script, sélectionnez la fonction `testerEnregistrement` dans la liste déroulante, puis cliquez sur **Exécuter**.
3. Google affiche une demande d'autorisation : cliquez sur **Examiner les autorisations**, choisissez votre compte, puis **Autoriser** (si un avertissement apparaît : **Paramètres avancés > Accéder au projet (non sécurisé)**). Cette étape autorise notamment l'envoi d'emails et peut demander l'accès à un service externe.
4. Vérifiez dans le classeur qu'une ligne de test est apparue dans l'onglet `Prospects`. Vérifiez aussi la réception de l'email de remerciement.
5. Supprimez la ligne de test et videz `TEST_EMAIL` (ou remettez votre adresse plus tard pour un test manuel).
6. Si vous avez activé `VERIFY_EMAIL_MX`, testez avec une vraie adresse dont le domaine existe. En cas de réseau Apps Script restreint ou de service DNS indisponible, le script continue sans bloquer la demande ; la colonne de suivi indique alors l'état de l'email.

Sans `TEST_EMAIL`, `testerEnregistrement` crée la ligne de test sans envoyer d'email.

### 3.4. Publier une nouvelle version du Web App

Si le Web App était déjà déployé, il faut publier la nouvelle version : les modifications de `Code.gs` ne sont pas servies automatiquement et les nouvelles permissions ne sont pas prises en compte par l'ancienne version.

**Option A — conserver l'URL existante (recommandée) :**

1. Dans l'éditeur Apps Script : **Déployer > Gérer les déploiements**.
2. Cliquez sur le crayon du déploiement existant.
3. Dans **Version**, choisissez **Nouvelle version**.
4. Cliquez sur **Déployer**. L'URL `/exec` reste la même.
5. Si Google demande à nouveau des autorisations, acceptez-les.

**Option B — nouveau déploiement :**

1. **Déployer > Nouveau déploiement**.
2. Sélectionnez le type **Application Web**.
3. **Exécuter en tant que** : `Moi`.
4. **Qui a accès** : `Tout le monde`.
5. Déployez, autorisez les accès demandés, puis copiez l'URL `/exec`.
6. Si l'URL est différente de celle déjà présente dans `landing-automatisations.html`, remplacez `GOOGLE_SHEET_WEBHOOK_URL` (ligne 2759) par la nouvelle URL.

Pour les nouveaux projets, créez le déploiement avec les mêmes options (`Moi` / `Tout le monde`) et copiez l'URL `/exec`.

### 3.5. Tester le Web App

1. Ouvrez l'URL `/exec` dans un navigateur. Vous devez voir un JSON du type :

   ```json
   {"ok":true,"version":"2","service":"Formulaire landing page","message":"Web App prêt à recevoir des demandes.","fonctionnalites":["url_blog","email_remerciement","colonnes_suivi","verification_mx_optionnelle","langues_fr_en_es_ar"]}
   ```

   La présence de `"version":"2"` confirme que la nouvelle version est bien servie. Si vous voyez encore l'ancien JSON sans `version`, reprenez la mise à jour du déploiement.

2. Ouvrez la page depuis Google Sites ou GitHub Pages (pas en `file://`), remplissez le formulaire avec un vrai email de test et une URL de blog, puis envoyez-le.
3. Vérifiez dans Google Sheets que la ligne apparaît dans l'onglet `Prospects`, avec l'URL du blog.
4. Vérifiez que le prospect reçoit immédiatement l'email de remerciement.

### 3.6. Ce que le script enregistre

Sur une nouvelle feuille, les colonnes sont créées dans cet ordre :

| Colonne | Contenu |
| --- | --- |
| Date et heure | Date réelle de soumission (tri et filtres fonctionnent), affichée selon le fuseau du classeur. |
| Nom | Le nom saisi. |
| Prénom | Le prénom saisi. |
| Email | L'adresse email, nettoyée et passée en minuscules. |
| Téléphone | Le numéro, conservé en texte pour garder le `+` et les zéros initiaux. |
| URL blog client | L'URL nettoyée et normalisée (http:// ou https://). |
| Approche | `Make.com`, `Scripts & APIs`, ou `Non précisée`. L'approche est présélectionnée quand le visiteur clique sur le bouton d'une offre. |
| Page d'origine | URL de la page d'où vient la demande (ou référent Google Sites si l'URL exacte n'est pas disponible). |
| Langue | Langue du visiteur (`fr`, `en`, `es`, `ar`). |
| Email remerciement | `En cours d'envoi` au moment de l'écriture, puis `Envoyé le …` ou `Échec : …`. |
| Statut audit | `Audit à préparer` : marqueur pour le deuxième email contenant l'audit du blog. |

**Feuille existante :** si votre onglet `Prospects` possède déjà les 7 anciennes colonnes, les nouvelles colonnes sont ajoutées automatiquement à la fin lors du premier envoi (ou en exécutant `creerFeuilleProspects`). Les anciennes données ne sont pas déplacées. Le script retrouve chaque colonne par son en-tête : l'ordre exact n'est pas critique.

Le script ajoute une protection contre les formules malveillantes dans les cellules (`securiserTexte_`) et un verrou pour éviter deux écritures simultanées.

### 3.7. Emails automatiques et suivi du deuxième email

Après avoir enregistré la ligne, le script envoie **immédiatement** un email de remerciement au prospect, dans la langue choisie sur la page (si la langue est absente ou inconnue : français). Le message :

- remercie le prospect pour sa confiance ;
- annonce qu'un **deuxième email contenant l'audit de son blog** lui sera envoyé ;
- rappelle l'URL du blog renseignée ;
- est envoyé avec `MailApp.sendEmail`, au nom de `BRAND_NAME`, avec une version HTML et une version texte.

L'email de remerciement est envoyé **avant** la réponse au navigateur. Si l'envoi échoue (quota atteint, permission manquante, erreur Google), la demande reste enregistrée et la colonne `Email remerciement` indique l'échec. Le visiteur voit tout de même la confirmation d'enregistrement pour ne pas risquer un doublon.

Le **deuxième email (audit du blog)** n'est pas envoyé automatiquement par ce script. La colonne `Statut audit` vaut `Audit à préparer` et permet de suivre les dossiers à traiter. Pour l'envoyer, rédigez l'audit à partir des informations de la ligne et envoyez-le manuellement (ou ajoutez ensuite une automatisation). Vous pouvez modifier les sujets et textes dans `EMAIL_TEMPLATES`, vers la ligne 93 de `Code.gs`.

### 3.8. Vérification DNS/MX optionnelle

La validation d'email applique un format strict (domaine avec TLD, pas de points consécutifs, longueur contrôlée). Elle ne vérifie pas qu'une boîte existe réellement.

Pour renforcer la vérification :

- passez `VERIFY_EMAIL_MX` à `true` ;
- le script interroge `DNS_MX_ENDPOINT` pour les enregistrements MX du domaine, puis A en secours ;
- si le domaine n'existe pas ou n'a aucune adresse joignable, la demande est refusée avec le message localisé correspondant ;
- si le service DNS ne répond pas (réseau Apps Script restreint, endpoint indisponible), le script **continue sans bloquer** et journalise un avertissement ;
- l'activation de cette option ajoute une requête réseau par demande et transmet le nom de domaine à Google Public DNS.

En cas de problème, repassez `VERIFY_EMAIL_MX` à `false`.

### 3.9. Modifier le script plus tard

À chaque modification de `Code.gs`, cliquez sur **Enregistrer**, exécutez `testerEnregistrement` si de nouvelles permissions sont nécessaires, puis publiez une **Nouvelle version** depuis **Gérer les déploiements** pour conserver l'URL.

### 3.10. Sécurité et spam

- L'URL du Web App est publique par nature. Toute personne qui la connaît techniquement peut envoyer une ligne.
- Le formulaire inclut un champ piège invisible (honeypot) qui bloque les robots simples. Ce n'est pas une protection contre une attaque ciblée.
- Ne collectez pas de données sensibles (santé, paiement, mot de passe, etc.) via ce formulaire.
- Gardez le Google Sheets en accès privé : le script s'exécute avec vos droits et écrit dans votre feuille.
- Si vous recevez du spam ciblé, ajoutez une vérification supplémentaire (reCAPTCHA, Cloudflare Turnstile ou validation manuelle).
- Le HTTP POST utilise `Content-Type: text/plain;charset=utf-8` pour éviter le préflight CORS (`OPTIONS`) qu'un Web App Apps Script ne gère pas. Ne remplacez pas ce type par `application/json` sans proxy.

---

## 4. Publier la page dans Google Sites

### Option recommandée : intégration en page entière

1. Dans Google Sites, ouvrez votre site.
2. Panneau de droite **Pages > Nouvelle page > Intégration de la page entière**. Selon la version de l'interface : **Insérer > Intégrer > Intégration de la page entière**.
3. Donnez un nom à la page.
4. Choisissez l'option de code personnalisé (**Intégrer le code** / **Embed code**).
5. Copiez **tout** le contenu de `landing-automatisations.html` et collez-le dans la zone de code.
6. Cliquez sur **Insérer**, puis **Publier** en haut à droite.

Le fichier contient le CSS dans une balise `<style>` et le JavaScript dans une balise `<script>`, comme Google Sites l'exige. Le fichier étant plus volumineux qu'avant, si Sites refuse le collage, utilisez l'hébergement autonome (GitHub Pages) et intégrez la page par URL, ou hébergez-la directement.

### Option alternative : widget sur une page existante

1. **Insérer > Intégrer > Intégrer le code**.
2. Collez tout le code HTML, puis **Insérer**.
3. Faites glisser le cadre pour lui donner la hauteur voulue.

Google Sites n'ajuste pas automatiquement la hauteur du cadre externe selon le mobile. Le contenu intérieur est responsive ; le cadre peut nécessiter un réglage manuel.

### Bon à savoir sur `?lang=` et `?video=`

Le script lit `?lang=fr|en|es|ar` et `?video=ID` (ou une URL YouTube encodée) sur l'URL de la page où il s'exécute. Il essaie aussi l'URL du parent quand l'iframe est same-origin.

Google Sites isole le code dans une iframe et ne transmet pas les paramètres de l'URL de la page Google Sites à cette iframe. En pratique :

- si vous ouvrez `landing-automatisations.html` directement, ou si vous l'hébergez comme page autonome, `?lang=` et `?video=` fonctionnent ;
- dans Google Sites, le sélecteur de langue intégré reste utilisable, mais une URL externe avec `?lang=ar` n'ouvrira pas directement la version arabe de l'iframe ; modifiez `DEFAULT_LANGUAGE` ou le code collé si nécessaire ;
- pour une utilisation intensive des paramètres et du multilingue, hébergez la page sur GitHub Pages ou un autre hébergeur autonome.

Un ID invalide ne casse pas la page : le script revient à la vidéo par défaut configurée, ou à l'emplacement de remplacement.

---

## 5. Publier la version autonome sur GitHub Pages

Le dépôt existant est `https://github.com/abdelwahedmodest/landing_automatisation` (branche `master`, publication GitHub Pages depuis la racine). `index.html` sert de point d'entrée et redirige vers `landing-automatisations.html` en conservant `?lang`, `?video` et l'ancre. S'il n'y a pas de `?lang`, il transmet la langue enregistrée dans `localStorage`.

Après avoir modifié les fichiers :

```bash
git status
git add landing-automatisations.html index.html Code.gs GUIDE-DEPLOIEMENT.md README.md
git commit -m "Ajout URL blog, email automatique et multilingue"
git push origin master
```

1. Attendez la fin de la reconstruction GitHub Pages (quelques dizaines de secondes).
2. Rechargez sans cache l'URL racine : `https://abdelwahedmodest.github.io/landing_automatisation/`.
3. Vérifiez la redirection vers `landing-automatisations.html`.
4. Testez le sélecteur de langue, par exemple `https://abdelwahedmodest.github.io/landing_automatisation/landing-automatisations.html?lang=ar`.
5. Testez le formulaire depuis la page publiée et vérifiez l'arrivée dans Google Sheets + l'email de remerciement.

Le code du Web App Apps Script n'est pas déployé par GitHub Pages : sa mise à jour reste manuelle dans Apps Script (voir §3.4).

---

## 6. Checklist avant publication

- [ ] `BRAND_NAME` remplacé dans le HTML **et** dans `Code.gs` (signature des emails).
- [ ] Les 4 vidéos (principale + 3 démos) sont configurées et se lisent.
- [ ] `GOOGLE_SHEET_WEBHOOK_URL` contient l'URL `/exec` du déploiement à jour.
- [ ] `Code.gs` a été remplacé et une nouvelle version du Web App a été publiée.
- [ ] L'autorisation `MailApp` (et l'accès au service externe si `VERIFY_EMAIL_MX` est activé) a été acceptée.
- [ ] `testerEnregistrement` a créé une ligne complète, avec l'URL du blog, et l'email de test est arrivé.
- [ ] `TEST_EMAIL` a été vidé après le test.
- [ ] Un envoi réel depuis la page crée une ligne dans `Prospects`, avec `Email remerciement` renseigné et `Statut audit` à `Audit à préparer`.
- [ ] Le sélecteur FR/EN/ES/AR est testé sur ordinateur et sur mobile, y compris le sens RTL arabe.
- [ ] L'approche `Make.com` / `Scripts & APIs` est correctement transmise après changement de langue.
- [ ] Les lignes de test ont été supprimées du Google Sheets.
- [ ] `CTA_LINK`, l'email, WhatsApp, Calendly, LinkedIn et Facebook sont les vôtres.
- [ ] Les mentions « Audit de 20 minutes », « sans engagement », les délais et le contenu des offres correspondent à votre offre réelle.
- [ ] La page est testée à 390 px et 320 px de large, ainsi qu'à 1440 px.
- [ ] La page est publiée dans Google Sites ou sur GitHub Pages.
- [ ] Les modifications ont été poussées sur GitHub et l'URL GitHub Pages a été vérifiée.

---

## 7. Dépannage rapide

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Un emplacement « Vidéo principale à connecter » reste visible | `VIDEO_PRINCIPALE_URL` contient encore `REMPLACER...` ou l'ID est invalide. | Collez un ID de 11 caractères ou une URL YouTube complète, puis enregistrez. |
| Le lecteur affiche « Cette vidéo n'est pas disponible » | L'intégration de la vidéo est désactivée côté YouTube. | Dans YouTube Studio, autorisez l'intégration de la vidéo. |
| Le message « Le formulaire n'est pas encore activé » s'affiche | `GOOGLE_SHEET_WEBHOOK_URL` contient encore un texte `REMPLACER...`. | Collez l'URL `/exec` du Web App. |
| Le formulaire affiche une erreur et aucune ligne n'est créée | Déploiement en `Tout le monde` non fait, URL `/dev`, ou autorisation manquante. | Redéployez en Application Web > Exécuter en tant que `Moi` > accès `Tout le monde`, puis utilisez l'URL `/exec`. |
| Le Web App affiche encore l'ancien JSON sans `version` | La nouvelle version n'a pas été publiée, ou vous avez mis à jour un autre déploiement. | **Gérer les déploiements** > crayon du bon déploiement > **Nouvelle version** > **Déployer**. |
| La ligne est créée mais aucun email n'arrive | `MailApp` n'a pas été autorisé, quota atteint, ou email parti en spam. | Exécutez `testerEnregistrement` avec `TEST_EMAIL`, acceptez les autorisations, vérifiez la colonne `Email remerciement` et les courriers indésirables. Si nécessaire, publiez une nouvelle version. |
| L'email arrive mais le prospect ne le voit pas | Adresse invalide ou classée en spam. | Vérifiez l'adresse, demandez au prospect de regarder ses spams. |
| Erreur « Le domaine de cette adresse email ne semble pas pouvoir recevoir d'emails » | `VERIFY_EMAIL_MX` est activé et le domaine n'a pas d'enregistrement MX/A valide, ou le service DNS est indisponible d'une manière non gérée. | Vérifiez l'adresse, testez avec un autre domaine, ou repassez temporairement `VERIFY_EMAIL_MX` à `false`. |
| Les nouvelles colonnes n'apparaissent pas | Feuille existante pas encore mise à jour. | Envoyez une demande ou exécutez `creerFeuilleProspects` ; les colonnes sont ajoutées à la fin sans déplacer les données. |
| La colonne `Email remerciement` indique `Échec : …` | Échec d'envoi (permission, quota, erreur temporaire). La demande est bien enregistrée. | Lisez le message dans la cellule, corrigez la cause, renvoyez l'email manuellement si besoin. |
| Le message « Le serveur est très sollicité » s'affiche | Deux écritures simultanées ou verrou momentanément indisponible. | Réessayez dans un instant. |
| Le libellé « URL blog client » affiche encore l'ancienne langue | La page n'a pas été rechargée avec la langue voulue, ou le code collé dans Google Sites est un ancien extrait. | Rechargez, inspectez `?lang=`, ou recollez la nouvelle version du HTML. |
| `?lang=` ou `?video=` n'a aucun effet dans Google Sites | Google Sites ne transmet pas les paramètres de la page à l'iframe. | Utilisez le sélecteur intégré et `DEFAULT_LANGUAGE`, ou hébergez la page comme page autonome. |
| Le cadre Google Sites est trop petit | Le widget « Intégrer le code » a une hauteur fixe. | Utilisez « Intégration de la page entière » ou agrandissez le cadre manuellement. |
| Google Sites refuse de coller tout le code | Limite de taille ou de l'éditeur. | Utilisez l'intégration en page entière ; sinon, hébergez le fichier HTML comme page autonome et intégrez-le par URL. |
| L'affichage arabe déborde ou les champs Email/URL sont inversés | Ancienne version du CSS ou cache. | Rechargez sans cache, videz le cache du site, vérifiez que `dir="rtl"` est appliqué et que les champs email/URL/téléphone restent en `direction: ltr`. |

---

## 8. Pour une version 100 % personnalisée

La page est fonctionnelle avec les remplacements ci-dessus. Pour une version finale entièrement personnalisée, il faut :

1. votre nom de marque (et un logo si vous en avez un) — utilisé aussi dans les emails ;
2. les 4 IDs ou URLs YouTube ;
3. l'URL `/exec` de votre Web App Apps Script ;
4. votre email, votre WhatsApp, votre lien Calendly, votre LinkedIn et votre Facebook ;
5. votre préférence : CTA vers le formulaire de la page ou vers Calendly ;
6. votre langue par défaut et, si besoin, des formulations de traduction spécifiques ;
7. éventuellement, le texte exact de vos offres, vos tarifs ou la durée réelle de l'audit.

Sans ces éléments, les emplacements fournis sont prêts à recevoir vos informations.

---

## Références utiles

- Google Sites — Ajouter des fichiers, des vidéos, du contenu de sites Web, etc. : <https://support.google.com/sites/answer/90569?hl=fr>
- Google Apps Script — Service de contenu et redirections : <https://developers.google.com/apps-script/guides/content>
- Google Apps Script — Applications Web (déploiement, autorisations) : <https://developers.google.com/apps-script/guides/web>
- Google Apps Script — MailApp : <https://developers.google.com/apps-script/reference/mail/mail-app>
- Google Apps Script — UrlFetchApp : <https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app>
- Google Public DNS — API JSON (MX/A) : <https://developers.google.com/speed/public-dns/docs/doh/json>
- GitHub Pages — Déploiement depuis une branche : <https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>
- Tanaike — Bonnes pratiques d'accès aux Web Apps Apps Script (CORS, `ContentService`, sans jeton) : <https://github.com/tanaikech/taking-advantage-of-Web-Apps-with-google-apps-script>
- Google Sites — Limites de transmission des paramètres d'URL aux iframes : <https://support.google.com/sites/thread/150284962>
