(function () {
  let savedTheme = null;
  try {
    savedTheme = JSON.parse(localStorage.getItem('anilite:theme'));
  } catch (error) {
    savedTheme = null;
  }
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
    document.documentElement.classList.add('dark');
  }
})();
