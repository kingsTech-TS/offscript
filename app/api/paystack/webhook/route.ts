import { revalidateTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { confirmOrder } from "@/lib/orders";
import { isPaystackSignature } from "@/lib/paystack";

/** Records payments even when the customer closes the tab before coming back. */
export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!isPaystackSignature(rawBody, request.headers.get("x-paystack-signature"))) {
    return new Response("Invalid signature", { status: 401 });
  }
  const event = JSON.parse(rawBody) as { event?: string; data?: { reference?: unknown } };
  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    // If this throws, the 500 tells Paystack to send the event again.
    if ((await confirmOrder(event.data.reference)) === "paid") revalidateTag(PRODUCTS_TAG, { expire: 0 });
  }
  return new Response("OK");
}
