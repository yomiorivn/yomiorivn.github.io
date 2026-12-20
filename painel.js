(function () {
  const DEV_TOKEN_KEY = "vn_supabase_admin_jwt";
  const DEV_REFRESH_KEY = "vn_supabase_admin_refresh";
  const DEV_EXPIRES_KEY = "vn_supabase_admin_expires";

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("loginForm");
  const loginUser = document.getElementById("loginUser");
  const loginPass = document.getElementById("loginPass");
  const loginError = document.getElementById("loginError");
  const loginSubmitBtn = document.getElementById("loginSubmitBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const projectsStatusMsg = document.getElementById("projectsStatusMsg");

  let cmsData = window.VNSiteStore.load();
  let editingTarget = null; // { category: "completed"|"ongoing", index: number } ou null (novo)

  function getSupabaseCreds() {
    const cfg = (cmsData && cmsData.config) || {};
    const defCfg = typeof DEFAULT_SITE_CONFIG !== "undefined" ? DEFAULT_SITE_CONFIG : {};
    return {
      sbUrl: (cfg.supabaseUrl || defCfg.supabaseUrl || "").trim().replace(/\/$/, ""),
      sbKey: (cfg.supabaseAnonKey || defCfg.supabaseAnonKey || "").trim()
    };
  }

  async function getValidAccessToken() {
    const token = sessionStorage.getItem(DEV_TOKEN_KEY) || "";
    const expiresAt = Number(sessionStorage.getItem(DEV_EXPIRES_KEY) || 0);
    const refreshToken = sessionStorage.getItem(DEV_REFRESH_KEY) || "";

    if (token && (!expiresAt || Date.now() < expiresAt - 30000)) {
      return token;
    }

    if (refreshToken) {
      const { sbUrl, sbKey } = getSupabaseCreds();
      if (sbUrl && sbKey) {
        try {
          const res = await fetch(`${sbUrl}/auth/v1/token?grant_type=refresh_token`, {
            method: "POST",
            headers: { apikey: sbKey, "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: refreshToken })
          });
          const body = await res.json().catch(() => ({}));
          if (res.ok && body.access_token) {
            sessionStorage.setItem(DEV_TOKEN_KEY, body.access_token);
            if (body.refresh_token) sessionStorage.setItem(DEV_REFRESH_KEY, body.refresh_token);
            if (body.expires_in) {
              sessionStorage.setItem(DEV_EXPIRES_KEY, String(Date.now() + body.expires_in * 1000));
            }
            return body.access_token;
          }
        } catch {
          // Segue para logout se falhar
        }
      }
    }
    return token;
  }

  async function persistAllChanges(statusEl) {
    window.VNSiteStore.save(cmsData);
    try {
      const token = await getValidAccessToken();
      await window.VNSiteStore.saveRemote(cmsData, token);
      if (statusEl) {
        statusEl.style.color = "#059669";
        statusEl.textContent = "✓ Salvo online no site (Supabase)!";
        statusEl.classList.remove("hidden");
        setTimeout(() => statusEl.classList.add("hidden"), 3000);
      }
    } catch (err) {
      const msg = err.message || "Erro desconhecido";
      if (/401|jwt|expired|autenticada/i.test(msg)) {
        await setLoggedIn(false);
        loginError.textContent = "Sua sessão expirou. Faça login novamente para salvar/excluir no Supabase.";
        loginError.classList.remove("hidden");
        return;
      }
      if (statusEl) {
        statusEl.style.color = "#e11d48";
        statusEl.textContent = `Falha ao salvar online: ${msg}`;
        statusEl.classList.remove("hidden");
      }
    }
  }

  async function setLoggedIn(isLogged) {
    if (isLogged) {
      loginView.classList.add("hidden");
      dashboardView.classList.remove("hidden");
      logoutBtn.classList.remove("hidden");
      cmsData = await window.VNSiteStore.loadRemote();
      populateConfigForm();
      renderProjectsList();
    } else {
      sessionStorage.removeItem(DEV_TOKEN_KEY);
      sessionStorage.removeItem(DEV_REFRESH_KEY);
      sessionStorage.removeItem(DEV_EXPIRES_KEY);
      loginView.classList.remove("hidden");
      dashboardView.classList.add("hidden");
      logoutBtn.classList.add("hidden");
    }
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.add("hidden");
    const email = (loginUser.value || "").trim();
    const password = loginPass.value || "";

    const { sbUrl, sbKey } = getSupabaseCreds();

    if (!sbUrl || !sbKey) {
      loginError.textContent = "Supabase URL e Key não configurados no data.js.";
      loginError.classList.remove("hidden");
      return;
    }

    if (loginSubmitBtn) loginSubmitBtn.disabled = true;

    try {
      const res = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: sbKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.access_token) {
        throw new Error(body.error_description || body.msg || "E-mail ou senha inválidos.");
      }

      sessionStorage.setItem(DEV_TOKEN_KEY, body.access_token);
      if (body.refresh_token) sessionStorage.setItem(DEV_REFRESH_KEY, body.refresh_token);
      if (body.expires_in) {
        sessionStorage.setItem(DEV_EXPIRES_KEY, String(Date.now() + body.expires_in * 1000));
      }
      loginPass.value = "";
      await setLoggedIn(true);
    } catch (err) {
      loginError.textContent = err.message || "Falha ao autenticar.";
      loginError.classList.remove("hidden");
    } finally {
      if (loginSubmitBtn) loginSubmitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener("click", () => setLoggedIn(false));

  // Abas do painel
  const tabBtns = document.querySelectorAll(".panel-tab-btn");
  const tabPanes = document.querySelectorAll(".panel-tab-pane");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      tabPanes.forEach((p) => p.classList.toggle("active", p.id === `tab-${btn.dataset.tab}`));
    });
  });

  // TAB 1: Configurações Gerais
  const configForm = document.getElementById("configForm");
  const cfgBrandName = document.getElementById("cfgBrandName");
  const cfgHeroTag = document.getElementById("cfgHeroTag");
  const cfgHeroSubtitle = document.getElementById("cfgHeroSubtitle");
  const cfgDefaultBanner = document.getElementById("cfgDefaultBanner");
  const cfgAboutText = document.getElementById("cfgAboutText");
  const cfgFooterText = document.getElementById("cfgFooterText");
  const cfgSupabaseUrl = document.getElementById("cfgSupabaseUrl");
  const cfgSupabaseKey = document.getElementById("cfgSupabaseKey");
  const cfgCommentsLocked = document.getElementById("cfgCommentsLocked");
  const cfgSavedMsg = document.getElementById("cfgSavedMsg");
  const testSupabaseBtn = document.getElementById("testSupabaseBtn");
  const supabaseTestMsg = document.getElementById("supabaseTestMsg");

  function populateConfigForm() {
    const c = cmsData.config;
    cfgBrandName.value = c.brandName || "";
    cfgHeroTag.value = c.heroTag || "";
    cfgHeroSubtitle.value = c.heroSubtitle || "";
    cfgDefaultBanner.value = c.defaultBanner || "";
    cfgAboutText.value = c.aboutText || "";
    cfgFooterText.value = c.footerText || "";
    cfgSupabaseUrl.value = c.supabaseUrl || "";
    cfgSupabaseKey.value = c.supabaseAnonKey || "";
    cfgCommentsLocked.checked = Boolean(c.commentsLocked);
  }

  configForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    cmsData.config = {
      ...cmsData.config,
      brandName: cfgBrandName.value.trim(),
      heroTag: cfgHeroTag.value.trim(),
      heroSubtitle: cfgHeroSubtitle.value.trim(),
      defaultBanner: cfgDefaultBanner.value.trim(),
      aboutText: cfgAboutText.value.trim(),
      footerText: cfgFooterText.value.trim(),
      supabaseUrl: cfgSupabaseUrl.value.trim().replace(/\/$/, ""),
      supabaseAnonKey: cfgSupabaseKey.value.trim(),
      commentsLocked: cfgCommentsLocked.checked
    };
    await persistAllChanges(cfgSavedMsg);
  });

  if (testSupabaseBtn) {
    testSupabaseBtn.addEventListener("click", async () => {
      const url = cfgSupabaseUrl.value.trim().replace(/\/$/, "");
      const key = cfgSupabaseKey.value.trim();
      supabaseTestMsg.classList.remove("hidden");
      if (!url || !key) {
        supabaseTestMsg.style.color = "#e11d48";
        supabaseTestMsg.textContent = "Preencha a Supabase URL e a Key primeiro.";
        return;
      }
      supabaseTestMsg.style.color = "#64748b";
      supabaseTestMsg.textContent = "Testando...";
      try {
        const headers = { apikey: key };
        if (!key.startsWith("sb_publishable_")) {
          headers.Authorization = `Bearer ${key}`;
        }
        const res = await fetch(`${url}/rest/v1/comments?select=id&limit=1`, { headers });
        if (res.ok) {
          supabaseTestMsg.style.color = "#059669";
          supabaseTestMsg.textContent = "✓ Conectado! Tabela comments encontrada.";
        } else if (res.status === 404) {
          supabaseTestMsg.style.color = "#e11d48";
          supabaseTestMsg.textContent = "✗ Erro 404: falta rodar o SQL para criar a tabela 'comments' no Supabase.";
        } else {
          supabaseTestMsg.style.color = "#e11d48";
          supabaseTestMsg.textContent = `✗ Erro HTTP ${res.status} ao conectar.`;
        }
      } catch (err) {
        supabaseTestMsg.style.color = "#e11d48";
        supabaseTestMsg.textContent = `✗ Falha de rede: ${err.message}`;
      }
    });
  }

  // TAB 2: Projetos
  const panelProjectSearch = document.getElementById("panelProjectSearch");
  const panelProjectsList = document.getElementById("panelProjectsList");
  const newProjectBtn = document.getElementById("newProjectBtn");
  const projectEditorForm = document.getElementById("projectEditorForm");
  const editorHeading = document.getElementById("editorHeading");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const projCategory = document.getElementById("projCategory");
  const projTitle = document.getElementById("projTitle");
  const projSlug = document.getElementById("projSlug");
  const projReleaseDate = document.getElementById("projReleaseDate");
  const projProgress = document.getElementById("projProgress");
  const projProgressApi = document.getElementById("projProgressApi");
  const projStageTextos = document.getElementById("projStageTextos");
  const projStageGraficos = document.getElementById("projStageGraficos");
  const projStageRevisao = document.getElementById("projStageRevisao");
  const projCover = document.getElementById("projCover");
  const projBanner = document.getElementById("projBanner");
  const projBannerPosition = document.getElementById("projBannerPosition");
  const openBannerFocusBtn = document.getElementById("openBannerFocusBtn");
  const bannerFocusPreviewText = document.getElementById("bannerFocusPreviewText");
  const projDeveloper = document.getElementById("projDeveloper");
  const projDuration = document.getElementById("projDuration");
  const projOriginalRelease = document.getElementById("projOriginalRelease");
  const projVndbUrl = document.getElementById("projVndbUrl");
  const vndbSearchInput = document.getElementById("vndbSearchInput");
  const vndbAutoTranslate = document.getElementById("vndbAutoTranslate");
  const vndbImportBtn = document.getElementById("vndbImportBtn");
  const vndbImportMsg = document.getElementById("vndbImportMsg");
  const projSynopsis = document.getElementById("projSynopsis");
  const projTeam = document.getElementById("projTeam");
  const projLanguage = document.getElementById("projLanguage");
  const projPlatform = document.getElementById("projPlatform");
  const projTransNotes = document.getElementById("projTransNotes");
  const projScreenshots = document.getElementById("projScreenshots");
  const charsEditorList = document.getElementById("charsEditorList");
  const downloadsEditorList = document.getElementById("downloadsEditorList");
  const addCharBtn = document.getElementById("addCharBtn");
  const addDownloadBtn = document.getElementById("addDownloadBtn");

  function renderProjectsList() {
    const q = (panelProjectSearch.value || "").trim().toLowerCase();
    panelProjectsList.innerHTML = "";

    const combined = [
      ...cmsData.ongoing.map((p, i) => ({ project: p, category: "ongoing", index: i })),
      ...cmsData.completed.map((p, i) => ({ project: p, category: "completed", index: i }))
    ].filter((item) => !q || item.project.title.toLowerCase().includes(q));

    combined.forEach(({ project, category, index }) => {
      const row = document.createElement("div");
      row.className = "panel-project-row";

      const info = document.createElement("div");
      info.className = "panel-project-row-info";

      const thumb = document.createElement("img");
      thumb.src = project.cover;
      thumb.alt = project.title;
      thumb.referrerPolicy = "no-referrer";

      const textBox = document.createElement("div");
      const titleEl = document.createElement("strong");
      titleEl.textContent = project.title;
      const badgeEl = document.createElement("span");
      badgeEl.className = "detail-pill";
      badgeEl.textContent = category === "ongoing" ? "Em andamento" : "Concluído";
      textBox.appendChild(titleEl);
      textBox.appendChild(badgeEl);

      info.appendChild(thumb);
      info.appendChild(textBox);

      const actions = document.createElement("div");
      actions.className = "panel-row-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "comment-cancel-btn";
      editBtn.textContent = "Editar";
      editBtn.addEventListener("click", () => openEditor(category, index));

      const moveBtn = document.createElement("button");
      moveBtn.type = "button";
      moveBtn.className = "comment-cancel-btn";
      moveBtn.textContent = category === "ongoing" ? "Concluir" : "Mover p/ Andamento";
      moveBtn.addEventListener("click", async () => {
        const source = category === "ongoing" ? cmsData.ongoing : cmsData.completed;
        const dest = category === "ongoing" ? cmsData.completed : cmsData.ongoing;
        const [moved] = source.splice(index, 1);
        dest.unshift(moved);
        renderProjectsList();
        await persistAllChanges(projectsStatusMsg);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "comment-action-btn delete-btn";
      delBtn.textContent = "Excluir";
      delBtn.addEventListener("click", async () => {
        const list = category === "ongoing" ? cmsData.ongoing : cmsData.completed;
        list.splice(index, 1);
        renderProjectsList();
        await persistAllChanges(projectsStatusMsg);
      });

      actions.appendChild(editBtn);
      actions.appendChild(moveBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      panelProjectsList.appendChild(row);
    });
  }

  panelProjectSearch.addEventListener("input", renderProjectsList);

  function addCharacterEditorRow(char = {}) {
    const box = document.createElement("div");
    box.className = "panel-dynamic-item";
    box.innerHTML = `
      <div class="panel-grid-3">
        <input type="text" class="comment-input char-name" placeholder="Nome" value="${escapeAttr(char.name || "")}" required />
        <input type="text" class="comment-input char-role" placeholder="Papel (ex: Protagonista)" value="${escapeAttr(char.role || "")}" />
        <input type="url" class="comment-input char-image" placeholder="URL da imagem" value="${escapeAttr(char.image || "")}" />
      </div>
      <textarea class="comment-textarea char-traits" rows="2" placeholder="Características (1 por linha)">${escapeHtml((char.traits || []).join("\n"))}</textarea>
      <textarea class="comment-textarea char-desc" rows="2" placeholder="Descrição">${escapeHtml(char.description || "")}</textarea>
      <button type="button" class="comment-action-btn delete-btn remove-dyn-btn">Remover personagem</button>
    `;
    box.querySelector(".remove-dyn-btn").addEventListener("click", () => box.remove());
    charsEditorList.appendChild(box);
  }

  function addDownloadEditorRow(dl = {}) {
    const box = document.createElement("div");
    box.className = "panel-dynamic-item";
    box.innerHTML = `
      <div class="panel-grid-3">
        <input type="text" class="comment-input dl-label" placeholder="Rótulo (ex: Patch PT-BR)" value="${escapeAttr(dl.label || "")}" required />
        <input type="text" class="comment-input dl-version" placeholder="Versão (ex: v1.0)" value="${escapeAttr(dl.version || "")}" />
        <input type="text" class="comment-input dl-url" placeholder="URL do download" value="${escapeAttr(dl.url || "")}" required />
      </div>
      <button type="button" class="comment-action-btn delete-btn remove-dyn-btn">Remover download</button>
    `;
    box.querySelector(".remove-dyn-btn").addEventListener("click", () => box.remove());
    downloadsEditorList.appendChild(box);
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function escapeHtml(str) {
    return String(str).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function openEditor(category, index) {
    editingTarget = index === null ? null : { category, index };
    const p =
      editingTarget !== null
        ? (category === "ongoing" ? cmsData.ongoing : cmsData.completed)[index]
        : {};

    editorHeading.textContent = editingTarget ? `Editando: ${p.title}` : "Novo Projeto";
    projCategory.value = category || "completed";
    projTitle.value = p.title || "";
    projSlug.value = p.slug || "";
    projReleaseDate.value = p.releaseDate || "";
    projProgress.value = p.progress || "";
    projProgressApi.value = p.progressApi || "";
    projStageTextos.value = p.stages && p.stages.textos !== undefined ? p.stages.textos : "";
    projStageGraficos.value = p.stages && p.stages.graficos !== undefined ? p.stages.graficos : "";
    projStageRevisao.value = p.stages && p.stages.revisao !== undefined ? p.stages.revisao : "";
    projCover.value = p.cover || "";
    projBanner.value = p.banner || "";
    projBannerPosition.value = p.bannerPosition || "50% 50%";
    if (bannerFocusPreviewText) {
      bannerFocusPreviewText.textContent = `Posição: ${projBannerPosition.value}`;
    }
    projDeveloper.value = p.developer || "";
    projDuration.value = p.duration || "";
    projOriginalRelease.value = p.originalRelease || "";
    projVndbUrl.value = p.vndbUrl || "";
    projSynopsis.value = p.synopsis || p.description || "";
    projTeam.value = (p.translationInfo && p.translationInfo.team) || "";
    projLanguage.value = (p.translationInfo && p.translationInfo.language) || "";
    projPlatform.value = (p.translationInfo && p.translationInfo.platform) || "";
    projTransNotes.value = (p.translationInfo && p.translationInfo.notes) || "";
    projScreenshots.value = (p.screenshots || []).join("\n");

    charsEditorList.innerHTML = "";
    (p.characters || []).forEach((c) => addCharacterEditorRow(c));

    downloadsEditorList.innerHTML = "";
    (p.downloads || []).forEach((d) => addDownloadEditorRow(d));

    projectEditorForm.classList.remove("hidden");
    projectEditorForm.scrollIntoView({ behavior: "smooth" });
  }

  newProjectBtn.addEventListener("click", () => openEditor("completed", null));
  cancelEditBtn.addEventListener("click", () => projectEditorForm.classList.add("hidden"));
  addCharBtn.addEventListener("click", () => addCharacterEditorRow());
  addDownloadBtn.addEventListener("click", () => addDownloadEditorRow());

  if (openBannerFocusBtn) {
    openBannerFocusBtn.addEventListener("click", () => {
      const imgUrl = (projBanner.value || "").trim() || (cmsData.config && cmsData.config.defaultBanner) || "";
      if (!imgUrl) {
        alert("Informe a URL do banner primeiro.");
        return;
      }

      const [initX = "50%", initY = "50%"] = (projBannerPosition.value || "50% 50%").split(/\s+/);
      let posX = parseFloat(initX) || 50;
      let posY = parseFloat(initY) || 50;

      const overlay = document.createElement("div");
      overlay.className = "lightbox-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");

      const modal = document.createElement("div");
      modal.className = "banner-focus-modal";
      modal.innerHTML = `
        <div class="panel-editor-header">
          <strong>Selecionar área visível do banner</strong>
          <button type="button" class="comment-cancel-btn" id="closeFocusModalBtn">Fechar</button>
        </div>
        <p class="comments-rules-note" style="margin-bottom: 10px;">
          Clique ou arraste sobre a imagem abaixo (ou use os controles) para escolher qual parte aparece no topo.
        </p>
        <div class="banner-focus-preview-frame" id="focusPreviewFrame">
          <img src="${escapeAttr(imgUrl)}" alt="Prévia do banner" referrerpolicy="no-referrer" id="focusPreviewImg" />
          <span class="banner-focus-crosshair" id="focusCrosshair"></span>
        </div>
        <div class="panel-grid-2" style="margin-top: 12px;">
          <label class="panel-label">
            Horizontal (<span id="focusXVal">${Math.round(posX)}%</span>)
            <input type="range" id="focusRangeX" min="0" max="100" value="${Math.round(posX)}" />
          </label>
          <label class="panel-label">
            Vertical (<span id="focusYVal">${Math.round(posY)}%</span>)
            <input type="range" id="focusRangeY" min="0" max="100" value="${Math.round(posY)}" />
          </label>
        </div>
        <div class="panel-actions-row" style="margin-top: 14px; justify-content: flex-end;">
          <button type="button" class="comment-cancel-btn" id="focusResetBtn">Centralizar (50% 50%)</button>
          <button type="button" class="comment-submit-btn" id="focusApplyBtn">Aplicar posição</button>
        </div>
      `;

      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      const frame = modal.querySelector("#focusPreviewFrame");
      const previewImg = modal.querySelector("#focusPreviewImg");
      const crosshair = modal.querySelector("#focusCrosshair");
      const rangeX = modal.querySelector("#focusRangeX");
      const rangeY = modal.querySelector("#focusRangeY");
      const xVal = modal.querySelector("#focusXVal");
      const yVal = modal.querySelector("#focusYVal");

      function syncFocusUI() {
        posX = Math.max(0, Math.min(100, Math.round(posX)));
        posY = Math.max(0, Math.min(100, Math.round(posY)));
        previewImg.style.objectPosition = `${posX}% ${posY}%`;
        crosshair.style.left = `${posX}%`;
        crosshair.style.top = `${posY}%`;
        rangeX.value = String(posX);
        rangeY.value = String(posY);
        xVal.textContent = `${posX}%`;
        yVal.textContent = `${posY}%`;
      }

      function updateFromPointer(clientX, clientY) {
        const rect = frame.getBoundingClientRect();
        posX = ((clientX - rect.left) / rect.width) * 100;
        posY = ((clientY - rect.top) / rect.height) * 100;
        syncFocusUI();
      }

      let dragging = false;
      frame.addEventListener("pointerdown", (e) => {
        dragging = true;
        frame.setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      });
      frame.addEventListener("pointermove", (e) => {
        if (dragging) updateFromPointer(e.clientX, e.clientY);
      });
      frame.addEventListener("pointerup", () => {
        dragging = false;
      });

      rangeX.addEventListener("input", () => {
        posX = Number(rangeX.value);
        syncFocusUI();
      });
      rangeY.addEventListener("input", () => {
        posY = Number(rangeY.value);
        syncFocusUI();
      });

      modal.querySelector("#focusResetBtn").addEventListener("click", () => {
        posX = 50;
        posY = 50;
        syncFocusUI();
      });

      modal.querySelector("#focusApplyBtn").addEventListener("click", () => {
        const finalPos = `${posX}% ${posY}%`;
        projBannerPosition.value = finalPos;
        if (bannerFocusPreviewText) {
          bannerFocusPreviewText.textContent = `Posição: ${finalPos}`;
        }
        overlay.remove();
      });

      modal.querySelector("#closeFocusModalBtn").addEventListener("click", () => overlay.remove());
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) overlay.remove();
      });

      syncFocusUI();
    });
  }

  function cleanVndbText(raw) {
    if (!raw) return "";
    return raw
      .replace(/\[url=[^\]]+\]([\s\S]*?)\[\/url\]/gi, "$1")
      .replace(/\[\/?(?:b|i|u|s|spoiler|quote|code|raw)\]/gi, "")
      .replace(/\[From .*?\]/gi, "")
      .trim();
  }

  function formatVndbDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  async function translateEnToPt(text) {
    if (!text || !text.trim()) return { text: "", translated: true };
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const joined = data[0].map((chunk) => (chunk && chunk[0]) || "").join("");
          if (joined.trim()) return { text: joined.trim(), translated: true };
        }
      }
    } catch {
      // Fallback para MyMemory
    }

    try {
      const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=en|pt-BR`;
      const res = await fetch(mmUrl);
      if (res.ok) {
        const data = await res.json();
        if (data && data.responseData && data.responseData.translatedText) {
          return { text: data.responseData.translatedText, translated: true };
        }
      }
    } catch {
      // Mantém texto original em inglês se ambos falharem
    }
    return { text, translated: false };
  }

  if (vndbImportBtn) {
    vndbImportBtn.addEventListener("click", async () => {
      const q = (vndbSearchInput.value || "").trim();
      vndbImportMsg.classList.remove("hidden");
      if (!q) {
        vndbImportMsg.style.color = "#e11d48";
        vndbImportMsg.textContent = "Digite o ID (ex: v2) ou o nome da VN.";
        return;
      }

      vndbImportBtn.disabled = true;
      vndbImportMsg.style.color = "#64748b";
      vndbImportMsg.textContent = "Buscando no VNDB...";

      try {
        const filter = /^v\d+$/i.test(q) ? ["id", "=", q.toLowerCase()] : ["search", "=", q];
        const vnRes = await fetch("https://api.vndb.org/kana/vn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filters: filter,
            fields:
              "id, title, released, length_minutes, description, developers.name, image.url, screenshots.url, screenshots.sexual, screenshots.violence",
            results: 1
          })
        });
        if (!vnRes.ok) throw new Error(`HTTP ${vnRes.status}`);
        const vnJson = await vnRes.json();
        const vn = vnJson.results && vnJson.results[0];
        if (!vn) {
          vndbImportMsg.style.color = "#e11d48";
          vndbImportMsg.textContent = "Nenhuma VN encontrada no VNDB.";
          vndbImportBtn.disabled = false;
          return;
        }

        const chRes = await fetch("https://api.vndb.org/kana/character", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filters: ["vn", "=", ["id", "=", vn.id]],
            fields: "id, name, description, image.url, image.sexual, age",
            results: 12
          })
        });
        const chJson = chRes.ok ? await chRes.json() : { results: [] };

        projTitle.value = vn.title || "";
        if (!projSlug.value.trim() && vn.title) {
          projSlug.value = vn.title
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        }
        if (vn.released) projOriginalRelease.value = formatVndbDate(vn.released);
        if (vn.developers && vn.developers.length > 0) {
          projDeveloper.value = vn.developers.map((d) => d.name).join(" / ");
        }
        if (vn.length_minutes) {
          projDuration.value = `~${Math.max(1, Math.round(vn.length_minutes / 60))} horas`;
        }
        projVndbUrl.value = `https://vndb.org/${vn.id}`;
        if (vn.image && vn.image.url) projCover.value = vn.image.url;

        const sfwShots = (vn.screenshots || [])
          .filter((s) => s.url && (s.sexual ?? 0) <= 0.5 && (s.violence ?? 0) <= 0.5)
          .slice(0, 6)
          .map((s) => s.url);
        if (sfwShots.length > 0) {
          if (!projBanner.value.trim()) projBanner.value = sfwShots[0];
          projScreenshots.value = sfwShots.join("\n");
        }

        const shouldTranslate = vndbAutoTranslate && vndbAutoTranslate.checked;
        const rawSynopsis = cleanVndbText(vn.description);

        const sfwChars = (chJson.results || []).filter(
          (c) => c.image && c.image.url && (c.image.sexual ?? 0) <= 0.5
        );

        let translatedOk = false;
        if (shouldTranslate) {
          vndbImportMsg.textContent = "Traduzindo sinopse e personagens para PT-BR...";
          const [synRes, ...descResults] = await Promise.all([
            translateEnToPt(rawSynopsis),
            ...sfwChars.map((c) => translateEnToPt(cleanVndbText(c.description)))
          ]);
          translatedOk = synRes.translated || descResults.some((r) => r.translated);
          if (synRes.text) projSynopsis.value = synRes.text;
          if (sfwChars.length > 0) {
            charsEditorList.innerHTML = "";
            sfwChars.forEach((c, idx) => {
              const traits = [];
              if (c.age) traits.push(`Idade: ${c.age} anos`);
              addCharacterEditorRow({
                name: c.name,
                image: c.image.url,
                traits,
                description: (descResults[idx] && descResults[idx].text) || cleanVndbText(c.description)
              });
            });
          }
        } else {
          if (rawSynopsis) projSynopsis.value = rawSynopsis;
          if (sfwChars.length > 0) {
            charsEditorList.innerHTML = "";
            sfwChars.forEach((c) => {
              const traits = [];
              if (c.age) traits.push(`Idade: ${c.age} anos`);
              addCharacterEditorRow({
                name: c.name,
                image: c.image.url,
                traits,
                description: cleanVndbText(c.description)
              });
            });
          }
        }

        vndbImportMsg.style.color = shouldTranslate && !translatedOk ? "#b45309" : "#059669";
        vndbImportMsg.textContent =
          shouldTranslate && !translatedOk
            ? `Importado de ${vn.id} (${sfwChars.length} personagens), mas o navegador bloqueou o tradutor automático (verifique AdBlock/extensões).`
            : `✓ Importado de ${vn.id} (${sfwChars.length} personagens${
                shouldTranslate ? " traduzidos" : ""
              }). Revise e salve!`;
      } catch (err) {
        vndbImportMsg.style.color = "#e11d48";
        vndbImportMsg.textContent = `✗ Erro ao consultar VNDB: ${err.message}`;
      } finally {
        vndbImportBtn.disabled = false;
      }
    });
  }

  projectEditorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const targetCategory = projCategory.value;

    const projectObj = {
      title: projTitle.value.trim(),
      releaseDate: projReleaseDate.value.trim(),
      progress: projProgress.value.trim() || undefined,
      cover: projCover.value.trim()
    };

    if (projSlug.value.trim()) projectObj.slug = projSlug.value.trim();
    if (projProgressApi.value.trim()) projectObj.progressApi = projProgressApi.value.trim();
    if (projBanner.value.trim()) projectObj.banner = projBanner.value.trim();
    if (projBannerPosition && projBannerPosition.value.trim() && projBannerPosition.value.trim() !== "50% 50%") {
      projectObj.bannerPosition = projBannerPosition.value.trim();
    }
    if (projDeveloper.value.trim()) projectObj.developer = projDeveloper.value.trim();
    if (projDuration.value.trim()) projectObj.duration = projDuration.value.trim();
    if (projOriginalRelease.value.trim()) {
      projectObj.originalRelease = projOriginalRelease.value.trim();
    }
    if (projVndbUrl.value.trim()) projectObj.vndbUrl = projVndbUrl.value.trim();
    if (projSynopsis.value.trim()) projectObj.synopsis = projSynopsis.value.trim();

    if (
      projStageTextos.value !== "" ||
      projStageGraficos.value !== "" ||
      projStageRevisao.value !== ""
    ) {
      projectObj.stages = {
        textos: Number(projStageTextos.value || 0),
        graficos: Number(projStageGraficos.value || 0),
        revisao: Number(projStageRevisao.value || 0)
      };
    }

    if (
      projTeam.value.trim() ||
      projLanguage.value.trim() ||
      projPlatform.value.trim() ||
      projTransNotes.value.trim()
    ) {
      projectObj.translationInfo = {
        team: projTeam.value.trim() || undefined,
        language: projLanguage.value.trim() || undefined,
        platform: projPlatform.value.trim() || undefined,
        notes: projTransNotes.value.trim() || undefined
      };
    }

    const shots = projScreenshots.value
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (shots.length > 0) projectObj.screenshots = shots;

    const chars = Array.from(charsEditorList.querySelectorAll(".panel-dynamic-item")).map((box) => {
      const traits = box
        .querySelector(".char-traits")
        .value.split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        name: box.querySelector(".char-name").value.trim(),
        role: box.querySelector(".char-role").value.trim() || undefined,
        image: box.querySelector(".char-image").value.trim() || undefined,
        traits: traits.length > 0 ? traits : undefined,
        description: box.querySelector(".char-desc").value.trim() || undefined
      };
    });
    if (chars.length > 0) projectObj.characters = chars;

    const dls = Array.from(downloadsEditorList.querySelectorAll(".panel-dynamic-item")).map((box) => ({
      label: box.querySelector(".dl-label").value.trim(),
      version: box.querySelector(".dl-version").value.trim() || undefined,
      url: box.querySelector(".dl-url").value.trim()
    }));
    if (dls.length > 0) projectObj.downloads = dls;

    if (editingTarget) {
      const oldList = editingTarget.category === "ongoing" ? cmsData.ongoing : cmsData.completed;
      if (editingTarget.category === targetCategory) {
        oldList[editingTarget.index] = projectObj;
      } else {
        oldList.splice(editingTarget.index, 1);
        const newList = targetCategory === "ongoing" ? cmsData.ongoing : cmsData.completed;
        newList.unshift(projectObj);
      }
    } else {
      const destList = targetCategory === "ongoing" ? cmsData.ongoing : cmsData.completed;
      destList.unshift(projectObj);
    }

    projectEditorForm.classList.add("hidden");
    renderProjectsList();
    await persistAllChanges(projectsStatusMsg);
  });

  // TAB 3: Exportar / Publicar no GitHub / Restaurar
  const GH_TOKEN_KEY = "vn_github_pat_local";
  const GH_REPO = "yomiorivn/yomiorivn.github.io";
  const ghTokenInput = document.getElementById("ghTokenInput");
  const publishGithubBtn = document.getElementById("publishGithubBtn");
  const githubPublishMsg = document.getElementById("githubPublishMsg");
  const exportDataJsBtn = document.getElementById("exportDataJsBtn");
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const resetDefaultsBtn = document.getElementById("resetDefaultsBtn");
  const devNoticeMsg = document.getElementById("devNoticeMsg");

  if (ghTokenInput) {
    ghTokenInput.value = localStorage.getItem(GH_TOKEN_KEY) || "";
  }

  function buildDataJsContent() {
    return `// Gerado pelo Painel Dev\nconst DEFAULT_SITE_CONFIG = ${JSON.stringify(
      cmsData.config,
      null,
      2
    )};\n\nconst DEFAULT_BANNER = DEFAULT_SITE_CONFIG.defaultBanner;\n\nconst COMPLETED_PROJECTS = ${JSON.stringify(
      cmsData.completed,
      null,
      2
    )};\n\nconst ONGOING_PROJECTS = ${JSON.stringify(cmsData.ongoing, null, 2)};\n`;
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  if (publishGithubBtn) {
    publishGithubBtn.addEventListener("click", async () => {
      const token = (ghTokenInput.value || "").trim();
      githubPublishMsg.classList.remove("hidden");
      if (!token) {
        githubPublishMsg.style.color = "#e11d48";
        githubPublishMsg.textContent = "Cole seu Personal Access Token do GitHub primeiro.";
        return;
      }

      localStorage.setItem(GH_TOKEN_KEY, token);
      publishGithubBtn.disabled = true;
      githubPublishMsg.style.color = "#64748b";
      githubPublishMsg.textContent = "Enviando data.js para o GitHub...";

      try {
        const apiUrl = `https://api.github.com/repos/${GH_REPO}/contents/data.js`;
        const getRes = await fetch(`${apiUrl}?ref=main`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json"
          }
        });
        if (!getRes.ok) {
          throw new Error(`Falha ao ler data.js (HTTP ${getRes.status}). Verifique o token/permissão.`);
        }
        const fileMeta = await getRes.json();

        const putRes = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: "Atualizar data.js pelo Painel Dev",
            content: utf8ToBase64(buildDataJsContent()),
            sha: fileMeta.sha,
            branch: "main"
          })
        });

        if (!putRes.ok) {
          const errBody = await putRes.json().catch(() => ({}));
          throw new Error(errBody.message || `HTTP ${putRes.status}`);
        }

        githubPublishMsg.style.color = "#059669";
        githubPublishMsg.textContent = "✓ Publicado no GitHub! Aguarde ~30s para o site atualizar.";
      } catch (err) {
        githubPublishMsg.style.color = "#e11d48";
        githubPublishMsg.textContent = `✗ Erro: ${err.message}`;
      } finally {
        publishGithubBtn.disabled = false;
      }
    });
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  exportDataJsBtn.addEventListener("click", () => {
    downloadFile("data.js", buildDataJsContent(), "application/javascript;charset=utf-8");
  });

  exportJsonBtn.addEventListener("click", () => {
    downloadFile("backup-site-vn.json", JSON.stringify(cmsData, null, 2), "application/json");
  });

  resetDefaultsBtn.addEventListener("click", async () => {
    cmsData = window.VNSiteStore.reset();
    populateConfigForm();
    renderProjectsList();
    await persistAllChanges(devNoticeMsg);
  });

  // Inicializa se já estiver logado na sessão
  if (sessionStorage.getItem(DEV_TOKEN_KEY)) {
    setLoggedIn(true);
  }
})();
