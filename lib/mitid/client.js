'use strict';

/**
 * MitID core client / app authenticator flow.
 *
 * Vendored from @saturate/mitid 0.4.0 (MIT), itself a Node port of
 * https://github.com/Hundter/MitID-BrowserClient. The HTTP layer is replaced
 * with our own cookie-aware client so that Set-Cookie is captured on every
 * host Node version Homey ships (undici's getSetCookie is not available on
 * Node 18).
 */

const { createHash } = require('crypto');
const { CustomSRP, createFlowValueProof, pad } = require('./srp');

const DEFAULT_BASE_URL = 'https://www.mitid.dk';

class MitIDClient {
  constructor({ baseUrl = DEFAULT_BASE_URL, jar, rawRequest, timeoutMs = 30000 } = {}) {
    this.baseUrl = baseUrl;
    this.coreUrl = `${baseUrl}/mitid-core-client-backend`;
    this.appAuthUrl = `${baseUrl}/mitid-code-app-auth`;
    this.jar = jar;
    this.rawRequest = rawRequest;
    this.timeoutMs = timeoutMs;
  }

  /** fetch()-compatible wrapper around our cookie-aware HTTP layer. */
  async fetch(url, opts = {}) {
    const headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    };
    const cookie = this.jar ? this.jar.headerFor(url) : '';
    if (cookie) headers.Cookie = cookie;
    const res = await this.rawRequest(url, {
      method: opts.method || 'GET',
      headers,
      body: opts.body == null ? null : opts.body,
      timeoutMs: this.timeoutMs,
    });
    if (this.jar) this.jar.storeFromResponse(url, res.setCookie);
    const text = res.text || '';
    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      headers: { get: (name) => res.headers[String(name).toLowerCase()] || null },
      text: async () => text,
      json: async () => JSON.parse(text),
      getSetCookie: () => res.setCookie || [],
    };
  }

  async init(clientHash, authenticationSessionId) {
    this.clientHash = clientHash;
    this.authenticationSessionId = authenticationSessionId;
    const resp = await this.fetch(`${this.coreUrl}/v1/authentication-sessions/${authenticationSessionId}`);
    if (!resp.ok) throw new Error(`Failed to get auth session: ${resp.status}`);
    const data = await resp.json();
    this.brokerSecurityContext = data.brokerSecurityContext;
    this.serviceProviderName = data.serviceProviderName;
    this.referenceTextHeader = data.referenceTextHeader;
    this.referenceTextBody = data.referenceTextBody;
    return data;
  }

  /** Returns {APP: 'MitID app', ...} or throws with a MitID error code. */
  async identifyAndGetAuthenticators(userId) {
    const idResp = await this.fetch(`${this.coreUrl}/v1/authentication-sessions/${this.authenticationSessionId}`, {
      method: 'PUT',
      body: JSON.stringify({ identityClaim: userId }),
    });
    if (!idResp.ok) {
      const err = await idResp.json().catch(() => ({}));
      const errorCode = err.errorCode || `HTTP ${idResp.status}`;
      const e = new Error(`MitID could not identify the user: ${errorCode}`);
      e.mitidErrorCode = errorCode;
      throw e;
    }
    const nextResp = await this.fetch(
      `${this.coreUrl}/v2/authentication-sessions/${this.authenticationSessionId}/next`,
      { method: 'POST', body: JSON.stringify({ combinationId: '' }) },
    );
    if (!nextResp.ok) throw new Error(`Failed to get authenticators: ${nextResp.status}`);
    const data = await nextResp.json();
    if (data.errors && data.errors.length && data.errors[0].errorCode === 'control.authenticator_cannot_be_started') {
      const msg = (data.errors[0].userMessage && data.errors[0].userMessage.text && data.errors[0].userMessage.text.text) || 'Cannot start authenticator';
      throw new Error(msg);
    }
    this.setAuthenticatorState(data);
    const combos = {};
    for (const c of data.combinations || []) {
      const name = c.id === 'S3' ? 'APP' : c.id === 'S1' ? 'TOKEN' : c.id;
      combos[name] = c.combinationItems && c.combinationItems[0] ? c.combinationItems[0].name : undefined;
    }
    return combos;
  }

  setAuthenticatorState(data) {
    const next = data.nextAuthenticator;
    this.authenticatorType = next.authenticatorType;
    this.authenticatorSessionFlowKey = next.authenticatorSessionFlowKey;
    this.authenticatorEafeHash = next.eafeHash;
    this.authenticatorSessionId = next.authenticatorSessionId;
  }

  async selectAuthenticator(type) {
    if (this.authenticatorType === type) return;
    const combinationId = type === 'APP' ? 'S3' : type === 'TOKEN' ? 'S1' : type;
    const resp = await this.fetch(
      `${this.coreUrl}/v2/authentication-sessions/${this.authenticationSessionId}/next`,
      { method: 'POST', body: JSON.stringify({ combinationId }) },
    );
    if (!resp.ok) throw new Error(`Failed to select authenticator: ${resp.status}`);
    const data = await resp.json();
    if (data.errors && data.errors.length) throw new Error(data.errors[0].message || 'Authenticator error');
    this.setAuthenticatorState(data);
    if (this.authenticatorType !== type) throw new Error(`Could not select ${type}, got ${this.authenticatorType}`);
  }

  createFlowValueProofData() {
    const hashedBsc = createHash('sha256').update(this.brokerSecurityContext, 'utf-8').digest('hex');
    const b64Header = Buffer.from(this.referenceTextHeader, 'utf-8').toString('base64');
    const b64Body = Buffer.from(this.referenceTextBody, 'utf-8').toString('base64');
    const b64SP = Buffer.from(this.serviceProviderName, 'utf-8').toString('base64');
    return Buffer.from(
      [
        this.authenticatorSessionId,
        this.authenticatorSessionFlowKey,
        this.clientHash,
        this.authenticatorEafeHash,
        hashedBsc,
        b64Header,
        b64Body,
        b64SP,
      ].join(','),
      'utf-8',
    );
  }

  /**
   * Start the app authenticator and poll it once.
   * Returns {status, code?, qrFrames?, ...} so the caller can drive the UI.
   */
  async startAppAuthentication() {
    await this.selectAuthenticator('APP');
    const initResp = await this.fetch(
      `${this.appAuthUrl}/v1/authenticator-sessions/web/${this.authenticatorSessionId}/init-auth`,
      { method: 'POST', body: JSON.stringify({}) },
    );
    if (!initResp.ok) throw new Error(`Failed to init app auth: ${initResp.status}`);
    const initData = await initResp.json();
    if (initData.errorCode) {
      const e = new Error(`App auth error: ${initData.errorCode}`);
      e.mitidErrorCode = initData.errorCode;
      throw e;
    }
    this.pollUrl = initData.pollUrl;
    this.ticket = initData.ticket;
    return { status: 'waiting' };
  }

  /** One poll iteration. Returns {status: 'waiting'|'otp'|'qr'|'approved'|'error', ...} */
  async pollAppAuthentication() {
    const pollResp = await this.fetch(this.pollUrl, { method: 'POST', body: JSON.stringify({ ticket: this.ticket }) });
    const poll = await pollResp.json();
    const status = poll.status;
    if (status === 'timeout') return { status: 'waiting' };
    if (status === 'channel_validation_otp') {
      this.otp = poll.channelBindingValue;
      return { status: 'otp', otp: poll.channelBindingValue };
    }
    if (status === 'channel_validation_tqr') {
      // Animated QR carries the channel binding in two halves (p=1 / p=2).
      const binding = String(poll.channelBindingValue || '');
      const half = Math.floor(binding.length / 2);
      this.qrFrames = [
        { v: 1, p: 1, t: 2, h: binding.slice(0, half), uc: poll.updateCount },
        { v: 1, p: 2, t: 2, h: binding.slice(half), uc: poll.updateCount },
      ];
      return { status: 'qr', qrFrames: this.qrFrames };
    }
    if (status === 'channel_verified') return { status: 'verified' };
    if (status === 'OK' && poll.confirmation === true) {
      if (!poll.payload) throw new Error('Missing payload in OK response');
      this.appResponse = poll.payload.response;
      this.appResponseSignature = poll.payload.responseSignature;
      return { status: 'approved' };
    }
    const e = new Error(`Unexpected poll status: ${status}`);
    e.mitidStatus = status;
    throw e;
  }

  /** Complete SRP with the approved app response and finalize the session. */
  async completeAppAuthentication() {
    if (!this.appResponse || !this.appResponseSignature) {
      throw new Error('No approved app response to complete');
    }
    const srp = new CustomSRP();
    const A = srp.srpStage1();
    const srpInitResp = await this.fetch(`${this.appAuthUrl}/v1/authenticator-sessions/web/${this.authenticatorSessionId}/init`, {
      method: 'POST',
      body: JSON.stringify({ randomA: { value: A } }),
    });
    if (!srpInitResp.ok) {
      const errBody = await srpInitResp.text().catch(() => '');
      throw new Error(`SRP init failed: ${srpInitResp.status} ${errBody}`);
    }
    const srpInit = await srpInitResp.json();
    const srpSalt = srpInit.srpSalt.value;
    const randomB = srpInit.randomB.value;

    const password = createHash('sha256')
      .update(
        Buffer.concat([
          Buffer.from(this.appResponse, 'base64'),
          Buffer.from(this.authenticatorSessionFlowKey, 'utf-8'),
        ]),
      )
      .digest('hex');

    const m1 = srp.srpStage3(srpSalt, randomB, password, this.authenticatorSessionId);
    const proofData = this.createFlowValueProofData();
    const flowValueProof = createFlowValueProof(srp.kBits, 'flowValues', proofData);

    const proveResp = await this.fetch(`${this.appAuthUrl}/v1/authenticator-sessions/web/${this.authenticatorSessionId}/prove`, {
      method: 'POST',
      body: JSON.stringify({ m1: { value: m1 }, flowValueProof: { value: flowValueProof } }),
    });
    if (!proveResp.ok) throw new Error(`SRP prove failed: ${proveResp.status}`);
    const proveData = await proveResp.json();
    if (!srp.srpStage5(proveData.m2.value)) {
      // Diagnostics without secrets: lengths + node version tell us whether the
      // SRP inputs differed or the runtime produced different digests.
      const m2 = String(proveData.m2 && proveData.m2.value);
      const details = [
        `node=${process.version}`,
        `A=${A.length}`,
        `salt=${String(srpSalt).length}`,
        `B=${String(randomB).length}`,
        `k=${srp.kBits ? srp.kBits.length : '?'}`,
        `m1=${srp.m1Hex ? srp.m1Hex.length : '?'}`,
        `m2srv=${m2.length}`,
        `m2srv8=${m2.slice(0, 8)}`,
      ].join(' ');
      throw new Error(`M2 verification failed (${details})`);
    }

    const paddedSig = pad(this.appResponseSignature);
    const authEnc = srp.authEnc(Buffer.from(paddedSig, 'base64')).toString('base64');

    const verifyResp = await this.fetch(`${this.appAuthUrl}/v1/authenticator-sessions/web/${this.authenticatorSessionId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ encAuth: authEnc, frontEndProcessingTime: 120 }),
    });
    if (verifyResp.status !== 204) throw new Error(`Verify failed: ${verifyResp.status}`);

    const finalNextResp = await this.fetch(
      `${this.coreUrl}/v2/authentication-sessions/${this.authenticationSessionId}/next`,
      { method: 'POST', body: JSON.stringify({ combinationId: '' }) },
    );
    if (!finalNextResp.ok) throw new Error(`Failed to advance: ${finalNextResp.status}`);
    const finalNext = await finalNextResp.json();
    if (finalNext.errors && finalNext.errors.length) throw new Error(`Auth errors: ${JSON.stringify(finalNext.errors)}`);
    this.finalizationSessionId = finalNext.nextSessionId;
    return { status: 'complete' };
  }

  /** Returns MitID's authorization code for the NemLog-in broker. */
  async finalize() {
    if (!this.finalizationSessionId) throw new Error('No finalization session');
    const resp = await this.fetch(
      `${this.coreUrl}/v1/authentication-sessions/${this.finalizationSessionId}/finalization`,
      { method: 'PUT' },
    );
    if (!resp.ok) throw new Error(`Finalization failed: ${resp.status}`);
    const data = await resp.json();
    return data.authorizationCode;
  }
}

module.exports = { MitIDClient, DEFAULT_BASE_URL };
