window.AniLite = window.AniLite || {};

(function () {
  const DETAIL_QUERY = 'query ($id: Int) { Media(id: $id, type: ANIME) { id title { romaji english native } coverImage { large medium } description(asHtml: false) format episodes status season seasonYear averageScore genres siteUrl studios(isMain: true) { nodes { name } } } }';
  const STATUS_NAMES = {
    FINISHED: 'Tamamlandı',
    RELEASING: 'Yayında',
    NOT_YET_RELEASED: 'Henüz yayınlanmadı',
    CANCELLED: 'İptal edildi',
    HIATUS: 'Ara verildi'
  };
  const SEASON_NAMES = { WINTER: 'Kış', SPRING: 'İlkbahar', SUMMER: 'Yaz', FALL: 'Sonbahar' };
  const FORMAT_NAMES = { TV: 'TV', TV_SHORT: 'TV Kısa', MOVIE: 'Film', SPECIAL: 'Özel', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Müzik' };

  const detailSection = document.getElementById('detail');

  function readAnimeId() {
    const idText = new URLSearchParams(location.search).get('id');
    if (!idText || !/^[0-9]+$/.test(idText)) {
      return null;
    }
    const animeId = Number(idText);
    return animeId > 0 ? animeId : null;
  }

  function formatSeason(anime) {
    if (!anime.seasonYear) {
      return '?';
    }
    const seasonName = SEASON_NAMES[anime.season] || '';
    return (seasonName + ' ' + anime.seasonYear).trim();
  }

  function joinStudioNames(studios) {
    if (!studios || studios.nodes.length === 0) {
      return '?';
    }
    const names = [];
    for (let i = 0; i < studios.nodes.length; i++) {
      names.push(studios.nodes[i].name);
    }
    return names.join(', ');
  }

  function createFact(label, value) {
    const fact = document.createElement('div');
    fact.className = 'fact';
    const term = document.createElement('dt');
    term.textContent = label;
    const description = document.createElement('dd');
    description.textContent = value;
    fact.appendChild(term);
    fact.appendChild(description);
    return fact;
  }

  function createFacts(anime) {
    const facts = document.createElement('dl');
    facts.className = 'facts';
    facts.appendChild(createFact('Puan', AniLite.ui.formatScore(anime.averageScore)));
    facts.appendChild(createFact('Tür', FORMAT_NAMES[anime.format] || '?'));
    facts.appendChild(createFact('Bölüm', anime.episodes ? String(anime.episodes) : '?'));
    facts.appendChild(createFact('Durum', STATUS_NAMES[anime.status] || '?'));
    facts.appendChild(createFact('Sezon', formatSeason(anime)));
    facts.appendChild(createFact('Stüdyo', joinStudioNames(anime.studios)));
    return facts;
  }

  function createGenreChips(genres) {
    const chipList = document.createElement('ul');
    chipList.className = 'chip-list';
    chipList.setAttribute('aria-label', 'Türler');
    for (let i = 0; i < genres.length; i++) {
      const chip = document.createElement('li');
      chip.className = 'chip';
      chip.textContent = genres[i];
      chipList.appendChild(chip);
    }
    return chipList;
  }

  function cleanDescription(text) {
    return text.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '');
  }

  function createSynopsis(text) {
    const synopsis = document.createElement('section');
    synopsis.className = 'synopsis';
    const heading = document.createElement('h2');
    heading.textContent = 'Özet';
    synopsis.appendChild(heading);
    const paragraphs = text ? cleanDescription(text).split('\n') : [];
    for (let i = 0; i < paragraphs.length; i++) {
      if (paragraphs[i].trim() !== '') {
        const paragraph = document.createElement('p');
        paragraph.textContent = paragraphs[i].trim();
        synopsis.appendChild(paragraph);
      }
    }
    if (synopsis.children.length === 1) {
      const emptyText = document.createElement('p');
      emptyText.className = 'muted';
      emptyText.textContent = 'Özet bulunamadı.';
      synopsis.appendChild(emptyText);
    }
    return synopsis;
  }

  function createAside(anime, title) {
    const aside = document.createElement('div');
    aside.className = 'detail-aside';
    aside.appendChild(AniLite.ui.createCover(anime.coverImage.large, title, 'detail-cover'));
    aside.appendChild(AniLite.ui.createAddButton(anime));
    const siteUrl = AniLite.ui.safeUrl(anime.siteUrl);
    if (siteUrl) {
      const siteLink = document.createElement('a');
      siteLink.className = 'btn btn--small';
      siteLink.href = siteUrl;
      siteLink.target = '_blank';
      siteLink.rel = 'noopener noreferrer';
      siteLink.textContent = "AniList'te aç ↗";
      aside.appendChild(siteLink);
    }
    return aside;
  }

  function createInfo(anime, title) {
    const info = document.createElement('div');
    info.className = 'detail-info';
    const heading = document.createElement('h1');
    heading.textContent = title;
    info.appendChild(heading);
    if (anime.title.romaji && anime.title.romaji !== title) {
      const subtitle = document.createElement('p');
      subtitle.className = 'detail-subtitle';
      subtitle.textContent = anime.title.romaji;
      info.appendChild(subtitle);
    }
    if (anime.genres && anime.genres.length > 0) {
      info.appendChild(createGenreChips(anime.genres));
    }
    info.appendChild(createFacts(anime));
    info.appendChild(createSynopsis(anime.description));
    return info;
  }

  function renderDetail(anime) {
    const title = AniLite.ui.getTitle(anime);
    document.title = title + ' | AniLite';
    const detail = document.createElement('article');
    detail.className = 'detail';
    detail.appendChild(createAside(anime, title));
    detail.appendChild(createInfo(anime, title));
    detailSection.replaceChildren(detail);
  }

  async function loadDetail(animeId) {
    AniLite.ui.renderState(detailSection, 'loading', 'Anime bilgileri yükleniyor...');
    try {
      const data = await AniLite.api.anilist(DETAIL_QUERY, { id: animeId });
      renderDetail(data.Media);
    } catch (error) {
      if (error.kind === 'notfound') {
        AniLite.ui.renderState(detailSection, 'error', 'Anime bulunamadı.');
        return;
      }
      AniLite.ui.renderState(detailSection, 'error', AniLite.ui.errorMessage(error), function () {
        loadDetail(animeId);
      });
    }
  }

  const animeId = readAnimeId();
  if (animeId === null) {
    AniLite.ui.renderState(detailSection, 'error', 'Geçersiz anime numarası.');
  } else {
    loadDetail(animeId);
  }
})();
