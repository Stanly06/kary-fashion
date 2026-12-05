/**
 * Inicio de sesión con nombre de usuario (por ejemplo «Cajera001») para quien no usa correo.
 * Supabase identifica a cada cuenta por un correo, así que el usuario se guarda como
 * «cajera001@usuarios.kary-fashion.app»: una dirección interna que no recibe mensajes.
 */
export const USERNAME_DOMAIN = "usuarios.kary-fashion.app";

/** Convierte lo que se escribe en «Correo o usuario» en el correo de la cuenta. */
export function toLoginEmail(input: string): string | null {
  const v = input.trim().toLowerCase();
  if (v.includes("@")) return v;
  return /^[a-z0-9._-]{3,40}$/.test(v) ? `${v}@${USERNAME_DOMAIN}` : null;
}

/** Cómo se muestra el acceso de una persona: su correo, o su usuario si es una cuenta sin correo. */
export function displayLogin(email: string | null | undefined): string {
  if (!email) return "";
  return email.endsWith("@" + USERNAME_DOMAIN) ? `Usuario: ${email.slice(0, -USERNAME_DOMAIN.length - 1)}` : email;
}
