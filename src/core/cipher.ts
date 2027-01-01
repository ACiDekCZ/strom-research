// The cipher of what strom seals: the messages of a paired device (core/devices.ts), the pictures of houses the person
// chose (core/houseportraits.ts). On its own: whoever seals something takes nothing else with it.

import crypto from "node:crypto";

/** ChaCha20-Poly1305 (RFC 8439): the ciphertext and its 16-byte tag after it. */
export function seal(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, plain: Uint8Array): Buffer {
  const c = crypto.createCipheriv("chacha20-poly1305", key, nonce, { authTagLength: 16 });
  c.setAAD(aad, { plaintextLength: plain.length });
  return Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]);
}

/** What seal sealed, or undefined when anything of it does not hold (the key, the nonce, the AAD, a byte) — never a throw. */
export function open(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, sealed: Uint8Array): Buffer | undefined {
  try {
    if (key.length !== 32 || nonce.length !== 12 || sealed.length < 16) return undefined;
    const d = crypto.createDecipheriv("chacha20-poly1305", key, nonce, { authTagLength: 16 });
    d.setAAD(aad, { plaintextLength: sealed.length - 16 });
    d.setAuthTag(sealed.subarray(sealed.length - 16));
    return Buffer.concat([d.update(sealed.subarray(0, sealed.length - 16)), d.final()]);
  } catch {
    return undefined;
  }
}

export function newNonce(): Buffer {
  return crypto.randomBytes(12);
}
