(function () {
  const BlogApp = {
    isCommentValid(comment) {
      return typeof comment === "string" && comment.trim().length > 0;
    },

    getVisiblePostIds(posts, category, keyword = "") {
      const normalizedKeyword = keyword.trim().toLowerCase();
      return posts
        .filter((post) => category === "all" || post.category === category)
        .filter((post) => {
          if (!normalizedKeyword) return true;
          return post.text.toLowerCase().includes(normalizedKeyword);
        })
        .map((post) => post.id);
    },

    getNextTheme(currentTheme) {
      return currentTheme === "dark" ? "light" : "dark";
    },
  };

  window.BlogApp = BlogApp;

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("blog-theme", theme);

    const themeToggle = document.getElementById("themeToggle");
    if (!themeToggle) return;

    const icon = themeToggle.querySelector(".theme-icon");
    const text = themeToggle.querySelector(".theme-text");
    if (icon) icon.textContent = theme === "dark" ? "日" : "夜";
    if (text) text.textContent = theme === "dark" ? "浅色" : "深色";
  }

  function setupThemeToggle() {
    const savedTheme = localStorage.getItem("blog-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
    const themeToggle = document.getElementById("themeToggle");

    setTheme(initialTheme);

    if (!themeToggle) return;
    themeToggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
      setTheme(BlogApp.getNextTheme(currentTheme));
    });
  }

  function setupMobileMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const navPanel = document.getElementById("navPanel");
    if (!toggle || !navPanel) return;

    toggle.addEventListener("click", () => {
      const isOpen = navPanel.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navPanel.addEventListener("click", (event) => {
      if (event.target.tagName !== "A") return;
      navPanel.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  function getPostData(cards) {
    return cards.map((card) => ({
      id: card.dataset.postId,
      category: card.dataset.category,
      text: card.textContent || "",
    }));
  }

  function setupArticleControls() {
    const buttons = Array.from(document.querySelectorAll(".filter-btn"));
    const cards = Array.from(document.querySelectorAll(".post-item"));
    const emptyState = document.getElementById("emptyState");
    const resultSummary = document.getElementById("resultSummary");
    const searchInput = document.getElementById("searchInput");
    const searchForm = document.getElementById("searchForm");
    let activeCategory = "all";

    if (buttons.length === 0 || cards.length === 0) return;

    function render() {
      const keyword = searchInput ? searchInput.value : "";
      const visibleIds = BlogApp.getVisiblePostIds(getPostData(cards), activeCategory, keyword);

      cards.forEach((card) => {
        card.hidden = !visibleIds.includes(card.dataset.postId);
      });

      if (emptyState) emptyState.hidden = visibleIds.length > 0;
      if (resultSummary) resultSummary.textContent = `找到 ${visibleIds.length} 篇文章`;
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        activeCategory = button.dataset.filter || "all";
        buttons.forEach((item) => item.classList.toggle("active", item === button));
        render();
      });
    });

    if (searchForm) {
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", render);
    }

    render();
  }

  function setupCommentForm() {
    const form = document.getElementById("commentForm");
    const commentInput = document.getElementById("commentText");
    const nameInput = document.getElementById("commentName");
    const message = document.getElementById("commentMessage");
    const list = document.getElementById("commentList");

    if (!form || !commentInput || !message || !list) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const comment = commentInput.value;

      message.className = "form-message";
      if (!BlogApp.isCommentValid(comment)) {
        message.textContent = "评论内容不能为空，请输入文字后再发布。";
        message.classList.add("error");
        commentInput.focus();
        return;
      }

      const nickname = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "匿名访客";
      const item = document.createElement("article");
      item.className = "comment-item";
      item.innerHTML = "<strong></strong><p></p>";
      item.querySelector("strong").textContent = nickname;
      item.querySelector("p").textContent = comment.trim();
      list.prepend(item);

      message.textContent = "评论发布成功，感谢你的分享。";
      message.classList.add("success");
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupThemeToggle();
    setupMobileMenu();
    setupArticleControls();
    setupCommentForm();
  });
})();
