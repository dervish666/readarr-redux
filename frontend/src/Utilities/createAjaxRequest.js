import qs from 'qs';

const absUrlRegex = /^(https?:)?\/\//i;
const apiRoot = window.Readarr.apiRoot;

function isRelative(ajaxOptions) {
  return !absUrlRegex.test(ajaxOptions.url);
}

function addRootUrl(ajaxOptions) {
  ajaxOptions.url = apiRoot + ajaxOptions.url;
}

function addApiKey(ajaxOptions) {
  ajaxOptions.headers = ajaxOptions.headers || {};
  ajaxOptions.headers['X-Api-Key'] = window.Readarr.apiKey;
}

function addContentType(ajaxOptions) {
  if (
    ajaxOptions.contentType == null &&
    ajaxOptions.dataType === 'json' &&
    (ajaxOptions.method === 'PUT' || ajaxOptions.method === 'POST' || ajaxOptions.method === 'DELETE')) {
    ajaxOptions.contentType = 'application/json';
  }
}

function parseResponse(xhr, dataType) {
  const text = xhr.responseText;

  if (!text) {
    return undefined;
  }

  const contentType = xhr.getResponseHeader('content-type') || '';

  if (dataType === 'json' || contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return text;
}

export default function createAjaxRequest(originalAjaxOptions) {
  const requestXHR = new window.XMLHttpRequest();
  let aborted = false;
  let complete = false;

  function abortRequest() {
    if (!complete) {
      aborted = true;
      requestXHR.abort();
    }
  }

  const ajaxOptions = { ...originalAjaxOptions };

  if (isRelative(ajaxOptions)) {
    addRootUrl(ajaxOptions);
    addApiKey(ajaxOptions);
    addContentType(ajaxOptions);
  }

  const method = (ajaxOptions.method || ajaxOptions.type || 'GET').toUpperCase();
  let url = ajaxOptions.url;
  let body = ajaxOptions.data;

  if (method === 'GET' && body && typeof body === 'object') {
    const query = qs.stringify(body, { arrayFormat: 'repeat' });

    if (query) {
      url += (url.includes('?') ? '&' : '?') + query;
    }

    body = null;
  }

  const request = new Promise((resolve, reject) => {
    requestXHR.open(method, url, true);

    if (ajaxOptions.contentType && ajaxOptions.contentType !== false) {
      requestXHR.setRequestHeader('Content-Type', ajaxOptions.contentType);
    }

    if (ajaxOptions.headers) {
      Object.entries(ajaxOptions.headers).forEach(([key, value]) => {
        if (value !== undefined) {
          requestXHR.setRequestHeader(key, value);
        }
      });
    }

    const handleFailure = () => {
      complete = true;
      requestXHR.aborted = aborted;

      const parsed = parseResponse(requestXHR, ajaxOptions.dataType);

      if (parsed && typeof parsed === 'object') {
        requestXHR.responseJSON = parsed;
      }

      reject(requestXHR);
    };

    requestXHR.onload = () => {
      complete = true;

      if (requestXHR.status >= 200 && requestXHR.status < 300) {
        resolve(parseResponse(requestXHR, ajaxOptions.dataType));
      } else {
        handleFailure();
      }
    };

    requestXHR.onerror = handleFailure;
    requestXHR.onabort = handleFailure;

    requestXHR.send(body ?? null);
  });

  return {
    request,
    abortRequest
  };
}
