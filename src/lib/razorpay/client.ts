import Razorpay from "razorpay";

/**
 * Single Razorpay client. Throws only on first use so build-time
 * evaluation doesn't fail when keys aren't set (dev / CI).
 */
let cached: Razorpay | null = null;

export function getRazorpay(): Razorpay {
  if (cached) return cached;
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set");
  }
  cached = new Razorpay({ key_id, key_secret });
  return cached;
}

/**
 * Verify a Razorpay webhook signature. Razorpay signs the raw body
 * (not the parsed JSON) with HMAC-SHA256 under the webhook secret.
 */
export async function verifyWebhookSignature(
  rawBody: string,
  signature: string,
): Promise<boolean> {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new Error("RAZORPAY_WEBHOOK_SECRET missing");
  const { createHmac, timingSafeEqual } = await import("node:crypto");
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  // Lengths differ → never equal; avoid the tsEqual throw.
  if (expected.length !== signature.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
