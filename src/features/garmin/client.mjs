const origin = "https://personal.connectapi.garmin.com";
const tokenPath = "/personalapitoken-service/personal-api/personal-api-key/token";

export class GarminError extends Error {
  constructor(code, retryAt = null) {
    super(code);
    this.code = code;
    this.retryAt = retryAt;
  }
}

function retryDate(value) {
  if (!value) return null;
  const time = /^\d+$/.test(value) ? Date.now() + Number(value) * 1000 : Date.parse(value);
  return Number.isFinite(time) && time < 8.64e15 ? new Date(time) : null;
}

const MiB = 1024 * 1024;
const responseLimits = { fit: 24 * MiB, detail: 4 * MiB, activity: 2 * MiB, heart: 2 * MiB, sleep: 2 * MiB };

async function readResponse(response, limit) {
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  try {
    if (Number(response.headers.get("content-length")) > limit) throw new GarminError("response_size");
    const chunks = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, total);
      total += value.byteLength;
      if (total > limit) throw new GarminError("response_size");
      chunks.push(value);
    }
  } catch (error) {
    // Cancel without waiting for remote cleanup to finish.
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

export class GarminClient {
  #key;
  #fetch;
  #token;
  #exchange;

  constructor(key, fetcher = fetch) {
    this.#key = key;
    this.#fetch = fetcher;
  }

  async #request(path, method, authorization, limit) {
    const url = new URL(path, origin);
    if (url.origin !== origin) throw new GarminError("request_rejected");
    try {
      const response = await this.#fetch(url.href, {
        method, headers: { Authorization: authorization },
        signal: AbortSignal.timeout(20_000), redirect: "error", cache: "no-store",
      });
      if (!response.ok) {
        const code = {
          401: method === "POST" ? "key_rejected" : "unauthorized",
          403: method === "POST" ? "key_rejected" : "forbidden",
          404: "missing", 429: "quota",
        }[response.status] ?? (response.status >= 500 ? "upstream" : "request_rejected");
        if (response.body) await response.body.cancel().catch(() => {});
        throw new GarminError(code, retryDate(response.headers.get("retry-after")));
      }
      return await readResponse(response, limit);
    } catch (error) {
      if (error instanceof GarminError) throw error;
      throw new GarminError("network");
    }
  }

  async #getToken(rejected) {
    if (this.#token && this.#token !== rejected && this.#token.expiry > Date.now() + 30_000) {
      return this.#token;
    }
    this.#exchange ??= (async () => {
      const text = (await this.#request(tokenPath, "POST", "ApiKey " + this.#key, 16 * 1024)).toString().trim();
      try {
        const parts = text.split(".");
        if (parts.length !== 3 || !parts.every(part => /^[\w-]+$/.test(part))) throw new Error();
        const expiry = JSON.parse(Buffer.from(parts[1], "base64url").toString()).exp * 1000;
        if (!Number.isFinite(expiry) || expiry <= Date.now()) throw new Error();
        return this.#token = { text, expiry };
      } catch {
        throw new GarminError("token_contract");
      }
    })().finally(() => { this.#exchange = undefined; });
    return this.#exchange;
  }

  async get(path, dataset) {
    const limit = responseLimits[dataset] ?? MiB;
    const current = await this.#getToken();
    try {
      return await this.#request(path, "GET", "Bearer " + current.text, limit);
    } catch (error) {
      if (error.code !== "unauthorized") throw error;
      const renewed = await this.#getToken(current);
      return this.#request(path, "GET", "Bearer " + renewed.text, limit);
    }
  }
}
