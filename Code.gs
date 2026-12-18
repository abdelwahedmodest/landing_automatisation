/**
 * ============================================================
 *  FORMULAIRE LANDING PAGE → GOOGLE SHEETS
 * ============================================================
 *
 *  Où coller ce code ?
 *  Dans Google Sheets : Extensions > Apps Script.
 *  Remplacez tout le contenu par ce fichier, puis enregistrez.
 *
 *  Déploiement :
 *  Déployer > Nouveau déploiement > Application Web
 *    - Exécuter en tant que : Moi
 *    - Qui a accès : Tout le monde
 *  Copiez l'URL qui se termine par /exec et collez-la dans la
 *  variable GOOGLE_SHEET_WEBHOOK_URL du fichier HTML.
 *
 *  La feuille « Prospects » est créée automatiquement à la
 *  première demande, avec ses en-têtes et sa mise en forme.
 * ============================================================
 */

// Nom de l'onglet qui recevra les demandes.
// Vous pouvez le modifier, ou créer vous-même cet onglet dans le classeur.
var SHEET_NAME = "Prospects";

// Colonnes écrites dans Google Sheets (ne pas modifier sans adapter le HTML).
var HEADERS = [
  "Date et heure",
  "Nom",
  "Prénom",
  "Email",
  "Téléphone",
  "Approche",
  "Page d'origine"
];

/**
 * Vérification simple : ouvrir l'URL du Web App dans un navigateur
 * doit afficher un JSON avec "ok": true.
 */
function doGet() {
  return reponse_({
    ok: true,
    service: "Formulaire landing page",
    message: "Web App prêt à recevoir des demandes."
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

    var lead = {
      nom: nettoyer_(donnees.nom, 100),
      prenom: nettoyer_(donnees.prenom, 100),
      email: nettoyer_(donnees.email, 254).toLowerCase(),
      telephone: nettoyer_(donnees.telephone, 40),
      approche: nettoyer_(donnees.approche, 100) || "Non précisée",
      page: nettoyer_(donnees.page, 500)
    };

    var erreur = valider_(lead);
    if (erreur) {
      return reponse_({ ok: false, error: erreur });
    }

    enregistrer_(lead);

    return reponse_({
      ok: true,
      message: "Demande enregistrée."
    });
  } catch (erreur) {
    console.error("Erreur doPost : " + (erreur && erreur.stack ? erreur.stack : erreur));
    return reponse_({
      ok: false,
      error: "Une erreur interne est survenue. Merci de réessayer dans un instant."
    });
  }
}

/**
 * Ajoute une ligne de test dans la feuille.
 * À exécuter une fois depuis l'éditeur Apps Script pour vérifier
 * que l'écriture fonctionne. Supprimez ensuite la ligne de test.
 */
function testerEnregistrement() {
  enregistrer_({
    nom: "Test",
    prenom: "Formulaire",
    email: "test@exemple.com",
    telephone: "+33 6 00 00 00 00",
    approche: "Test manuel",
    page: "Fonction de test Apps Script"
  });
  Logger.log("Ligne de test ajoutée dans la feuille « " + SHEET_NAME + " ».");
}

/**
 * Crée la feuille et ses en-têtes sans ajouter de ligne de données.
 * À exécuter une fois si vous voulez préparer le classeur à l'avance.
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
  } else {
    Logger.log("La feuille « " + SHEET_NAME + " » existe déjà.");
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

function valider_(lead) {
  if (!lead.nom) {
    return "Merci d'indiquer votre nom.";
  }

  if (!lead.prenom) {
    return "Merci d'indiquer votre prénom.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) {
    return "Merci d'indiquer une adresse email valide.";
  }

  if (!/^[0-9+().\-\s]{6,40}$/.test(lead.telephone)) {
    return "Merci d'indiquer un numéro de téléphone valide.";
  }

  var chiffres = lead.telephone.replace(/\D/g, "");
  if (chiffres.length < 6 || chiffres.length > 15) {
    return "Le numéro de téléphone doit contenir entre 6 et 15 chiffres.";
  }

  return "";
}

function enregistrer_(lead) {
  var verrou = LockService.getScriptLock();

  // Évite deux écritures simultanées au même endroit.
  if (!verrou.tryLock(15000)) {
    throw new Error("Le serveur est très sollicité. Merci de réessayer dans un instant.");
  }

  try {
    var classeur = SpreadsheetApp.getActiveSpreadsheet();
    if (!classeur) {
      throw new Error("Ce script doit être lié à un Google Sheets (Extensions > Apps Script).");
    }

    var feuille = classeur.getSheetByName(SHEET_NAME);
    if (!feuille) {
      feuille = classeur.insertSheet(SHEET_NAME);
    }

    // Feuille vide (ou nouvellement créée) : on ajoute les en-têtes.
    if (feuille.getLastRow() === 0) {
      initialiserFeuille_(feuille);
    }

    var ligne = [
      new Date(),
      securiserTexte_(lead.nom),
      securiserTexte_(lead.prenom),
      securiserTexte_(lead.email),
      securiserTexte_(lead.telephone),
      securiserTexte_(lead.approche),
      securiserTexte_(lead.page)
    ];

    feuille
      .getRange(feuille.getLastRow() + 1, 1, 1, ligne.length)
      .setValues([ligne]);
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

  var largeurs = [165, 130, 130, 235, 175, 150, 300];
  for (var i = 0; i < largeurs.length; i += 1) {
    feuille.setColumnWidth(i + 1, largeurs[i]);
  }

  var lignesDisponibles = feuille.getMaxRows() - 1;

  // La date reste une vraie date (tri et filtres fonctionnent).
  if (lignesDisponibles > 0) {
    feuille.getRange(2, 1, lignesDisponibles, 1).setNumberFormat("dd/MM/yyyy HH:mm:ss");

    // Les autres colonnes sont en texte pour préserver les zéros et le "+".
    feuille.getRange(2, 2, lignesDisponibles, largeur - 1).setNumberFormat("@");
  }
}
