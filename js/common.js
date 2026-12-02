window.AniLite = window.AniLite || {};

(function () {
  const STORAGE_PREFIX = 'anilite:';

  AniLite.storage = {
    get: function (key, fallback) {
      try {
        const rawValue = localStorage.getItem(STORAGE_PREFIX + key);
        if (rawValue === null) {
          return fallback;
        }
        return JSON.parse(rawValue);
      } catch (error) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
        return true;
      } catch (error) {
        return false;
      }
    },
    remove: function (key) {
      try {
        localStorage.removeItem(STORAGE_PREFIX + key);
        return true;
      } catch (error) {
        return false;
      }
    }
  };

  AniLite.ui = {};

  function updateThemeButton(button) {
    const isDark = document.documentElement.classList.contains('dark');
    button.textContent = isDark ? '☀' : '☾';
    button.setAttribute('aria-label', isDark ? 'Açık temaya geç' : 'Koyu temaya geç');
  }

  AniLite.ui.initTheme = function () {
    const themeButton = document.querySelector('.theme-toggle');
    if (!themeButton) {
      return;
    }
    updateThemeButton(themeButton);
    themeButton.addEventListener('click', function () {
      const isDark = document.documentElement.classList.toggle('dark');
      AniLite.storage.set('theme', isDark ? 'dark' : 'light');
      updateThemeButton(themeButton);
    });
  };

  function getCurrentPageName() {
    const pathParts = location.pathname.split('/');
    const lastPart = pathParts[pathParts.length - 1];
    return lastPart === '' ? 'index.html' : lastPart;
  }

  function markActiveLink() {
    const currentPage = getCurrentPageName();
    const links = document.querySelectorAll('.nav-list a');
    for (let i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === currentPage) {
        links[i].setAttribute('aria-current', 'page');
      }
    }
  }

  AniLite.ui.initNav = function () {
    const navToggle = document.querySelector('.nav-toggle');
    const siteNav = document.getElementById('site-nav');
    markActiveLink();
    if (!navToggle || !siteNav) {
      return;
    }
    navToggle.addEventListener('click', function () {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  };

  AniLite.ui.safeUrl = function (value) {
    if (typeof value !== 'string') {
      return '';
    }
    return value.indexOf('https://') === 0 ? value : '';
  };

  AniLite.ui.errorMessage = function (error) {
    if (error && error.kind === 'notfound') {
      return 'Aradığın içerik bulunamadı.';
    }
    if (error && error.kind === 'ratelimit') {
      return 'Çok fazla istek gönderildi. Bir dakika bekleyip tekrar dene.';
    }
    return 'Veriler yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.';
  };

  AniLite.ui.renderState = function (container, kind, message, onRetry) {
    const stateBox = document.createElement('div');
    stateBox.className = 'state state--' + kind;
    if (kind === 'loading') {
      const spinner = document.createElement('span');
      spinner.className = 'spinner';
      stateBox.appendChild(spinner);
    }
    const text = document.createElement('p');
    text.textContent = message;
    stateBox.appendChild(text);
    if (kind === 'error' && onRetry) {
      const retryButton = document.createElement('button');
      retryButton.type = 'button';
      retryButton.className = 'btn btn--primary';
      retryButton.textContent = 'Tekrar dene';
      retryButton.addEventListener('click', onRetry);
      stateBox.appendChild(retryButton);
    }
    container.replaceChildren(stateBox);
  };

  let toastTimer = null;

  AniLite.ui.notify = function (message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3000);
  };

  AniLite.ui.getTitle = function (anime) {
    return anime.title.english || anime.title.romaji || 'Adsız anime';
  };

  AniLite.ui.formatScore = function (averageScore) {
    if (!averageScore) {
      return '?';
    }
    return (averageScore / 10).toFixed(1);
  };

  AniLite.ui.createCover = function (imageUrl, altText, className) {
    const image = document.createElement('img');
    image.className = className;
    image.src = AniLite.ui.safeUrl(imageUrl);
    image.alt = altText + ' kapak görseli';
    image.loading = 'lazy';
    return image;
  };

  AniLite.ui.createTitleLink = function (tagName, className, title, animeId) {
    const heading = document.createElement(tagName);
    heading.className = className;
    if (animeId) {
      const link = document.createElement('a');
      link.href = 'anime.html?id=' + animeId;
      link.textContent = title;
      heading.appendChild(link);
    } else {
      heading.textContent = title;
    }
    return heading;
  };

  function setButtonAdded(button) {
    button.textContent = '✓ Listede';
    button.disabled = true;
  }

  AniLite.ui.createAddButton = function (anime) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--primary btn--small';
    button.textContent = '+ Listeme ekle';
    if (AniLite.list.has(anime.id)) {
      setButtonAdded(button);
      return button;
    }
    button.addEventListener('click', function () {
      AniLite.list.add(anime);
      setButtonAdded(button);
      AniLite.ui.notify(AniLite.ui.getTitle(anime) + ' listene eklendi');
    });
    return button;
  };

  AniLite.ui.initTheme();
  AniLite.ui.initNav();
})();
