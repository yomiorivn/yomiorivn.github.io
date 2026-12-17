(function () {
  const CMS_STORAGE_KEY = "vn_cms_data_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaultData() {
    return {
      config: clone(
        typeof DEFAULT_SITE_CONFIG !== "undefined"
          ? DEFAULT_SITE_CONFIG
          : {
              brandName: "✦ YomioriVN",
              pageTitle: "YomioriVN - Traduções de Visual Novels",
              heroTag: "YomioriVN — Visual Novels em Português",
              heroSubtitle: "Traduções feitas de fãs para fãs",
              defaultBanner: typeof DEFAULT_BANNER !== "undefined" ? DEFAULT_BANNER : "",
              aboutText: "",
              footerText: "© 2026 YomioriVN — Todos os direitos reservados.",
              commentsLocked: false,
              supabaseUrl: "https://edlvovizqomfcqufgvan.supabase.co",
              supabaseAnonKey: "sb_publishable_tQ7rnU6TONrxAyvVIN6nKw_vF5UYQqr"
            }
      ),
      completed: clone(typeof COMPLETED_PROJECTS !== "undefined" ? COMPLETED_PROJECTS : []),
      ongoing: clone(typeof ONGOING_PROJECTS !== "undefined" ? ONGOING_PROJECTS : [])
    };
  }

  function loadCmsData() {
    const defaults = getDefaultData();
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const mergedConfig = { ...defaults.config, ...(parsed.config || {}) };
      if (mergedConfig.brandName === "✦ VN Traduções") {
        mergedConfig.brandName = "✦ YomioriVN";
      }
      if (mergedConfig.footerText === "© 2026 VN Traduções — Todos os direitos reservados.") {
        mergedConfig.footerText = "© 2026 YomioriVN — Todos os direitos reservados.";
      }
      if (mergedConfig.defaultBanner === "https://t.vndb.org/sf/10/175810.jpg") {
        mergedConfig.defaultBanner = "img/yomiori-capa.jpg";
      }
      if (mergedConfig.heroTag === "Visual Novels em Português") {
        mergedConfig.heroTag = "YomioriVN — Visual Novels em Português";
      }

      let completedList = Array.isArray(parsed.completed) ? parsed.completed : defaults.completed;
      let ongoingList = Array.isArray(parsed.ongoing) ? parsed.ongoing : defaults.ongoing;

      // Remove exemplos antigos do localStorage se data.js já foi limpo
      if (
        defaults.completed.length === 0 &&
        completedList.length === 24 &&
        completedList[0] &&
        completedList[0].title === "STEINS;GATE"
      ) {
        completedList = [];
        ongoingList = [];
        saveCmsData({ config: mergedConfig, completed: [], ongoing: [] });
      }

      return {
        config: mergedConfig,
        completed: completedList,
        ongoing: ongoingList
      };
    } catch {
      return defaults;
    }
  }

  function saveCmsData(data) {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(data));
  }

  function resetCmsData() {
    localStorage.removeItem(CMS_STORAGE_KEY);
    return getDefaultData();
  }

  function applyGlobalConfig(config) {
    const brandTextEl = document.querySelector(".brand-text");
    const brandEl = document.querySelector(".brand-badge");
    if (brandTextEl && config.brandName) {
      brandTextEl.textContent = config.brandName.replace(/^✦\s*/, "");
    } else if (brandEl && config.brandName && !brandEl.querySelector(".brand-icon")) {
      brandEl.textContent = config.brandName;
    }

    const heroTagEl = document.querySelector(".hero-tag");
    if (heroTagEl && !heroTagEl.id && config.heroTag) {
      heroTagEl.textContent = config.heroTag;
    }

    const heroSubEl = document.querySelector(".hero-subtitle");
    if (heroSubEl && !heroSubEl.id && config.heroSubtitle) {
      heroSubEl.textContent = config.heroSubtitle;
    }

    const homeBannerImg = document.querySelector(".hero-banner-img");
    if (homeBannerImg && !homeBannerImg.id && config.defaultBanner) {
      homeBannerImg.src = config.defaultBanner;
    }

    const aboutCardP = document.querySelector("#page-sobre .about-card p");
    if (aboutCardP && config.aboutText) {
      aboutCardP.textContent = config.aboutText;
    }

    const footerSpan = document.querySelector(".site-footer-inner span");
    if (footerSpan && config.footerText) {
      footerSpan.textContent = config.footerText;
    }
  }

  window.VNSiteStore = {
    load: loadCmsData,
    save: saveCmsData,
    reset: resetCmsData,
    getDefaults: getDefaultData,
    applyGlobalConfig
  };
})();
