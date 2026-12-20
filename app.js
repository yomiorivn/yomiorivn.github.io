const COLUMNS = 4;
const ROWS = 4;
const ITEMS_PER_PAGE = COLUMNS * ROWS; // 16 projetos por página

let cmsData = window.VNSiteStore
  ? window.VNSiteStore.load()
  : {
      config: typeof DEFAULT_SITE_CONFIG !== "undefined" ? DEFAULT_SITE_CONFIG : {},
      completed: typeof COMPLETED_PROJECTS !== "undefined" ? COMPLETED_PROJECTS : [],
      ongoing: typeof ONGOING_PROJECTS !== "undefined" ? ONGOING_PROJECTS : []
    };

let completedProjectsList = cmsData.completed;
let ongoingProjectsList = cmsData.ongoing;

let currentPage = 1;
let searchQuery = "";

const completedGrid = document.getElementById("completedGrid");
const completedPagination = document.getElementById("completedPagination");
const completedCount = document.getElementById("completedCount");
const searchInput = document.getElementById("searchInput");
const ongoingGrid = document.getElementById("ongoingGrid");
const ongoingCount = document.getElementById("ongoingCount");
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");

function getProjectSlug(project, index) {
  if (project.slug) return project.slug;
  const base = project.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `projeto-${index + 1}`;
}

function createProjectCard(project, index, isOngoing = false) {
  const card = document.createElement("article");
  card.className = "project-card";

  const projectUrl = project.url || `projeto.html?projeto=${encodeURIComponent(getProjectSlug(project, index))}`;

  const coverLink = document.createElement("a");
  coverLink.className = "project-cover-link";
  coverLink.href = projectUrl;

  const coverWrapper = document.createElement("div");
  coverWrapper.className = "project-cover-wrapper";

  const img = document.createElement("img");
  img.className = "project-cover";
  img.src = project.cover;
  img.alt = project.title;
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  coverWrapper.appendChild(img);

  const effectiveProgress = !isOngoing
    ? (project.progress && !/textos|gráficos|revisão/i.test(project.progress)
        ? project.progress
        : "100% traduzido")
    : project.progress;

  let statusBadgeEl = null;
  let overlayEl = null;

  if (effectiveProgress) {
    const percentMatch = effectiveProgress.match(/\d+%/);
    if (percentMatch) {
      statusBadgeEl = document.createElement("span");
      statusBadgeEl.className = "status-badge";
      statusBadgeEl.textContent = percentMatch[0];
      coverWrapper.appendChild(statusBadgeEl);
    }

    overlayEl = document.createElement("div");
    overlayEl.className = "project-overlay";
    overlayEl.textContent = `Progresso: ${effectiveProgress}`;
    coverWrapper.appendChild(overlayEl);
  }

  coverLink.appendChild(coverWrapper);

  const title = document.createElement("h2");
  title.className = "project-title";

  const titleLink = document.createElement("a");
  titleLink.className = "project-title-link";
  titleLink.href = projectUrl;
  titleLink.textContent = project.title;
  title.appendChild(titleLink);

  const date = document.createElement("p");
  date.className = "project-date";
  date.textContent = project.releaseDate.startsWith("Previsão:")
    ? project.releaseDate
    : `Lançamento: ${project.releaseDate}`;

  card.appendChild(coverLink);
  card.appendChild(title);
  card.appendChild(date);

  if (isOngoing && project.stages) {
    const stagesBox = document.createElement("div");
    stagesBox.className = "stages-mini";
    stagesBox.innerHTML = buildStagesHtml(project.stages);
    card.appendChild(stagesBox);

    if (project.progressApi) {
      fetch(project.progressApi, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.etapas) {
            stagesBox.innerHTML = buildStagesHtml(data.etapas);
            const t = Number(data.etapas.textos ?? 0);
            const g = Number(data.etapas.graficos ?? 0);
            const r = Number(data.etapas.revisao ?? 0);
            if (overlayEl) {
              overlayEl.textContent = `Progresso: Textos ${t}% | Gráficos ${g}% | Revisão ${r}%`;
            }
            if (statusBadgeEl && data.progresso_geral !== undefined) {
              statusBadgeEl.textContent = `${data.progresso_geral}%`;
            }
          }
        })
        .catch(() => {
          // Mantém os valores de fallback caso seja aberto via file://
        });
    }
  }

  return card;
}

function buildStagesHtml(etapas) {
  const items = [
    { label: "Textos", value: Number(etapas.textos ?? 0) },
    { label: "Gráficos", value: Number(etapas.graficos ?? 0) },
    { label: "Revisão", value: Number(etapas.revisao ?? 0) }
  ];
  return items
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
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function renderCompletedProjects(page = 1) {
  const query = normalizeText(searchQuery.trim());
  const filtered = query
    ? completedProjectsList.filter((p) => normalizeText(p.title).includes(query))
    : completedProjectsList;

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  currentPage = Math.max(1, Math.min(page, totalPages || 1));

  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const pageItems = filtered.slice(start, end);

  completedGrid.innerHTML = "";
  if (pageItems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "search-empty";
    empty.textContent = searchQuery.trim()
      ? `Nenhum projeto encontrado para "${searchQuery.trim()}".`
      : "Nenhum projeto concluído cadastrado ainda.";
    completedGrid.appendChild(empty);
  } else {
    pageItems.forEach((project, idx) => {
      const originalIndex = completedProjectsList.indexOf(project);
      completedGrid.appendChild(
        createProjectCard(project, originalIndex >= 0 ? originalIndex : start + idx)
      );
    });
  }

  if (completedCount) {
    completedCount.textContent =
      filtered.length === 1 ? "1 projeto" : `${filtered.length} projetos`;
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  completedPagination.innerHTML = "";

  // Só mostra 1, 2, 3... se passar do limite (20 itens)
  if (totalPages <= 1) {
    completedPagination.classList.add("hidden");
    return;
  }

  completedPagination.classList.remove("hidden");

  for (let i = 1; i <= totalPages; i += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `page-btn${i === currentPage ? " active" : ""}`;
    btn.textContent = String(i);
    btn.setAttribute("aria-label", `Página ${i}`);
    if (i === currentPage) {
      btn.setAttribute("aria-current", "page");
    }

    btn.addEventListener("click", () => {
      renderCompletedProjects(i);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    completedPagination.appendChild(btn);
  }
}

function renderOngoingProjects() {
  ongoingGrid.innerHTML = "";
  if (ongoingProjectsList.length === 0) {
    const empty = document.createElement("p");
    empty.className = "search-empty";
    empty.textContent = "Nenhum projeto em andamento no momento.";
    ongoingGrid.appendChild(empty);
  } else {
    ongoingProjectsList.forEach((project, idx) => {
      ongoingGrid.appendChild(createProjectCard(project, idx, true));
    });
  }

  if (ongoingCount) {
    ongoingCount.textContent =
      ongoingProjectsList.length === 1
        ? "1 projeto"
        : `${ongoingProjectsList.length} projetos`;
  }
}

function switchPage(pageId) {
  pages.forEach((section) => {
    section.classList.toggle("active", section.id === `page-${pageId}`);
  });

  navItems.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    switchPage(btn.dataset.page);
  });
});

window.addEventListener("hashchange", () => {
  const hash = window.location.hash.replace("#", "");
  if (hash && ["home", "em-andamento", "sobre"].includes(hash)) {
    switchPage(hash);
  }
});

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCompletedProjects(1);
  });
}

const initialHash = window.location.hash.replace("#", "");
const activePage = initialHash && ["home", "em-andamento", "sobre"].includes(initialHash)
  ? initialHash
  : "home";

if (window.VNSiteStore) {
  window.VNSiteStore.applyGlobalConfig(cmsData.config);
}

switchPage(activePage);
renderCompletedProjects(1);
renderOngoingProjects();

if (window.VNSiteStore && window.VNSiteStore.loadRemote) {
  window.VNSiteStore.loadRemote().then((remoteData) => {
    cmsData = remoteData;
    completedProjectsList = remoteData.completed;
    ongoingProjectsList = remoteData.ongoing;
    window.VNSiteStore.applyGlobalConfig(remoteData.config);
    renderCompletedProjects(currentPage);
    renderOngoingProjects();
  });
}
