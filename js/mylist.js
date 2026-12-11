window.AniLite = window.AniLite || {};

(function () {
  const listContainer = document.getElementById('list-items');
  const statusTabs = document.querySelectorAll('.tab[data-status]');
  const searchInput = document.getElementById('list-search');
  const sortSelect = document.getElementById('list-sort');

  let activeStatus = 'all';

  sortSelect.value = AniLite.storage.get('list-sort', 'score-desc');
  if (sortSelect.value === '') {
    sortSelect.value = 'score-desc';
  }

  function createButton(text, className, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--small ' + className;
    button.textContent = text;
    button.addEventListener('click', onClick);
    return button;
  }

  function changeAndRender(change) {
    change();
    renderList();
  }

  function createProgress(entry) {
    const progress = document.createElement('div');
    progress.className = 'progress';
    const total = entry.episodesTotal === null ? '?' : entry.episodesTotal;
    const text = document.createElement('span');
    text.className = 'progress-text';
    text.textContent = entry.progress + ' / ' + total;
    const minusButton = createButton('−', '', function () {
      changeAndRender(function () { AniLite.list.setProgress(entry.id, entry.progress - 1); });
    });
    minusButton.setAttribute('aria-label', 'Bir bölüm azalt');
    minusButton.disabled = entry.progress === 0;
    const plusButton = createButton('+', '', function () {
      changeAndRender(function () { AniLite.list.setProgress(entry.id, entry.progress + 1); });
    });
    plusButton.setAttribute('aria-label', 'Bir bölüm artır');
    progress.appendChild(minusButton);
    progress.appendChild(text);
    progress.appendChild(plusButton);
    return progress;
  }

  function createScoreSelect(entry) {
    const wrapper = document.createElement('label');
    wrapper.className = 'score-select';
    wrapper.textContent = 'Puan';
    const select = document.createElement('select');
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'Puansız';
    select.appendChild(emptyOption);
    for (let score = 10; score >= 1; score--) {
      const option = document.createElement('option');
      option.value = String(score);
      option.textContent = String(score);
      select.appendChild(option);
    }
    select.value = entry.score === null ? '' : String(entry.score);
    select.addEventListener('change', function () {
      const newScore = select.value === '' ? null : Number(select.value);
      changeAndRender(function () { AniLite.list.setScore(entry.id, newScore); });
    });
    wrapper.appendChild(select);
    return wrapper;
  }

  function createControls(entry) {
    const controls = document.createElement('div');
    controls.className = 'list-controls';
    if (entry.status === 'watching') {
      controls.appendChild(createProgress(entry));
      controls.appendChild(createButton('İzledim olarak işaretle', '', function () {
        changeAndRender(function () { AniLite.list.markCompleted(entry.id); });
      }));
    } else {
      controls.appendChild(createScoreSelect(entry));
    }
    controls.appendChild(createButton('Sil', 'btn--danger', function () {
      if (window.confirm(entry.title + ' listeden silinsin mi?')) {
        changeAndRender(function () { AniLite.list.remove(entry.id); });
      }
    }));
    return controls;
  }

  function createRow(entry) {
    const row = document.createElement('li');
    row.className = 'list-row';
    const main = document.createElement('div');
    main.className = 'list-main';
    main.appendChild(AniLite.ui.createCover(entry.image, entry.title, 'list-cover'));
    const text = document.createElement('div');
    text.className = 'list-text';
    text.appendChild(AniLite.ui.createTitleLink('h2', 'list-title', entry.title, entry.id));
    const badge = document.createElement('span');
    badge.className = entry.status === 'completed' ? 'chip chip--accent' : 'chip';
    badge.textContent = entry.status === 'completed' ? 'İzledim' : 'İzliyorum';
    text.appendChild(badge);
    main.appendChild(text);
    row.appendChild(main);
    row.appendChild(createControls(entry));
    return row;
  }

  function updateCounts(entries) {
    let watchingCount = 0;
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].status === 'watching') {
        watchingCount++;
      }
    }
    document.getElementById('count-all').textContent = entries.length;
    document.getElementById('count-watching').textContent = watchingCount;
    document.getElementById('count-completed').textContent = entries.length - watchingCount;
  }

  function getVisibleEntries(entries) {
    const searchText = searchInput.value.trim().toLocaleLowerCase('tr');
    const visibleEntries = entries.filter(function (entry) {
      const statusMatches = activeStatus === 'all' || entry.status === activeStatus;
      const titleMatches = entry.title.toLocaleLowerCase('tr').indexOf(searchText) !== -1;
      return statusMatches && titleMatches;
    });
    return AniLite.list.sortEntries(visibleEntries, sortSelect.value);
  }

  function renderEmptyList() {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'state state--empty';
    const message = document.createElement('p');
    message.textContent = 'Listen boş. Keşfet sayfasından anime ekleyebilirsin.';
    const link = document.createElement('a');
    link.className = 'btn btn--primary';
    link.href = 'index.html';
    link.textContent = "Keşfet'e git";
    emptyBox.appendChild(message);
    emptyBox.appendChild(link);
    listContainer.replaceChildren(emptyBox);
  }

  function renderList() {
    const entries = AniLite.list.getAll();
    updateCounts(entries);
    if (entries.length === 0) {
      renderEmptyList();
      return;
    }
    const visibleEntries = getVisibleEntries(entries);
    if (visibleEntries.length === 0) {
      AniLite.ui.renderState(listContainer, 'empty', 'Bu görünümde eşleşen anime yok.');
      return;
    }
    const list = document.createElement('ul');
    list.className = 'list-items';
    for (let i = 0; i < visibleEntries.length; i++) {
      list.appendChild(createRow(visibleEntries[i]));
    }
    listContainer.replaceChildren(list);
  }

  for (let i = 0; i < statusTabs.length; i++) {
    statusTabs[i].addEventListener('click', function () {
      activeStatus = statusTabs[i].dataset.status;
      for (let j = 0; j < statusTabs.length; j++) {
        const isActive = statusTabs[j] === statusTabs[i];
        statusTabs[j].classList.toggle('is-active', isActive);
        statusTabs[j].setAttribute('aria-pressed', String(isActive));
      }
      renderList();
    });
  }

  searchInput.addEventListener('input', renderList);

  sortSelect.addEventListener('change', function () {
    AniLite.storage.set('list-sort', sortSelect.value);
    renderList();
  });

  renderList();
})();
