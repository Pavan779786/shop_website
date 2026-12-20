import { SignJWT, jwtVerify } from "jose";

export type TokenAudience = "customer" | "admin";

const ISSUER = "yashwanth-dry-fruits-spices";

function secretKey(audience: TokenAudience): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 24) {
    throw new Error("SESSION_SECRET is missing or too short. Set a long random value in your environment.");
  }
  return new TextEncoder().encode(`${secret}:${audience}`);
}

export async function signToken(subject: string, audience: TokenAudience): Promise<string> {
  return new SignJWT({ role: audience })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setAudience(audience)
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime(audience === "admin" ? "12h" : "30d")
    .sign(secretKey(audience));
}

export async function verifyToken(token: string, audience: TokenAudience): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(audience), {
      issuer: ISSUER,
      audience,
    });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
