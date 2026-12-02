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

export class GarminClient {
  #key;
  #fetch;
  #token;
  #exchange;

  constructor(key, fetcher = fetch) {
    this.#key = key;
    this.#fetch = fetcher;
  }

  async #request(path, method, authorization) {
    try {
      const response = await this.#fetch(origin + path, {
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
      return Buffer.from(await response.arrayBuffer());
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
      const text = (await this.#request(tokenPath, "POST", "ApiKey " + this.#key)).toString().trim();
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

  async get(path) {
    const current = await this.#getToken();
    try {
      return await this.#request(path, "GET", "Bearer " + current.text);
    } catch (error) {
      if (error.code !== "unauthorized") throw error;
      const renewed = await this.#getToken(current);
      return this.#request(path, "GET", "Bearer " + renewed.text);
    }
  }
}
