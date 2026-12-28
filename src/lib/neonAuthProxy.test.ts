import { describe, expect, it } from "vitest";
import { proxyNeonAuth } from "./neonAuthProxy";

const NEON_URL = "https://ep-teste.c-2.sa-east-1.aws.neon.tech/neondb";
const AUTH = "https://ep-teste.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth";

/** Encaminha um pedido a um Neon de mentira e devolve o que ele recebeu e o que o navegador recebe. */
async function send(url: string, init: RequestInit = {}, reply = new Response("null")) {
  const sent: Request[] = [];
  const response = await proxyNeonAuth(new Request(url, init), NEON_URL, async (target, options) => {
    sent.push(new Request(target, options));
    return reply;
  });
  return { sent, response };
}

const site = (path: string, query = "") => `https://site.exemplo/api/neon-auth?caminho=${path}${query}`;

describe("proxyNeonAuth", () => {
  it("encaminha método, corpo, parâmetros e origem", async () => {
    const { sent } = await send(site("sign-in/email", "&a=1"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://site.exemplo" },
      body: '{"email":"ana@example.com"}',
    });
    expect(sent[0].url).toBe(`${AUTH}/sign-in/email?a=1`);
    expect(sent[0].method).toBe("POST");
    expect(sent[0].headers.get("origin")).toBe("https://site.exemplo");
    expect(await sent[0].text()).toBe('{"email":"ana@example.com"}');
  });

  it("não repassa X-Forwarded-Host, que o Neon recusa", async () => {
    const { sent } = await send(site("get-session"), { headers: { "X-Forwarded-Host": "site.exemplo" } });
    expect(sent[0].headers.has("x-forwarded-host")).toBe(false);
  });

  it("repassa só os cookies de login", async () => {
    const { sent } = await send(site("get-session"), {
      headers: { Cookie: "_vercel_jwt=segredo; __Secure-neon-auth.session_token=abc; outro=1" },
    });
    expect(sent[0].headers.get("cookie")).toBe("__Secure-neon-auth.session_token=abc");
  });

  it("devolve a sessão com o cookie restrito ao próprio site", async () => {
    const reply = new Response("{}", {
      status: 200,
      headers: {
        "Set-Cookie":
          "__Secure-neon-auth.session_token=abc; Max-Age=604800; Path=/; HttpOnly; Secure; SameSite=None; Partitioned",
        "Set-Auth-Jwt": "jwt",
        "Content-Encoding": "gzip",
      },
    });
    const { response } = await send(site("get-session"), {}, reply);
    expect(response.headers.getSetCookie()).toEqual([
      "__Secure-neon-auth.session_token=abc; Max-Age=604800; Path=/; HttpOnly; Secure; SameSite=Lax",
    ]);
    expect(response.headers.get("set-auth-jwt")).toBe("jwt");
    expect(response.headers.get("cache-control")).toBe("no-store");
    // O corpo já chega descompactado ao intermediário
    expect(response.headers.has("content-encoding")).toBe(false);
  });

  it("repassa o status e a mensagem de erro do Neon", async () => {
    const { response } = await send(site("sign-in/email"), {}, Response.json({ code: "X" }, { status: 401 }));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ code: "X" });
  });

  it.each(["", "..%2F..%2Foutro", "%2F%2Fmalicioso.example"])("recusa o caminho %s", async (path) => {
    const { sent, response } = await send(site(path));
    expect(response.status).toBe(404);
    expect(sent).toEqual([]);
  });

  it("responde 502 quando o Neon não atende", async () => {
    const response = await proxyNeonAuth(new Request(site("get-session")), NEON_URL, () =>
      Promise.reject(new Error("fora do ar"))
    );
    expect(response.status).toBe(502);
  });
});
