window.AniLite = window.AniLite || {};

(function () {
  const DAY_NAMES = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const WEEK_IN_SECONDS = 7 * 24 * 60 * 60;
  const CALENDAR_QUERY = 'query { Page(perPage: 50) { media(type: ANIME, status: RELEASING, isAdult: false, sort: POPULARITY_DESC) { id title { romaji english } coverImage { medium } nextAiringEpisode { airingAt episode } } } }';

  const calendar = document.getElementById('calendar');
  let countdownTimer = null;

  function getDayIndex(date) {
    return (date.getDay() + 6) % 7;
  }

  function padNumber(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function formatTime(date) {
    return padNumber(date.getHours()) + ':' + padNumber(date.getMinutes());
  }

  function formatRemaining(seconds) {
    if (seconds <= 0) {
      return 'Yayınlandı';
    }
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const clock = padNumber(hours) + ':' + padNumber(minutes) + ':' + padNumber(remainingSeconds);
    return days > 0 ? days + ' g ' + clock : clock;
  }

  function updateCountdowns() {
    const nowInSeconds = Date.now() / 1000;
    const countdowns = document.querySelectorAll('.countdown');
    for (let i = 0; i < countdowns.length; i++) {
      const airingAt = Number(countdowns[i].dataset.airing);
      countdowns[i].textContent = 'Yayına kalan: ' + formatRemaining(airingAt - nowInSeconds);
    }
  }

  function getUpcomingShows(mediaList) {
    const nowInSeconds = Date.now() / 1000;
    const upcomingShows = [];
    for (let i = 0; i < mediaList.length; i++) {
      const nextEpisode = mediaList[i].nextAiringEpisode;
      if (nextEpisode && nextEpisode.airingAt - nowInSeconds <= WEEK_IN_SECONDS) {
        upcomingShows.push(mediaList[i]);
      }
    }
    upcomingShows.sort(function (first, second) {
      return first.nextAiringEpisode.airingAt - second.nextAiringEpisode.airingAt;
    });
    return upcomingShows;
  }

  function groupByDay(shows) {
    const days = [[], [], [], [], [], [], []];
    for (let i = 0; i < shows.length; i++) {
      const airingDate = new Date(shows[i].nextAiringEpisode.airingAt * 1000);
      days[getDayIndex(airingDate)].push(shows[i]);
    }
    return days;
  }

  function createAiringCard(show) {
    const title = show.title.english || show.title.romaji;
    const airingAt = show.nextAiringEpisode.airingAt;
    const card = document.createElement('article');
    card.className = 'air-card';
    card.appendChild(AniLite.ui.createCover(show.coverImage.medium, title, 'air-cover'));
    const body = document.createElement('div');
    body.className = 'air-body';
    body.appendChild(AniLite.ui.createTitleLink('h3', 'air-title', title, show.id));
    const episode = document.createElement('span');
    episode.textContent = 'Bölüm ' + show.nextAiringEpisode.episode;
    const time = document.createElement('span');
    time.className = 'air-time';
    time.textContent = formatTime(new Date(airingAt * 1000));
    const countdown = document.createElement('span');
    countdown.className = 'countdown';
    countdown.dataset.airing = String(airingAt);
    body.appendChild(episode);
    body.appendChild(time);
    body.appendChild(countdown);
    card.appendChild(body);
    return card;
  }

  function createDayColumn(dayIndex, shows, isToday) {
    const column = document.createElement('section');
    column.className = 'day';
    const heading = document.createElement('h2');
    heading.className = 'day-title';
    heading.textContent = DAY_NAMES[dayIndex];
    if (isToday) {
      column.classList.add('is-today');
      const badge = document.createElement('span');
      badge.className = 'today-badge';
      badge.textContent = 'Bugün';
      heading.appendChild(badge);
    }
    column.appendChild(heading);
    if (shows.length === 0) {
      const emptyText = document.createElement('p');
      emptyText.className = 'day-empty';
      emptyText.textContent = 'Bu gün yayın yok.';
      column.appendChild(emptyText);
    }
    for (let i = 0; i < shows.length; i++) {
      column.appendChild(createAiringCard(shows[i]));
    }
    return column;
  }

  function renderCalendar(shows) {
    const days = groupByDay(shows);
    const todayIndex = getDayIndex(new Date());
    calendar.replaceChildren();
    for (let i = 0; i < days.length; i++) {
      calendar.appendChild(createDayColumn(i, days[i], i === todayIndex));
    }
    updateCountdowns();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdowns, 1000);
  }

  async function loadCalendar() {
    AniLite.ui.renderState(calendar, 'loading', 'Yayın takvimi yükleniyor...');
    try {
      const data = await AniLite.api.anilist(CALENDAR_QUERY);
      const shows = getUpcomingShows(data.Page.media);
      if (shows.length === 0) {
        AniLite.ui.renderState(calendar, 'empty', 'Önümüzdeki 7 gün için yayın bulunamadı.');
        return;
      }
      renderCalendar(shows);
    } catch (error) {
      AniLite.ui.renderState(calendar, 'error', AniLite.ui.errorMessage(error), loadCalendar);
    }
  }

  loadCalendar();
})();
