import { proxyNeonAuth } from "../src/lib/neonAuthProxy.js";

/** Função da Vercel que atende /neon-auth/* (veja vercel.json). */
export default {
  fetch(request: Request): Promise<Response> | Response {
    const neonUrl = process.env.VITE_NEON_URL;
    if (!neonUrl) return Response.json({ code: "NOT_CONFIGURED" }, { status: 503 });
    return proxyNeonAuth(request, neonUrl);
  },
};
