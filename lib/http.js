'use strict';

/**
 * Minimal HTTPS client with a cookie jar, built on Node's http/https modules.
 *
 * We deliberately avoid fetch/undici: Homey's Node runtime version varies, and
 * we need full control over Set-Cookie headers and manual redirects (the KMD
 * OIDC flow delivers the authorization code in a 302 Location we must read
 * before following it).
 */

const http = require('http');
const { localized } = require('./messages');
const https = require('https');
const zlib = require('zlib');
const { URL } = require('url');

const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function hostMatches(host, domain) {
  if (!domain) return false;
  const h = host.toLowerCase();
  const d = domain.toLowerCase().replace(/^\./, '');
  return h === d || h.endsWith(`.${d}`);
}

/** Trimmed domain-match check used for cookie scoping. */
function domainForCookie(host, domainAttr) {
  if (!domainAttr) return host.toLowerCase();
  return String(domainAttr).toLowerCase().replace(/^\./, '');
}

function parseSetCookie(headerValue, requestHost) {
  const parts = String(headerValue).split(';');
  const first = parts.shift() || '';
  const eq = first.indexOf('=');
  if (eq < 1) return null;
  const name = first.slice(0, eq).trim();
  const value = first.slice(eq + 1).trim();
  const cookie = {
    name,
    value,
    domain: null,
    path: '/',
    expires: null,
    secure: false,
    httpOnly: false,
    sameSite: null,
  };
  for (const part of parts) {
    const idx = part.indexOf('=');
    const key = (idx === -1 ? part : part.slice(0, idx)).trim().toLowerCase();
    const val = idx === -1 ? '' : part.slice(idx + 1).trim();
    if (key === 'domain') cookie.domain = domainForCookie(requestHost, val);
    else if (key === 'path') cookie.path = val || '/';
    else if (key === 'expires') {
      const t = Date.parse(val);
      if (!Number.isNaN(t)) cookie.expires = t;
    } else if (key === 'max-age') {
      const s = parseInt(val, 10);
      if (!Number.isNaN(s)) cookie.expires = Date.now() + s * 1000;
    } else if (key === 'secure') cookie.secure = true;
    else if (key === 'httponly') cookie.httpOnly = true;
    else if (key === 'samesite') cookie.sameSite = val;
  }
  if (!cookie.domain) cookie.domain = requestHost.toLowerCase();
  return cookie;
}

class CookieJar {
  constructor(data) {
    this.hosts = {};
    if (data && data.hosts) {
      for (const [domain, cookies] of Object.entries(data.hosts)) {
        this.hosts[domain] = { ...cookies };
      }
    }
  }

  toJSON() {
    return { hosts: this.hosts };
  }

  isEmpty() {
    return Object.keys(this.hosts).length === 0;
  }

  set(domain, cookie) {
    const d = domainForCookie(domain, domain);
    if (!this.hosts[d]) this.hosts[d] = {};
    this.hosts[d][cookie.name] = {
      value: cookie.value,
      path: cookie.path || '/',
      expires: cookie.expires || null,
      secure: !!cookie.secure,
      httpOnly: !!cookie.httpOnly,
    };
  }

  /**
   * Import a DevTools style cookie string ("a=1; b=2") for one host.
   * Every cookie is scoped to exactly that host.
   */
  importString(host, cookieString) {
    const h = String(host).toLowerCase();
    let count = 0;
    for (const chunk of String(cookieString).split(';')) {
      const trimmed = chunk.trim();
      if (!trimmed) continue;
      const eq = trimmed.indexOf('=');
      if (eq < 1) continue;
      this.set(h, {
        name: trimmed.slice(0, eq).trim(),
        value: trimmed.slice(eq + 1).trim(),
        path: '/',
      });
      count += 1;
    }
    return count;
  }

  /** Import an array of Set-Cookie header strings for one host. */
  importSetCookies(host, headerValues) {
    let count = 0;
    for (const raw of headerValues || []) {
      const cookie = parseSetCookie(raw, host);
      if (!cookie) continue;
      if (cookie.expires && cookie.expires <= Date.now()) {
        // Deletion cookie
        const d = cookie.domain || host;
        if (this.hosts[d]) delete this.hosts[d][cookie.name];
        continue;
      }
      this.set(cookie.domain || host, cookie);
      count += 1;
    }
    return count;
  }

  storeFromResponse(responseUrl, setCookieHeaders) {
    const host = new URL(responseUrl).hostname;
    return this.importSetCookies(host, setCookieHeaders);
  }

  headerFor(targetUrl) {
    let url;
    try {
      url = new URL(targetUrl);
    } catch {
      return '';
    }
    const host = url.hostname.toLowerCase();
    const secure = url.protocol === 'https:';
    const now = Date.now();
    const out = [];
    for (const [domain, cookies] of Object.entries(this.hosts)) {
      if (!hostMatches(host, domain)) continue;
      for (const [name, cookie] of Object.entries(cookies)) {
        if (cookie.expires && cookie.expires <= now) continue;
        if (cookie.secure && !secure) continue;
        out.push(`${name}=${cookie.value}`);
      }
    }
    return out.join('; ');
  }

  /** Names only, for diagnostics that must not leak values. */
  names() {
    const out = {};
    for (const [domain, cookies] of Object.entries(this.hosts)) {
      out[domain] = Object.keys(cookies);
    }
    return out;
  }
}

function decompress(buffer, encoding) {
  const enc = String(encoding || '').toLowerCase();
  try {
    if (enc.includes('br')) return zlib.brotliDecompressSync(buffer);
    if (enc.includes('gzip')) return zlib.gunzipSync(buffer);
    if (enc.includes('deflate')) return zlib.inflateSync(buffer);
  } catch {
    // Fall through: return raw bytes
  }
  return buffer;
}

/** Upper bound for one request, body included. The socket timeout only covers idle time. */
const TOTAL_TIMEOUT_MS = 120000;

/**
 * One HTTP(S) request. The promise always settles: a caller that waits forever
 * would leave the app's sync lock set until the app is restarted.
 */
function rawRequest(
  url,
  { method = 'GET', headers = {}, body = null, timeoutMs = 30000, totalTimeoutMs = TOTAL_TIMEOUT_MS } = {},
) {
  return new Promise((resolvePromise, rejectPromise) => {
    const target = new URL(url);
    let deadline = null;
    const resolve = (value) => {
      clearTimeout(deadline);
      resolvePromise(value);
    };
    const reject = (err) => {
      clearTimeout(deadline);
      rejectPromise(err);
    };
    const lib = target.protocol === 'http:' ? http : https;
    const req = lib.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || (target.protocol === 'http:' ? 80 : 443),
        path: `${target.pathname}${target.search}`,
        method,
        headers: {
          'User-Agent': DEFAULT_UA,
          'Accept-Language': 'da-DK,da;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        // Once the headers are in, a lost connection is reported on the response
        // and not on the request, so 'end' alone is not enough.
        const lost = () => reject(localized('error.connectionLost', { target: `${target.host}${target.pathname}` }));
        res.on('aborted', lost);
        res.on('error', reject);
        res.on('close', () => {
          if (!res.complete) lost();
        });
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks);
          const buf = decompress(raw, res.headers['content-encoding']);
          const setCookie = res.headers['set-cookie'] || [];
          resolve({
            status: res.statusCode,
            headers: res.headers,
            setCookie,
            body: buf,
            text: buf.toString('utf8'),
          });
        });
      },
    );
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Timeout after ${timeoutMs} ms: ${target.host}${target.pathname}`));
    });
    req.on('error', reject);
    deadline = setTimeout(() => {
      req.destroy(new Error(`Timeout after ${totalTimeoutMs} ms in total: ${target.host}${target.pathname}`));
    }, totalTimeoutMs);
    if (body) req.write(body);
    req.end();
  });
}

class HttpResponse {
  constructor(res, url) {
    this.status = res.status;
    this.headers = res.headers;
    this.body = res.body;
    this.text = res.text;
    this.url = url;
  }

  location() {
    return this.headers.location || null;
  }

  json() {
    return JSON.parse(this.text);
  }

  raiseForStatus() {
    if (this.status >= 400) {
      const err = new Error(`HTTP ${this.status} for ${new URL(this.url).pathname}`);
      err.status = this.status;
      err.url = this.url;
      throw err;
    }
    return this;
  }
}

class HttpClient {
  constructor({ jar = null, timeoutMs = 30000 } = {}) {
    this.jar = jar || new CookieJar();
    this.timeoutMs = timeoutMs;
  }

  /**
   * Perform a request. With follow=false a 3xx is returned as-is (Location in
   * headers), which is how the OIDC code is captured.
   */
  async request(url, opts = {}) {
    const follow = opts.follow !== false;
    const maxRedirects = opts.maxRedirects == null ? 10 : opts.maxRedirects;
    let currentUrl = url;
    let method = opts.method || 'GET';
    let body = opts.body == null ? null : opts.body;
    const baseHeaders = { ...(opts.headers || {}) };

    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      const cookie = this.jar.headerFor(currentUrl);
      const headers = { ...baseHeaders };
      if (cookie) headers.Cookie = cookie;
      if (body && !headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
      }
      if (body) headers['Content-Length'] = Buffer.byteLength(body);

      const res = await rawRequest(currentUrl, {
        method,
        headers,
        body,
        timeoutMs: opts.timeoutMs || this.timeoutMs,
      });
      this.jar.storeFromResponse(currentUrl, res.setCookie);
      const response = new HttpResponse(res, currentUrl);

      const isRedirect = res.status >= 300 && res.status < 400 && res.headers.location;
      if (!follow || !isRedirect) return response;

      const next = new URL(res.headers.location, currentUrl).toString();
      if (res.status === 303 || ((res.status === 301 || res.status === 302) && method !== 'GET')) {
        method = 'GET';
        body = null;
        delete baseHeaders['Content-Type'];
        delete baseHeaders['Content-Length'];
      }
      currentUrl = next;
      opts.onRedirect && opts.onRedirect(currentUrl);
    }
    throw new Error(`Too many redirects starting at ${url}`);
  }

  get(url, opts = {}) {
    return this.request(url, { ...opts, method: 'GET' });
  }

  postForm(url, fields, opts = {}) {
    const body = new URLSearchParams(fields).toString();
    return this.request(url, {
      ...opts,
      method: 'POST',
      body,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(opts.headers || {}),
      },
    });
  }

  postJson(url, payload, opts = {}) {
    const body = JSON.stringify(payload);
    return this.request(url, {
      ...opts,
      method: 'POST',
      body,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
        ...(opts.headers || {}),
      },
    });
  }
}

module.exports = { HttpClient, CookieJar, parseSetCookie, hostMatches, rawRequest };
