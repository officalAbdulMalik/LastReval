import {
  handleWebhook,
  InvalidWebhookSignatureError,
} from "@/features/billing/services/stripe.service";

/**
 * Stripe calls this after payments, renewals and cancellations. Stripe signs every call;
 * `handleWebhook` rejects anything whose signature doesn't match.
 */
export async function POST(request: Request): Promise<Response> {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  // The signature covers the exact bytes Stripe sent, so read the raw body.
  const body = await request.text();
  try {
    await handleWebhook(body, signature);
    return new Response(null, { status: 200 });
  } catch (error) {
    // A bad signature is rejected for good; anything else is answered with 500 so Stripe retries.
    const forged = error instanceof InvalidWebhookSignatureError;
    console.error("Stripe webhook failed", error);
    return new Response(forged ? "Invalid signature" : "Webhook failed", {
      status: forged ? 400 : 500,
    });
  }
}
