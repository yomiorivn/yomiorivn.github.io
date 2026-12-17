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
              defaultBanner: "img/yomiori-capa.jpg",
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

  function normalizeLoaded(parsed, defaults) {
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
    if (!mergedConfig.supabaseUrl && defaults.config.supabaseUrl) {
      mergedConfig.supabaseUrl = defaults.config.supabaseUrl;
    }
    if (!mergedConfig.supabaseAnonKey && defaults.config.supabaseAnonKey) {
      mergedConfig.supabaseAnonKey = defaults.config.supabaseAnonKey;
    }

    return {
      config: mergedConfig,
      completed: Array.isArray(parsed.completed) ? parsed.completed : defaults.completed,
      ongoing: Array.isArray(parsed.ongoing) ? parsed.ongoing : defaults.ongoing
    };
  }

  function loadCmsData() {
    const defaults = getDefaultData();
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) return defaults;
      return normalizeLoaded(JSON.parse(raw), defaults);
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

  function getSupabaseCreds(data) {
    const cfg = (data && data.config) || {};
    if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
      return {
        url: cfg.supabaseUrl.trim().replace(/\/$/, ""),
        key: cfg.supabaseAnonKey.trim()
      };
    }
    return null;
  }

  function buildHeaders(key, extra = {}) {
    const headers = {
      apikey: key,
      "Content-Type": "application/json",
      ...extra
    };
    if (!key.startsWith("sb_publishable_")) {
      headers.Authorization = `Bearer ${key}`;
    }
    return headers;
  }

  // Busca o estado vivo do site direto do Supabase (para todos os visitantes)
  async function loadRemoteCmsData() {
    const localData = loadCmsData();
    const sb = getSupabaseCreds(localData);
    if (!sb) return localData;

    try {
      const res = await fetch(`${sb.url}/rest/v1/site_state?id=eq.main&select=data`, {
        headers: buildHeaders(sb.key),
        cache: "no-store"
      });
      if (!res.ok) return localData;
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && rows[0].data) {
        const merged = normalizeLoaded(rows[0].data, getDefaultData());
        saveCmsData(merged);
        return merged;
      }
    } catch {
      // Fallback para dados locais/data.js se offline
    }
    return localData;
  }

  // Salva o estado completo direto no Supabase usando JWT do Supabase Auth
  async function saveRemoteCmsData(data, accessToken) {
    saveCmsData(data);
    const sb = getSupabaseCreds(data);
    if (!sb) {
      throw new Error("Supabase URL e Key não configurados.");
    }
    if (!accessToken) {
      throw new Error("Sessão administrativa não autenticada.");
    }

    const res = await fetch(`${sb.url}/rest/v1/rpc/save_site_state`, {
      method: "POST",
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        new_data: data
      })
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || `Erro HTTP ${res.status} ao salvar no Supabase`);
    }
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
    loadRemote: loadRemoteCmsData,
    save: saveCmsData,
    saveRemote: saveRemoteCmsData,
    reset: resetCmsData,
    getDefaults: getDefaultData,
    applyGlobalConfig
  };
})();
