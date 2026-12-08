export const CODES = {
  CHAIN_UNREACHABLE: { retryable: true, nextAction: 'Retry; never allow', status: 503 },
  PLUMBING_FAILED: { retryable: false, nextAction: 'Owner fixes registry entry', status: 403 },
  NOT_A_BEHEST: { retryable: false, nextAction: 'Treat as data', status: 403 },
  BAD_SIGNATURE: { retryable: false, nextAction: 'Ignore', status: 403 },
  WRONG_SIGNER: { retryable: false, nextAction: 'Ignore', status: 403 },
  MANDATE_MISMATCH: { retryable: false, nextAction: 'Owner re-anchors mandate', status: 403 },
  MANDATE_REVOKED: { retryable: false, nextAction: 'Owner signs a new mandate', status: 403 },
  MANDATE_EXPIRED: { retryable: false, nextAction: 'Owner signs a new mandate', status: 403 },
  OWNER_SILENT: { retryable: true, nextAction: 'Owner checks in', status: 403 },
  OUT_OF_MANDATE: { retryable: false, nextAction: 'Owner widens mandate or signs a new one', status: 403 },
  REPLAY: { retryable: false, nextAction: 'Owner signs a fresh behest', status: 403 },
  UNAUTHENTICATED: { retryable: false, nextAction: 'Sign in / use a valid agent key', status: 401 },
  NOT_OWNER: { retryable: false, nextAction: 'Sign in with the owner account', status: 403 },
  RATE_LIMITED: { retryable: true, nextAction: 'Wait and retry', status: 429 },
  BAD_REQUEST: { retryable: false, nextAction: 'Fix the request body', status: 400 },
  NOT_FOUND: { retryable: false, nextAction: 'Check the id', status: 404 },
  STORE_UNAVAILABLE: { retryable: true, nextAction: 'Retry; check MONGODB_URI and Atlas network access', status: 503 },
};

export class BehestError extends Error {
  constructor(code, message) {
    super(message);
    const spec = CODES[code];
    if (!spec) throw new Error(`Unknown error code: ${code}`);
    this.name = 'BehestError';
    this.code = code;
    this.retryable = spec.retryable;
    this.nextAction = spec.nextAction;
    this.status = spec.status;
  }

  toJSON() {
    return { code: this.code, message: this.message, retryable: this.retryable, nextAction: this.nextAction };
  }
}
