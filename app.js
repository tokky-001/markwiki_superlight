(function () {
  "use strict";

  const editor = document.querySelector("#editor");
  const preview = document.querySelector("#preview");
  const status = document.querySelector("#status");
  const pageTree = document.querySelector("#pageTree");
  const fileTree = document.querySelector("#fileTree");
  const tagList = document.querySelector("#tagList");
  const linkList = document.querySelector("#linkList");
  const searchResults = document.querySelector("#searchResults");
  const outlineList = document.querySelector("#outlineList");
  const backlinkList = document.querySelector("#backlinkList");
  const recentList = document.querySelector("#recentList");
  const searchForm = document.querySelector("#searchForm");
  const searchInput = document.querySelector("#searchInput");
  const searchCount = document.querySelector("#searchCount");
  const editToggle = document.querySelector("#editToggle");
  const chatToggle = document.querySelector("#chatToggle");
  const commandButton = document.querySelector("#commandButton");
  const settingsButton = document.querySelector("#settingsButton");
  const workspaceButton = document.querySelector("#workspaceButton");
  const gitButton = document.querySelector("#gitButton");
  const themeButton = document.querySelector("#themeButton");
  const chatMessages = document.querySelector("#chatMessages");
  const chatForm = document.querySelector("#chatForm");
  const chatInput = document.querySelector("#chatInput");
  const commandPalette = document.querySelector("#commandPalette");
  const commandInput = document.querySelector("#commandInput");
  const commandResults = document.querySelector("#commandResults");
  const workspace = document.querySelector(".workspace");
  const editorPane = document.querySelector(".editor-pane");
  const fileInput = document.querySelector("#fileInput");
  const saveButton = document.querySelector("#saveButton");
  const newPageButton = document.querySelector("#newPageButton");
  const templateButton = document.querySelector("#templateButton");
  const sampleButton = document.querySelector("#sampleButton");
  const indexButton = document.querySelector("#indexButton");
  const copyButton = document.querySelector("#copyButton");
  const printButton = document.querySelector("#printButton");
  const assetList = document.querySelector("#assetList");
  const utilityPanel = document.querySelector("#utilityPanel");
  const utilityTitle = document.querySelector("#utilityTitle");
  const utilityBody = document.querySelector("#utilityBody");
  const utilityClose = document.querySelector("#utilityClose");

  const storageKey = "swift-markdown:last-document";
  const editorOpenKey = "swift-markdown:editor-open";
  const chatOpenKey = "swift-markdown:chat-open";
  const aiEndpointKey = "swift-markdown:ai-endpoint";
  const layoutKey = "swift-markdown:layout";
  const themeKey = "swift-markdown:theme";
  const recentKey = "swift-markdown:recent";
  const pinnedKey = "swift-markdown:pinned";
  const settingsKey = "swift-markdown:settings";
  const draftsKey = "swift-markdown:drafts";
  const originalsKey = "swift-markdown:originals";
  const pluginsKey = "swift-markdown:plugins";
  const snapshotsKey = "swift-markdown:snapshots";
  const workspaceKey = "swift-markdown:workspace";
  const maxIndexedPages = 300;
  const defaultLayout = {
    wikiWidth: 240,
    editorWidth: 360,
    chatWidth: 300,
    wikiHeight: 150,
    editorHeight: 220,
    chatHeight: 220
  };
  const sample = `# Swift Markdown

軽く開いて、主要な Markdown 表現をそのまま確認できます。

- GitHub Flavored Markdown
- Mermaid
- KaTeX math
- コードハイライト
- ファイル選択、ドラッグ&ドロップ、\\\`?src=sample.md\\\`
- Wiki風のページ一覧とリンク一覧

## Mermaid

\\\`\\\`\\\`mermaid
flowchart LR
  A[Markdown] --> B{Render}
  B --> C[HTML]
  B --> D[Mermaid SVG]
  B --> E[Math]
\\\`\\\`\\\`

## Math

Inline: $E = mc^2$

$$
\\int_0^1 x^2 dx = \\frac{1}{3}
$$

## Code

\\\`\\\`js
const fast = ["marked", "DOMPurify", "Mermaid"];
console.log(fast.join(" + "));
\\\`\\\`\\\`

| Feature | Status |
| --- | --- |
| Tables | ok |
| Task lists | ok |

- [x] Preview
- [ ] Export polish
`;

  let renderToken = 0;
  let currentSource = "";
  let indexedPages = [];
  let searchIndex = [];
  let brokenLinks = new Map();
  let backlinks = new Map();
  let fileHandle = null;
  let workspaceHandle = null;
  let workspaceFiles = new Map();
  const loaded = new Map();

  marked.use({
    gfm: true,
    breaks: false,
    renderer: {
      code(code, language) {
        const lang = String(language || "").trim();
        if (lang === "mermaid") {
          return `<div class="mermaid">${escapeHtml(code)}</div>`;
        }
        const className = lang ? ` class="language-${escapeHtml(lang)}"` : "";
        return `<pre><code${className}>${escapeHtml(code)}</code></pre>`;
      }
    }
  });

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function setPanelState(name, open) {
    document.body.classList.toggle(`${name}-closed`, !open);
    localStorage.setItem(name === "editor" ? editorOpenKey : chatOpenKey, String(open));
  }

  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("swift-markdown", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("kv");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function idbSet(key, value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGet(key) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction("kv").objectStore("kv").get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function readSettings() {
    return {
      root: "./",
      maxPages: maxIndexedPages,
      aiEndpoint: localStorage.getItem(aiEndpointKey) || "",
      fontSize: 14,
      openEditor: localStorage.getItem(editorOpenKey) !== "false",
      openChat: localStorage.getItem(chatOpenKey) === "true",
      ...readJson(settingsKey, {})
    };
  }

  function writeSettings(next) {
    const settings = { ...readSettings(), ...next };
    writeJson(settingsKey, settings);
    localStorage.setItem(aiEndpointKey, settings.aiEndpoint || "");
    localStorage.setItem(editorOpenKey, String(settings.openEditor));
    localStorage.setItem(chatOpenKey, String(settings.openChat));
    document.documentElement.style.setProperty("--editor-font-size", `${settings.fontSize}px`);
    setPanelState("editor", settings.openEditor);
    setPanelState("chat", settings.openChat);
  }

  function setTheme(theme) {
    if (theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.dataset.theme = theme;
    }
    localStorage.setItem(themeKey, theme);
    themeButton.textContent = theme === "system" ? "Theme" : theme;
  }

  function cycleTheme() {
    const current = localStorage.getItem(themeKey) || "system";
    setTheme(current === "system" ? "light" : current === "light" ? "dark" : "system");
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function readLayout() {
    try {
      return { ...defaultLayout, ...JSON.parse(localStorage.getItem(layoutKey) || "{}") };
    } catch {
      return { ...defaultLayout };
    }
  }

  function writeLayout(next) {
    const layout = { ...readLayout(), ...next };
    localStorage.setItem(layoutKey, JSON.stringify(layout));
    applyLayout(layout);
  }

  function applyLayout(layout) {
    const root = document.documentElement;
    root.style.setProperty("--wiki-width", `${layout.wikiWidth}px`);
    root.style.setProperty("--editor-width", `${layout.editorWidth}px`);
    root.style.setProperty("--chat-width", `${layout.chatWidth}px`);
    root.style.setProperty("--wiki-height", `${layout.wikiHeight}px`);
    root.style.setProperty("--editor-height", `${layout.editorHeight}px`);
    root.style.setProperty("--chat-height", `${layout.chatHeight}px`);
  }

  function registerPlugin(plugin) {
    const plugins = window.SwiftMarkdown.plugins;
    plugins.push(plugin);
    plugin.setup?.(window.SwiftMarkdown);
  }

  function isNarrowLayout() {
    return matchMedia("(max-width: 800px)").matches;
  }

  function isMarkdownPath(pathname) {
    return /\.(md|markdown)$/i.test(pathname);
  }

  function sourceLabel(url) {
    if (String(url).startsWith("workspace://")) return decodeURIComponent(String(url).replace("workspace://", ""));
    const parsed = new URL(url, location.href);
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, "") || parsed.pathname);
  }

  function relativeSource(url) {
    if (String(url).startsWith("workspace://")) return url;
    const parsed = new URL(url, location.href);
    if (parsed.origin !== location.origin) return parsed.href;
    return `${parsed.pathname.slice(1)}${parsed.search}${parsed.hash}`;
  }

  function slugify(value) {
    return String(value)
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-") || "section";
  }

  function stripMarkdown(markdown) {
    return markdown
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
      .replace(/[#>*_\-~|[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseFrontMatter(markdown) {
    const match = /^---\s*\n([\s\S]*?)\n---\s*/.exec(markdown);
    const data = {};
    if (!match) return { data, body: markdown };
    match[1].split(/\r?\n/).forEach((line) => {
      const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
      if (!pair) return;
      const value = pair[2].trim();
      data[pair[1]] = value.startsWith("[")
        ? value.replace(/^\[|\]$/g, "").split(",").map((item) => item.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean)
        : value;
    });
    return { data, body: markdown.slice(match[0].length) };
  }

  function extractTags(markdown) {
    const { data } = parseFrontMatter(markdown);
    const tags = new Set(Array.isArray(data.tags) ? data.tags : typeof data.tags === "string" ? data.tags.split(/[,\s]+/) : []);
    markdown.replace(/(^|\s)#([\p{L}\p{N}_/-]+)/gu, (_all, _space, tag) => {
      if (!/^\d+$/.test(tag)) tags.add(tag);
      return "";
    });
    return [...tags].filter(Boolean).sort((a, b) => a.localeCompare(b));
  }

  function extractAssets(markdown, baseUrl) {
    const assets = [];
    const imagePattern = /!\[([^\]]*)]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match = imagePattern.exec(markdown);
    while (match) {
      assets.push({ label: match[1] || match[2], type: "image", url: new URL(match[2], baseUrl).href });
      match = imagePattern.exec(markdown);
    }
    extractMarkdownLinks(markdown, baseUrl).forEach((link) => {
      if (/\.(png|jpe?g|gif|webp|svg|pdf|zip|docx?|xlsx?|pptx?)$/i.test(new URL(link.url, baseUrl).pathname)) {
        assets.push({ label: link.label, type: "asset", url: link.url });
      }
    });
    return assets;
  }

  function pageUrlFromPath(path) {
    return `workspace://${encodeURIComponent(path).replaceAll("%2F", "/")}`;
  }

  function pathFromWorkspaceUrl(url) {
    return decodeURIComponent(String(url).replace("workspace://", ""));
  }

  function currentOriginal() {
    return readJson(originalsKey, {})[currentSource] || "";
  }

  function extractMarkdownLinks(markdown, baseUrl) {
    const links = [];
    const pattern = /!?\[([^\]]*)]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match = pattern.exec(markdown);
    while (match) {
      const label = match[1].trim() || match[2];
      const href = match[2].trim();
      try {
        links.push({ label, href, url: new URL(href, baseUrl).href });
      } catch {
        links.push({ label, href, url: href });
      }
      match = pattern.exec(markdown);
    }
    return links;
  }

  function extractHeadings(markdown) {
    return markdown
      .split(/\r?\n/)
      .map((line) => /^(#{1,6})\s+(.+?)\s*$/.exec(line))
      .filter(Boolean)
      .map((match) => ({ depth: match[1].length, text: match[2].replace(/#+$/, "").trim() }));
  }

  function makeNavLink(label, url, className) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    link.className = className || "";
    link.addEventListener("click", (event) => {
      if (String(url).startsWith("workspace://")) {
        event.preventDefault();
        loadMarkdownSource(url, true);
        return;
      }
      const target = new URL(link.href, location.href);
      if (target.origin === location.origin && isMarkdownPath(target.pathname)) {
        event.preventDefault();
        loadMarkdownSource(target.href, true);
      }
    });
    return link;
  }

  function updateActivePage() {
    pageTree.querySelectorAll(".page-link").forEach((link) => {
      link.classList.toggle("active", link.href === currentSource);
    });
  }

  function debounce(callback, delay) {
    let timer = 0;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => callback(...args), delay);
    };
  }

  function setupResizeHandles() {
    const handles = document.querySelectorAll(".resize-handle");
    handles.forEach((handle) => {
      handle.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        const target = handle.dataset.resize;
        const startLayout = readLayout();
        const workspaceRect = workspace.getBoundingClientRect();
        const editorRect = editorPane.getBoundingClientRect();
        const vertical = isNarrowLayout();

        handle.setPointerCapture(event.pointerId);
        document.body.classList.add("resizing");
        handle.classList.add("active");

        function move(pointerEvent) {
          if (vertical) {
            const y = pointerEvent.clientY;
            if (target === "wiki") {
              writeLayout({ wikiHeight: clamp(y - workspaceRect.top, 90, workspaceRect.height - 240) });
            } else if (target === "editor") {
              writeLayout({ editorHeight: clamp(y - editorRect.top, 80, workspaceRect.height - 180) });
            } else if (target === "chat") {
              writeLayout({ chatHeight: clamp(workspaceRect.bottom - y, 120, workspaceRect.height - 180) });
            }
            return;
          }

          const x = pointerEvent.clientX;
          if (target === "wiki") {
            writeLayout({ wikiWidth: clamp(x - workspaceRect.left, 150, workspaceRect.width - 520) });
          } else if (target === "editor") {
            writeLayout({ editorWidth: clamp(x - editorRect.left, 220, workspaceRect.width - startLayout.wikiWidth - startLayout.chatWidth - 180) });
          } else if (target === "chat") {
            writeLayout({ chatWidth: clamp(workspaceRect.right - x, 220, workspaceRect.width - startLayout.wikiWidth - 280) });
          }
        }

        function finish() {
          document.body.classList.remove("resizing");
          handle.classList.remove("active");
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", finish);
          handle.removeEventListener("pointercancel", finish);
        }

        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", finish);
        handle.addEventListener("pointercancel", finish);
      });

      handle.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const layout = readLayout();
        const delta = event.shiftKey ? 40 : 12;
        const sign = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1;
        const target = handle.dataset.resize;
        if (isNarrowLayout()) {
          if (target === "wiki") writeLayout({ wikiHeight: clamp(layout.wikiHeight + sign * delta, 90, 520) });
          if (target === "editor") writeLayout({ editorHeight: clamp(layout.editorHeight + sign * delta, 80, 520) });
          if (target === "chat") writeLayout({ chatHeight: clamp(layout.chatHeight - sign * delta, 120, 560) });
          return;
        }
        if (target === "wiki") writeLayout({ wikiWidth: clamp(layout.wikiWidth + sign * delta, 150, 520) });
        if (target === "editor") writeLayout({ editorWidth: clamp(layout.editorWidth + sign * delta, 220, 760) });
        if (target === "chat") writeLayout({ chatWidth: clamp(layout.chatWidth - sign * delta, 220, 640) });
      });
    });
  }

  function loadScript(src) {
    if (loaded.has(src)) return loaded.get(src);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.append(script);
    });
    loaded.set(src, promise);
    return promise;
  }

  function needsMath(markdown) {
    return /(^|[^\\])\$\$[\s\S]+?\$\$|(^|[^\\])\$[^$\n]+\$/m.test(markdown);
  }

  function scheduleRender() {
    window.clearTimeout(scheduleRender.timer);
    scheduleRender.timer = window.setTimeout(render, 80);
  }

  async function render() {
    const token = ++renderToken;
    const markdown = editor.value;
    localStorage.setItem(storageKey, markdown);
    setStatus("rendering");

    const dirty = marked.parse(markdown);
    preview.innerHTML = DOMPurify.sanitize(dirty, {
      ADD_TAGS: ["foreignObject"],
      ADD_ATTR: ["target", "rel", "class", "style", "start", "align"]
    });
    window.SwiftMarkdown.plugins.forEach((plugin) => plugin.afterRender?.({ preview, markdown, source: currentSource }));
    prepareHeadings();
    renderOutline();
    renderAssets();

    preview.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const target = new URL(href, currentSource || location.href);
      if (target.origin === location.origin && isMarkdownPath(target.pathname)) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          loadMarkdownSource(target.href, true);
        });
      } else if (/^https?:\/\//i.test(href)) {
        link.target = "_blank";
        link.rel = "noreferrer";
      }
    });
    renderLinkList();
    applySearch();

    try {
      const jobs = [];
      const hasCode = preview.querySelector("pre code");
      const hasMermaid = preview.querySelector(".mermaid");

      if (hasCode) {
        jobs.push(loadScript("https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/lib/common.min.js"));
      }
      if (hasMermaid) {
        jobs.push(loadScript("https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"));
      }
      if (needsMath(markdown)) {
        jobs.push(loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.js"));
        jobs.push(loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/contrib/auto-render.min.js"));
      }

      await Promise.all(jobs);
      if (token !== renderToken) return;

      if (window.hljs && hasCode) {
        preview.querySelectorAll("pre code").forEach((block) => window.hljs.highlightElement(block));
      }

      if (window.renderMathInElement && needsMath(markdown)) {
        const mathErrors = [];
        window.renderMathInElement(preview, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false,
          errorCallback(message) {
            mathErrors.push(message);
          }
        });
        if (mathErrors.length) showRenderError(`Math: ${mathErrors[0]}`);
      }

      if (window.mermaid && hasMermaid) {
        window.mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "default"
        });
        try {
          await window.mermaid.run({ nodes: preview.querySelectorAll(".mermaid") });
        } catch (error) {
          showRenderError(`Mermaid: ${error.message || error}`);
        }
      }

      setStatus(`${markdown.length.toLocaleString()} chars`);
      applySearch();
    } catch (error) {
      console.error(error);
      setStatus("render warning");
    }
  }

  async function loadFromUrl() {
    const source = new URL(location.href).searchParams.get("src");
    if (!source) return false;
    await loadMarkdownSource(new URL(source, location.href).href, false);
    return true;
  }

  async function loadMarkdownSource(source, pushState) {
    setStatus("loading source");
    if (String(source).startsWith("workspace://")) {
      const path = pathFromWorkspaceUrl(source);
      const file = workspaceFiles.get(path);
      if (!file) throw new Error(`Unable to load ${path}`);
      currentSource = source;
      editor.value = file.content;
      writeJson(originalsKey, { ...readJson(originalsKey, {}), [currentSource]: editor.value });
      addRecent(currentSource);
      await render();
      updateActivePage();
      renderBacklinks();
      renderRecent();
      return;
    }
    const url = new URL(source, location.href);
    const hash = url.hash;
    url.hash = "";
    const response = await fetch(url.href);
    if (!response.ok) throw new Error(`Unable to load ${source}`);
    currentSource = url.href;
    editor.value = await response.text();
    writeJson(originalsKey, { ...readJson(originalsKey, {}), [currentSource]: editor.value });
    addRecent(url.href);
    if (pushState) {
      const next = new URL(location.href);
      next.searchParams.set("src", relativeSource(url.href));
      history.pushState(null, "", next);
    }
    await render();
    if (hash) {
      const anchor = document.getElementById(decodeURIComponent(hash.slice(1)));
      anchor?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    updateActivePage();
    renderBacklinks();
    renderRecent();
  }

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      currentSource = "";
      editor.value = String(reader.result || "");
      render();
      renderBacklinks();
    };
    reader.readAsText(file);
  }

  function storeDraft() {
    const key = currentSource || "unsaved";
    const drafts = readJson(draftsKey, {});
    const list = drafts[key] || [];
    if (list[0]?.content === editor.value) return;
    drafts[key] = [{ at: new Date().toISOString(), content: editor.value }, ...list].slice(0, 20);
    writeJson(draftsKey, drafts);
  }

  const scheduleDraft = debounce(storeDraft, 1000);

  function clearMarks(root) {
    root.querySelectorAll("mark.search-hit").forEach((mark) => {
      mark.replaceWith(document.createTextNode(mark.textContent));
    });
    root.normalize();
  }

  function markTextNode(node, term) {
    const text = node.nodeValue;
    const lower = text.toLowerCase();
    const needle = term.toLowerCase();
    let index = lower.indexOf(needle);
    if (index === -1) return 0;

    const fragment = document.createDocumentFragment();
    let count = 0;
    let cursor = 0;
    while (index !== -1) {
      fragment.append(document.createTextNode(text.slice(cursor, index)));
      const mark = document.createElement("mark");
      mark.className = "search-hit";
      mark.textContent = text.slice(index, index + term.length);
      fragment.append(mark);
      count += 1;
      cursor = index + term.length;
      index = lower.indexOf(needle, cursor);
    }
    fragment.append(document.createTextNode(text.slice(cursor)));
    node.replaceWith(fragment);
    return count;
  }

  function highlightPreview(term) {
    clearMarks(preview);
    if (!term) return 0;
    const walker = document.createTreeWalker(preview, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (parent && parent.closest("script, style, pre, code, .mermaid, mark")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes.reduce((sum, node) => sum + markTextNode(node, term), 0);
  }

  function filterPages(term) {
    const needle = term.toLowerCase();
    pageTree.querySelectorAll(".page-link").forEach((link) => {
      const hidden = Boolean(needle) && !link.textContent.toLowerCase().includes(needle);
      link.hidden = hidden;
      if (link.parentElement?.classList.contains("nav-row")) link.parentElement.hidden = hidden;
    });
  }

  function applySearch() {
    const term = searchInput.value.trim();
    const hits = highlightPreview(term);
    filterPages(term);
    const resultCount = renderFullTextResults(term);
    searchCount.textContent = term ? `${hits + resultCount}` : "0";
  }

  function prepareHeadings() {
    const used = new Map();
    preview.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
      const base = slugify(heading.textContent);
      const count = used.get(base) || 0;
      used.set(base, count + 1);
      heading.id = count ? `${base}-${count + 1}` : base;
    });
  }

  function renderOutline() {
    const headings = [...preview.querySelectorAll("h1, h2, h3")];
    outlineList.innerHTML = "";
    if (!headings.length) {
      outlineList.textContent = "No headings";
      outlineList.className = "nav-list muted";
      return;
    }
    outlineList.className = "nav-list";
    headings.forEach((heading) => {
      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.className = "nav-link";
      link.style.paddingLeft = `${8 + (Number(heading.tagName.slice(1)) - 1) * 10}px`;
      link.textContent = heading.textContent.trim();
      link.addEventListener("click", (event) => {
        event.preventDefault();
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `${location.pathname}${location.search}#${heading.id}`);
      });
      outlineList.append(link);
    });
  }

  function showRenderError(message) {
    const box = document.createElement("div");
    box.className = "render-error";
    box.textContent = message;
    preview.prepend(box);
  }

  function renderFullTextResults(term) {
    searchResults.innerHTML = "";
    if (!term) {
      searchResults.textContent = "No query";
      searchResults.className = "nav-list muted";
      return 0;
    }
    const words = term.toLowerCase().split(/\s+/).filter(Boolean);
    const results = searchIndex
      .map((item) => {
        const haystack = `${item.title} ${item.text}`.toLowerCase();
        const score = words.reduce((sum, word) => sum + (haystack.includes(word) ? 1 : 0), 0);
        const first = words.map((word) => haystack.indexOf(word)).filter((index) => index >= 0).sort((a, b) => a - b)[0] || 0;
        return { item, score, first };
      })
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score || sourceLabel(a.item.url).localeCompare(sourceLabel(b.item.url)))
      .slice(0, 20);

    if (!results.length) {
      searchResults.textContent = "No results";
      searchResults.className = "nav-list muted";
      return 0;
    }

    searchResults.className = "nav-list";
    results.forEach(({ item, first }) => {
      const link = makeNavLink(item.title || sourceLabel(item.url), item.url, "nav-link search-result");
      const snippet = document.createElement("small");
      snippet.textContent = item.text.slice(Math.max(0, first - 40), first + 100);
      link.append(snippet);
      searchResults.append(link);
    });
    return results.length;
  }

  function renderLinkList() {
    const links = [...preview.querySelectorAll("a[href]")];
    linkList.innerHTML = "";
    if (!links.length) {
      linkList.textContent = "No links";
      linkList.className = "nav-list muted";
      return;
    }

    linkList.className = "nav-list";
    const fragment = document.createDocumentFragment();
    links.forEach((item) => {
      const href = item.getAttribute("href") || "";
      const target = new URL(href, currentSource || location.href);
      const label = item.textContent.trim() || href;
      const className = brokenLinks.get(currentSource)?.some((link) => link.url === target.href) ? "nav-link broken" : "nav-link";
      fragment.append(makeNavLink(label, target.href, className));
    });
    linkList.append(fragment);
  }

  function addRecent(url) {
    const recent = readJson(recentKey, []).filter((item) => item !== url);
    recent.unshift(url);
    writeJson(recentKey, recent.slice(0, 12));
  }

  function togglePin(url) {
    const pins = readJson(pinnedKey, []);
    const next = pins.includes(url) ? pins.filter((item) => item !== url) : [url, ...pins].slice(0, 20);
    writeJson(pinnedKey, next);
    renderRecent();
    renderPageTree(indexedPages);
  }

  function renderRecent() {
    const pins = readJson(pinnedKey, []);
    const recent = readJson(recentKey, []);
    const items = [...pins.map((url) => ({ url, pinned: true })), ...recent.filter((url) => !pins.includes(url)).map((url) => ({ url, pinned: false }))];
    recentList.innerHTML = "";
    if (!items.length) {
      recentList.textContent = "No recent pages";
      recentList.className = "nav-list muted";
      return;
    }
    recentList.className = "nav-list";
    items.forEach(({ url, pinned }) => {
      const row = document.createElement("div");
      row.className = "nav-row";
      row.append(makeNavLink(`${pinned ? "Pinned: " : ""}${sourceLabel(url)}`, url, "nav-link"));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pin-button";
      button.title = pinned ? "Unpin" : "Pin";
      button.textContent = pinned ? "-" : "+";
      button.addEventListener("click", () => togglePin(url));
      row.append(button);
      recentList.append(row);
    });
  }

  function renderBacklinks() {
    const items = backlinks.get(currentSource) || [];
    backlinkList.innerHTML = "";
    if (!items.length) {
      backlinkList.textContent = "No backlinks";
      backlinkList.className = "nav-list muted";
      return;
    }
    backlinkList.className = "nav-list";
    items.forEach((url) => backlinkList.append(makeNavLink(sourceLabel(url), url, "nav-link")));
  }

  function renderAssets() {
    const assets = extractAssets(editor.value, currentSource || location.href);
    assetList.innerHTML = "";
    if (!assets.length) {
      assetList.textContent = "No assets";
      assetList.className = "nav-list muted";
      return;
    }
    assetList.className = "nav-list";
    assets.forEach((asset) => {
      const link = document.createElement("a");
      link.href = asset.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.className = "nav-link";
      link.textContent = `${asset.type}: ${asset.label}`;
      assetList.append(link);
    });
  }

  function renderTags() {
    const counts = new Map();
    searchIndex.forEach((item) => item.tags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1)));
    tagList.innerHTML = "";
    if (!counts.size) {
      tagList.textContent = "No tags";
      tagList.className = "nav-list muted";
      return;
    }
    tagList.className = "nav-list";
    [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([tag, count]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "command-item";
      button.textContent = `#${tag} (${count})`;
      button.addEventListener("click", () => {
        searchInput.value = `#${tag}`;
        renderTagResults(tag);
      });
      tagList.append(button);
    });
  }

  function renderTagResults(tag) {
    searchResults.innerHTML = "";
    const pages = searchIndex.filter((item) => item.tags.includes(tag));
    searchResults.className = pages.length ? "nav-list" : "nav-list muted";
    if (!pages.length) {
      searchResults.textContent = "No results";
      return;
    }
    pages.forEach((item) => searchResults.append(makeNavLink(item.title || sourceLabel(item.url), item.url, "nav-link search-result")));
    searchCount.textContent = `${pages.length}`;
  }

  function renderFileTree(pages) {
    fileTree.innerHTML = "";
    if (!pages.length) {
      fileTree.textContent = "No index yet";
      fileTree.className = "nav-list muted";
      return;
    }
    fileTree.className = "nav-list";
    pages.forEach((page) => {
      const label = sourceLabel(page);
      const depth = Math.max(0, label.split("/").length - 1);
      const link = makeNavLink(label.split("/").pop(), page, "nav-link page-link");
      link.style.paddingLeft = `${8 + depth * 14}px`;
      fileTree.append(link);
    });
  }

  async function scanDirectory(root) {
    const rootUrl = new URL(root || "./", location.href);
    const pageLimit = readSettings().maxPages || maxIndexedPages;
    const visited = new Set();
    const pages = [];

    async function crawl(directoryUrl) {
      const normalized = new URL(directoryUrl, location.href);
      normalized.hash = "";
      normalized.search = "";
      const key = normalized.href;
      if (visited.has(key) || pages.length >= pageLimit) return;
      visited.add(key);

      const response = await fetch(key);
      if (!response.ok) return;
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const links = [...doc.querySelectorAll("a[href]")];

      for (const item of links) {
        const raw = item.getAttribute("href") || "";
        if (!raw || raw.startsWith("?") || raw.startsWith("#") || raw === "../") continue;
        const url = new URL(raw, key);
        url.hash = "";
        url.search = "";
        if (url.origin !== location.origin) continue;
        if (!url.pathname.startsWith(rootUrl.pathname)) continue;

        if (url.pathname.endsWith("/")) {
          await crawl(url.href);
        } else if (isMarkdownPath(url.pathname)) {
          pages.push(url.href);
          if (pages.length >= pageLimit) return;
        }
      }
    }

    await crawl(rootUrl.href);
    return [...new Set(pages)].sort((a, b) => sourceLabel(a).localeCompare(sourceLabel(b)));
  }

  async function buildSearchIndex(pages) {
    const pageSet = new Set(pages);
    const backlinkMap = new Map();
    const brokenMap = new Map();
    const records = [];

    for (const page of pages) {
      try {
        let markdown = "";
        if (page.startsWith("workspace://")) {
          markdown = workspaceFiles.get(pathFromWorkspaceUrl(page))?.content || "";
        } else {
          const response = await fetch(page);
          if (!response.ok) continue;
          markdown = await response.text();
        }
        const headings = extractHeadings(markdown);
        const links = extractMarkdownLinks(markdown, page);
        const missing = [];

        links.forEach((link) => {
          const target = new URL(link.url, page);
          target.hash = "";
          if (target.origin === location.origin && isMarkdownPath(target.pathname)) {
            const normalized = target.href;
            if (pageSet.has(normalized)) {
              const existing = backlinkMap.get(normalized) || [];
              if (!existing.includes(page)) existing.push(page);
              backlinkMap.set(normalized, existing);
            } else {
              missing.push({ ...link, url: normalized });
            }
          }
        });

        if (missing.length) brokenMap.set(page, missing);
        records.push({
          url: page,
          title: headings[0]?.text || sourceLabel(page),
          text: stripMarkdown(markdown),
          headings,
          links,
          tags: extractTags(markdown),
          assets: extractAssets(markdown, page)
        });
      } catch (error) {
        console.warn(error);
      }
    }

    searchIndex = records;
    backlinks = backlinkMap;
    brokenLinks = brokenMap;
    idbSet("searchIndex", { at: Date.now(), pages, records }).catch(console.warn);
  }

  function renderPageTree(pages) {
    pageTree.innerHTML = "";
    if (!pages.length) {
      pageTree.textContent = "No Markdown files";
      pageTree.className = "nav-list muted";
      return;
    }

    pageTree.className = "nav-list";
    const pins = readJson(pinnedKey, []);
    pages.forEach((page) => {
      const row = document.createElement("div");
      row.className = "nav-row";
      const link = makeNavLink(sourceLabel(page), page, brokenLinks.has(page) ? "nav-link page-link broken" : "nav-link page-link");
      if (page === currentSource) link.classList.add("active");
      row.append(link);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "pin-button";
      button.title = pins.includes(page) ? "Unpin" : "Pin";
      button.textContent = pins.includes(page) ? "-" : "+";
      button.addEventListener("click", () => togglePin(page));
      row.append(button);
      pageTree.append(row);
    });
  }

  async function buildIndex() {
    pageTree.textContent = "Scanning...";
    pageTree.className = "nav-list muted";
    setStatus("scanning pages");
    try {
      const settings = readSettings();
      const root = new URL(location.href).searchParams.get("root") || settings.root || "./";
      const pages = (await scanDirectory(root)).slice(0, settings.maxPages || maxIndexedPages);
      if (!pages.length) {
        indexedPages = [];
        searchIndex = [];
        backlinks = new Map();
        brokenLinks = new Map();
        pageTree.textContent = "No Markdown files";
        setStatus("no pages found");
        return;
      }

      indexedPages = pages;
      await buildSearchIndex(pages);
      renderPageTree(pages);
      renderFileTree(pages);
      renderTags();
      renderBacklinks();
      renderRecent();
      applySearch();
      const missing = [...brokenLinks.values()].reduce((sum, list) => sum + list.length, 0);
      setStatus(`${pages.length} pages indexed${missing ? `, ${missing} missing links` : ""}`);
    } catch (error) {
      console.error(error);
      indexedPages = [];
      pageTree.textContent = "Index unavailable";
      setStatus("index failed");
    }
  }

  async function openWorkspace() {
    if (!window.showDirectoryPicker) {
      setStatus("workspace unsupported");
      openSettings();
      return;
    }
    workspaceHandle = await window.showDirectoryPicker();
    workspaceFiles = new Map();

    async function walk(directory, prefix = "") {
      for await (const [name, handle] of directory.entries()) {
        const path = prefix ? `${prefix}/${name}` : name;
        if (handle.kind === "directory") {
          await walk(handle, path);
        } else if (isMarkdownPath(path)) {
          const file = await handle.getFile();
          workspaceFiles.set(path, { handle, content: await file.text(), lastModified: file.lastModified });
        }
      }
    }

    await walk(workspaceHandle);
    indexedPages = [...workspaceFiles.keys()].sort((a, b) => a.localeCompare(b)).map(pageUrlFromPath);
    await buildSearchIndex(indexedPages);
    renderPageTree(indexedPages);
    renderFileTree(indexedPages);
    renderTags();
    renderBacklinks();
    renderRecent();
    applySearch();
    writeJson(workspaceKey, { name: workspaceHandle.name, count: indexedPages.length, at: new Date().toISOString() });
    setStatus(`${indexedPages.length} workspace pages`);
  }

  function addChatMessage(role, text) {
    const item = document.createElement("div");
    item.className = `chat-message ${role}`;
    item.textContent = text;
    chatMessages.append(item);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function pageContext() {
    const headings = [...preview.querySelectorAll("h1, h2, h3")]
      .map((heading) => heading.textContent.trim())
      .filter(Boolean)
      .slice(0, 12);
    const links = [...preview.querySelectorAll("a[href]")]
      .map((link) => `${link.textContent.trim() || link.href}: ${link.href}`)
      .slice(0, 12);
    return {
      source: currentSource || "unsaved editor content",
      headings,
      links,
      markdown: editor.value.slice(0, 12000)
    };
  }

  function localChatAnswer(question) {
    const context = pageContext();
    const lower = question.toLowerCase();
    if (lower.includes("link") || question.includes("リンク")) {
      return context.links.length
        ? `このページの主なリンクです:\n${context.links.map((link) => `- ${link}`).join("\n")}`
        : "このページにはリンクが見つかりません。";
    }
    if (lower.includes("summary") || question.includes("要約")) {
      return `このページは ${context.source} です。見出しは ${context.headings.length ? context.headings.join(" / ") : "まだありません"}。`;
    }
    if (lower.includes("heading") || question.includes("見出し")) {
      return context.headings.length
        ? `見出し:\n${context.headings.map((heading) => `- ${heading}`).join("\n")}`
        : "見出しはまだありません。";
    }
    return "ローカルモードでは、要約、見出し、リンクの確認に対応しています。外部AIに接続する場合は localStorage の `swift-markdown:ai-endpoint` にエンドポイントURLを設定してください。";
  }

  async function askAi(question) {
    const endpoint = localStorage.getItem(aiEndpointKey);
    if (!endpoint) return localChatAnswer(question);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        messages: [
          { role: "system", content: "You answer questions about the provided Markdown page." },
          { role: "user", content: question }
        ],
        context: pageContext()
      })
    });
    if (!response.ok) throw new Error(`AI request failed: ${response.status}`);
    const data = await response.json();
    return data.answer || data.content || data.message || JSON.stringify(data);
  }

  async function saveMarkdown() {
    const fallbackName = currentSource ? sourceLabel(currentSource).split("/").pop() : "document.md";
    if (window.showSaveFilePicker) {
      fileHandle = fileHandle || await window.showSaveFilePicker({
        suggestedName: fallbackName || "document.md",
        types: [{ description: "Markdown", accept: { "text/markdown": [".md", ".markdown"] } }]
      });
      const writable = await fileHandle.createWritable();
      await writable.write(editor.value);
      await writable.close();
      setStatus("saved");
      return;
    }

    const blob = new Blob([editor.value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fallbackName || "document.md";
    link.click();
    URL.revokeObjectURL(url);
    setStatus("downloaded");
  }

  function downloadText(filename, text, type = "text/plain;charset=utf-8") {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function showUtility(title, html) {
    utilityTitle.textContent = title;
    utilityBody.innerHTML = html;
    utilityPanel.hidden = false;
  }

  function closeUtility() {
    utilityPanel.hidden = true;
  }

  function openSettings() {
    const settings = readSettings();
    showUtility("Settings", `
      <label>Root <input id="settingRoot" value="${escapeHtml(settings.root)}"></label>
      <label>Max pages <input id="settingMax" type="number" min="20" max="2000" value="${settings.maxPages}"></label>
      <label>AI endpoint <input id="settingAi" value="${escapeHtml(settings.aiEndpoint)}"></label>
      <label>Editor font size <input id="settingFont" type="number" min="11" max="24" value="${settings.fontSize}"></label>
      <label><input id="settingEditor" type="checkbox" ${settings.openEditor ? "checked" : ""}> Open editor by default</label>
      <label><input id="settingChat" type="checkbox" ${settings.openChat ? "checked" : ""}> Open chat by default</label>
      <button id="settingsSave" type="button">Apply</button>
    `);
    document.querySelector("#settingsSave").addEventListener("click", () => {
      writeSettings({
        root: document.querySelector("#settingRoot").value || "./",
        maxPages: Number(document.querySelector("#settingMax").value) || maxIndexedPages,
        aiEndpoint: document.querySelector("#settingAi").value.trim(),
        fontSize: Number(document.querySelector("#settingFont").value) || 14,
        openEditor: document.querySelector("#settingEditor").checked,
        openChat: document.querySelector("#settingChat").checked
      });
      closeUtility();
      buildIndex();
    });
  }

  function openDrafts() {
    const key = currentSource || "unsaved";
    const drafts = readJson(draftsKey, {})[key] || [];
    showUtility("Draft history", drafts.length ? drafts.map((draft, index) => `
      <div class="utility-row">
        <strong>${new Date(draft.at).toLocaleString()}</strong>
        <button data-draft="${index}" type="button">Restore</button>
        <pre>${escapeHtml(draft.content.slice(0, 700))}</pre>
      </div>
    `).join("") : "<p>No drafts yet.</p>");
    utilityBody.querySelectorAll("[data-draft]").forEach((button) => {
      button.addEventListener("click", () => {
        editor.value = drafts[Number(button.dataset.draft)].content;
        render();
        closeUtility();
      });
    });
  }

  function openDiff() {
    const original = readJson(originalsKey, {})[currentSource] || "";
    const current = editor.value;
    const oldLines = original.split(/\r?\n/);
    const newLines = current.split(/\r?\n/);
    const rows = [];
    const length = Math.max(oldLines.length, newLines.length);
    for (let index = 0; index < length; index += 1) {
      if (oldLines[index] === newLines[index]) continue;
      if (oldLines[index] !== undefined) rows.push(`<div class="diff-line removed">- ${escapeHtml(oldLines[index])}</div>`);
      if (newLines[index] !== undefined) rows.push(`<div class="diff-line added">+ ${escapeHtml(newLines[index])}</div>`);
    }
    showUtility("Diff", rows.length ? `<pre class="diff">${rows.join("")}</pre>` : "<p>No changes from loaded content.</p>");
  }

  function openGraph() {
    const nodes = searchIndex.map((item, index) => ({ ...item, x: 60 + (index % 5) * 130, y: 60 + Math.floor(index / 5) * 90 }));
    const byUrl = new Map(nodes.map((node) => [node.url, node]));
    const edges = [];
    searchIndex.forEach((item) => {
      item.links.forEach((link) => {
        const target = new URL(link.url, item.url);
        target.hash = "";
        if (byUrl.has(target.href)) edges.push([item.url, target.href]);
      });
    });
    const width = Math.max(720, 120 + Math.min(nodes.length, 5) * 130);
    const height = Math.max(420, 120 + Math.ceil(nodes.length / 5) * 90);
    const svg = `
      <svg class="graph-view" viewBox="0 0 ${width} ${height}" role="img">
        ${edges.map(([from, to]) => `<line x1="${byUrl.get(from).x}" y1="${byUrl.get(from).y}" x2="${byUrl.get(to).x}" y2="${byUrl.get(to).y}"></line>`).join("")}
        ${nodes.map((node) => `<a href="${node.url}" data-graph-page="${node.url}"><circle cx="${node.x}" cy="${node.y}" r="18"></circle><text x="${node.x + 24}" y="${node.y + 5}">${escapeHtml(sourceLabel(node.url).split("/").pop())}</text></a>`).join("")}
      </svg>`;
    showUtility("Graph view", svg || "<p>No graph yet.</p>");
    utilityBody.querySelectorAll("[data-graph-page]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        closeUtility();
        loadMarkdownSource(link.dataset.graphPage, true);
      });
    });
  }

  function exportRenderedHtml() {
    const html = `<!doctype html><meta charset="utf-8"><title>${escapeHtml(sourceLabel(currentSource || "document"))}</title><article>${preview.innerHTML}</article>`;
    downloadText("swift-markdown-export.html", html, "text/html;charset=utf-8");
  }

  function exportPackage() {
    const data = {
      source: currentSource,
      markdown: editor.value,
      html: preview.innerHTML,
      assets: extractAssets(editor.value, currentSource || location.href),
      exportedAt: new Date().toISOString()
    };
    downloadText("swift-markdown-package.json", JSON.stringify(data, null, 2), "application/json;charset=utf-8");
  }

  function createNewPage() {
    const name = prompt("New page filename", "new-page.md");
    if (!name) return;
    currentSource = new URL(name, location.href).href;
    editor.value = `---\ntags: []\n---\n\n# ${name.replace(/\.(md|markdown)$/i, "")}\n\n`;
    render();
    addRecent(currentSource);
    saveMarkdown();
  }

  function createFromTemplate() {
    const templates = {
      meeting: "# Meeting Notes\n\nDate: \n\n## Attendees\n\n- \n\n## Notes\n\n## Actions\n\n- [ ] \n",
      spec: "# Specification\n\n## Goal\n\n## Requirements\n\n## Design\n\n## Risks\n\n",
      adr: "# ADR: Title\n\n## Status\n\nProposed\n\n## Context\n\n## Decision\n\n## Consequences\n\n",
      daily: "# Daily Note\n\n## Plan\n\n- \n\n## Log\n\n## Follow-up\n\n",
      readme: "# Project\n\n## Overview\n\n## Usage\n\n## Notes\n\n"
    };
    showUtility("Templates", Object.keys(templates).map((name) => `<button class="command-item" data-template="${name}" type="button">${name}</button>`).join(""));
    utilityBody.querySelectorAll("[data-template]").forEach((button) => {
      button.addEventListener("click", () => {
        currentSource = "";
        editor.value = templates[button.dataset.template];
        render();
        closeUtility();
      });
    });
  }

  function createSnapshot() {
    const key = currentSource || "unsaved";
    const snapshots = readJson(snapshotsKey, {});
    snapshots[key] = [{ at: new Date().toISOString(), content: editor.value }, ...(snapshots[key] || [])].slice(0, 30);
    writeJson(snapshotsKey, snapshots);
    setStatus("snapshot saved");
  }

  function openSnapshots() {
    const key = currentSource || "unsaved";
    const snapshots = readJson(snapshotsKey, {})[key] || [];
    showUtility("Snapshots", snapshots.length ? snapshots.map((snapshot, index) => `
      <div class="utility-row">
        <strong>${new Date(snapshot.at).toLocaleString()}</strong>
        <button data-snapshot="${index}" type="button">Restore</button>
        <pre>${escapeHtml(snapshot.content.slice(0, 700))}</pre>
      </div>
    `).join("") : "<p>No snapshots yet.</p>");
    utilityBody.querySelectorAll("[data-snapshot]").forEach((button) => {
      button.addEventListener("click", () => {
        editor.value = snapshots[Number(button.dataset.snapshot)].content;
        render();
        closeUtility();
      });
    });
  }

  function lintMarkdown() {
    const lines = editor.value.split(/\r?\n/);
    const issues = [];
    let previousHeading = 0;
    lines.forEach((line, index) => {
      const heading = /^(#{1,6})\s+/.exec(line);
      if (heading) {
        const level = heading[1].length;
        if (previousHeading && level > previousHeading + 1) issues.push([index + 1, "Heading level jumps"]);
        previousHeading = level;
      }
      if (/\[]\(\s*\)/.test(line)) issues.push([index + 1, "Empty link target"]);
      if (/!\[\s*]\(/.test(line)) issues.push([index + 1, "Image missing alt text"]);
      if (line.length > 120) issues.push([index + 1, "Line longer than 120 characters"]);
      if (/^\|/.test(line) && !line.includes("|", 1)) issues.push([index + 1, "Suspicious table row"]);
    });
    const missing = brokenLinks.get(currentSource) || [];
    missing.forEach((link) => issues.push(["link", `Missing internal page: ${link.href}`]));
    showUtility("Markdown lint", issues.length
      ? issues.map(([line, text]) => `<div class="utility-row"><strong>${line}</strong> ${escapeHtml(text)}</div>`).join("")
      : "<p>No lint issues found.</p>");
  }

  function insertAtCursor(text) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    editor.value = `${editor.value.slice(0, start)}${text}${editor.value.slice(end)}`;
    editor.selectionStart = editor.selectionEnd = start + text.length;
    editor.focus();
    render();
  }

  function maybeOpenLinkCompletion() {
    const before = editor.value.slice(Math.max(0, editor.selectionStart - 2), editor.selectionStart);
    if (before === "[[") openLinkCompletion();
  }

  async function handleImagePaste(event) {
    const item = [...event.clipboardData?.items || []].find((entry) => entry.type.startsWith("image/"));
    if (!item) return;
    event.preventDefault();
    const file = item.getAsFile();
    const ext = file.type.split("/")[1] || "png";
    const name = `pasted-${Date.now()}.${ext}`;
    const url = URL.createObjectURL(file);
    insertAtCursor(`![${name}](${name})`);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("image link inserted");
  }

  function openLinkCompletion() {
    const pages = indexedPages.length ? indexedPages : [...workspaceFiles.keys()].map(pageUrlFromPath);
    showUtility("Insert link", pages.map((page) => `<button class="command-item" data-link="${page}" type="button">${escapeHtml(sourceLabel(page))}</button>`).join("") || "<p>No pages indexed.</p>");
    utilityBody.querySelectorAll("[data-link]").forEach((button) => {
      button.addEventListener("click", () => {
        const label = sourceLabel(button.dataset.link).split("/").pop().replace(/\.(md|markdown)$/i, "");
        insertAtCursor(`[${label}](${sourceLabel(button.dataset.link)})`);
        closeUtility();
      });
    });
  }

  function openMetaPanel() {
    const words = stripMarkdown(editor.value).split(/\s+/).filter(Boolean).length;
    const links = extractMarkdownLinks(editor.value, currentSource || location.href).length;
    const assets = extractAssets(editor.value, currentSource || location.href).length;
    const tags = extractTags(editor.value);
    const backlinksCount = (backlinks.get(currentSource) || []).length;
    showUtility("Page meta", `
      <p><strong>Source:</strong> ${escapeHtml(currentSource || "unsaved")}</p>
      <p><strong>Characters:</strong> ${editor.value.length.toLocaleString()}</p>
      <p><strong>Words:</strong> ${words.toLocaleString()}</p>
      <p><strong>Reading time:</strong> ${Math.max(1, Math.ceil(words / 220))} min</p>
      <p><strong>Tags:</strong> ${tags.map((tag) => `#${escapeHtml(tag)}`).join(" ") || "none"}</p>
      <p><strong>Links:</strong> ${links}</p>
      <p><strong>Backlinks:</strong> ${backlinksCount}</p>
      <p><strong>Assets:</strong> ${assets}</p>
    `);
  }

  function openTranslation() {
    const text = selectedText();
    runSelectionAction(`translate to Japanese`, text);
  }

  function openGitHelper() {
    const original = currentOriginal();
    const changed = original !== editor.value;
    const message = `Update ${sourceLabel(currentSource || "document.md")}`;
    const commands = [
      "git status --short",
      `git diff -- ${sourceLabel(currentSource || "document.md")}`,
      `git add ${sourceLabel(currentSource || "document.md")}`,
      `git commit -m "${message.replaceAll('"', '\\"')}"`
    ].join("\n");
    showUtility("Git helper", `
      <p>${changed ? "Current page has unsaved changes compared with loaded content." : "Current page matches loaded content."}</p>
      <label>Commit message <input id="gitMessage" value="${escapeHtml(message)}"></label>
      <pre id="gitCommands">${escapeHtml(commands)}</pre>
      <button id="copyGitCommands" type="button">Copy commands</button>
    `);
    document.querySelector("#copyGitCommands").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.querySelector("#gitCommands").textContent);
      setStatus("git commands copied");
    });
  }

  function selectedText() {
    const editorSelection = editor.value.slice(editor.selectionStart, editor.selectionEnd).trim();
    return editorSelection || String(window.getSelection()).trim() || editor.value.trim();
  }

  function localSelectionAnswer(action, text) {
    const sampleText = text.slice(0, 1600);
    if (action === "summarize") {
      const sentences = sampleText.split(/(?<=[。.!?])\s+/).filter(Boolean).slice(0, 3);
      return sentences.length ? sentences.join("\n") : sampleText.slice(0, 280);
    }
    if (action === "rewrite") {
      return sampleText.replace(/\s+/g, " ").trim();
    }
    if (action === "mermaid") {
      return `\`\`\`mermaid\nflowchart TD\n  A[Input] --> B[整理]\n  B --> C[${escapeHtml(sampleText.slice(0, 36)) || "Output"}]\n\`\`\``;
    }
    if (action === "table") {
      return `| Item | Note |\n| --- | --- |\n| Selection | ${sampleText.replace(/\|/g, "\\|").slice(0, 120)} |`;
    }
    if (action.includes("translate")) {
      return `Translation endpoint is not configured. Selection kept here for translation:\n\n${sampleText}`;
    }
    return sampleText;
  }

  async function runSelectionAction(action) {
    const text = selectedText();
    if (!text) return;
    setPanelState("chat", true);
    addChatMessage("user", `${action}: ${text.slice(0, 240)}`);
    addChatMessage("assistant", "Thinking...");
    const pending = chatMessages.lastElementChild;
    const endpoint = localStorage.getItem(aiEndpointKey);
    try {
      if (!endpoint) {
        pending.textContent = localSelectionAnswer(action, text);
        return;
      }
      pending.textContent = await askAi(`${action} this selection:\n\n${text}`);
    } catch (error) {
      console.error(error);
      pending.textContent = "AI request failed. Local selection action is still available without an endpoint.";
    }
  }

  function commandItems() {
    const commands = [
      { title: "Toggle editor", detail: "Open or close the Markdown editor", run: () => editToggle.click() },
      { title: "Toggle AI chat", detail: "Open or close the AI panel", run: () => chatToggle.click() },
      { title: "Settings", detail: "Configure root, AI, limits, font", run: openSettings },
      { title: "Open workspace", detail: "Choose a folder with Markdown files", run: openWorkspace },
      { title: "Git helper", detail: "Copy useful git status, diff, commit commands", run: openGitHelper },
      { title: "Build index", detail: "Scan Markdown pages", run: buildIndex },
      { title: "New page", detail: "Create a Markdown page", run: createNewPage },
      { title: "New from template", detail: "Meeting, spec, ADR, daily, README", run: createFromTemplate },
      { title: "Save Markdown", detail: "Save or download current Markdown", run: saveMarkdown },
      { title: "Draft history", detail: "Restore autosaved drafts", run: openDrafts },
      { title: "Create snapshot", detail: "Save a named restore point", run: createSnapshot },
      { title: "Snapshots", detail: "Restore saved snapshots", run: openSnapshots },
      { title: "Show diff", detail: "Compare with loaded content", run: openDiff },
      { title: "Markdown lint", detail: "Check common Markdown issues", run: lintMarkdown },
      { title: "Page meta", detail: "Stats, tags, links, reading time", run: openMetaPanel },
      { title: "Insert link", detail: "Complete a Markdown page link", run: openLinkCompletion },
      { title: "Translate selection", detail: "Use AI/local selection workflow", run: openTranslation },
      { title: "Export HTML", detail: "Download rendered HTML", run: exportRenderedHtml },
      { title: "Export package", detail: "Download Markdown, HTML, assets JSON", run: exportPackage },
      { title: "Graph view", detail: "Show page link graph", run: openGraph },
      { title: "Switch theme", detail: "Cycle system, light, dark", run: cycleTheme },
      { title: "Print", detail: "Print rendered preview", run: () => window.print() }
    ];
    const pages = indexedPages.map((page) => ({
      title: sourceLabel(page),
      detail: "Page",
      run: () => loadMarkdownSource(page, true)
    }));
    const headings = [...preview.querySelectorAll("h1, h2, h3")].map((heading) => ({
      title: heading.textContent.trim(),
      detail: "Heading",
      run: () => heading.scrollIntoView({ behavior: "smooth", block: "start" })
    }));
    return [...commands, ...pages, ...headings];
  }

  function renderCommandResults() {
    const query = commandInput.value.trim().toLowerCase();
    const items = commandItems()
      .filter((item) => !query || `${item.title} ${item.detail}`.toLowerCase().includes(query))
      .slice(0, 40);
    commandResults.innerHTML = "";
    items.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `command-item${index === 0 ? " active" : ""}`;
      button.innerHTML = `${escapeHtml(item.title)}<small>${escapeHtml(item.detail)}</small>`;
      button.addEventListener("click", () => {
        closeCommandPalette();
        item.run();
      });
      commandResults.append(button);
    });
  }

  function openCommandPalette() {
    commandPalette.hidden = false;
    commandInput.value = "";
    renderCommandResults();
    commandInput.focus();
  }

  function closeCommandPalette() {
    commandPalette.hidden = true;
  }

  editor.addEventListener("input", () => {
    scheduleRender();
    scheduleDraft();
  });
  searchForm.addEventListener("submit", (event) => event.preventDefault());
  searchInput.addEventListener("input", debounce(applySearch, 80));
  commandButton.addEventListener("click", openCommandPalette);
  settingsButton.addEventListener("click", openSettings);
  workspaceButton.addEventListener("click", () => openWorkspace().catch((error) => {
    console.error(error);
    setStatus("workspace failed");
  }));
  gitButton.addEventListener("click", openGitHelper);
  themeButton.addEventListener("click", cycleTheme);
  newPageButton.addEventListener("click", createNewPage);
  templateButton.addEventListener("click", createFromTemplate);
  utilityClose.addEventListener("click", closeUtility);
  utilityPanel.addEventListener("click", (event) => {
    if (event.target === utilityPanel) closeUtility();
  });
  editor.addEventListener("keyup", maybeOpenLinkCompletion);
  editor.addEventListener("paste", handleImagePaste);
  saveButton.addEventListener("click", () => saveMarkdown().catch((error) => {
    console.error(error);
    setStatus("save failed");
  }));
  commandInput.addEventListener("input", renderCommandResults);
  commandInput.addEventListener("keydown", (event) => {
    const items = [...commandResults.querySelectorAll(".command-item")];
    const active = commandResults.querySelector(".command-item.active");
    const index = Math.max(0, items.indexOf(active));
    if (event.key === "Escape") closeCommandPalette();
    if (event.key === "Enter") {
      event.preventDefault();
      active?.click();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      active?.classList.remove("active");
      const next = event.key === "ArrowDown" ? Math.min(index + 1, items.length - 1) : Math.max(index - 1, 0);
      items[next]?.classList.add("active");
      items[next]?.scrollIntoView({ block: "nearest" });
    }
  });
  commandPalette.addEventListener("click", (event) => {
    if (event.target === commandPalette) closeCommandPalette();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openCommandPalette();
    } else if (event.key === "Escape" && !commandPalette.hidden) {
      closeCommandPalette();
    }
  });
  editToggle.addEventListener("click", () => {
    setPanelState("editor", document.body.classList.contains("editor-closed"));
  });
  chatToggle.addEventListener("click", () => {
    setPanelState("chat", document.body.classList.contains("chat-closed"));
  });
  fileInput.addEventListener("change", () => readFile(fileInput.files[0]));
  sampleButton.addEventListener("click", () => {
    currentSource = "";
    editor.value = sample;
    render();
  });
  indexButton.addEventListener("click", buildIndex);
  copyButton.addEventListener("click", async () => {
    await navigator.clipboard.writeText(preview.innerHTML);
    setStatus("HTML copied");
  });
  printButton.addEventListener("click", () => window.print());
  document.querySelectorAll("[data-ai-action]").forEach((button) => {
    button.addEventListener("click", () => runSelectionAction(button.dataset.aiAction));
  });
  window.addEventListener("popstate", () => loadFromUrl());
  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (!question) return;
    chatInput.value = "";
    addChatMessage("user", question);
    addChatMessage("assistant", "Thinking...");
    const pending = chatMessages.lastElementChild;
    try {
      pending.textContent = await askAi(question);
    } catch (error) {
      console.error(error);
      pending.textContent = "AI request failed. Check the endpoint setting or stay in local mode.";
    }
  });

  document.addEventListener("dragover", (event) => {
    event.preventDefault();
    document.body.classList.add("dragging");
  });
  document.addEventListener("dragleave", () => document.body.classList.remove("dragging"));
  document.addEventListener("drop", (event) => {
    event.preventDefault();
    document.body.classList.remove("dragging");
    readFile(event.dataTransfer.files[0]);
  });

  (async function boot() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(console.warn);
    }
    window.SwiftMarkdown = {
      get markdown() { return editor.value; },
      set markdown(value) { editor.value = value; render(); },
      get source() { return currentSource; },
      get pages() { return indexedPages; },
      get index() { return searchIndex; },
      render,
      load: loadMarkdownSource,
      save: saveMarkdown,
      use: registerPlugin,
      plugins: readJson(pluginsKey, [])
    };
    writeSettings(readSettings());
    setTheme(localStorage.getItem(themeKey) || "system");
    applyLayout(readLayout());
    setupResizeHandles();
    setPanelState("editor", localStorage.getItem(editorOpenKey) !== "false");
    setPanelState("chat", localStorage.getItem(chatOpenKey) === "true");
    addChatMessage("assistant", "Ask about the current page. Local mode can summarize headings and links without sending data anywhere.");
    try {
      if (await loadFromUrl()) {
        buildIndex();
        return;
      }
    } catch (error) {
      console.warn(error);
      setStatus("source failed");
    }
    try {
      const cached = await idbGet("searchIndex");
      if (cached?.records?.length) {
        searchIndex = cached.records;
        indexedPages = cached.pages || cached.records.map((item) => item.url);
        renderPageTree(indexedPages);
        renderFileTree(indexedPages);
        renderTags();
        setStatus(`cache restored: ${searchIndex.length} pages`);
      }
    } catch (error) {
      console.warn(error);
    }
    editor.value = localStorage.getItem(storageKey) || sample;
    render();
    renderRecent();
    buildIndex();
  })();
})();
