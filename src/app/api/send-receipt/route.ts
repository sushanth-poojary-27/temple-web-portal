import { after, NextResponse } from "next/server";
import nodemailer, { type Transporter } from "nodemailer";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rateLimit";
import type {
  ReceiptData,
  ReceiptType,
  SankalpaMember,
} from "@/utils/generateReceipt";
import { buildReceiptEmailContent } from "@/utils/receiptEmailTemplates";
import {
  formatDateDDMMYYYY,
  formatDateTimeDDMMYYYY,
} from "@/utils/dateFormat";
import {
  DEFAULT_EMAIL_ERROR_EN,
  normalizeEmail,
  validateDevoteeEmail,
} from "@/utils/formValidation";

interface SendReceiptRequestBody {
  receipt?: ReceiptData;
  type?: ReceiptType;
  receiptNo?: string;
  donorName?: string;
  bookedBy?: string;
  donorEmail?: string;
  donorPhone?: string;
  donorAddress?: string;
  amount?: number;
  unitPrice?: number;
  memberCount?: number;
  members?: SankalpaMember[];
  amountInWords?: string;
  purposeOrSeva?: string;
  sevaDate?: string;
  paymentId?: string;
  paymentMode?: string;
  timestamp?: string;
  pdfBase64?: string;
  fileName?: string;
}

const RECEIPT_NO_REGEX = /^[A-Za-z0-9_-]{3,48}$/;
const MAX_PDF_BASE64_LENGTH = 7_000_000; // ~5.25 MB max base64 string
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB max PDF buffer
const MIN_PDF_BYTES = 100;
const MAX_REQUEST_BYTES = 8 * 1024 * 1024; // 8 MB total JSON envelope
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function stripHeaderControls(value: string, maxLen = 160): string {
  return String(value ?? "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function sanitizePdfFileName(raw: string | undefined, receiptNo: string): string {
  const fallback = `Receipt-${receiptNo}.pdf`;
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/[\r\n\0/\\]+/g, "")
    .replace(/[^A-Za-z0-9._-]/g, "_")
    .slice(0, 96);
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

function formatFromAddress(displayName: string, fallbackEmail: string): string {
  const configured =
    process.env.EMAIL_FROM ||
    process.env.RECEIPT_FROM_EMAIL ||
    fallbackEmail;
  const trimmed = stripHeaderControls(
    configured.trim().replace(/^["']|["']$/g, ""),
    200
  );
  const safeDisplay = stripHeaderControls(displayName, 120).replace(/"/g, "");
  if (trimmed.includes("<") && trimmed.includes(">")) {
    return trimmed;
  }
  return `"${safeDisplay}" <${trimmed}>`;
}

function sanitizeMembers(members: SankalpaMember[] | undefined): SankalpaMember[] | undefined {
  if (!Array.isArray(members)) return undefined;
  return members.slice(0, 15).map((m) => ({
    name: stripHeaderControls(String(m?.name || "-"), 120),
    ...(m?.rashi ? { rashi: stripHeaderControls(String(m.rashi), 80) } : {}),
    ...(m?.nakshatra
      ? { nakshatra: stripHeaderControls(String(m.nakshatra), 80) }
      : {}),
  }));
}

function normalizeReceiptData(body: SendReceiptRequestBody): ReceiptData | null {
  const source =
    body.receipt && body.receipt.receiptNo && body.receipt.email
      ? body.receipt
      : null;

  const rawReceiptNo = stripHeaderControls(
    source?.receiptNo || body.receiptNo || "",
    48
  );
  const normalizedEmail = normalizeEmail(
    source?.email || body.donorEmail || ""
  );

  if (!rawReceiptNo || !normalizedEmail) {
    return null;
  }

  const resolvedType: ReceiptType =
    source?.type === "seva" || source?.type === "donation"
      ? source.type
      : body.type === "seva" || body.type === "donation"
        ? body.type
        : (source?.sevaDate || body.sevaDate) &&
            (source?.sevaDate || body.sevaDate) !== "N/A"
          ? "seva"
          : "donation";

  const donorName = stripHeaderControls(
    source?.donorName ||
      body.donorName ||
      source?.bookedBy ||
      body.bookedBy ||
      "Devotee",
    120
  );
  const bookedBy = stripHeaderControls(
    source?.bookedBy ||
      body.bookedBy ||
      source?.donorName ||
      body.donorName ||
      donorName,
    120
  );
  const purpose = stripHeaderControls(
    source?.purpose ||
      body.purposeOrSeva ||
      (resolvedType === "seva"
        ? "Seva Booking"
        : "Education & General Trust Fund"),
    160
  );
  const rawSevaDate = source?.sevaDate || body.sevaDate;
  const members = sanitizeMembers(source?.members ?? body.members);
  const amount = Math.round(Number(source?.amount ?? body.amount) || 0);

  return {
    type: resolvedType,
    receiptNo: rawReceiptNo,
    paymentId: stripHeaderControls(
      source?.paymentId || body.paymentId || "-",
      64
    ),
    paymentMode: stripHeaderControls(
      source?.paymentMode || body.paymentMode || "",
      64
    ) || undefined,
    dateTime: stripHeaderControls(
      source?.dateTime || body.timestamp || formatDateTimeDDMMYYYY(),
      64
    ),
    donorName,
    bookedBy,
    mobile: stripHeaderControls(
      source?.mobile || body.donorPhone || "-",
      32
    ),
    email: normalizedEmail,
    address: stripHeaderControls(
      source?.address || body.donorAddress || "-",
      450
    ),
    purpose,
    sevaId: source?.sevaId
      ? stripHeaderControls(source.sevaId, 64)
      : undefined,
    sevaName:
      resolvedType === "seva"
        ? stripHeaderControls(
            source?.sevaName ||
              (body.purposeOrSeva || "").replace(/^Seva Booking:\s*/i, ""),
            120
          ) || undefined
        : undefined,
    sevaDate:
      rawSevaDate && rawSevaDate !== "N/A"
        ? formatDateDDMMYYYY(stripHeaderControls(rawSevaDate, 32))
        : "N/A",
    unitPrice:
      Number.isFinite(Number(source?.unitPrice ?? body.unitPrice)) &&
      Number(source?.unitPrice ?? body.unitPrice) > 0
        ? Math.round(Number(source?.unitPrice ?? body.unitPrice))
        : undefined,
    memberCount:
      source?.memberCount ?? body.memberCount ?? members?.length,
    members,
    rashi: source?.rashi ? stripHeaderControls(source.rashi, 80) : undefined,
    nakshatra: source?.nakshatra
      ? stripHeaderControls(source.nakshatra, 80)
      : undefined,
    amount,
  };
}

async function sendViaNodemailerWithPdf(params: {
  transporter: Transporter;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  html: string;
  text: string;
  fileName: string;
  pdfBuffer: Buffer;
}): Promise<{ sent: boolean; withAttachment: boolean }> {
  try {
    await params.transporter.sendMail({
      from: params.from,
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      html: params.html,
      text: params.text,
      attachments: [
        {
          filename: params.fileName,
          content: params.pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
    return { sent: true, withAttachment: true };
  } catch (err) {
    console.error("[/api/send-receipt] Nodemailer PDF delivery failed:", err);
    return { sent: false, withAttachment: false };
  }
}

export async function POST(request: Request) {
  const rate = checkRateLimit(request, {
    bucket: "email:send-receipt",
    limit: 6,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return rateLimitExceededResponse(
      {
        devoteeSent: false,
        trustSent: false,
        attachmentSent: false,
        configured: false,
        error: "Too many receipt email requests. Please wait a minute before retrying.",
      },
      rate.retryAfterSeconds
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      {
        devoteeSent: false,
        trustSent: false,
        attachmentSent: false,
        configured: false,
        error: "Receipt payload exceeds maximum allowed size.",
      },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as SendReceiptRequestBody;
    const receipt = normalizeReceiptData(body);

    if (!receipt) {
      return NextResponse.json(
        {
          devoteeSent: false,
          trustSent: false,
          attachmentSent: false,
          configured: false,
          error: "Missing receipt metadata or donorEmail",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const emailCheck = validateDevoteeEmail(receipt.email);
    if (
      !RECEIPT_NO_REGEX.test(receipt.receiptNo) ||
      receipt.email.length > 160 ||
      /[\r\n\0]/.test(receipt.email) ||
      !emailCheck.valid
    ) {
      return NextResponse.json(
        {
          devoteeSent: false,
          trustSent: false,
          attachmentSent: false,
          configured: false,
          error: !RECEIPT_NO_REGEX.test(receipt.receiptNo)
            ? "Invalid receipt number format."
            : emailCheck.errorEn || DEFAULT_EMAIL_ERROR_EN,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (
      !Number.isInteger(receipt.amount) ||
      receipt.amount <= 0 ||
      receipt.amount > 10_000_000
    ) {
      return NextResponse.json(
        {
          devoteeSent: false,
          trustSent: false,
          attachmentSent: false,
          configured: false,
          error: "Invalid receipt amount.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const cleanPdfBase64 = String(body.pdfBase64 || "")
      .replace(/^data:application\/pdf;[^,]*base64,/, "")
      .trim();

    if (!cleanPdfBase64) {
      return NextResponse.json(
        { error: "Missing PDF" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (cleanPdfBase64.length > MAX_PDF_BASE64_LENGTH) {
      return NextResponse.json(
        { error: "PDF attachment exceeds maximum allowed size." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const pdfBuffer = Buffer.from(cleanPdfBase64, "base64");
    if (
      pdfBuffer.length < MIN_PDF_BYTES ||
      pdfBuffer.length > MAX_PDF_BYTES ||
      pdfBuffer.subarray(0, 5).toString("ascii") !== "%PDF-"
    ) {
      return NextResponse.json(
        { error: "Invalid PDF attachment." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const smtpHost = (process.env.SMTP_HOST || "").trim();
    const smtpPort = Number((process.env.SMTP_PORT || "465").trim());
    const smtpUser = (process.env.SMTP_USER || "").trim();
    const smtpPass = (process.env.SMTP_PASS || "").trim();

    if (!smtpHost || !smtpUser || !smtpPass || !Number.isInteger(smtpPort)) {
      console.warn(
        "[/api/send-receipt] SMTP environment variables are not configured."
      );
      return NextResponse.json(
        {
          devoteeSent: false,
          trustSent: false,
          attachmentSent: false,
          configured: false,
          error: "Email service not configured",
        },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const content = buildReceiptEmailContent(receipt);
    const fileName = sanitizePdfFileName(body.fileName, receipt.receiptNo);

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const from = formatFromAddress(content.senderDisplayName, smtpUser);

    // Dispatch SMTP emails non-blocking after returning HTTP response immediately
    after(async () => {
      await Promise.all([
        sendViaNodemailerWithPdf({
          transporter,
          from,
          to: receipt.email,
          replyTo: content.replyTo,
          subject: content.devoteeSubject,
          html: content.devoteeHtml,
          text: content.devoteeText,
          fileName,
          pdfBuffer,
        }),
        sendViaNodemailerWithPdf({
          transporter,
          from,
          to: content.trustEmail,
          replyTo: content.replyTo,
          subject: content.trustSubject,
          html: content.trustHtml,
          text: content.trustText,
          fileName,
          pdfBuffer,
        }),
      ]);
    });

    return NextResponse.json(
      {
        devoteeSent: true,
        trustSent: true,
        attachmentSent: true,
        configured: true,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[/api/send-receipt] Unexpected error:", error);
    return NextResponse.json(
      {
        devoteeSent: false,
        trustSent: false,
        attachmentSent: false,
        configured: false,
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
