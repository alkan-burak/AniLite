window.AniLite = window.AniLite || {};

(function () {
  const LIST_KEY = 'list';

  function saveEntries(entries) {
    AniLite.storage.set(LIST_KEY, entries);
  }

  function findEntry(entries, animeId) {
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].id === animeId) {
        return entries[i];
      }
    }
    return null;
  }

  function updateEntry(animeId, changeEntry) {
    const entries = AniLite.list.getAll();
    const entry = findEntry(entries, animeId);
    if (entry) {
      changeEntry(entry);
      saveEntries(entries);
    }
  }

  function compareEntries(first, second, mode) {
    if (mode !== 'title') {
      if (first.score === null && second.score !== null) {
        return 1;
      }
      if (first.score !== null && second.score === null) {
        return -1;
      }
      if (first.score !== second.score) {
        return mode === 'score-desc' ? second.score - first.score : first.score - second.score;
      }
    }
    return first.title.localeCompare(second.title, 'tr');
  }

  AniLite.list = {};

  AniLite.list.getAll = function () {
    const entries = AniLite.storage.get(LIST_KEY, []);
    return Array.isArray(entries) ? entries : [];
  };

  AniLite.list.has = function (animeId) {
    return findEntry(AniLite.list.getAll(), animeId) !== null;
  };

  AniLite.list.add = function (anime) {
    const entries = AniLite.list.getAll();
    if (findEntry(entries, anime.id)) {
      return;
    }
    entries.push({
      id: anime.id,
      title: AniLite.ui.getTitle(anime),
      image: AniLite.ui.safeUrl(anime.coverImage ? anime.coverImage.medium : ''),
      episodesTotal: anime.episodes || null,
      status: 'watching',
      progress: 0,
      score: null,
      addedAt: Date.now()
    });
    saveEntries(entries);
  };

  AniLite.list.remove = function (animeId) {
    const entries = AniLite.list.getAll();
    const remainingEntries = entries.filter(function (entry) {
      return entry.id !== animeId;
    });
    saveEntries(remainingEntries);
  };

  AniLite.list.setProgress = function (animeId, progress) {
    updateEntry(animeId, function (entry) {
      let newProgress = Math.max(0, Math.round(progress));
      if (entry.episodesTotal !== null && newProgress >= entry.episodesTotal) {
        newProgress = entry.episodesTotal;
        entry.status = 'completed';
      }
      entry.progress = newProgress;
    });
  };

  AniLite.list.markCompleted = function (animeId) {
    updateEntry(animeId, function (entry) {
      entry.status = 'completed';
      if (entry.episodesTotal !== null) {
        entry.progress = entry.episodesTotal;
      }
    });
  };

  AniLite.list.setScore = function (animeId, score) {
    updateEntry(animeId, function (entry) {
      if (entry.status !== 'completed') {
        return;
      }
      const isValidScore = Number.isInteger(score) && score >= 1 && score <= 10;
      entry.score = isValidScore ? score : null;
    });
  };

  AniLite.list.sortEntries = function (entries, mode) {
    const sortedEntries = entries.slice();
    sortedEntries.sort(function (first, second) {
      return compareEntries(first, second, mode);
    });
    return sortedEntries;
  };
})();
