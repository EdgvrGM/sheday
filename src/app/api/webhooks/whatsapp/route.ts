import { NextResponse } from "next/server";

import { verifyMetaWebhookSignature } from "@/lib/whatsapp-otp";

interface WhatsAppStatus {
  id?: string;
  status?: string;
  timestamp?: string;
  errors?: { code?: number; title?: string; message?: string; error_data?: { details?: string } }[];
}

interface WhatsAppWebhookPayload {
  entry?: {
    changes?: {
      field?: string;
      value?: { statuses?: WhatsAppStatus[] };
    }[];
  }[];
}

/** Endpoint de verificación y estados de entrega de WhatsApp Cloud API. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

  if (mode !== "subscribe" || !expectedToken || token !== expectedToken || !challenge) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  return new NextResponse(challenge, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function POST(request: Request) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    console.error("whatsapp-webhook: falta WHATSAPP_APP_SECRET");
    return NextResponse.json({ error: "Webhook no configurado" }, { status: 500 });
  }

  const body = await request.text();
  if (!(await verifyMetaWebhookSignature(body, request.headers.get("x-hub-signature-256"), appSecret))) {
    console.error("whatsapp-webhook: firma inválida");
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let payload: WhatsAppWebhookPayload;
  try {
    payload = JSON.parse(body) as WhatsAppWebhookPayload;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  let loggedStatuses = 0;
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "messages") continue;
      for (const status of change.value?.statuses ?? []) {
        loggedStatuses++;
        console.info("whatsapp-status:", {
          messageId: status.id,
          status: status.status,
          timestamp: status.timestamp,
          errors: status.errors?.map(({ code, title, message, error_data }) => ({
            code,
            title,
            message,
            details: error_data?.details,
          })),
        });
      }
    }
  }

  if (loggedStatuses === 0) console.info("whatsapp-webhook: evento recibido sin estados de mensaje");
  return NextResponse.json({}, { headers: { "Cache-Control": "no-store" } });
}
