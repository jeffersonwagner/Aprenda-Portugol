type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const REQUEST_HEADERS = ["authorization", "content-type", "origin", "referer", "user-agent", "x-neon-client-info"];
const RESPONSE_HEADERS = ["content-type", "location", "set-auth-jwt", "set-auth-token"];

/**
 * Repassa ao Neon os pedidos de login feitos ao próprio site, para que o cookie de sessão
 * seja do site: o Safari bloqueia cookies de outro domínio.
 *
 * Só vão os cabeçalhos necessários. Um redirecionamento comum da hospedagem não serve, porque
 * inclui X-Forwarded-Host, e o Neon responde INVALID_HOSTNAME.
 */
export async function proxyNeonAuth(request: Request, neonUrl: string, fetchFn: Fetch = fetch): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("caminho") ?? "";
  searchParams.delete("caminho");

  const base = `${neonUrl.replace(/^https:\/\/([^.]+)\./, "https://$1.neonauth.")}/auth/`;
  const target = new URL(base + path);
  if (!path || path.startsWith("/") || !target.href.startsWith(base)) {
    return Response.json({ code: "NOT_FOUND" }, { status: 404 });
  }
  target.search = searchParams.toString();

  const headers = pick(request.headers, REQUEST_HEADERS);
  const cookies = (request.headers.get("cookie") ?? "").split(/;\s*/).filter((c) => /^(__Secure-)?neon-auth\./.test(c));
  if (cookies.length > 0) headers.set("cookie", cookies.join("; "));

  let upstream: Response;
  try {
    upstream = await fetchFn(target.href, {
      method: request.method,
      headers,
      body: request.body ? await request.text() : undefined,
      redirect: "manual",
    });
  } catch {
    return Response.json({ code: "AUTH_UNAVAILABLE" }, { status: 502 });
  }

  const responseHeaders = pick(upstream.headers, RESPONSE_HEADERS);
  responseHeaders.set("cache-control", "no-store");
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append(
      "set-cookie",
      cookie.replace(/;\s*Partitioned/i, "").replace(/SameSite=None/i, "SameSite=Lax")
    );
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

function pick(source: Headers, names: string[]): Headers {
  const picked = new Headers();
  for (const name of names) {
    const value = source.get(name);
    if (value) picked.set(name, value);
  }
  return picked;
}
