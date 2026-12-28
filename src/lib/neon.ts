import { createClient } from "@neon/neon-js/supabase";
import type { Cloud } from "./syncedStore";

const url = import.meta.env.VITE_NEON_URL;
const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

/**
 * `null` quando o app não está configurado com um projeto Neon: nesse caso tudo
 * funciona em modo visitante, só com localStorage.
 *
 * VITE_NEON_AUTH_URL é opcional e aceita um caminho do próprio site (ex.: /neon-auth),
 * para o login passar por um redirecionamento da hospedagem. Sem isso o cookie de
 * sessão é de outro domínio, e o Safari o bloqueia.
 */
export const neon = url
  ? createClient(url, authUrl ? { auth: { url: new URL(authUrl, window.location.origin).href } } : undefined)
  : null;

export const isCloudSyncEnabled = neon !== null;

export const neonCloud: Cloud = {
  async fetchRow(table, userId) {
    if (!neon) throw new Error("Neon não configurado");
    const { data, error } = await neon.from(table).select("*").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
  async upsertRow(table, userId, data) {
    if (!neon) throw new Error("Neon não configurado");
    const { error } = await neon.from(table).upsert({ user_id: userId, ...data }, { onConflict: "user_id" });
    if (error) throw new Error(error.message);
  },
};
