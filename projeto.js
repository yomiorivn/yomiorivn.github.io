function slugify(title, index) {
  const base = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `projeto-${index + 1}`;
}

function createSectionCard(titleText) {
  const section = document.createElement("section");
  section.className = "detail-section-card";

  const header = document.createElement("div");
  header.className = "detail-section-header";

  const accent = document.createElement("span");
  accent.className = "title-accent";
  accent.setAttribute("aria-hidden", "true");

  const h2 = document.createElement("h2");
  h2.textContent = titleText;

  header.appendChild(accent);
  header.appendChild(h2);
  section.appendChild(header);

  return section;
}

const params = new URLSearchParams(window.location.search);
const targetSlug = params.get("projeto");

const cmsData = window.VNSiteStore
  ? window.VNSiteStore.load()
  : {
      config: typeof DEFAULT_SITE_CONFIG !== "undefined" ? DEFAULT_SITE_CONFIG : {},
      completed: typeof COMPLETED_PROJECTS !== "undefined" ? COMPLETED_PROJECTS : [],
      ongoing: typeof ONGOING_PROJECTS !== "undefined" ? ONGOING_PROJECTS : []
    };

if (window.VNSiteStore) {
  window.VNSiteStore.applyGlobalConfig(cmsData.config);
}

const allProjects = [
  ...cmsData.completed.map((p, i) => ({ ...p, category: "Tradução concluída", _idx: i })),
  ...cmsData.ongoing.map((p, i) => ({ ...p, category: "Projeto em andamento", _idx: i }))
];

const project = allProjects.find(
  (p) => (p.slug || slugify(p.title, p._idx)) === targetSlug
);

const detailContainer = document.getElementById("projectDetail");
const bannerImg = document.getElementById("projectBannerImg");
const bannerTitle = document.getElementById("projectBannerTitle");
const bannerSubtitle = document.getElementById("projectBannerSubtitle");
const backLink = document.querySelector(".back-link");

function renderProjectDetail(data) {
  if (window.VNSiteStore) {
    window.VNSiteStore.applyGlobalConfig(data.config);
  }

  const allProjects = [
    ...data.completed.map((p, i) => ({ ...p, category: "Tradução concluída", _idx: i })),
    ...data.ongoing.map((p, i) => ({ ...p, category: "Projeto em andamento", _idx: i }))
  ];

  const project = allProjects.find(
    (p) => (p.slug || slugify(p.title, p._idx)) === targetSlug
  );

  detailContainer.innerHTML = "";

  if (!project) {
    if (backLink) {
      backLink.href = "index.html#home";
      backLink.textContent = "← Voltar para a Home";
    }
    detailContainer.innerHTML = `
      <div class="about-card">
        <p>Projeto não encontrado. Volte para a página inicial para escolher outro título.</p>
      </div>
    `;
    return;
  }

  if (backLink) {
    if (project.category === "Projeto em andamento") {
      backLink.href = "index.html#em-andamento";
      backLink.textContent = "← Voltar para projetos em andamento";
    } else {
      backLink.href = "index.html#home";
      backLink.textContent = "← Voltar para traduções concluídas";
    }
  }

  document.title = `${project.title} - YomioriVN`;

  if (bannerImg) {
    const fallbackBanner =
      (data.config && data.config.defaultBanner) ||
      (typeof DEFAULT_BANNER !== "undefined" ? DEFAULT_BANNER : bannerImg.src);
    bannerImg.src = project.banner || fallbackBanner;
    bannerImg.style.objectPosition = project.bannerPosition || "center";
    bannerImg.alt = `Capa de ${project.title}`;
  }
  if (bannerTitle) {
    bannerTitle.textContent = project.title;
  }
  if (bannerSubtitle) {
    bannerSubtitle.textContent = project.category;
  }

  const layout = document.createElement("div");
  layout.className = "project-sections-stack";

  // 1. CAPA (Card principal com capa, título, status e data)
  const coverCard = document.createElement("article");
  coverCard.className = "project-detail-card";

  const img = document.createElement("img");
  img.className = "project-detail-cover";
  img.src = project.cover;
  img.alt = project.title;
  img.referrerPolicy = "no-referrer";

  const info = document.createElement("div");
  info.className = "project-detail-info";

  const title = document.createElement("h1");
  title.textContent = project.title;

  const meta = document.createElement("div");
  meta.className = "detail-meta";

  const catPill = document.createElement("span");
  catPill.className = "detail-pill";
  catPill.textContent = project.category;
  meta.appendChild(catPill);

  const isOngoing = project.category === "Projeto em andamento";
  const effectiveProgress = !isOngoing
    ? (project.progress && !/textos|gráficos|revisão/i.test(project.progress)
        ? project.progress
        : "100% traduzido")
    : project.progress;

  let progPillEl = null;
  if (effectiveProgress) {
    progPillEl = document.createElement("span");
    progPillEl.className = "detail-pill";
    progPillEl.textContent = `Progresso: ${effectiveProgress}`;
    meta.appendChild(progPillEl);
  }

  if (project.developer) {
    const devPill = document.createElement("span");
    devPill.className = "detail-pill";
    devPill.textContent = `Desenvolvedora: ${project.developer}`;
    meta.appendChild(devPill);
  }

  if (project.duration) {
    const durPill = document.createElement("span");
    durPill.className = "detail-pill";
    durPill.textContent = `Duração: ${project.duration}`;
    meta.appendChild(durPill);
  }

  const date = document.createElement("p");
  date.className = "project-date";
  date.textContent = project.releaseDate.startsWith("Previsão:")
    ? project.releaseDate
    : `Lançamento: ${project.releaseDate}`;

  info.appendChild(title);
  info.appendChild(meta);
  info.appendChild(date);

  if (project.originalRelease) {
    const origDate = document.createElement("p");
    origDate.className = "project-date";
    origDate.textContent = `Lançamento original: ${project.originalRelease}`;
    info.appendChild(origDate);
  }

  if (project.vndbUrl) {
    const vndbLink = document.createElement("a");
    vndbLink.className = "back-link";
    vndbLink.style.marginBottom = "0";
    vndbLink.href = project.vndbUrl;
    vndbLink.target = "_blank";
    vndbLink.rel = "noopener noreferrer";
    vndbLink.textContent = "Ver página no VNDB ↗";
    info.appendChild(vndbLink);
  }
  coverCard.appendChild(img);
  coverCard.appendChild(info);
  layout.appendChild(coverCard);

  // 2. SINOPSE
  const synopsisSection = createSectionCard("Sinopse");
  const synopsisText = document.createElement("p");
  synopsisText.className = "detail-description";
  synopsisText.textContent =
    project.synopsis ||
    project.description ||
    "Espaço reservado para a sinopse completa desta visual novel.";
  synopsisSection.appendChild(synopsisText);
  layout.appendChild(synopsisSection);

  // 3. PERSONAGENS
  const charsSection = createSectionCard("Personagens");
  if (project.characters && project.characters.length > 0) {
    const charsGrid = document.createElement("div");
    charsGrid.className = "characters-grid";

    project.characters.forEach((char) => {
      const charCard = document.createElement("div");
      charCard.className = "character-card";

      const charHeader = document.createElement("div");
      charHeader.className = "character-header";

      const charName = document.createElement("h3");
      charName.textContent = char.name;
      charHeader.appendChild(charName);

      if (char.role) {
        const charRole = document.createElement("span");
        charRole.className = "character-role";
        charRole.textContent = char.role;
        charHeader.appendChild(charRole);
      }

      const charContent = document.createElement("div");
      charContent.className = "character-content";

      if (char.image) {
        const charImg = document.createElement("img");
        charImg.className = "character-avatar-img";
        charImg.src = char.image;
        charImg.alt = char.name;
        charImg.referrerPolicy = "no-referrer";
        charContent.appendChild(charImg);
      } else {
        const charBadge = document.createElement("div");
        charBadge.className = "character-avatar-fallback";
        charBadge.textContent = char.name.slice(0, 2).toUpperCase();
        charContent.appendChild(charBadge);
      }

      const charInfo = document.createElement("div");
      charInfo.className = "character-info";

      if (char.traits && char.traits.length > 0) {
        const traitsList = document.createElement("ul");
        traitsList.className = "character-traits";
        char.traits.forEach((trait) => {
          const li = document.createElement("li");
          li.textContent = trait;
          traitsList.appendChild(li);
        });
        charInfo.appendChild(traitsList);
      }

      if (char.description) {
        const charDesc = document.createElement("p");
        charDesc.textContent = char.description;
        charInfo.appendChild(charDesc);
      }

      charContent.appendChild(charInfo);
      charCard.appendChild(charHeader);
      charCard.appendChild(charContent);
      charsGrid.appendChild(charCard);
    });

    charsSection.appendChild(charsGrid);
  } else {
    const emptyChars = document.createElement("p");
    emptyChars.className = "detail-description";
    emptyChars.textContent = "Lista de personagens ainda não adicionada para este projeto.";
    charsSection.appendChild(emptyChars);
  }
  layout.appendChild(charsSection);

  // 4. SOBRE A TRADUÇÃO
  const transSection = createSectionCard("Sobre a tradução");
  const transInfo = project.translationInfo || {};

  const infoGrid = document.createElement("div");
  infoGrid.className = "translation-meta-grid";

  const metaEntries = [
    { label: "Equipe", value: transInfo.team || "YomioriVN" },
    { label: "Idioma", value: transInfo.language || "Português (BR)" },
    { label: "Plataforma", value: transInfo.platform || "PC" }
  ];

  metaEntries.forEach((entry) => {
    const box = document.createElement("div");
    box.className = "translation-meta-item";
    const lbl = document.createElement("span");
    lbl.className = "translation-meta-label";
    lbl.textContent = entry.label;
    const val = document.createElement("strong");
    val.className = "translation-meta-value";
    val.textContent = entry.value;
    box.appendChild(lbl);
    box.appendChild(val);
    infoGrid.appendChild(box);
  });

  transSection.appendChild(infoGrid);

  const notesP = document.createElement("p");
  notesP.className = "detail-description";
  notesP.textContent =
    transInfo.notes ||
    "Espaço reservado para informações sobre a equipe, revisão, gráficos e detalhes técnicos da tradução.";
  transSection.appendChild(notesP);

  if (project.category === "Projeto em andamento" && project.stages) {
    const stagesBox = document.createElement("div");
    stagesBox.className = "stages-detail";
    const renderStages = (etapas) => {
      const items = [
        { label: "Textos", value: Number(etapas.textos ?? 0) },
        { label: "Gráficos", value: Number(etapas.graficos ?? 0) },
        { label: "Revisão", value: Number(etapas.revisao ?? 0) }
      ];
      stagesBox.innerHTML = items
        .map(
          (item) => `
          <div class="stage-row">
            <div class="stage-label-row">
              <span>${item.label}</span>
              <span>${item.value}%</span>
            </div>
            <div class="stage-bar-track">
              <div class="stage-bar-fill" style="width: ${Math.max(0, Math.min(100, item.value))}%"></div>
            </div>
          </div>`
        )
        .join("");
    };
    renderStages(project.stages);
    transSection.appendChild(stagesBox);

    if (project.progressApi) {
      fetch(project.progressApi, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.etapas) {
            renderStages(data.etapas);
            if (progPillEl) {
              const t = Number(data.etapas.textos ?? 0);
              const g = Number(data.etapas.graficos ?? 0);
              const r = Number(data.etapas.revisao ?? 0);
              progPillEl.textContent = `Progresso: Textos ${t}% | Gráficos ${g}% | Revisão ${r}%`;
            }
          }
        })
        .catch(() => {});
    }
  }
  layout.appendChild(transSection);

  // 4.5 SCREENSHOTS
  if (project.screenshots && project.screenshots.length > 0) {
    const shotsSection = createSectionCard("Screenshots");
    const shotsGrid = document.createElement("div");
    shotsGrid.className = "screenshots-grid";

    project.screenshots.forEach((src, idx) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "screenshot-thumb-btn";
      thumbBtn.setAttribute("aria-label", `Ampliar screenshot ${idx + 1} de ${project.title}`);

      const shotImg = document.createElement("img");
      shotImg.className = "screenshot-thumb";
      shotImg.src = src;
      shotImg.alt = `${project.title} - Screenshot ${idx + 1}`;
      shotImg.loading = "lazy";
      shotImg.referrerPolicy = "no-referrer";

      thumbBtn.appendChild(shotImg);
      thumbBtn.addEventListener("click", () => openLightbox(src, shotImg.alt));
      shotsGrid.appendChild(thumbBtn);
    });

    shotsSection.appendChild(shotsGrid);
    layout.appendChild(shotsSection);
  }

  // 5. DOWNLOAD
  const downloadSection = createSectionCard("Download");
  downloadSection.classList.add("download-section-highlight");
  downloadSection.id = "instalacao";
  if (project.downloads && project.downloads.length > 0) {
    const btnGroup = document.createElement("div");
    btnGroup.className = "download-buttons";

    project.downloads.forEach((dl, idx) => {
      const a = document.createElement("a");
      a.className = idx === 0 ? "download-btn" : "download-btn secondary";
      a.href = dl.url;
      a.textContent = dl.version ? `${dl.label} (${dl.version})` : dl.label;
      btnGroup.appendChild(a);
    });

    downloadSection.appendChild(btnGroup);
  } else {
    const noDl = document.createElement("p");
    noDl.className = "detail-description";
    noDl.textContent =
      project.category === "Projeto em andamento"
        ? "O patch de tradução ainda está em desenvolvimento e será disponibilizado aqui após a conclusão."
        : "Links de download e instruções de instalação do patch serão adicionados aqui.";
    downloadSection.appendChild(noDl);
  }
  layout.appendChild(downloadSection);

  detailContainer.appendChild(layout);
}

renderProjectDetail(cmsData);

if (window.renderCommentsSection) {
  window.renderCommentsSection("commentsMount", `projeto:${targetSlug || "geral"}`);
}

if (window.VNSiteStore && window.VNSiteStore.loadRemote) {
  window.VNSiteStore.loadRemote().then((remoteData) => {
    renderProjectDetail(remoteData);
  });
}

function openLightbox(src, alt) {
  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");

  const img = document.createElement("img");
  img.className = "lightbox-img";
  img.src = src;
  img.alt = alt;
  img.referrerPolicy = "no-referrer";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "lightbox-close";
  closeBtn.setAttribute("aria-label", "Fechar imagem");
  closeBtn.textContent = "✕";

  function close() {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener("keydown", onKey);

  overlay.appendChild(closeBtn);
  overlay.appendChild(img);
  document.body.appendChild(overlay);
}
