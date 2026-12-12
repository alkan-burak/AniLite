window.AniLite = window.AniLite || {};

(function () {
  const DRAFT_KEY = 'contact-draft';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    topic: document.getElementById('topic'),
    message: document.getElementById('message')
  };
  const fieldNames = ['name', 'email', 'topic', 'message'];

  let triedToSubmit = false;

  function getErrorMessage(fieldName) {
    const value = fields[fieldName].value.trim();
    if (fieldName === 'name' && value.length < 2) {
      return 'Lütfen en az 2 karakterlik adını yaz.';
    }
    if (fieldName === 'email' && value === '') {
      return 'Lütfen e-posta adresini yaz.';
    }
    if (fieldName === 'email' && !EMAIL_PATTERN.test(value)) {
      return 'Geçerli bir e-posta adresi yaz (ör. ad@ornek.com).';
    }
    if (fieldName === 'topic' && value === '') {
      return 'Lütfen bir konu seç.';
    }
    if (fieldName === 'message' && (value.length < 10 || value.length > 500)) {
      return 'Mesaj 10 ile 500 karakter arasında olmalı (şu an ' + value.length + ').';
    }
    return '';
  }

  function validateField(fieldName) {
    const field = fields[fieldName];
    const errorBox = document.getElementById(fieldName + '-error');
    const message = getErrorMessage(fieldName);
    errorBox.textContent = message;
    if (message === '') {
      field.removeAttribute('aria-invalid');
      return true;
    }
    field.setAttribute('aria-invalid', 'true');
    return false;
  }

  function validateForm() {
    let firstInvalidField = null;
    for (let i = 0; i < fieldNames.length; i++) {
      const isValid = validateField(fieldNames[i]);
      if (!isValid && firstInvalidField === null) {
        firstInvalidField = fields[fieldNames[i]];
      }
    }
    if (firstInvalidField) {
      firstInvalidField.focus();
      return false;
    }
    return true;
  }

  function saveDraft() {
    const draft = {};
    for (let i = 0; i < fieldNames.length; i++) {
      draft[fieldNames[i]] = fields[fieldNames[i]].value;
    }
    AniLite.storage.set(DRAFT_KEY, draft);
  }

  function loadDraft() {
    const draft = AniLite.storage.get(DRAFT_KEY, null);
    if (!draft) {
      return;
    }
    for (let i = 0; i < fieldNames.length; i++) {
      if (typeof draft[fieldNames[i]] === 'string') {
        fields[fieldNames[i]].value = draft[fieldNames[i]];
      }
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    triedToSubmit = true;
    formStatus.textContent = '';
    if (!validateForm()) {
      return;
    }
    const name = fields.name.value.trim();
    formStatus.textContent = 'Teşekkürler ' + name + ', mesajın alındı. (Bu demo sitede mesaj bir sunucuya gönderilmez.)';
    form.reset();
    AniLite.storage.remove(DRAFT_KEY);
    triedToSubmit = false;
  });

  form.addEventListener('input', function (event) {
    saveDraft();
    formStatus.textContent = '';
    const fieldName = event.target.id;
    if (triedToSubmit && fields[fieldName]) {
      validateField(fieldName);
    }
  });

  loadDraft();
})();
