(function () {
  const MAX_CHARS = 500;
  const DELETE_WINDOW_MS = 5 * 60 * 1000; // 5 minutos para o autor poder apagar
  const AUTHOR_STORAGE_KEY = "vn_comments_author_name";
  const USER_TOKEN_KEY = "vn_comments_user_token";
  const LIKED_CACHE_KEY = "vn_comments_liked_ids";

  function getUserToken() {
    let token = localStorage.getItem(USER_TOKEN_KEY);
    if (!token) {
      token = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(USER_TOKEN_KEY, token);
    }
    return token;
  }

  function getSiteConfig() {
    return window.VNSiteStore ? window.VNSiteStore.load().config : {};
  }

  function getSupabaseConfig() {
    const cfg = getSiteConfig();
    if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
      return {
        url: cfg.supabaseUrl.trim().replace(/\/$/, ""),
        key: cfg.supabaseAnonKey.trim()
      };
    }
    return null;
  }

  function isGloballyLocked() {
    return Boolean(getSiteConfig().commentsLocked);
  }

  function getLikedIds() {
    try {
      const raw = localStorage.getItem(LIKED_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function setLikedId(id, liked) {
    const map = getLikedIds();
    if (liked) map[id] = true;
    else delete map[id];
    localStorage.setItem(LIKED_CACHE_KEY, JSON.stringify(map));
  }

  function getDeletePermission(comment, isReply) {
    if (isGloballyLocked()) {
      return { allowed: false, reason: "Comentários travados pela administração" };
    }

    const myToken = getUserToken();
    if (!comment.authorToken || comment.authorToken !== myToken) {
      return { allowed: false, reason: "Somente o autor pode excluir" };
    }

    if (!isReply && comment.replies && comment.replies.length > 0) {
      return { allowed: false, reason: "Travado após receber respostas" };
    }

    const elapsed = Date.now() - new Date(comment.createdAt).getTime();
    if (elapsed > DELETE_WINDOW_MS) {
      return { allowed: false, reason: "Prazo de 5 min para exclusão expirado" };
    }

    const remainingMin = Math.max(1, Math.ceil((DELETE_WINDOW_MS - elapsed) / 60000));
    return { allowed: true, remainingMin };
  }

  // --- Camada de armazenamento (Supabase online ou localStorage local) ---
  function getStorageKey(pageKey) {
    return `vn_comments_${pageKey}`;
  }

  function loadLocalComments(pageKey) {
    try {
      const raw = localStorage.getItem(getStorageKey(pageKey));
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLocalComments(pageKey, comments) {
    localStorage.setItem(getStorageKey(pageKey), JSON.stringify(comments));
  }

  async function supabaseRequest(sb, path, options = {}) {
    const headers = {
      apikey: sb.key,
      "Content-Type": "application/json",
      ...(options.headers || {})
    };
    if (!sb.key.startsWith("sb_publishable_")) {
      headers.Authorization = `Bearer ${sb.key}`;
    }

    const res = await fetch(`${sb.url}/rest/v1/${path}`, {
      ...options,
      headers
    });
    if (!res.ok) {
      throw new Error(`Supabase HTTP ${res.status}`);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function fetchComments(pageKey) {
    const sb = getSupabaseConfig();
    if (!sb) return loadLocalComments(pageKey);

    const rows = await supabaseRequest(
      sb,
      `comments?page_key=eq.${encodeURIComponent(pageKey)}&order=created_at.asc`
    );

    const likedMap = getLikedIds();
    const byId = new Map();
    const roots = [];

    (rows || []).forEach((r) => {
      byId.set(r.id, {
        id: r.id,
        parentId: r.parent_id,
        author: r.author,
        authorToken: r.author_token,
        text: r.text,
        likes: r.likes || 0,
        liked: Boolean(likedMap[r.id]),
        createdAt: r.created_at,
        replies: []
      });
    });

    byId.forEach((item) => {
      if (item.parentId && byId.has(item.parentId)) {
        byId.get(item.parentId).replies.push(item);
      } else {
        roots.push(item);
      }
    });

    return roots;
  }

  async function createComment(pageKey, { author, text, parentId = null }) {
    const sb = getSupabaseConfig();
    const token = getUserToken();

    if (!sb) {
      const list = loadLocalComments(pageKey);
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        authorToken: token,
        author,
        text,
        createdAt: new Date().toISOString(),
        likes: 0,
        liked: false,
        replies: []
      };
      if (parentId) {
        const parent = list.find((c) => c.id === parentId);
        if (parent) {
          parent.replies = parent.replies || [];
          parent.replies.push(entry);
        }
      } else {
        list.push(entry);
      }
      saveLocalComments(pageKey, list);
      return;
    }

    await supabaseRequest(sb, "comments", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        page_key: pageKey,
        parent_id: parentId,
        author,
        author_token: token,
        text
      })
    });
  }

  async function toggleLikeComment(pageKey, comment, isReply, parentId) {
    const sb = getSupabaseConfig();
    const nextLiked = !comment.liked;
    const nextLikes = Math.max(0, (comment.likes || 0) + (nextLiked ? 1 : -1));

    if (!sb) {
      const list = loadLocalComments(pageKey);
      const target = isReply
        ? list.find((c) => c.id === parentId)?.replies?.find((r) => r.id === comment.id)
        : list.find((c) => c.id === comment.id);
      if (target) {
        target.liked = nextLiked;
        target.likes = nextLikes;
        saveLocalComments(pageKey, list);
      }
      return;
    }

    setLikedId(comment.id, nextLiked);
    await supabaseRequest(sb, `comments?id=eq.${encodeURIComponent(comment.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ likes: nextLikes })
    });
  }

  async function deleteComment(pageKey, comment, isReply, parentId) {
    const sb = getSupabaseConfig();
    if (!sb) {
      let list = loadLocalComments(pageKey);
      if (isReply) {
        const parent = list.find((c) => c.id === parentId);
        if (parent && parent.replies) {
          parent.replies = parent.replies.filter((r) => r.id !== comment.id);
        }
      } else {
        list = list.filter((c) => c.id !== comment.id);
      }
      saveLocalComments(pageKey, list);
      return;
    }

    const token = getUserToken();
    await supabaseRequest(
      sb,
      `comments?id=eq.${encodeURIComponent(comment.id)}&author_token=eq.${encodeURIComponent(token)}`,
      { method: "DELETE" }
    );
  }

  // --- Helpers de UI ---
  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getAvatarColor(name) {
    const colors = ["#6366f1", "#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function countTotalComments(comments) {
    return comments.reduce((acc, item) => acc + 1 + (item.replies ? item.replies.length : 0), 0);
  }

  function createCommentElement(comment, pageKey, onUpdate, isReply = false, parentId = null) {
    const item = document.createElement("article");
    item.className = isReply ? "comment-item comment-reply" : "comment-item";

    const avatar = document.createElement("div");
    avatar.className = "comment-avatar";
    avatar.style.backgroundColor = getAvatarColor(comment.author);
    avatar.textContent = getInitials(comment.author);

    const body = document.createElement("div");
    body.className = "comment-body";

    const header = document.createElement("div");
    header.className = "comment-meta";

    const author = document.createElement("strong");
    author.className = "comment-author";
    author.textContent = comment.author;

    const time = document.createElement("time");
    time.className = "comment-time";
    time.dateTime = comment.createdAt;
    time.textContent = formatDate(comment.createdAt);

    header.appendChild(author);
    header.appendChild(time);

    const text = document.createElement("p");
    text.className = "comment-text";
    text.textContent = comment.text;

    const actions = document.createElement("div");
    actions.className = "comment-actions";

    const locked = isGloballyLocked();

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";
    likeBtn.className = `comment-action-btn${comment.liked ? " liked" : ""}`;
    likeBtn.textContent = `♥ ${comment.likes || 0}`;
    likeBtn.disabled = locked;
    likeBtn.addEventListener("click", async () => {
      if (isGloballyLocked()) return;
      await toggleLikeComment(pageKey, comment, isReply, parentId);
      onUpdate();
    });
    actions.appendChild(likeBtn);

    if (!isReply && !locked) {
      const replyBtn = document.createElement("button");
      replyBtn.type = "button";
      replyBtn.className = "comment-action-btn";
      replyBtn.textContent = "Responder";
      replyBtn.addEventListener("click", () => {
        const existingForm = body.querySelector(".reply-form");
        if (existingForm) {
          existingForm.remove();
          return;
        }
        const replyForm = createReplyForm(pageKey, comment.id, onUpdate);
        body.appendChild(replyForm);
        replyForm.querySelector("textarea").focus();
      });
      actions.appendChild(replyBtn);
    }

    const perm = getDeletePermission(comment, isReply);
    if (perm.allowed) {
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "comment-action-btn delete-btn";
      deleteBtn.textContent = `Excluir (${perm.remainingMin} min)`;
      deleteBtn.addEventListener("click", async () => {
        if (!getDeletePermission(comment, isReply).allowed) {
          onUpdate();
          return;
        }
        await deleteComment(pageKey, comment, isReply, parentId);
        onUpdate();
      });
      actions.appendChild(deleteBtn);
    } else {
      const lockBadge = document.createElement("span");
      lockBadge.className = "comment-lock-badge";
      lockBadge.title = perm.reason;
      lockBadge.textContent = `🔒 ${perm.reason}`;
      actions.appendChild(lockBadge);
    }

    body.appendChild(header);
    body.appendChild(text);
    body.appendChild(actions);

    if (!isReply && comment.replies && comment.replies.length > 0) {
      const repliesList = document.createElement("div");
      repliesList.className = "comment-replies";
      comment.replies.forEach((reply) => {
        repliesList.appendChild(
          createCommentElement(reply, pageKey, onUpdate, true, comment.id)
        );
      });
      body.appendChild(repliesList);
    }

    item.appendChild(avatar);
    item.appendChild(body);
    return item;
  }

  function createReplyForm(pageKey, parentId, onUpdate) {
    const form = document.createElement("form");
    form.className = "reply-form";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "comment-input";
    nameInput.placeholder = "Seu nome";
    nameInput.maxLength = 40;
    nameInput.value = localStorage.getItem(AUTHOR_STORAGE_KEY) || "";
    nameInput.required = true;

    const textArea = document.createElement("textarea");
    textArea.className = "comment-textarea";
    textArea.placeholder = "Escreva sua resposta...";
    textArea.maxLength = MAX_CHARS;
    textArea.rows = 2;
    textArea.required = true;

    const btnRow = document.createElement("div");
    btnRow.className = "reply-form-actions";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "comment-cancel-btn";
    cancelBtn.textContent = "Cancelar";
    cancelBtn.addEventListener("click", () => form.remove());

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "comment-submit-btn";
    submitBtn.textContent = "Enviar resposta";

    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(submitBtn);

    form.appendChild(nameInput);
    form.appendChild(textArea);
    form.appendChild(btnRow);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isGloballyLocked()) return;
      const author = nameInput.value.trim();
      const text = textArea.value.trim();
      if (!author || !text) return;

      localStorage.setItem(AUTHOR_STORAGE_KEY, author);
      submitBtn.disabled = true;
      await createComment(pageKey, { author, text, parentId });
      onUpdate();
    });

    return form;
  }

  window.renderCommentsSection = function renderCommentsSection(mountId, pageKey) {
    const mount = document.getElementById(mountId);
    if (!mount) return;

    let sortMode = "recent";

    async function render() {
      let comments = [];
      let loadError = null;
      try {
        comments = await fetchComments(pageKey);
      } catch (err) {
        loadError = err.message;
        comments = loadLocalComments(pageKey);
      }

      const total = countTotalComments(comments);
      const locked = isGloballyLocked();

      const sorted = [...comments].sort((a, b) => {
        if (sortMode === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
        if (sortMode === "likes") return (b.likes || 0) - (a.likes || 0);
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      mount.innerHTML = "";

      const section = document.createElement("section");
      section.className = "comments-section";
      section.setAttribute("aria-label", "Comentários");

      const header = document.createElement("div");
      header.className = "comments-header";

      const titleGroup = document.createElement("div");
      titleGroup.className = "page-title-group";

      const accent = document.createElement("span");
      accent.className = "title-accent";
      accent.setAttribute("aria-hidden", "true");

      const h2 = document.createElement("h2");
      h2.textContent = "Comentários";

      const badge = document.createElement("span");
      badge.className = "count-badge";
      badge.textContent = total === 1 ? "1 comentário" : `${total} comentários`;

      titleGroup.appendChild(accent);
      titleGroup.appendChild(h2);
      titleGroup.appendChild(badge);

      const sortSelect = document.createElement("select");
      sortSelect.className = "comment-sort";
      sortSelect.setAttribute("aria-label", "Ordenar comentários");
      sortSelect.innerHTML = `
        <option value="recent">Mais recentes</option>
        <option value="oldest">Mais antigos</option>
        <option value="likes">Mais curtidos</option>
      `;
      sortSelect.value = sortMode;
      sortSelect.addEventListener("change", (e) => {
        sortMode = e.target.value;
        render();
      });

      header.appendChild(titleGroup);
      header.appendChild(sortSelect);

      const rulesNote = document.createElement("p");
      rulesNote.className = "comments-rules-note";
      rulesNote.textContent =
        "Regras: comentários são travados para edição. O autor só pode excluir dentro de 5 minutos após publicar e enquanto não houver respostas.";

      section.appendChild(header);
      section.appendChild(rulesNote);

      if (loadError) {
        const errBanner = document.createElement("div");
        errBanner.className = "comments-locked-banner";
        errBanner.textContent = `Não foi possível conectar ao Supabase (${loadError}). Exibindo modo local.`;
        section.appendChild(errBanner);
      }

      if (locked) {
        const lockedNotice = document.createElement("div");
        lockedNotice.className = "comments-locked-banner";
        lockedNotice.textContent = "🔒 Os comentários estão temporariamente travados pela administração.";
        section.appendChild(lockedNotice);
      } else {
        const form = document.createElement("form");
        form.className = "comment-form";

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.className = "comment-input";
        nameInput.placeholder = "Seu nome";
        nameInput.maxLength = 40;
        nameInput.value = localStorage.getItem(AUTHOR_STORAGE_KEY) || "";
        nameInput.required = true;

        const textArea = document.createElement("textarea");
        textArea.className = "comment-textarea";
        textArea.placeholder = "Deixe seu comentário...";
        textArea.maxLength = MAX_CHARS;
        textArea.rows = 3;
        textArea.required = true;

        const formFooter = document.createElement("div");
        formFooter.className = "comment-form-footer";

        const charCount = document.createElement("span");
        charCount.className = "comment-char-count";
        charCount.textContent = `0 / ${MAX_CHARS}`;

        textArea.addEventListener("input", () => {
          charCount.textContent = `${textArea.value.length} / ${MAX_CHARS}`;
        });

        const submitBtn = document.createElement("button");
        submitBtn.type = "submit";
        submitBtn.className = "comment-submit-btn";
        submitBtn.textContent = "Publicar comentário";

        formFooter.appendChild(charCount);
        formFooter.appendChild(submitBtn);

        form.appendChild(nameInput);
        form.appendChild(textArea);
        form.appendChild(formFooter);

        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (isGloballyLocked()) return;
          const author = nameInput.value.trim();
          const text = textArea.value.trim();
          if (!author || !text) return;

          localStorage.setItem(AUTHOR_STORAGE_KEY, author);
          submitBtn.disabled = true;
          await createComment(pageKey, { author, text });
          render();
        });

        section.appendChild(form);
      }

      const listContainer = document.createElement("div");
      listContainer.className = "comments-list";

      if (sorted.length === 0) {
        const empty = document.createElement("p");
        empty.className = "comments-empty";
        empty.textContent = "Nenhum comentário ainda. Seja o primeiro a comentar!";
        listContainer.appendChild(empty);
      } else {
        sorted.forEach((comment) => {
          listContainer.appendChild(createCommentElement(comment, pageKey, render));
        });
      }

      section.appendChild(listContainer);
      mount.appendChild(section);
    }

    render();
  };
})();
