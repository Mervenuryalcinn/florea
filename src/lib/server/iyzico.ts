import "server-only";
import { createHmac, randomBytes } from "node:crypto";

/**
 * iyzico Checkout Form (hosted payment page) — card details are entered on
 * iyzico's page and never touch this server.
 * Docs: https://docs.iyzico.com (HMACSHA256 "IYZWSv2" authentication).
 */
const BASE = process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com";

export function iyzicoConfigured() {
  return Boolean(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY && process.env.PAYMENT_CONFIRM_SECRET);
}

function headers(path: string, body: string) {
  const apiKey = process.env.IYZICO_API_KEY!;
  const secret = process.env.IYZICO_SECRET_KEY!;
  const randomKey = `${Date.now()}${randomBytes(6).toString("hex")}`;
  const signature = createHmac("sha256", secret).update(randomKey + path + body).digest("hex");
  const auth = Buffer.from(`apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`).toString("base64");
  return {
    Authorization: `IYZWSv2 ${auth}`,
    "x-iyzi-rnd": randomKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function call<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const body = JSON.stringify(payload);
  const res = await fetch(BASE + path, { method: "POST", headers: headers(path, body), body, cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as T;
  return json;
}

const money = (minor: number) => (minor / 100).toFixed(2);

export type CheckoutInit = {
  orderId: string;
  orderNumber: string;
  totalMinor: number;
  locale: "tr" | "en";
  callbackUrl: string;
  buyer: { id: string; fullName: string; email: string; phone: string; ip: string };
  address: { line: string; city: string; zip?: string };
};

export async function initializeCheckout(i: CheckoutInit) {
  const parts = i.buyer.fullName.trim().split(/\s+/);
  const surname = parts.length > 1 ? parts.pop()! : "-";
  const name = parts.join(" ") || i.buyer.fullName;
  const addr = { contactName: i.buyer.fullName, city: i.address.city, country: "Turkey", address: i.address.line, zipCode: i.address.zip || undefined };
  const res = await call<{ status: string; token?: string; paymentPageUrl?: string; errorMessage?: string; errorCode?: string }>(
    "/payment/iyzipos/checkoutform/initialize/auth/ecom",
    {
      locale: i.locale,
      conversationId: i.orderId,
      price: money(i.totalMinor),
      paidPrice: money(i.totalMinor),
      currency: "TRY",
      basketId: i.orderNumber,
      paymentGroup: "PRODUCT",
      callbackUrl: i.callbackUrl,
      enabledInstallments: [1, 2, 3, 6],
      buyer: {
        id: i.buyer.id,
        name,
        surname,
        gsmNumber: i.buyer.phone.replace(/[^\d+]/g, ""),
        email: i.buyer.email,
        // iyzico requires a national ID field; we don't collect it. "11111111111" is iyzico's documented placeholder.
        identityNumber: "11111111111",
        registrationAddress: i.address.line,
        ip: i.buyer.ip,
        city: i.address.city,
        country: "Turkey",
        zipCode: i.address.zip || undefined,
      },
      shippingAddress: addr,
      billingAddress: addr,
      basketItems: [
        { id: i.orderNumber, name: `FLORÉA ${i.orderNumber}`, category1: "Handmade flowers", itemType: "PHYSICAL", price: money(i.totalMinor) },
      ],
    },
  );
  return res;
}

export type CheckoutResult = {
  status: string;
  paymentStatus?: string;
  price?: number | string;
  paidPrice?: number | string;
  basketId?: string;
  conversationId?: string;
  paymentId?: string;
  fraudStatus?: number;
  errorMessage?: string;
};

export async function retrieveCheckout(token: string, locale: "tr" | "en" = "tr") {
  return call<CheckoutResult>("/payment/iyzipos/checkoutform/auth/ecom/detail", { locale, token });
}

export const toMinor = (v: number | string | undefined) => Math.round(Number(v ?? 0) * 100);
