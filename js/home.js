window.AniLite = window.AniLite || {};

(function () {
  const PAGE_SIZE = 24;
  const MEDIA_FIELDS = 'id title { romaji english } coverImage { large medium } format episodes seasonYear averageScore';
  const LIST_QUERY = 'query ($season: MediaSeason, $year: Int, $sort: [MediaSort], $perPage: Int) { Page(perPage: $perPage) { media(type: ANIME, isAdult: false, season: $season, seasonYear: $year, sort: $sort) { ' + MEDIA_FIELDS + ' } } }';
  const SEARCH_QUERY = 'query ($search: String, $perPage: Int) { Page(perPage: $perPage) { media(type: ANIME, isAdult: false, search: $search, sort: SEARCH_MATCH) { ' + MEDIA_FIELDS + ' } } }';
  const FORMAT_NAMES = { TV: 'TV', TV_SHORT: 'TV Kısa', MOVIE: 'Film', SPECIAL: 'Özel', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Müzik' };

  const results = document.getElementById('results');
  const resultsTitle = document.getElementById('results-title');
  const resultsCount = document.getElementById('results-count');
  const tabButtons = document.querySelectorAll('.tab[data-tab]');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const typeFilter = document.getElementById('type-filter');

  let activeTab = AniLite.storage.get('tab', 'season');
  let loadedAnime = [];
  let requestCounter = 0;
  let searchTimer = null;

  if (activeTab !== 'season' && activeTab !== 'top') {
    activeTab = 'season';
  }

  function getCurrentSeason() {
    const month = new Date().getMonth();
    if (month <= 2) {
      return 'WINTER';
    }
    if (month <= 5) {
      return 'SPRING';
    }
    if (month <= 8) {
      return 'SUMMER';
    }
    return 'FALL';
  }

  function formatMeta(anime) {
    const format = FORMAT_NAMES[anime.format] || '?';
    const episodes = anime.episodes ? anime.episodes + ' bölüm' : '? bölüm';
    const year = anime.seasonYear || '?';
    return format + ' · ' + episodes + ' · ' + year;
  }

  function createAnimeCard(anime) {
    const title = AniLite.ui.getTitle(anime);
    const card = document.createElement('article');
    card.className = 'anime-card';
    card.appendChild(AniLite.ui.createCover(anime.coverImage.large, title, 'anime-cover'));
    if (anime.averageScore) {
      const stamp = document.createElement('span');
      stamp.className = 'score-stamp';
      stamp.textContent = AniLite.ui.formatScore(anime.averageScore);
      stamp.setAttribute('aria-label', 'Puan ' + AniLite.ui.formatScore(anime.averageScore));
      card.appendChild(stamp);
    }
    const body = document.createElement('div');
    body.className = 'anime-body';
    body.appendChild(AniLite.ui.createTitleLink('h3', 'anime-title', title, anime.id));
    const meta = document.createElement('p');
    meta.className = 'anime-meta';
    meta.textContent = formatMeta(anime);
    body.appendChild(meta);
    body.appendChild(AniLite.ui.createAddButton(anime));
    card.appendChild(body);
    return card;
  }

  function filterByType(animeList) {
    const selectedType = typeFilter.value;
    if (selectedType === 'all') {
      return animeList;
    }
    return animeList.filter(function (anime) {
      return anime.format === selectedType;
    });
  }

  function renderResults() {
    if (loadedAnime.length === 0) {
      resultsCount.textContent = '0 sonuç';
      AniLite.ui.renderState(results, 'empty', 'Sonuç bulunamadı.');
      return;
    }
    const visibleAnime = filterByType(loadedAnime);
    resultsCount.textContent = visibleAnime.length + ' sonuç';
    if (visibleAnime.length === 0) {
      AniLite.ui.renderState(results, 'empty', 'Bu türde sonuç yok.');
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'anime-grid';
    for (let i = 0; i < visibleAnime.length; i++) {
      grid.appendChild(createAnimeCard(visibleAnime[i]));
    }
    results.replaceChildren(grid);
  }

  async function loadAnime(title, query, variables) {
    requestCounter = requestCounter + 1;
    const requestId = requestCounter;
    resultsTitle.textContent = title;
    resultsCount.textContent = '';
    AniLite.ui.renderState(results, 'loading', 'Yükleniyor...');
    try {
      const data = await AniLite.api.anilist(query, variables);
      if (requestId !== requestCounter) {
        return;
      }
      loadedAnime = data.Page.media;
      renderResults();
    } catch (error) {
      if (requestId !== requestCounter) {
        return;
      }
      AniLite.ui.renderState(results, 'error', AniLite.ui.errorMessage(error), function () {
        loadAnime(title, query, variables);
      });
    }
  }

  function loadActiveTab() {
    if (activeTab === 'top') {
      loadAnime('En İyiler', LIST_QUERY, { sort: ['SCORE_DESC'], perPage: PAGE_SIZE });
      return;
    }
    const variables = { season: getCurrentSeason(), year: new Date().getFullYear(), sort: ['POPULARITY_DESC'], perPage: PAGE_SIZE };
    loadAnime('Bu Sezon', LIST_QUERY, variables);
  }

  function updateTabButtons() {
    for (let i = 0; i < tabButtons.length; i++) {
      const isActive = tabButtons[i].dataset.tab === activeTab;
      tabButtons[i].classList.toggle('is-active', isActive);
      tabButtons[i].setAttribute('aria-pressed', String(isActive));
    }
  }

  function selectTab(tabName) {
    activeTab = tabName;
    AniLite.storage.set('tab', activeTab);
    searchInput.value = '';
    updateTabButtons();
    loadActiveTab();
  }

  function runSearch() {
    clearTimeout(searchTimer);
    const searchText = searchInput.value.trim();
    if (searchText.length === 0) {
      loadActiveTab();
      return;
    }
    if (searchText.length < 2) {
      return;
    }
    loadAnime('Arama sonuçları: ' + searchText, SEARCH_QUERY, { search: searchText, perPage: PAGE_SIZE });
  }

  for (let i = 0; i < tabButtons.length; i++) {
    tabButtons[i].addEventListener('click', function () {
      selectTab(tabButtons[i].dataset.tab);
    });
  }

  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runSearch, 500);
  });

  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    runSearch();
  });

  typeFilter.addEventListener('change', function () {
    if (loadedAnime.length > 0) {
      renderResults();
    }
  });

  updateTabButtons();
  loadActiveTab();
})();
