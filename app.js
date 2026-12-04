(() => {
  const config = window.SITE_CONFIG || {};
  const owner = (config.owner || "").trim();
  const releasesRepo = (config.releasesRepo || "Minecraft-Mods").trim();
  let projectMetadata = config.projects || [];
  let cmsContent = { homepage: {}, categories: [], projects: [], news: [] };
  const grid = document.getElementById("projectGrid");
  const search = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortSelect = document.getElementById("sortSelect");
  const modal = document.getElementById("modalBackdrop");
  const select = document.getElementById("versionSelect");
  const fileSelect = document.getElementById("fileSelect");
  const download = document.getElementById("downloadButton");
  const status = document.getElementById("releaseStatus");
  const toast = document.getElementById("toast");
  let allReleases = [];
  let projects = [];
  let activeProject = null;
  let activeReleases = [];
  let activeCollection = projects;
  let utilities = [];
  let utilitiesLoadError = null;

  const iconSvg = {
    arrow: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>'
  };
  const fallbackIcons = ["✳", "⌖", "◇", "⌘", "↗", "✦", "◈"];
  const accents = ["violet", "blue", "green", "purple", "orange"];
  const translations = {
    ru: {socials:"Соц. сети",socialChoiceTitle:"Мои соц. сети",socialChoiceCopy:"Заглядывай на стримы и в Telegram-канал.",githubChoiceTitle:"Куда перейти?",githubChoiceCopy:"Выбери нужный репозиторий.",githubUtilities:"Библиотека утилит",githubMods:"Minecraft Mods",utilitiesKicker:"БИБЛИОТЕКА УТИЛИТ",utilitiesTitle:"Полезные инструменты",utilitiesCopy:"Небольшие программы и утилиты. Версии и файлы автоматически загружаются из GitHub Releases.",utilitiesSearchPlaceholder:"Поиск по утилитам...",loadingUtilities:"Загрузка утилит из GitHub Releases...",utilitiesEmpty:"Утилиты не найдены.",utilitiesLoadError:"Не удалось загрузить библиотеку утилит",navCatalog:"Каталог",navNews:"Новости",newsEmpty:"Пока новостей нет. Загляни сюда позже.",navAbout:"О проекте",notifications:"Уведомления",themeSystem:"Системная",themeLight:"Светлая",themeDark:"Тёмная",showcaseLabel:"КОЛЛЕКЦИЯ ИНСТРУМЕНТОВ",projectsWord:"проектов",autoReleases:"Автообновление из GitHub Releases",curatedMods:"ПОДБОРКА МОДОВ",heroCopy:"Полезные клиентские модификации для более удобной игры. Выбирай инструмент, изучай версии и скачивай актуальные сборки в пару кликов.",exploreMods:"Исследовать моды",openGithub:"Открыть GitHub",library:"БИБЛИОТЕКА МОДОВ",chooseTool:"Выбери свой инструмент",libraryCopy:"Все актуальные сборки и история релизов в одном месте.",category:"Категория",allCategories:"Все категории",sort:"Сортировка",sortName:"По названию",sortLatest:"Сначала новые",empty:"Ничего не найдено. Попробуй изменить запрос или фильтр.",aboutKicker:"ЗА КАЖДЫМ МОДОМ — ИДЕЯ",aboutTitle:"Меньше рутины. Больше игры.",aboutCopy:"RqJey STUDIO | AURORA — коллекция небольших инструментов для Minecraft. Новые версии автоматически появляются здесь после публикации релиза на GitHub.",sourceCode:"Исходный код",footerTag:"Made for better Minecraft sessions",backTop:"Наверх ↑",downloadCenter:"· ЦЕНТР СКАЧИВАНИЯ",chooseVersion:"Выбери версию",buildFile:"Файл сборки",downloadBuild:"Скачать сборку",viewRelease:"Посмотреть релиз на GitHub",searchPlaceholder:"Поиск по названию, категории...",details:"Подробнее",files:"файлов",releases:"релизов",published:"Опубликовано",noRelease:"Нет релизов с .jar файлами",noBuilds:"Нет сборок",chooseRelease:"Сначала выбери релиз",notifyEnabled:"Уведомления включены",notifyDenied:"Разреши уведомления в настройках браузера",notifyUnsupported:"Этот браузер не поддерживает уведомления",notifyPrompt:"Разрешить уведомления о новых релизах?",copied:"Ссылка скопирована",shareError:"Не удалось поделиться ссылкой",newBadge:"НОВЫЙ",updatedBadge:"ОБНОВЛЁН",share:"Поделиться",copyLink:"Копировать ссылку",popularBadge:"ПОПУЛЯРНЫЙ",noDescription:"Описание релиза не добавлено.",loading:"Загрузка...",loadError:"Не удалось загрузить релизы",totalDownloads:"Всего скачиваний",publishedReleases:"Опубликовано релизов",downloadCountUnavailable:"Счётчик GitHub обновляется вместе с релизами"},
    en: {socials:"Socials",socialChoiceTitle:"Find me online",socialChoiceCopy:"Catch my streams and follow the Telegram channel.",githubChoiceTitle:"Where would you like to go?",githubChoiceCopy:"Choose the repository you need.",githubUtilities:"Utilities library",githubMods:"Minecraft Mods",utilitiesKicker:"UTILITIES LIBRARY",utilitiesTitle:"Useful tools",utilitiesCopy:"Small programs and utilities. Versions and files are automatically loaded from GitHub Releases.",utilitiesSearchPlaceholder:"Search utilities...",loadingUtilities:"Loading utilities from GitHub Releases...",utilitiesEmpty:"No utilities found.",utilitiesLoadError:"Could not load the utilities library",navCatalog:"Catalog",navNews:"News",newsEmpty:"No news yet. Check back later.",navAbout:"About",notifications:"Notifications",themeSystem:"System",themeLight:"Light",themeDark:"Dark",showcaseLabel:"CURATED TOOLKIT",projectsWord:"projects",autoReleases:"Auto-updated from GitHub Releases",curatedMods:"CURATED MODS",heroCopy:"Useful client-side modifications for a smoother Minecraft experience. Pick a tool, explore versions, and get the latest build in a couple of clicks.",exploreMods:"Explore mods",openGithub:"Open GitHub",library:"MOD LIBRARY",chooseTool:"Choose your tool",libraryCopy:"All current builds and release history in one place.",category:"Category",allCategories:"All categories",sort:"Sort by",sortName:"Name",sortLatest:"Newest first",empty:"Nothing found. Try changing your search or filters.",aboutKicker:"AN IDEA BEHIND EVERY MOD",aboutTitle:"Less routine. More gameplay.",aboutCopy:"RqJey STUDIO | AURORA is a collection of small tools for Minecraft. New versions appear here automatically after a GitHub release is published.",sourceCode:"Source code",footerTag:"Made for better Minecraft sessions",backTop:"Back to top ↑",downloadCenter:"· DOWNLOAD CENTER",chooseVersion:"Choose version",buildFile:"Build file",downloadBuild:"Download build",viewRelease:"View release on GitHub",searchPlaceholder:"Search by name or category...",details:"Details",files:"files",releases:"releases",published:"Published",noRelease:"No releases with .jar files",noBuilds:"No builds",chooseRelease:"Choose a release first",notifyEnabled:"Notifications enabled",notifyDenied:"Allow notifications in your browser settings",notifyUnsupported:"This browser does not support notifications",notifyPrompt:"Allow notifications about new releases?",copied:"Link copied",shareError:"Could not share this link",newBadge:"NEW",updatedBadge:"UPDATED",share:"Share",copyLink:"Copy link",popularBadge:"POPULAR",noDescription:"No release notes provided.",loading:"Loading...",loadError:"Could not load releases",totalDownloads:"Total downloads",publishedReleases:"Published releases",downloadCountUnavailable:"GitHub download count updates with releases"}
  };
  let language = localStorage.getItem("rqjey-language") || "ru";
  if (!translations[language]) language = "ru";
  const tr = key => translations[language][key] || translations.ru[key] || key;
  const projectTranslations = {
    itemly: {category:"Personalization", description:"Rename items locally and customize the color of displayed names and backgrounds."},
    nearyou: {category:"Navigation", description:"Find players on the server map, view their coordinates, and navigate to discovered players."},
    dropguard: {category:"Protection", description:"Prevent accidental pickup of selected items and manage your personal block list."},
    friendhub: {category:"Communication", description:"A friends list, private messages, and voice chat invitations in one convenient menu."},
    fastcmd: {category:"Tools", description:"A quick-access command wheel, custom commands, and convenient page management."}
  };
  function projectField(project, field) {
    return language === "en" ? (projectTranslations[project.id]?.[field] || project[field]) : project[field];
  }
  function applyLanguage() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach(el => { const key = el.dataset.i18n; el.textContent = tr(key); });
    document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = tr(el.dataset.i18nHtml); });
    search.placeholder = tr("searchPlaceholder");
    const utilitySearch = document.getElementById("utilitiesSearch");
    if (utilitySearch) utilitySearch.placeholder = tr("utilitiesSearchPlaceholder");
    renderUtilities(utilitySearch?.value || "");
    document.getElementById("languageSelect").value = language;
    const selectedCategory = categoryFilter.value;
    const categoryOptions = [...categoryFilter.options].slice(1).map(option => option.value);
    categoryFilter.innerHTML = `<option value="all">${escapeHtml(tr("allCategories"))}</option>` + categoryOptions.map(category => { const translated = language === "en" ? ({"Персонализация":"Personalization","Навигация":"Navigation","Защита":"Protection","Общение":"Communication","Инструменты":"Tools"}[category] || category) : category; return `<option value="${escapeHtml(category)}">${escapeHtml(translated)}</option>`; }).join("");
    categoryFilter.value = selectedCategory;
    renderProjects(search.value);
    applyHomepageContent();
  }
  function applyTheme(theme) {
    const selected = ["light", "dark", "system"].includes(theme) ? theme : "system";
    // Cosmic, Aurora and Sakura themes always use dark colors without overwriting the user's preference.
    const root = document.documentElement;
    const effective = (root.classList.contains("cosmic-mode") || root.classList.contains("aurora-mode") || root.classList.contains("sakura-mode")) ? "dark" : selected;
    document.documentElement.dataset.theme = effective;
    document.getElementById("themeSelect").value = selected;
    localStorage.setItem("rqjey-theme", selected);
    const color = effective === "light" ? "#f4f5f8" : "#0b0c10";
    document.querySelector('meta[name="theme-color"]').setAttribute("content", color);
  }

  // Allows the cosmic toggle (loaded after this file) to temporarily force dark mode.
  window.setCosmicThemeOverride = enabled => {
    const preferred = localStorage.getItem("rqjey-theme") || "system";
    const effective = enabled ? "dark" : (["light", "dark", "system"].includes(preferred) ? preferred : "system");
    document.documentElement.dataset.theme = effective;
    const color = effective === "light" ? "#f4f5f8" : "#0b0c10";
    document.querySelector('meta[name="theme-color"]').setAttribute("content", color);
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }

  // Inline Markdown для коротких полей и карточек. Сначала экранируем HTML,
  // поэтому пользовательский текст не может внедрить произвольную разметку.
  function renderInlineMarkdown(value) {
    let html = escapeHtml(value);
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    html = html.replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
    // Автоматически превращаем обычные URL в ссылки, не затрагивая Markdown-ссылки и inline-код.
    const parts = html.split(/(<[^>]+>)/g);
    let insideLink = false;
    let insideCode = false;
    html = parts.map(part => {
      if (part.startsWith("<")) {
        if (/^<a\b/i.test(part)) insideLink = true;
        if (/^<\/a/i.test(part)) insideLink = false;
        if (/^<code\b/i.test(part)) insideCode = true;
        if (/^<\/code/i.test(part)) insideCode = false;
        return part;
      }
      if (insideLink || insideCode) return part;
      return part.replace(/https?:\/\/[^\s<]+/g, url => {
        const trailing = url.match(/[.,!?;:]+$/)?.[0] || "";
        const href = trailing ? url.slice(0, -trailing.length) : url;
        return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + href + '</a>' + trailing;
      });
    }).join("");
    return html;
  }

  // Безопасный небольшой Markdown-рендерер: поддерживает **жирный**, *курсив*, `код`,
  // списки, переносы строк и ссылки. HTML из описаний никогда не вставляется напрямую.
  function renderMarkdown(value) {
    const lines = String(value ?? "").replace(/\r/g, "").split("\n");
    const out = []; let list = false;
    for (const raw of lines) {
      const line = raw.trim();
      const item = line.match(/^(?:[-*•])\s+(.+)/);
      if (item) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${renderInlineMarkdown(item[1])}</li>`); continue; }
      if (list) { out.push("</ul>"); list = false; }
      if (!line) continue;
      const heading = line.match(/^(#{1,3})\s+(.+)/);
      if (heading) { const level = heading[1].length + 2; out.push(`<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`); }
      else out.push(`<p>${renderInlineMarkdown(line)}</p>`);
    }
    if (list) out.push("</ul>");
    return out.join("");
  }

  function getProjectDownloadCount(project) {
    return project.releases.reduce((total, release) => total + (release.assets || []).reduce((sum, asset) => sum + Math.max(0, Number(asset.download_count) || 0), 0), 0);
  }

  // Формат имени релиза: Test-Mod-Release, Test-Mod-Release-1.2,
  // Test-Mod-Release(описание). Имя мода — часть перед -Mod-Release.
  function getModName(release) {
    const candidates = [release.name, release.tag_name].filter(Boolean);
    for (const raw of candidates) {
      const value = String(raw).trim();
      // Explicit project prefix in renamed release titles, e.g. "-> FriendHub/Mibby-GeneralMod-release <-".
      const renamed = value.match(/(?:^|[>\s])([A-Za-zА-Яа-яЁё0-9][A-Za-zА-Яа-яЁё0-9 _-]*?)\s*\/\s*[^/]*(?:mod[- ]?release|release)/i);
      if (renamed) return renamed[1].replace(/[-_]+/g, " ").trim();
      const match = value.match(/^(.+?)-Mod-Release(?=$|[-_\s(])/i);
      if (match) return match[1].replace(/[-_]+/g, " ").trim();
    }
    // Дополнительный вариант: тег вида Test/1.2.0 или Test-1.2.0
    for (const raw of candidates) {
      const value = String(raw).trim();
      const match = value.match(/^([A-Za-zА-Яа-яЁё0-9][\wА-Яа-яЁё -]*?)(?:\/|[-_])v?\d+\.\d+/i);
      if (match) return match[1].replace(/[-_]+/g, " ").trim();
    }
    return null;
  }

  function makeId(name) {
    return name.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-|-$/g, "") || "mod";
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Превышено время ожидания ответа сервера");
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function getAllReleases(repo = releasesRepo) {
    if (!owner || owner === "YOUR_GITHUB_USERNAME") throw new Error("Не указан GitHub username в config.js");
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases?per_page=100`;
    const response = await fetchWithTimeout(url, {
      cache: "no-store",
      headers: { "Accept": "application/vnd.github+json" }
    }, 8000);
    if (!response.ok) {
      if (response.status === 404) throw new Error(`Репозиторий ${repo} не найден или он приватный`);
      if (response.status === 403) throw new Error("GitHub API временно ограничил запросы");
      throw new Error(`GitHub вернул ошибку ${response.status}`);
    }
    return response.json();
  }

  // Дата публикации конкретного файла GitHub Release.
  // created_at — время загрузки asset; остальные поля нужны как запасной вариант.
  function getAssetPublishedAt(asset, release) {
    return Date.parse(
      asset.created_at ||
      asset.updated_at ||
      release.published_at ||
      release.created_at ||
      0
    ) || 0;
  }

  // Самые новые файлы идут первыми — первый файл будет выбран по умолчанию.
  function jarAssets(release) {
    return (release.assets || [])
      .slice()
      .sort((a, b) => getAssetPublishedAt(b, release) - getAssetPublishedAt(a, release));
  }

  function getLatestFilePublishedAt(release) {
    const assets = jarAssets(release);
    return assets.length ? getAssetPublishedAt(assets[0], release) : 0;
  }

  function compareReleasesByPublishedFile(a, b) {
    const dateA = getLatestFilePublishedAt(a);
    const dateB = getLatestFilePublishedAt(b);
    if (dateA !== dateB) return dateB - dateA;

    // Если даты файлов совпадают, используем дату публикации самого релиза.
    const releaseDateA = Date.parse(a.published_at || a.created_at || 0) || 0;
    const releaseDateB = Date.parse(b.published_at || b.created_at || 0) || 0;
    return releaseDateB - releaseDateA;
  }

  function allBuilds(releases) {
    return releases.flatMap(release => jarAssets(release).map(asset => ({ release, asset })));
  }

  function buildProjects(releases) {
    const groups = new Map();
    releases.forEach(release => {
      const linkedMetadata = projectMetadata.find(project => project.releaseTag && String(project.releaseTag).toLowerCase() === String(release.tag_name || "").toLowerCase());
      const modName = linkedMetadata?.name || getModName(release);
      if (!modName) return;
      const key = linkedMetadata ? "project:" + linkedMetadata.id : modName.toLowerCase();
      if (!groups.has(key)) groups.set(key, { name: modName, metadata: linkedMetadata || null, releases: [] });
      groups.get(key).releases.push(release);
    });

    const built = Array.from(groups.values()).map((group, index) => {
      const metadata = group.metadata || projectMetadata.find(p => p.name.toLowerCase() === group.name.toLowerCase());
      return {
        ...(metadata || {}),
        id: metadata?.id || makeId(group.name),
        name: metadata?.name || group.name,
        icon: metadata?.icon || fallbackIcons[index % fallbackIcons.length],
        category: metadata?.category || "Minecraft-мод",
        description: metadata?.description || `Релизы и файлы мода ${group.name} из GitHub.`,
        minecraft: metadata?.minecraft || "См. описание релиза",
        accent: metadata?.accent || accents[index % accents.length],
        features: metadata?.features || [],
        releases: group.releases
      };
    });
    // CMS entries without a matching GitHub release remain visible with an empty download list.
    projectMetadata.forEach((metadata, index) => {
      if (!built.some(project => project.name.toLowerCase() === String(metadata.name || "").toLowerCase())) {
        built.push({
          ...metadata,
          id: metadata.id || makeId(metadata.name),
          icon: metadata.icon || fallbackIcons[index % fallbackIcons.length],
          category: metadata.category || "Проект",
          description: metadata.description || "",
          minecraft: metadata.minecraft || "—",
          accent: metadata.accent || accents[index % accents.length],
          features: metadata.features || [],
          releases: []
        });
      }
    });
    const hidden = new Set(cmsContent.hiddenProjects || []);
    const metadataOrder = new Map(projectMetadata.map((item, index) => [item.id, index]));
    return built.filter(project => !hidden.has(project.id)).sort((a,b) => {
      const pinDifference = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDifference) return pinDifference;
      const orderA = metadataOrder.has(a.id) ? metadataOrder.get(a.id) : Number.MAX_SAFE_INTEGER;
      const orderB = metadataOrder.has(b.id) ? metadataOrder.get(b.id) : Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name, "ru");
    });
  }

  function renderProjects(filter = "") {
    const term = filter.trim().toLowerCase();
    let ordered = projects.slice();
    if (sortSelect?.value === "latest") {
      ordered.sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || compareReleasesByPublishedFile(a.releases.slice().sort(compareReleasesByPublishedFile)[0] || {}, b.releases.slice().sort(compareReleasesByPublishedFile)[0] || {}));
    }
    const category = categoryFilter?.value || "all";
    const visible = ordered.filter(p =>
      (category === "all" || p.category === category) &&
      [p.name, p.category, p.description, projectField(p, "category"), projectField(p, "description"), p.minecraft, ...(p.features || [])].join(" ").toLowerCase().includes(term)
    );
    grid.innerHTML = visible.map((p, i) => {
      const builds = allBuilds(p.releases);
      return `
      <article id="project-${escapeHtml(p.id)}" class="project-card accent-${escapeHtml(p.accent)}" style="--delay:${i * 45}ms">
        <div class="card-topline">
          <span class="project-category">${escapeHtml(projectField(p, "category"))}</span>
          <div class="card-top-actions">${getProjectBadge(p)}<span class="card-index">${String(projects.indexOf(p) + 1).padStart(2,"0")}</span></div>
        </div>
        <div class="card-main">
          <div class="project-icon">${p.image ? '<img src="' + escapeHtml(p.image) + '" alt="" loading="lazy">' : escapeHtml(p.icon)}</div>
          <div class="project-heading">
            <h3>${escapeHtml(p.name)}</h3>
            <span class="mc-version">Minecraft ${escapeHtml(p.minecraft)}</span>
          </div>
        </div>
        <p class="project-description markdown-content">${renderInlineMarkdown(projectField(p, "description"))}</p>
        <div class="card-bottom">
          <span class="release-preview"><span class="tiny-dot"></span> ${builds.length} ${tr("files")} · ${p.releases.length} ${tr("releases")}</span>
          <div class="card-actions"><button class="icon-action" data-copy="${escapeHtml(p.id)}" title="${escapeHtml(tr("copyLink"))}" aria-label="${escapeHtml(tr("copyLink"))}">⧉</button><button class="icon-action" data-share="${escapeHtml(p.id)}" title="${escapeHtml(tr("share"))}" aria-label="${escapeHtml(tr("share"))}">↗</button><button class="details-button" data-project="${escapeHtml(p.id)}">${escapeHtml(tr("details"))} ${iconSvg.arrow}</button></div>
        </div>
      </article>`;
    }).join("");
    document.getElementById("visibleCount").textContent = `${String(visible.length).padStart(2,"0")} / ${String(projects.length).padStart(2,"0")}`;
    document.getElementById("emptyState").classList.toggle("hidden", visible.length !== 0);
    document.getElementById("projectCount").textContent = projects.length;
    grid.querySelectorAll("[data-project]").forEach(btn => btn.addEventListener("click", () => openProject(btn.dataset.project)));
    grid.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyProjectLink(btn.dataset.copy)));
    grid.querySelectorAll("[data-share]").forEach(btn => btn.addEventListener("click", () => shareProject(btn.dataset.share)));
  }


  function buildUtilities(releases) {
    const groups = new Map();
    releases.filter(release => !release.draft).forEach(release => {
      const assets = (release.assets || []).filter(asset => asset.state === "uploaded");
      const title = String(release.name || "").trim();
      const versionOnly = !title || /^v?\d+(?:[._-]\d+)*$/i.test(title);
      const fileBase = String(assets[0]?.name || "").replace(/\.[^.]+$/, "").replace(/[-_ ]v?\d+(?:[._-]\d+)*.*$/i, "").replace(/[-_]+/g, " ").trim();
      const name = versionOnly ? (fileBase || release.tag_name || "Utility") : title;
      const key = name.toLowerCase();
      if (!groups.has(key)) groups.set(key, {name, releases: []});
      groups.get(key).releases.push(release);
    });
    return [...groups.values()].map((group, index) => ({
      id: "utility-" + makeId(group.name), name: group.name,
      icon: ["⌘", "⚙", "✦", "◇", "↗", "✳"][index % 6],
      category: language === "ru" ? "Утилита" : "Utility",
      description: (group.releases.slice().sort(compareReleasesByPublishedFile)[0]?.body || "").trim() || (language === "ru" ? "Релизы утилиты. Если файл не прикреплён, доступен ZIP-архив исходников с GitHub." : "Utility releases. If no file is attached, a ZIP source archive is available from GitHub."),
      minecraft: "", accent: accents[index % accents.length], features: [],
      releases: group.releases.sort(compareReleasesByPublishedFile)
    })).sort((a,b) => a.name.localeCompare(b.name, language === "ru" ? "ru" : "en"));
  }

  function renderUtilities(filter = "") {
    const utilityGrid = document.getElementById("utilitiesGrid");
    if (!utilityGrid) return;
    if (utilitiesLoadError) {
      renderReleaseLoadError(utilityGrid, utilitiesLoadError, "Utilities");
      return;
    }
    const term = filter.trim().toLowerCase();
    let ordered = utilities.slice();
    if (document.getElementById("utilitiesSort")?.value === "latest") {
      ordered.sort((a,b) => compareReleasesByPublishedFile(a.releases[0] || {}, b.releases[0] || {}));
    }
    const visible = ordered.filter(item => [item.name, item.description, ...item.releases.map(r => r.tag_name || r.name || "")].join(" ").toLowerCase().includes(term));
    utilityGrid.innerHTML = visible.map((item, index) => {
      const builds = allBuilds(item.releases);
      const latest = item.releases.slice().sort(compareReleasesByPublishedFile)[0];
      const version = latest?.tag_name || latest?.name || "";
      return '<article id="utility-' + escapeHtml(item.id) + '" class="project-card accent-' + escapeHtml(item.accent) + ' utility-card" style="--delay:' + (index * 45) + 'ms">' +
        '<div class="card-topline"><span class="project-category">' + (language === "ru" ? "УТИЛИТА" : "UTILITY") + '</span><div class="card-top-actions"><span class="card-index">' + String(index + 1).padStart(2,"0") + '</span></div></div>' +
        '<div class="card-main"><div class="project-icon">' + escapeHtml(item.icon) + '</div><div class="project-heading"><h3>' + escapeHtml(item.name) + '</h3><span class="mc-version">' + escapeHtml(version) + '</span></div></div>' +
        '<p class="project-description">' + escapeHtml(item.description.replace(/[#*_]/g, "").slice(0, 220)) + '</p>' +
        '<div class="card-bottom"><span class="release-preview"><span class="tiny-dot"></span> ' + builds.length + ' ' + tr("files") + ' · ' + item.releases.length + ' ' + tr("releases") + '</span><div class="card-actions"><button class="details-button" data-utility-project="' + escapeHtml(item.id) + '">' + escapeHtml(tr("details")) + ' ' + iconSvg.arrow + '</button></div></div></article>';
    }).join("");
    document.getElementById("utilitiesVisibleCount").textContent = String(visible.length).padStart(2,"0") + " / " + String(utilities.length).padStart(2,"0");
    document.getElementById("utilitiesEmpty").classList.toggle("hidden", visible.length !== 0);
    utilityGrid.querySelectorAll("[data-utility-project]").forEach(button => button.addEventListener("click", () => openProject(button.dataset.utilityProject, utilities)));
  }


  function renderReleaseLoadError(container, error, repo) {
    const wrapper = document.createElement("div");
    wrapper.className = "empty-state release-load-error";

    const message = document.createElement("p");
    message.className = "release-load-message";
    message.textContent = `${tr("loadError")}: ${error.message}.`;

    const hint = document.createElement("p");
    hint.className = "release-load-hint";
    hint.textContent = language === "ru"
      ? "Нажми «Открыть GitHub», чтобы скачать интересующий тебя материал."
      : "Click “Open GitHub” to download the file you need.";

    const link = document.createElement("a");
    link.className = "release-fallback-link";
    link.href = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = tr("openGithub");

    wrapper.append(message, hint, link);
    container.replaceChildren(wrapper);
  }

  async function initUtilities() {
    const utilityGrid = document.getElementById("utilitiesGrid");
    if (!utilityGrid) return;
    try {
      const releases = await getAllReleases("Utilities");
      utilities = buildUtilities(releases);
      const utilitiesSection = document.getElementById("utilities");
      utilitiesSection.classList.toggle("hidden", utilities.length === 0);
      if (utilities.length > 0) {
        renderUtilities(document.getElementById("utilitiesSearch").value);
      } else {
        document.getElementById("utilitiesVisibleCount").textContent = "00 / 00";
      }
    } catch (error) {
      // Оставляем раздел видимым и предлагаем открыть релизы напрямую на GitHub.
      utilitiesLoadError = error;
      document.getElementById("utilities").classList.remove("hidden");
      renderReleaseLoadError(utilityGrid, error, "Utilities");
      document.getElementById("utilitiesVisibleCount").textContent = "00 / 00";
    }
  }

  function getProjectBadge(project) {
    const latest = project.releases.slice().sort(compareReleasesByPublishedFile)[0];
    const date = Date.parse(latest?.published_at || latest?.created_at || 0) || 0;
    const age = date ? Date.now() - date : Infinity;
    if (age < 7 * 86400000) return `<span class="project-badge badge-new">${tr("newBadge")}</span>`;
    if (age < 30 * 86400000) return `<span class="project-badge badge-updated">${tr("updatedBadge")}</span>`;
    const totals = projects.map(p => p.releases.reduce((sum, release) => sum + (release.assets || []).reduce((n, asset) => n + (Number(asset.download_count) || 0), 0), 0));
    const highest = Math.max(0, ...totals);
    const current = project.releases.reduce((sum, release) => sum + (release.assets || []).reduce((n, asset) => n + (Number(asset.download_count) || 0), 0), 0);
    return highest > 0 && current === highest ? `<span class="project-badge badge-popular">${tr("popularBadge")}</span>` : "";
  }

  function projectUrl(project) { return `${location.origin}${location.pathname}#project-${encodeURIComponent(project.id)}`; }
  async function copyProjectLink(id) {
    const project = projects.find(p => p.id === id); if (!project) return;
    try { await navigator.clipboard.writeText(projectUrl(project)); showToast(tr("copied")); }
    catch { showToast(tr("shareError")); }
  }
  async function shareProject(id) {
    const project = projects.find(p => p.id === id); if (!project) return;
    const url = projectUrl(project);
    if (navigator.share) { try { await navigator.share({title:`${project.name} — RqJey STUDIO | AURORA`, text:project.description, url}); } catch (e) { if (e.name !== "AbortError") showToast(tr("shareError")); } }
    else copyProjectLink(id);
  }

  function setupNotifications() {
    const button = document.getElementById("notifyButton");
    if (!("Notification" in window)) { button.addEventListener("click", () => showToast(tr("notifyUnsupported"))); return; }
    button.addEventListener("click", async () => {
      if (Notification.permission === "granted") { showToast(tr("notifyEnabled")); return; }
      if (Notification.permission === "denied") { showToast(tr("notifyDenied")); return; }
      const permission = await Notification.requestPermission();
      showToast(permission === "granted" ? tr("notifyEnabled") : tr("notifyDenied"));
      if (permission === "granted") checkNewReleases(true);
    });
  }
  function checkNewReleases(announce = false) {
    if (!("Notification" in window)) return;
    const latestIds = allReleases.map(r => `${r.id}:${(r.assets || []).map(a => `${a.id}-${a.created_at || a.updated_at || ""}`).join(",")}:${r.published_at || r.created_at || ""}`);
    const storageKey = "rqjey-known-releases";
    let known = [];
    try { known = JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch {}
    if (known.length && Notification.permission === "granted") {
      const fresh = allReleases.filter(r => !known.includes(`${r.id}:${(r.assets || []).map(a => `${a.id}-${a.created_at || a.updated_at || ""}`).join(",")}:${r.published_at || r.created_at || ""}`));
      if (fresh.length) {
        const first = fresh[0];
        const mod = getModName(first) || first.name || "RqJey STUDIO | AURORA";
        new Notification("RqJey STUDIO | AURORA", {body: `${mod}: ${language === "ru" ? "опубликован новый релиз" : "a new release is available"}`});
      }
    }
    localStorage.setItem(storageKey, JSON.stringify(latestIds));
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function openProject(id, collection = projects) {
    const project = collection.find(p => p.id === id);
    if (!project) return;
    activeProject = project;
    activeCollection = collection;
    activeReleases = project.releases
      .filter(r => !r.draft)
      .sort(compareReleasesByPublishedFile);
    document.getElementById("modalIcon").innerHTML = project.image ? '<img src="' + escapeHtml(project.image) + '" alt="">' : escapeHtml(project.icon);
    document.getElementById("modalTitle").textContent = project.name;
    document.getElementById("modalSubtitle").textContent = `${projectField(project, "category")} · Minecraft ${project.minecraft}`;
    document.getElementById("modalDescription").innerHTML = renderMarkdown(projectField(project, "description"));
    document.getElementById("downloadCount").textContent = getProjectDownloadCount(project).toLocaleString(language === "ru" ? "ru-RU" : "en-US");
    document.getElementById("releaseCount").textContent = project.releases.length.toLocaleString(language === "ru" ? "ru-RU" : "en-US");
    document.getElementById("releaseInfo").textContent = project.features.join("  ·  ");
    document.getElementById("releaseBody").innerHTML = "";
    select.innerHTML = "";
    fileSelect.innerHTML = `<option>${tr("chooseRelease")}</option>`;
    fileSelect.disabled = true;
    status.textContent = `${allBuilds(activeReleases).length} файлов`;
    status.className = "release-status ready";
    setDownload(null);
    document.getElementById("releaseNotes").classList.add("hidden");
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");

    if (!activeReleases.length) {
      select.innerHTML = `<option value="">${tr("noRelease")}</option>`;
      status.textContent = tr("noBuilds");
      select.disabled = true;
      return;
    }
    activeReleases.forEach((release, i) => {
      const option = document.createElement("option");
      const tag = release.tag_name || release.name || `Релиз ${i + 1}`;
      const count = jarAssets(release).length;
      option.value = String(i);
      option.textContent = count
        ? `${tag} · ${count} ${count === 1 ? "файл" : count < 5 ? "файла" : "файлов"}`
        : `${tag} · ${language === "ru" ? "ZIP исходников" : "source ZIP"}`;
      select.appendChild(option);
    });
    select.disabled = false;
    updateSelectedRelease();
  }

  function setDownload(asset) {
    if (!asset) {
      download.href = "#";
      download.classList.add("disabled");
      download.setAttribute("aria-disabled", "true");
      document.getElementById("downloadSize").textContent = "";
      return;
    }
    download.href = asset.browser_download_url;
    download.classList.remove("disabled");
    download.setAttribute("aria-disabled", "false");
    document.getElementById("downloadSize").textContent = formatBytes(asset.size);
  }

  function updateSelectedRelease() {
    const release = activeReleases[Number(select.value)];
    if (!release) return;
    const assets = jarAssets(release);
    fileSelect.innerHTML = "";
    if (assets.length) {
      assets.forEach((asset, i) => {
        const option = document.createElement("option");
        option.value = String(i);
        option.textContent = asset.name;
        fileSelect.appendChild(option);
      });
    } else {
      const option = document.createElement("option");
      option.value = "source";
      option.textContent = language === "ru" ? "ZIP исходников" : "Source ZIP";
      fileSelect.appendChild(option);
    }
    fileSelect.disabled = assets.length <= 1;
    const notes = document.getElementById("releaseNotes");
    notes.href = release.html_url;
    notes.classList.remove("hidden");
    updateSelectedFile();
  }

  function updateSelectedFile() {
    const release = activeReleases[Number(select.value)];
    if (!release) return;
    const assets = jarAssets(release);
    const asset = assets[Number(fileSelect.value)] || assets[0];
    const sourceArchive = release.zipball_url || release.tarball_url;
    setDownload(asset || (sourceArchive ? {browser_download_url: sourceArchive, size: 0} : null));
    const date = release.published_at ? new Date(release.published_at).toLocaleDateString(language === "ru" ? "ru-RU" : "en-US") : "";
    const body = (release.body || "").trim();
    const releaseInfo = [
      date ? `${tr("published")}: ${date}` : "",
      assets.length
        ? `${assets.length} ${tr("files")}`
        : (language === "ru" ? "Доступен ZIP исходников" : "Source ZIP available")
    ].filter(Boolean);
    document.getElementById("releaseInfo").textContent = releaseInfo.join(" · ");
    document.getElementById("releaseBody").innerHTML = body ? renderMarkdown(body) : `<p>${escapeHtml(tr("noDescription"))}</p>`;
  }

  function formatBytes(bytes) {
    if (!bytes) return "";
    const units = ["Б", "КБ", "МБ", "ГБ"];
    let n = bytes, i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function closeModal() {
    modal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }


  const socialChoiceBackdrop = document.getElementById("socialChoiceBackdrop");
  const socialNavButton = document.getElementById("socialNavButton");
  const closeSocialChoice = () => {
    socialChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
    socialNavButton.focus();
  };
  socialNavButton.addEventListener("click", () => {
    socialChoiceBackdrop.classList.remove("hidden");
    document.body.classList.add("modal-open");
    document.getElementById("socialChoiceClose").focus();
  });
  document.getElementById("socialChoiceClose").addEventListener("click", closeSocialChoice);
  socialChoiceBackdrop.addEventListener("click", event => {
    if (event.target === socialChoiceBackdrop) closeSocialChoice();
  });
  socialChoiceBackdrop.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    socialChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }));


  const toolsChoiceBackdrop = document.getElementById("toolsChoiceBackdrop");
  const toolsMenuButton = document.getElementById("toolsMenuButton");
  const closeToolsChoice = () => {
    toolsChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
    toolsMenuButton.focus();
  };
  toolsMenuButton.addEventListener("click", () => {
    toolsChoiceBackdrop.classList.remove("hidden");
    document.body.classList.add("modal-open");
    document.getElementById("toolsChoiceClose").focus();
  });
  document.getElementById("toolsChoiceClose").addEventListener("click", closeToolsChoice);
  toolsChoiceBackdrop.addEventListener("click", event => {
    if (event.target === toolsChoiceBackdrop) closeToolsChoice();
  });
  toolsChoiceBackdrop.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    toolsChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }));

  const githubChoiceBackdrop = document.getElementById("githubChoiceBackdrop");
  const heroGithubButton = document.getElementById("heroGithub");
  const closeGithubChoice = () => {
    githubChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
    heroGithubButton.focus();
  };
  heroGithubButton.addEventListener("click", () => {
    githubChoiceBackdrop.classList.remove("hidden");
    document.body.classList.add("modal-open");
    document.getElementById("githubChoiceClose").focus();
  });
  document.getElementById("githubChoiceClose").addEventListener("click", closeGithubChoice);
  githubChoiceBackdrop.addEventListener("click", event => {
    if (event.target === githubChoiceBackdrop) closeGithubChoice();
  });
  githubChoiceBackdrop.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    githubChoiceBackdrop.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !githubChoiceBackdrop.classList.contains("hidden")) closeGithubChoice();
    if (event.key === "Escape" && !socialChoiceBackdrop.classList.contains("hidden")) closeSocialChoice();
    if (event.key === "Escape" && !toolsChoiceBackdrop.classList.contains("hidden")) closeToolsChoice();
  });

  search.addEventListener("input", () => renderProjects(search.value));
  document.getElementById("utilitiesSearch")?.addEventListener("input", event => renderUtilities(event.target.value));
  document.getElementById("utilitiesSort")?.addEventListener("change", () => renderUtilities(document.getElementById("utilitiesSearch").value));
  document.getElementById("themeSelect").addEventListener("change", e => applyTheme(e.target.value));
  document.getElementById("languageSelect").addEventListener("change", e => { language = e.target.value; localStorage.setItem("rqjey-language", language); applyLanguage(); if (activeProject) openProject(activeProject.id, activeCollection); });
  setupNotifications();
  applyTheme(localStorage.getItem("rqjey-theme") || "system");
  applyLanguage();
  categoryFilter?.addEventListener("change", () => renderProjects(search.value));
  sortSelect?.addEventListener("change", () => renderProjects(search.value));
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); search.focus();
    }
  });
  select.addEventListener("change", updateSelectedRelease);
  fileSelect.addEventListener("change", updateSelectedFile);
  document.getElementById("modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
  download.addEventListener("click", e => { if (download.classList.contains("disabled")) e.preventDefault(); });
  document.getElementById("mobileMenu").addEventListener("click", () => {
    const nav = document.querySelector(".nav");
    const opened = nav.classList.toggle("nav-open");
    document.getElementById("mobileMenu").setAttribute("aria-expanded", String(opened));
  });
  document.querySelectorAll(".nav a").forEach(link => link.addEventListener("click", () => {
    document.querySelector(".nav").classList.remove("nav-open");
    document.getElementById("mobileMenu").setAttribute("aria-expanded", "false");
  }));

  function applyHomepageContent() {
    const fields = [
      ["heroCopy", ".intro-copy"],
      ["modsKicker", "#projects .section-kicker"],
      ["modsTitle", "#projects .section-heading h2"],
      ["modsCopy", "#projects .section-subtitle"],
      ["utilitiesKicker", "#utilities .section-kicker"],
      ["utilitiesTitle", "#utilities .section-heading h2"],
      ["utilitiesCopy", "#utilities .section-subtitle"],
      ["newsKicker", "#newsSection .section-kicker"],
      ["newsTitle", "#newsSection .section-heading h2"],
      ["newsCopy", "#newsSection .section-subtitle"],
      ["aboutKicker", ".about-text .section-kicker"],
      ["aboutTitle", ".about-text h2"],
      ["aboutCopy", ".about-text p"]
    ];
    for (const [key, selector] of fields) {
      const element = document.querySelector(selector);
      const value = cmsContent.homepage?.[key];
      if (element && typeof value === "string" && value.trim()) element.innerHTML = renderInlineMarkdown(value);
    }
  }

  let newsPage = 1;
  const NEWS_PER_PAGE = 3;
  let newsPageTransitioning = false;

  async function changeNewsPage(page, pageCount) {
    const list = document.getElementById("newsGrid");
    if (!list || newsPageTransitioning || page < 1 || page > pageCount || page === newsPage) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof list.animate !== "function") {
      newsPage = page;
      renderNews();
      return;
    }

    newsPageTransitioning = true;
    const startHeight = list.getBoundingClientRect().height;
    list.style.height = startHeight + "px";
    list.style.overflow = "hidden";

    try {
      const fadeOut = list.animate(
        [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(7px)" }],
        { duration: 130, easing: "ease-in", fill: "forwards" }
      );
      await fadeOut.finished;
      fadeOut.cancel();

      newsPage = page;
      renderNews();

      const endHeight = list.scrollHeight;
      const heightAnimation = list.animate(
        [{ height: startHeight + "px" }, { height: endHeight + "px" }],
        { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" }
      );
      const enterAnimation = list.animate(
        [{ opacity: 0, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 260, easing: "ease-out" }
      );
      await Promise.all([heightAnimation.finished, enterAnimation.finished]);
    } catch (error) {
      // If an animation is interrupted, keep the newly selected page usable.
    } finally {
      list.style.height = "";
      list.style.overflow = "";
      list.style.opacity = "";
      list.style.transform = "";
      newsPageTransitioning = false;
    }
  }

  function renderNews() {
    const section = document.getElementById("newsSection");
    const list = document.getElementById("newsGrid");
    const pagination = document.getElementById("newsPagination");
    if (!section || !list) return;
    const items = Array.isArray(cmsContent.news) ? cmsContent.news : [];
    const pageCount = Math.ceil(items.length / NEWS_PER_PAGE);
    newsPage = Math.min(Math.max(newsPage, 1), Math.max(pageCount, 1));
    section.classList.remove("hidden");
    list.replaceChildren();
    if (pagination) {
      pagination.replaceChildren();
      pagination.classList.toggle("hidden", pageCount <= 1);
    }
    if (!items.length) {
      list.innerHTML = `<p class="news-empty">${escapeHtml(tr("newsEmpty"))}</p>`;
      return;
    }
    const start = (newsPage - 1) * NEWS_PER_PAGE;
    items.slice(start, start + NEWS_PER_PAGE).forEach(item => {
      const card = document.createElement("article");
      card.className = "news-card";
      if (item.image) {
        const image = document.createElement("img");
        image.className = "news-image";
        image.src = item.image;
        image.alt = "";
        image.loading = "lazy";
        card.appendChild(image);
      }
      const meta = document.createElement("div");
      meta.className = "news-meta";
      meta.textContent = (item.date || "") + " · RQJEY STUDIO · ID: " + (item.id || "—");
      const title = document.createElement("h3");
      title.textContent = item.title || "";
      const body = document.createElement("div");
      body.className = "news-copy markdown-content";
      body.innerHTML = renderMarkdown(item.body || "");
      card.append(meta, title, body);
      list.appendChild(card);
    });

    if (pagination && pageCount > 1) {
      const addButton = (label, page, className = "", disabled = false, current = false) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "news-page-button" + (className ? " " + className : "");
        button.textContent = label;
        button.disabled = disabled;
        if (current) button.setAttribute("aria-current", "page");
        button.addEventListener("click", () => {
          changeNewsPage(page, pageCount);
        });
        pagination.appendChild(button);
      };
      addButton("←", newsPage - 1, "news-page-arrow", newsPage === 1);
      for (let page = 1; page <= pageCount; page++) {
        addButton(String(page), page, "", false, page === newsPage);
      }
      addButton("→", newsPage + 1, "news-page-arrow", newsPage === pageCount);
    }
  }

  function renderProjectCategories() {
    const categories = [...new Set([...(cmsContent.categories || []), ...projects.map(p => p.category).filter(Boolean)])].sort((a, b) => a.localeCompare(b, "ru"));
    categoryFilter.innerHTML = `<option value="all">${escapeHtml(tr("allCategories"))}</option>` + categories.map(category => {
      const translated = language === "en" ? ({"Персонализация":"Personalization","Навигация":"Navigation","Защита":"Protection","Общение":"Communication","Инструменты":"Tools"}[category] || category) : category;
      return `<option value="${escapeHtml(category)}">${escapeHtml(translated)}</option>`;
    }).join("");
  }

  async function init() {
    document.getElementById("year").textContent = new Date().getFullYear();
    grid.innerHTML = '<div class="empty-state">Загрузка списка модов из GitHub Releases...</div>';
    initUtilities();

    // CMS content and GitHub releases are independent: neither request blocks the other.
    let releasesReady = false;
    const cmsTask = (async () => {
      try {
        const cmsResponse = await fetchWithTimeout("content/site-content.json", { cache: "no-store" }, 5000);
        if (!cmsResponse.ok) return;
        cmsContent = await cmsResponse.json();
        if (Array.isArray(cmsContent.projects)) projectMetadata = cmsContent.projects;
        applyHomepageContent();
        renderNews();
        if (releasesReady) {
          projects = buildProjects(allReleases);
          renderProjectCategories();
          renderProjects(search.value);
        }
      } catch (_) {
        // The homepage remains usable with built-in metadata if the optional CMS file is unavailable.
      }
    })();

    try {
      allReleases = await getAllReleases();
      projects = buildProjects(allReleases);
      releasesReady = true;
      renderProjectCategories();
      renderProjects(search.value);
      checkNewReleases();
    } catch (err) {
      renderReleaseLoadError(grid, err, releasesRepo);
      document.getElementById("projectCount").textContent = "0";
      document.getElementById("visibleCount").textContent = "00 / 00";
      showToast(err.message);
    }
    // Do not hold up the catalogue while optional homepage text is loading.
    void cmsTask;
  }

  // Premium motion layer: reveal sections on scroll and add a subtle pointer glow to cards.
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    const revealTargets = document.querySelectorAll(".projects-section, .section-heading, .filter-bar, .about-strip, .footer");
    revealTargets.forEach((el, index) => {
      el.classList.add("js-reveal");
      el.style.transitionDelay = `${Math.min(index * 65, 260)}ms`;
      revealObserver.observe(el);
    });
    const cardObserver = new MutationObserver(() => {
      document.querySelectorAll(".project-card:not([data-reveal-ready])").forEach((card, index) => {
        card.dataset.revealReady = "true";
        card.classList.add("js-reveal");
        card.style.transitionDelay = `${Math.min(index % 6 * 55, 275)}ms`;
        revealObserver.observe(card);
      });
    });
    cardObserver.observe(grid, { childList: true });
  }
  if (!reduceMotion && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    grid.addEventListener("pointermove", event => {
      const card = event.target.closest(".project-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
  }

  init();
})();
