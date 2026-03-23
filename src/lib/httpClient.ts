/**
 * Cliente HTTP genérico para consumir APIs con respuestas tipadas.
 *
 * - Añade Bearer token desde getAuthToken.
 * - Trata respuestas con status distinto de acceptedStatusCodes como error.
 * - En 401 o status UNAUTHENTICATED: limpia token y redirige a loginRedirectUrl.
 * - Timeout configurable; lanza Error en abort o en respuestas no aceptadas.
 */

export type MTSResponseBase<T = any> = {
    status: string;
    statusCode?: number;
    statusMsg?: string;
    data?: T;
    [key: string]: any;
};

export type HttpOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    timeoutMs?: number;
    acceptedStatusCodes?: string[];
    credentials?: RequestCredentials;
};

type HttpClientConfig = {
    baseURL?: string;
    getAuthToken?: () => string | null;
    defaultHeaders?: Record<string, string>;
    defaultTimeoutMs?: number;
    acceptedStatusCodes?: string[];
    throttleMs?: number;
    loginRedirectUrl?: string;
    defaultCredentials?: RequestCredentials;
};

/**
 * Cliente HTTP configurable para llamadas a la API.
 */
export class HttpClient {
    private lastRequestAt = 0;
    private cfg: HttpClientConfig;

    constructor(cfg: HttpClientConfig) {
        this.cfg = cfg;
    }

    /** Espera throttleMs entre peticiones; no hace nada si throttleMs es 0. */
    private async throttle() {
        const ms = this.cfg.throttleMs ?? 0;
        if (ms <= 0) return;

        const now = Date.now();
        const waitFor = ms - (now - this.lastRequestAt);
        if (waitFor > 0) await new Promise(r => setTimeout(r, waitFor));
        this.lastRequestAt = Date.now();
    }

    /**
     * Ejecuta una petición HTTP. Lanza Error si el status de la respuesta
     * no está en acceptedStatusCodes o si es 401/UNAUTHENTICATED.
     */
    async request<T>(
        path: string,
        options: HttpOptions = {}
    ): Promise<T> {
        await this.throttle();

        const {
            method = 'GET',
            body,
            headers = {},
            timeoutMs = this.cfg.defaultTimeoutMs ?? 60_000,
            acceptedStatusCodes = this.cfg.acceptedStatusCodes ?? ['OK', 'SUCCESS'],
            credentials = this.cfg.defaultCredentials ?? 'same-origin',
        } = options;

        const url = (this.cfg.baseURL ?? '') + path;

        const finalHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(this.cfg.defaultHeaders ?? {}),
            ...headers,
        };

        const token = this.cfg.getAuthToken?.();
        if (token) finalHeaders['Authorization'] = `Bearer ${token}`;

        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);

        try {
            const res = await fetch(url, {
                method,
                headers: finalHeaders,
                body: body != null ? JSON.stringify(body) : undefined,
                signal: ctrl.signal,
                credentials,
            });            
            
            const text = await res.text();

            let data: MTSResponseBase;

            try {
                data = text ? JSON.parse(text) : {};
            } catch {
                if (!res.ok) throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
                data = {} as MTSResponseBase;
            }            


            console.log("[HttpClient] request: datos de la respuesta:", data)

            // if (res.status === 401 || data.status === 'UNAUTHENTICATED' || data.status === 'UNAUTHORIZED') {
            //     this.handleUnauthorized();
            //     throw new Error('Sesión expirada o inválida.');
            // }

            if (!acceptedStatusCodes.includes(String(data.status))) {                
                const msg =
                    data.statusMsg ||
                    data.message ||
                    `El servidor respondió con status: ${data.status ?? res.status}`;
                throw new Error(msg);
            }

            return data as unknown as T;

        } catch (err: any) {
            if (err?.name === 'AbortError') throw new Error(`El servidor tardó demasiado en responder (${timeoutMs}ms)`);
            throw err;
        } finally {
            clearTimeout(timer);
        }
    }

    /** Redirige a login cuando el servidor responde no autorizado. */
    private handleUnauthorized() {
        window.location.href = this.cfg.loginRedirectUrl ?? '/login';
    }

    get<T>(path: string, opts?: Omit<HttpOptions, 'method' | 'body'>) {
        return this.request<T>(path, { ...opts, method: 'GET' });
    }

    post<T>(path: string, body?: unknown, opts?: Omit<HttpOptions, 'method'>) {
        return this.request<T>(path, { ...opts, method: 'POST', body });
    }

    put<T>(path: string, body?: unknown, opts?: Omit<HttpOptions, 'method'>) {
        return this.request<T>(path, { ...opts, method: 'PUT', body });
    }

    patch<T>(path: string, body?: unknown, opts?: Omit<HttpOptions, 'method'>) {
        return this.request<T>(path, { ...opts, method: 'PATCH', body });
    }

    delete<T>(path: string, opts?: Omit<HttpOptions, 'method'>) {
        return this.request<T>(path, { ...opts, method: 'DELETE' });
    }
}