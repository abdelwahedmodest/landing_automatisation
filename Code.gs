/**
 * ============================================================
 *  FORMULAIRE LANDING PAGE → GOOGLE SHEETS
 * ============================================================
 *
 *  Où coller ce code ?
 *  Dans Google Sheets : Extensions > Apps Script.
 *  Remplacez tout le contenu par ce fichier, puis enregistrez.
 *
 *  Déploiement (version 3) :
 *  - Coller ce fichier, enregistrer.
 *  - Exécuter une fois « testerEnregistrement » pour autoriser les
 *    nouvelles permissions (MailApp + requêtes externes optionnelles).
 *  - Déployer > Gérer les déploiements > crayon > Version = Nouvelle version
 *    > Déployer. L'URL /exec reste la même.
 *  - Si vous créez un Nouveau déploiement, son URL peut changer : pensez
 *    à reporter la nouvelle URL dans GOOGLE_SHEET_WEBHOOK_URL (HTML).
 *
 *  Nouvelles fonctionnalités :
 *  - champ « URL blog client » ;
 *  - email de remerciement envoyé immédiatement au prospect ;
 *  - suivi de l'email et préparation du deuxième email (audit du blog) ;
 *  - validation d'email renforcée, avec vérification MX optionnelle ;
 *  - envoi de l'email dans la langue du prospect (fr / en / es / ar) ;
 *  - preuve de consentement : acceptation, horodatage ISO et version.
 * ============================================================
 */

// Nom de l'onglet qui recevra les demandes.
// Vous pouvez le modifier, ou créer vous-même cet onglet dans le classeur.
var SHEET_NAME = "Prospects";

// Nom affiché comme expéditeur et utilisé dans la signature des emails.
// REMPLACER ICI : mettez votre nom de marque.
var BRAND_NAME = "Votre Marque";

// Email utilisé uniquement par testerEnregistrement() pour tester MailApp.
// Laissez vide pour ne pas envoyer d'email lors du test d'écriture.
// Exemple : var TEST_EMAIL = "mon-email@gmail.com";
var TEST_EMAIL = "";

// Adresse de réponse optionnelle pour les emails (laisser vide = adresse du compte).
var EMAIL_REPLY_TO = "";

// Vérification DNS/MX optionnelle des adresses email.
// false par défaut : seule la validation du format est appliquée.
// true : le script interroge le service DNS ci-dessous. En cas de réseau
// restreint ou de service indisponible, il continue sans bloquer la demande.
var VERIFY_EMAIL_MX = false;

// Endpoint DNS-over-HTTPS compatible avec l'API JSON de Google Public DNS.
// Exemple : https://dns.google/resolve?name=...&type=MX
var DNS_MX_ENDPOINT = "https://dns.google/resolve";

// Version des conditions et de la politique de confidentialité publiées.
// À tenir alignée avec la variable CONSENT_VERSION du HTML.
var CONSENT_VERSION = "v1.0-2026-12";

// Colonnes écrites dans Google Sheets (ne pas modifier sans adapter le HTML).
var HEADERS = [
  "Date et heure",
  "Nom",
  "Prénom",
  "Email",
  "Téléphone",
  "URL blog client",
  "Approche",
  "Page d'origine",
  "Langue",
  "Email remerciement",
  "Statut audit",
  "Consentement accepté",
  "Horodatage consentement",
  "Version consentement"
];

var LARGEURS_COLONNES = {
  "Date et heure": 165,
  "Nom": 130,
  "Prénom": 130,
  "Email": 235,
  "Téléphone": 175,
  "URL blog client": 310,
  "Approche": 160,
  "Page d'origine": 300,
  "Langue": 90,
  "Email remerciement": 240,
  "Statut audit": 190,
  "Consentement accepté": 170,
  "Horodatage consentement": 200,
  "Version consentement": 170
};

// Statut initial de la colonne « Statut audit ».
// Le deuxième email (celui qui contient l'audit du blog) reste à préparer/envoyer.
var STATUT_AUDIT_INITIAL = "Audit à préparer";

// Langues acceptées pour l'email de remerciement.
var LANGUES_SUPPORTEES = ["fr", "en", "es", "ar"];

// Modèles d'email de remerciement.
// Le prospect reçoit immédiatement ce message ; le deuxième email (audit)
// est annoncé explicitement et pourra être envoyé ensuite.
var EMAIL_TEMPLATES = {
  fr: {
    subject: "Merci pour votre confiance — votre audit de blog arrive",
    greeting: "Bonjour {prenom},",
    p1: "Merci pour votre confiance et pour l'intérêt que vous portez à notre solution d'automatisation. Nous avons bien reçu les informations concernant votre blog.",
    p2: "Vous recevrez dans un deuxième email l'audit de votre blog, avec des pistes concrètes pour l'automatiser.",
    blogLabel: "Votre blog :",
    closing: "À très vite,"
  },
  en: {
    subject: "Thank you for your trust — your blog audit is on its way",
    greeting: "Hello {prenom},",
    p1: "Thank you for your trust and for your interest in our automation solution. We have received the information about your blog.",
    p2: "You will receive the audit of your blog in a second email, with practical ideas to automate it.",
    blogLabel: "Your blog:",
    closing: "Best regards,"
  },
  es: {
    subject: "Gracias por su confianza — su auditoría de blog está en camino",
    greeting: "Hola {prenom},",
    p1: "Gracias por su confianza y por su interés en nuestra solución de automatización. Hemos recibido la información de su blog.",
    p2: "Recibirá la auditoría de su blog en un segundo correo, con ideas prácticas para automatizarlo.",
    blogLabel: "Su blog:",
    closing: "Un saludo cordial,"
  },
  ar: {
    subject: "شكراً لثقتكم — تدقيق مدونتكم في طريقه إليكم",
    greeting: "مرحباً {prenom}،",
    p1: "شكراً لثقتكم واهتمامكم بحل الأتمتة لدينا. لقد استلمنا معلومات مدونتكم.",
    p2: "ستتلقون تدقيق مدونتكم في رسالة بريد إلكتروني ثانية، مع أفكار عملية لأتمتتها.",
    blogLabel: "مدونتكم:",
    closing: "مع أطيب التحيات،"
  }
};

/**
 * Vérification simple : ouvrir l'URL du Web App dans un navigateur
 * doit afficher un JSON avec "ok": true.
 */
function doGet() {
  return reponse_({
    ok: true,
    version: "3",
    service: "Formulaire landing page",
    message: "Web App prêt à recevoir des demandes.",
    fonctionnalites: [
      "url_blog",
      "email_remerciement",
      "colonnes_suivi",
      "verification_mx_optionnelle",
      "langues_fr_en_es_ar",
      "consentement_preuve"
    ]
  });
}

/**
 * Point d'entrée appelé par le formulaire HTML.
 * Le corps de la requête est du JSON envoyé en text/plain.
 */
function doPost(e) {
  try {
    var donnees = lireDonnees_(e);

    // Champ anti-spam invisible dans le formulaire.
    // S'il est rempli, on répond OK sans écrire dans la feuille.
    if (nettoyer_(donnees.site_web, 200) !== "") {
      return reponse_({ ok: true, message: "Demande reçue." });
    }

    var urlBlogBrute = String(donnees.url_blog == null ? "" : donnees.url_blog).trim();

    var lead = {
      nom: nettoyer_(donnees.nom, 100),
      prenom: nettoyer_(donnees.prenom, 100),
      email: nettoyer_(donnees.email, 254).toLowerCase(),
      telephone: nettoyer_(donnees.telephone, 40),
      url_blog: urlBlogBrute.slice(0, 500),
      approche: nettoyer_(donnees.approche, 100) || "Non précisée",
      page: nettoyer_(donnees.page, 500),
      langue: normaliserLangue_(donnees.lang || donnees.langue),
      consent_accepted: donnees.consent_accepted === true,
      consent_timestamp: nettoyer_(donnees.consent_timestamp, 40),
      consent_version: nettoyer_(donnees.consent_version, 40)
    };

    if (urlBlogBrute.length > 500) {
      return reponse_({
        ok: false,
        code: "INVALID_URL_BLOG",
        error: "L'URL du blog est trop longue (500 caractères maximum)."
      });
    }

    var erreur = valider_(lead);
    if (erreur) {
      return reponse_({ ok: false, code: erreur.code, error: erreur.message });
    }

    var enregistrement = enregistrer_(lead);

    // 1) Email de remerciement immédiat (dans la langue du prospect).
    // 2) Le deuxième email (audit du blog) reste à préparer/envoyer :
    //    la colonne « Statut audit » vaut STATUT_AUDIT_INITIAL.
    var suiviEmail = envoyerEmailRemerciement_(lead);

    try {
      mettreAJourSuivi_(enregistrement.numeroLigne, suiviEmail.statut);
    } catch (erreurSuivi) {
      console.error("Impossible de mettre à jour le suivi email : " + erreurSuivi);
    }

    return reponse_({
      ok: true,
      message: "Demande enregistrée.",
      email: suiviEmail.ok ? "sent" : "failed"
    });
  } catch (erreur) {
    console.error("Erreur doPost : " + (erreur && erreur.stack ? erreur.stack : erreur));

    var code = erreur && erreur.code === "BUSY" ? "BUSY" : "INTERNAL";
    var message = code === "BUSY"
      ? "Le serveur est très sollicité. Merci de réessayer dans un instant."
      : "Une erreur interne est survenue. Merci de réessayer dans un instant.";

    return reponse_({ ok: false, code: code, error: message });
  }
}

/**
 * Ajoute une ligne de test dans la feuille.
 *
 * Pour tester aussi l'envoi d'email :
 * 1. renseignez TEST_EMAIL avec VOTRE adresse (en haut de ce fichier) ;
 * 2. exécutez cette fonction ;
 * 3. autorisez les permissions demandées (MailApp, requêtes externes) ;
 * 4. supprimez ensuite la ligne de test.
 *
 * Sans TEST_EMAIL, la ligne est créée mais aucun email n'est envoyé.
 */
function testerEnregistrement() {
  var lead = {
    nom: "Test",
    prenom: "Formulaire",
    email: TEST_EMAIL ? String(TEST_EMAIL).trim().toLowerCase() : "test@exemple.com",
    telephone: "+33 6 00 00 00 00",
    url_blog: "https://exemple.com/blog-test",
    approche: "Test manuel",
    page: "Fonction de test Apps Script",
    langue: "fr",
    consent_accepted: true,
    consent_timestamp: new Date().toISOString(),
    consent_version: CONSENT_VERSION
  };

  var erreur = valider_(lead);
  if (erreur) {
    throw new Error(erreur.message);
  }

  var enregistrement = enregistrer_(lead);
  var statutEmail = "Non envoyé (TEST_EMAIL vide)";
  var resultatEmail = null;

  if (TEST_EMAIL) {
    resultatEmail = envoyerEmailRemerciement_(lead);
    statutEmail = resultatEmail.statut;
  }

  try {
    mettreAJourSuivi_(enregistrement.numeroLigne, statutEmail);
  } catch (erreurSuivi) {
    console.error("Impossible de mettre à jour le suivi email du test : " + erreurSuivi);
  }

  Logger.log(
    "Ligne de test ajoutée dans « " + SHEET_NAME + " », ligne " + enregistrement.numeroLigne +
    ". Email : " + statutEmail
  );
}

/**
 * Crée la feuille et ses en-têtes sans ajouter de ligne de données.
 * Si la feuille existe déjà, ajoute les colonnes manquantes (URL blog,
 * suivi email, statut audit…) sans déplacer les données existantes.
 */
function creerFeuilleProspects() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  if (!classeur) {
    throw new Error("Ce script doit être lié à un Google Sheets (Extensions > Apps Script).");
  }

  var feuille = classeur.getSheetByName(SHEET_NAME);

  if (!feuille) {
    feuille = classeur.insertSheet(SHEET_NAME);
    initialiserFeuille_(feuille);
    Logger.log("Feuille « " + SHEET_NAME + " » créée avec ses en-têtes.");
    return;
  }

  if (feuille.getLastRow() === 0) {
    initialiserFeuille_(feuille);
    Logger.log("Feuille « " + SHEET_NAME + " » initialisée avec ses en-têtes.");
    return;
  }

  var avant = feuille.getLastColumn();
  assurerColonnes_(feuille);

  if (feuille.getLastColumn() > avant) {
    Logger.log("Colonnes manquantes ajoutées dans la feuille « " + SHEET_NAME + " ».");
  } else {
    Logger.log("La feuille « " + SHEET_NAME + " » est déjà prête.");
  }
}

/* ============================================================
   FONCTIONS INTERNES
   ============================================================ */

function reponse_(objet) {
  return ContentService
    .createTextOutput(JSON.stringify(objet))
    .setMimeType(ContentService.MimeType.JSON);
}

function erreur_(code, message) {
  return { code: code, message: message };
}

function normaliserLangue_(langue) {
  var valeur = String(langue == null ? "" : langue).trim().toLowerCase();
  return LANGUES_SUPPORTEES.indexOf(valeur) === -1 ? "fr" : valeur;
}

function lireDonnees_(e) {
  if (!e) {
    return {};
  }

  if (e.postData && e.postData.contents) {
    var contenu = e.postData.contents;

    // Limite de sécurité : une demande normale pèse quelques centaines d'octets.
    if (contenu.length > 50000) {
      throw new Error("Requête trop volumineuse.");
    }

    try {
      var objet = JSON.parse(contenu);
      if (objet && typeof objet === "object") {
        return objet;
      }
    } catch (erreur) {
      // On tente le corps de formulaire classique ci-dessous.
    }
  }

  return e.parameter || {};
}

function nettoyer_(valeur, longueurMax) {
  return String(valeur == null ? "" : valeur)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, longueurMax);
}

/**
 * Empêche qu'une valeur saisie soit interprétée comme une formule
 * par Google Sheets. L'apostrophe force le stockage en texte.
 */
function securiserTexte_(valeur) {
  if (/^[=+\-@]/.test(valeur)) {
    return "'" + valeur;
  }
  return valeur;
}

function estEmailValide_(email) {
  if (!email || email.length > 254) {
    return false;
  }

  var arobase = email.lastIndexOf("@");
  if (arobase <= 0 || arobase === email.length - 1 || email.indexOf("@") !== arobase) {
    return false;
  }

  var local = email.slice(0, arobase);
  var domaine = email.slice(arobase + 1);

  if (local.length > 64 || domaine.length > 253) {
    return false;
  }

  if (local.charAt(0) === "." || local.charAt(local.length - 1) === "." || local.indexOf("..") !== -1) {
    return false;
  }

  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return false;
  }

  var etiquettes = domaine.split(".");
  if (etiquettes.length < 2) {
    return false;
  }

  for (var i = 0; i < etiquettes.length; i += 1) {
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(etiquettes[i])) {
      return false;
    }
  }

  return /^(?:[A-Za-z]{2,63}|xn--[A-Za-z0-9-]{2,59})$/.test(etiquettes[etiquettes.length - 1]);
}

function estTelephoneValide_(telephone) {
  if (!/^[0-9+().\-\s]{6,40}$/.test(telephone)) {
    return false;
  }

  var chiffres = telephone.replace(/\D/g, "");
  return chiffres.length >= 6 && chiffres.length <= 15;
}

function estUrlBlogValide_(url) {
  if (!url || url.length > 500) {
    return false;
  }

  if (!/^https?:\/\/[^\s]+$/i.test(url)) {
    return false;
  }

  var sansSchema = url.replace(/^https?:\/\//i, "");
  var hoteEtPort = sansSchema.split(/[\/?#]/)[0];

  if (!hoteEtPort || hoteEtPort.indexOf("@") !== -1) {
    return false;
  }

  var hote = hoteEtPort;
  var indiceDeuxPoints = hoteEtPort.lastIndexOf(":");

  if (indiceDeuxPoints !== -1) {
    var port = hoteEtPort.slice(indiceDeuxPoints + 1);
    hote = hoteEtPort.slice(0, indiceDeuxPoints);
    if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
      return false;
    }
  }

  if (!hote || hote.length > 253 || hote.charAt(0) === "." || hote.charAt(hote.length - 1) === ".") {
    return false;
  }

  var etiquettes = hote.split(".");
  for (var i = 0; i < etiquettes.length; i += 1) {
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(etiquettes[i])) {
      return false;
    }
  }

  return true;
}

function valider_(lead) {
  if (!lead.nom) {
    return erreur_("MISSING_NOM", "Merci d'indiquer votre nom.");
  }

  if (!lead.prenom) {
    return erreur_("MISSING_PRENOM", "Merci d'indiquer votre prénom.");
  }

  if (!estEmailValide_(lead.email)) {
    return erreur_("INVALID_EMAIL", "Merci d'indiquer une adresse email valide.");
  }

  if (VERIFY_EMAIL_MX) {
    var resultatDns = verifierDomaineEmail_(lead.email);
    if (resultatDns === "introuvable") {
      return erreur_(
        "EMAIL_DOMAIN",
        "Le domaine de cette adresse email ne semble pas pouvoir recevoir d'emails. Vérifiez l'adresse."
      );
    }
  }

  if (!estTelephoneValide_(lead.telephone)) {
    return erreur_("INVALID_PHONE", "Merci d'indiquer un numéro de téléphone valide.");
  }

  if (!lead.url_blog) {
    return erreur_("MISSING_URL_BLOG", "Merci d'indiquer l'URL de votre blog.");
  }

  if (!estUrlBlogValide_(lead.url_blog)) {
    return erreur_("INVALID_URL_BLOG", "Merci d'indiquer une URL de blog valide (http:// ou https://).");
  }

  if (lead.consent_accepted !== true) {
    return erreur_(
      "MISSING_CONSENT",
      "Le consentement aux conditions de l'audit et à la politique de confidentialité est requis."
    );
  }

  if (!estHorodatageIso_(lead.consent_timestamp)) {
    return erreur_(
      "INVALID_CONSENT_TIMESTAMP",
      "L'horodatage du consentement est invalide ou manquant."
    );
  }

  if (!/^[A-Za-z0-9._-]{1,40}$/.test(lead.consent_version)) {
    return erreur_("MISSING_CONSENT_VERSION", "La version du consentement est requise ou invalide.");
  }

  return null;
}

/**
 * Vérifie qu'un horodatage est au format ISO 8601 UTC produit par le navigateur
 * (`new Date().toISOString()`), avec ou sans millisecondes.
 */
function estHorodatageIso_(valeur) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(valeur)) {
    return false;
  }

  return !isNaN(new Date(valeur).getTime());
}

/**
 * Vérification DNS/MX optionnelle (VERIFY_EMAIL_MX = true).
 * Retourne "ok", "introuvable" ou "indisponible".
 * En cas de réseau Apps Script restreint, "indisponible" permet de continuer
 * avec la seule validation du format.
 */
function verifierDomaineEmail_(email) {
  var domaine = email.split("@").pop();

  var mx = interrogerDns_(domaine, "MX");
  if (!mx.disponible) {
    console.warn("Vérification MX indisponible pour " + domaine + " : la demande continue.");
    return "indisponible";
  }

  if (mx.statut === 3) {
    return "introuvable";
  }

  if (mx.reponses.length > 0) {
    return "ok";
  }

  // Une adresse sans enregistrement MX explicite peut rester joignable via A.
  var a = interrogerDns_(domaine, "A");
  if (!a.disponible) {
    console.warn("Vérification A indisponible pour " + domaine + " : la demande continue.");
    return "indisponible";
  }

  if (a.statut === 3) {
    return "introuvable";
  }

  return a.reponses.length > 0 ? "ok" : "introuvable";
}

function interrogerDns_(domaine, type) {
  if (!DNS_MX_ENDPOINT) {
    return { disponible: false };
  }

  try {
    var separateur = DNS_MX_ENDPOINT.indexOf("?") === -1 ? "?" : "&";
    var url = DNS_MX_ENDPOINT + separateur + "name=" + encodeURIComponent(domaine) + "&type=" + type;

    var reponse = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true
    });

    if (reponse.getResponseCode() !== 200) {
      return { disponible: false };
    }

    var json = JSON.parse(reponse.getContentText());
    if (!json || (json.Status !== 0 && json.Status !== 3)) {
      return { disponible: false };
    }

    var typeNumerique = type === "MX" ? 15 : 1;
    var reponses = Array.isArray(json.Answer)
      ? json.Answer.filter(function (entree) { return entree && entree.type === typeNumerique; })
      : [];

    return {
      disponible: true,
      statut: json.Status,
      reponses: reponses
    };
  } catch (erreur) {
    console.warn("Erreur DNS pour " + domaine + " : " + erreur);
    return { disponible: false };
  }
}

function formaterDate_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm");
}

function echapperHtml_(valeur) {
  return String(valeur == null ? "" : valeur)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function envoyerEmailRemerciement_(lead) {
  var langue = normaliserLangue_(lead.langue);
  var modele = EMAIL_TEMPLATES[langue] || EMAIL_TEMPLATES.fr;
  var marque = BRAND_NAME || "Votre Marque";
  var prenom = lead.prenom || lead.nom || "";

  var sujet = modele.subject;
  var texte =
    modele.greeting.replace("{prenom}", prenom) + "\n\n" +
    modele.p1 + "\n\n" +
    modele.p2 + "\n\n" +
    modele.blogLabel + " " + lead.url_blog + "\n\n" +
    modele.closing + "\n" + marque;

  var direction = langue === "ar" ? "rtl" : "ltr";
  var marqueHtml = echapperHtml_(marque);
  var urlHtml = echapperHtml_(lead.url_blog);

  var html =
    '<div dir="' + direction + '" lang="' + langue + '" style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#0a1424;max-width:620px;margin:0 auto;padding:24px;">' +
      "<p>" + echapperHtml_(modele.greeting.replace("{prenom}", prenom)) + "</p>" +
      "<p>" + echapperHtml_(modele.p1) + "</p>" +
      "<p>" + echapperHtml_(modele.p2) + "</p>" +
      "<p><strong>" + echapperHtml_(modele.blogLabel) + "</strong><br>" +
        '<a href="' + urlHtml + '" dir="ltr" target="_blank" rel="noopener" style="color:#c93d1c;word-break:break-all;">' +
          urlHtml +
        "</a>" +
      "</p>" +
      "<p>" + echapperHtml_(modele.closing) + "<br><strong>" + marqueHtml + "</strong></p>" +
    "</div>";

  try {
    if (MailApp.getRemainingDailyQuota() <= 0) {
      return {
        ok: false,
        statut: "Échec : quota d'emails quotidien atteint"
      };
    }

    var options = {
      htmlBody: html,
      name: marque
    };

    if (EMAIL_REPLY_TO) {
      options.replyTo = EMAIL_REPLY_TO;
    }

    MailApp.sendEmail(lead.email, sujet, texte, options);

    return {
      ok: true,
      statut: "Envoyé le " + formaterDate_(new Date())
    };
  } catch (erreur) {
    var messageErreur = String(erreur && erreur.message ? erreur.message : erreur)
      .replace(/\s+/g, " ")
      .slice(0, 180);

    console.error("Erreur d'envoi de l'email de remerciement : " + messageErreur);

    return {
      ok: false,
      statut: "Échec : " + messageErreur
    };
  }
}

function obtenirFeuille_() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  if (!classeur) {
    throw new Error("Ce script doit être lié à un Google Sheets (Extensions > Apps Script).");
  }

  var feuille = classeur.getSheetByName(SHEET_NAME);
  if (!feuille) {
    feuille = classeur.insertSheet(SHEET_NAME);
  }

  if (feuille.getLastRow() === 0) {
    initialiserFeuille_(feuille);
  }

  return {
    feuille: feuille,
    colonnes: assurerColonnes_(feuille)
  };
}

function assurerColonnes_(feuille) {
  var derniereColonne = Math.max(feuille.getLastColumn(), 1);
  var entetes = feuille.getRange(1, 1, 1, derniereColonne).getValues()[0];
  var index = {};

  for (var i = 0; i < entetes.length; i += 1) {
    var nom = String(entetes[i] == null ? "" : entetes[i]).trim();
    if (nom && !index[nom]) {
      index[nom] = i + 1;
    }
  }

  var prochaine = derniereColonne + 1;

  HEADERS.forEach(function (nomColonne) {
    if (index[nomColonne]) {
      return;
    }

    var cellule = feuille.getRange(1, prochaine);
    cellule.setValue(nomColonne);
    cellule.setFontWeight("bold");
    cellule.setBackground("#0A1424");
    cellule.setFontColor("#FFFFFF");
    cellule.setVerticalAlignment("middle");

    index[nomColonne] = prochaine;

    var lignesDisponibles = feuille.getMaxRows() - 1;
    if (lignesDisponibles > 0) {
      if (nomColonne === "Date et heure") {
        feuille.getRange(2, prochaine, lignesDisponibles, 1).setNumberFormat("dd/MM/yyyy HH:mm:ss");
      } else {
        feuille.getRange(2, prochaine, lignesDisponibles, 1).setNumberFormat("@");
      }
    }

    if (LARGEURS_COLONNES[nomColonne]) {
      feuille.setColumnWidth(prochaine, LARGEURS_COLONNES[nomColonne]);
    }

    prochaine += 1;
  });

  if (feuille.getFrozenRows() < 1) {
    feuille.setFrozenRows(1);
  }

  return index;
}

function construireLigne_(colonnes, valeurs) {
  var derniereColonne = 0;

  Object.keys(colonnes).forEach(function (nom) {
    if (colonnes[nom] > derniereColonne) {
      derniereColonne = colonnes[nom];
    }
  });

  var ligne = [];
  for (var i = 0; i < derniereColonne; i += 1) {
    ligne.push("");
  }

  Object.keys(valeurs).forEach(function (nom) {
    if (colonnes[nom]) {
      ligne[colonnes[nom] - 1] = valeurs[nom];
    }
  });

  return ligne;
}

function enregistrer_(lead) {
  var verrou = LockService.getScriptLock();

  // Évite deux écritures simultanées au même endroit.
  if (!verrou.tryLock(15000)) {
    var erreurVerrou = new Error("Le serveur est très sollicité. Merci de réessayer dans un instant.");
    erreurVerrou.code = "BUSY";
    throw erreurVerrou;
  }

  try {
    var infos = obtenirFeuille_();

    var valeurs = {
      "Date et heure": new Date(),
      "Nom": securiserTexte_(lead.nom),
      "Prénom": securiserTexte_(lead.prenom),
      "Email": securiserTexte_(lead.email),
      "Téléphone": securiserTexte_(lead.telephone),
      "URL blog client": securiserTexte_(lead.url_blog),
      "Approche": securiserTexte_(lead.approche),
      "Page d'origine": securiserTexte_(lead.page),
      "Langue": lead.langue,
      "Email remerciement": "En cours d'envoi",
      "Statut audit": STATUT_AUDIT_INITIAL,
      "Consentement accepté": lead.consent_accepted ? "Oui" : "Non",
      "Horodatage consentement": securiserTexte_(lead.consent_timestamp),
      "Version consentement": securiserTexte_(lead.consent_version)
    };

    var ligne = construireLigne_(infos.colonnes, valeurs);
    var numeroLigne = Math.max(infos.feuille.getLastRow(), 1) + 1;

    infos.feuille
      .getRange(numeroLigne, 1, 1, ligne.length)
      .setValues([ligne]);

    return { numeroLigne: numeroLigne };
  } finally {
    verrou.releaseLock();
  }
}

function mettreAJourSuivi_(numeroLigne, statutEmail) {
  var verrou = LockService.getScriptLock();

  if (!verrou.tryLock(15000)) {
    console.warn("Suivi email non mis à jour : verrou indisponible.");
    return false;
  }

  try {
    var infos = obtenirFeuille_();
    var colonneSuivi = infos.colonnes["Email remerciement"];

    if (!colonneSuivi) {
      return false;
    }

    infos.feuille
      .getRange(numeroLigne, colonneSuivi)
      .setValue(securiserTexte_(statutEmail));

    return true;
  } finally {
    verrou.releaseLock();
  }
}

function initialiserFeuille_(feuille) {
  var largeur = HEADERS.length;

  feuille.getRange(1, 1, 1, largeur).setValues([HEADERS]);

  feuille
    .getRange(1, 1, 1, largeur)
    .setFontWeight("bold")
    .setBackground("#0A1424")
    .setFontColor("#FFFFFF")
    .setVerticalAlignment("middle");

  feuille.setFrozenRows(1);
  feuille.setRowHeight(1, 34);

  for (var i = 0; i < HEADERS.length; i += 1) {
    var nomColonne = HEADERS[i];
    feuille.setColumnWidth(i + 1, LARGEURS_COLONNES[nomColonne] || 180);
  }

  var lignesDisponibles = feuille.getMaxRows() - 1;

  // La date reste une vraie date (tri et filtres fonctionnent).
  if (lignesDisponibles > 0) {
    feuille.getRange(2, 1, lignesDisponibles, 1).setNumberFormat("dd/MM/yyyy HH:mm:ss");

    // Les autres colonnes sont en texte pour préserver les zéros et le "+".
    if (largeur > 1) {
      feuille.getRange(2, 2, lignesDisponibles, largeur - 1).setNumberFormat("@");
    }
  }
}
