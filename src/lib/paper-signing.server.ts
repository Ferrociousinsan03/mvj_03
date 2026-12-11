import { ed25519 } from "@noble/curves/ed25519.js";

const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Each institution gets its own Ed25519 key, derived on the server from a secret that never leaves it. */
async function institutionSeed(institutionId: string) {
  const secret = process.env["PAPER_SIGNING_SECRET"];
  if (!secret) throw new Error("Paper signing is not configured.");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`ghost-paper-signing-key:v1:${institutionId}`)));
}
const message = (institutionId: string, body: string) => enc.encode(`ghost-paper-signature:v1\n${institutionId}\n${body}`);

export async function institutionPublicKey(institutionId: string) {
  return b64(ed25519.getPublicKey(await institutionSeed(institutionId)));
}
export async function signPaperBody(institutionId: string, body: string) {
  return b64(ed25519.sign(message(institutionId, body), await institutionSeed(institutionId)));
}
export async function verifyPaperBody(institutionId: string, body: string, signature: string) {
  try {
    const pub = ed25519.getPublicKey(await institutionSeed(institutionId));
    return ed25519.verify(unb64(signature), message(institutionId, body), pub);
  } catch {
    return false;
  }
}
