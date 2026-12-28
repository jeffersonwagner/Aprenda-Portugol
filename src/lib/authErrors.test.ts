import { describe, expect, it } from "vitest";
import { translateAuthError } from "./authErrors";

describe("translateAuthError", () => {
  it.each([
    ["invalid_credentials", "Invalid email or password", "E-mail ou senha incorretos."],
    ["user_already_exists", "User already registered", "Este e-mail já está cadastrado."],
    // Código que o Better Auth usa no cadastro repetido e que o cliente do Neon não reconhece
    ["validation_failed", "User already exists. Use another email.", "Este e-mail já está cadastrado."],
    ["weak_password", "Password too short", "A senha precisa ter entre 8 e 128 caracteres."],
    ["email_address_invalid", "Invalid email", "Informe um e-mail válido."],
    ["over_request_rate_limit", "Too many requests", "Muitas tentativas seguidas. Espere um pouco e tente de novo."],
    // Link de redefinição vencido, já usado ou adulterado
    ["bad_jwt", "Invalid token", "Este link expirou ou já foi usado. Peça um novo."],
    ["over_email_send_rate_limit", "Too many emails", "Muitas tentativas seguidas. Espere um pouco e tente de novo."],
  ])("%s: %s", (code, message, expected) => {
    expect(translateAuthError({ code, message })).toBe(expected);
  });

  it("não mostra texto técnico em inglês para um erro desconhecido", () => {
    expect(translateAuthError({ code: "unexpected_failure", message: "HTTP 500" })).toBe(
      "Não foi possível concluir agora. Verifique sua internet e tente de novo."
    );
  });
});
