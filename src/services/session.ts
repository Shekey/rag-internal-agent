import { cookies } from "next/headers";
import { TOKEN_COOKIE_NAME, jwtService } from "@/services/token";

export async function getSessionUser(): Promise<{ userId: string; email: string } | null> {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE_NAME)?.value;
  if (!token) return null;
  return jwtService.verify(token);
}
