import { onMounted } from "vue";
import { AuthService } from "../../openapi/core/services/AuthService";
import type { AuthChallenge } from "../../openapi/core/models/AuthChallenge";
import { ApiError } from "../../openapi/core/core/ApiError";

/** Under the server's ten minutes, so that a proof is not refused in transit. */
const PROOF_LIFETIME_MS = 9 * 60 * 1000;
const BATCH = 250;

/**
 * Finds the number the server hashed: see GET /public-api/v1/auth/challenge.
 * In batches, each awaited, so that the page stays responsive meanwhile.
 */
export async function solveChallenge(c: AuthChallenge): Promise<string> {
  const encoder = new TextEncoder();
  const hash = async (number: number) => {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      encoder.encode(`${c.salt}:${number}`)
    );
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  };
  for (let from = 0; from < c.maxNumber; from += BATCH) {
    const size = Math.min(BATCH, c.maxNumber - from);
    const hashes = await Promise.all(
      Array.from({ length: size }, (_, i) => hash(from + i))
    );
    const found = hashes.indexOf(c.challenge);
    if (found >= 0) {
      return btoa(
        JSON.stringify({
          salt: c.salt,
          challenge: c.challenge,
          signature: c.signature,
          number: from + found,
        })
      );
    }
  }
  throw new Error("The check against bots has no solution");
}

/**
 * The check against bots of the public forms that send an email. It is solved
 * while the visitor types; a proof works once, so the next one is started as
 * soon as one is taken.
 */
export function useHumanCheck() {
  let current: { proof: Promise<string>; at: number } | undefined;

  function prepare() {
    const proof = AuthService.getAuthChallenge().then(solveChallenge);
    // Reported by takeProof, when somebody needs it.
    proof.catch(() => undefined);
    current = { proof, at: Date.now() };
    return proof;
  }

  async function takeProof(): Promise<string> {
    const fresh = current && Date.now() - current.at < PROOF_LIFETIME_MS;
    const ready = fresh ? current!.proof : prepare();
    try {
      return await ready.catch(prepare);
    } finally {
      prepare();
    }
  }

  onMounted(() => void prepare());

  return { takeProof };
}

/** What a public email form says when the server refused, or null. */
export function publicFormError(
  error: unknown,
  t: (key: string, named?: Record<string, unknown>) => string
): string | null {
  if (!(error instanceof ApiError)) return null;
  switch (error.body?.code) {
    case "check_failed":
      return t("auth.publicForm.checkFailed");
    case "address_unreachable":
      return t("auth.publicForm.addressUnreachable");
    case "sign_up_paused":
      return t("auth.publicForm.signUpPaused");
    case "too_many_addresses":
      return t("auth.publicForm.tooManyAddresses", {
        minutes: error.body.retryAfterMinutes,
      });
  }
  return null;
}
