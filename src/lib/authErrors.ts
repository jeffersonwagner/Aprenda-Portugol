export const EXPIRED_LINK = "Este link expirou ou já foi usado. Peça um novo.";
const RATE_LIMIT = "Muitas tentativas seguidas. Espere um pouco e tente de novo.";

/** Códigos que o cliente do Neon devolve; ele já converte os do Better Auth para estes. */
const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  user_already_exists: "Este e-mail já está cadastrado.",
  email_exists: "Este e-mail já está cadastrado.",
  weak_password: "A senha precisa ter entre 8 e 128 caracteres.",
  bad_jwt: EXPIRED_LINK,
  email_address_invalid: "Informe um e-mail válido.",
  over_request_rate_limit: RATE_LIMIT,
  over_email_send_rate_limit: RATE_LIMIT,
  // O login deu certo, mas o navegador recusou o cookie de sessão
  session_not_found:
    "Seu navegador bloqueou o login. Permita cookies de outros sites para este app ou use outro navegador.",
};

const FALLBACK = "Não foi possível concluir agora. Verifique sua internet e tente de novo.";

export function translateAuthError(error: { code?: string; message?: string }): string {
  if (/already exists/i.test(error.message ?? "")) return MESSAGES.user_already_exists;
  return MESSAGES[error.code ?? ""] ?? FALLBACK;
}
