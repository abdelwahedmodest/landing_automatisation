/* Pages légales — sélection de langue et liens cohérents.
   Ce fichier est partagé par conditions-audit.html et
   politique-confidentialite.html. */

(function () {
  "use strict";

  var LANGUAGES = ["fr", "en", "es", "ar"];
  var STORAGE_KEY = "landing-automatisations-langue";

  // À personnaliser si nécessaire (les mêmes informations figurent dans le HTML).
  var LEGAL_BRAND_NAME = "Votre Marque";
  var LEGAL_CONTACT_EMAIL = "contact@votre-domaine.com";

  var LEGAL_HOME_PATH = "landing-automatisations.html";
  var LEGAL_TERMS_PATH = "conditions-audit.html";
  var LEGAL_PRIVACY_PATH = "politique-confidentialite.html";

  var UI = {
    fr: { language: "Langue", home: "Retour à la page d'audit", skip: "Aller au contenu", version: "Version" },
    en: { language: "Language", home: "Back to the audit page", skip: "Skip to content", version: "Version" },
    es: { language: "Idioma", home: "Volver a la página de auditoría", skip: "Ir al contenido", version: "Versión" },
    ar: { language: "اللغة", home: "العودة إلى صفحة التدقيق", skip: "الانتقال إلى المحتوى", version: "الإصدار" }
  };

  function normaliserLangue(valeur) {
    var code = String(valeur == null ? "" : valeur).trim().toLowerCase();
    return LANGUAGES.indexOf(code) === -1 ? "" : code;
  }

  function lireLangueInitiale() {
    try {
      var query = normaliserLangue(new URLSearchParams(window.location.search).get("lang"));
      if (query) {
        return query;
      }
    } catch (error) {
      // Ignoré : on utilise le stockage local ou le français.
    }

    try {
      var stockee = normaliserLangue(window.localStorage.getItem(STORAGE_KEY));
      if (stockee) {
        return stockee;
      }
    } catch (error) {
      // localStorage indisponible : ignoré.
    }

    return "fr";
  }

  function initiales(nom) {
    var mots = String(nom || "").trim().split(/\s+/).filter(Boolean);
    if (mots.length >= 2) {
      return (mots[0].charAt(0) + mots[1].charAt(0)).toUpperCase();
    }
    return String(nom || "").trim().slice(0, 2).toUpperCase() || "VM";
  }

  function cheminAvecLangue(chemin, langue) {
    return chemin + "?lang=" + encodeURIComponent(langue);
  }

  function appliquerLangue(langue, options) {
    options = options || {};
    var code = normaliserLangue(langue) || "fr";
    var textes = UI[code] || UI.fr;
    var sections = document.querySelectorAll("[data-legal-lang]");
    var activeSection = null;

    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";

    Array.prototype.forEach.call(sections, function (section) {
      var estActive = section.getAttribute("data-legal-lang") === code;
      section.hidden = !estActive;
      if (estActive) {
        activeSection = section;
      }
    });

    if (activeSection) {
      var titre = activeSection.getAttribute("data-legal-title");
      var description = activeSection.getAttribute("data-legal-description");
      if (titre) {
        document.title = titre.split("Votre Marque").join(LEGAL_BRAND_NAME);
      }
      if (description) {
        var meta = document.querySelector('meta[name="description"]');
        if (meta) {
          meta.setAttribute("content", description);
        }
      }
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-brand]"), function (element) {
      element.textContent = LEGAL_BRAND_NAME;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-brand-mark]"), function (element) {
      element.textContent = initiales(LEGAL_BRAND_NAME);
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-email]"), function (element) {
      element.textContent = LEGAL_CONTACT_EMAIL;
      if (element.tagName === "A") {
        element.setAttribute("href", "mailto:" + LEGAL_CONTACT_EMAIL);
      }
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-lang-label]"), function (element) {
      element.textContent = textes.language;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-home-link]"), function (element) {
      element.textContent = textes.home;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-skip]"), function (element) {
      element.textContent = textes.skip;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-version-label]"), function (element) {
      element.textContent = textes.version;
    });

    var select = document.getElementById("legalLanguage");
    if (select) {
      select.value = code;
      select.setAttribute("aria-label", textes.language);
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-legal-target]"), function (element) {
      var cible = element.getAttribute("data-legal-target");
      var chemin = cible === "terms"
        ? LEGAL_TERMS_PATH
        : (cible === "privacy" ? LEGAL_PRIVACY_PATH : LEGAL_HOME_PATH);
      element.setAttribute("href", cheminAvecLangue(chemin, code));
    });

    if (options.persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, code);
      } catch (error) {
        // localStorage indisponible : ignoré.
      }
    }

    if (options.updateUrl) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", code);
        window.history.replaceState(null, "", url.toString());
      } catch (error) {
        // Historique non modifiable : ignoré.
      }
    }
  }

  var select = document.getElementById("legalLanguage");
  if (select) {
    select.addEventListener("change", function () {
      appliquerLangue(select.value, { persist: true, updateUrl: true });
    });
  }

  appliquerLangue(lireLangueInitiale(), { persist: true, updateUrl: false });
})();
