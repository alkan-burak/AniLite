window.AniLite = window.AniLite || {};

(function () {
  const ANILIST_URL = 'https://graphql.anilist.co';

  function createApiError(kind) {
    const error = new Error('İstek başarısız: ' + kind);
    error.kind = kind;
    return error;
  }

  AniLite.api = {};

  AniLite.api.getJson = async function (url, options) {
    let response;
    try {
      response = await fetch(url, options);
    } catch (networkError) {
      throw createApiError('error');
    }
    if (response.status === 404) {
      throw createApiError('notfound');
    }
    if (response.status === 429) {
      throw createApiError('ratelimit');
    }
    if (!response.ok) {
      throw createApiError('error');
    }
    try {
      return await response.json();
    } catch (parseError) {
      throw createApiError('error');
    }
  };

  AniLite.api.anilist = async function (query, variables) {
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ query: query, variables: variables || {} })
    };
    const json = await AniLite.api.getJson(ANILIST_URL, options);
    if (json.errors && json.errors.length > 0) {
      throw createApiError('error');
    }
    return json.data;
  };
})();
