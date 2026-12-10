import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { sevaList } from "@/data/siteData";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rateLimit";
import type {
  PaymentFlowType,
  SankalpaMember,
  VerifyRazorpayPaymentRequest,
  VerifyRazorpayPaymentResponse,
} from "@/types/razorpay";
import { IS_TEST_MODE, type ReceiptData } from "@/utils/generateReceipt";
import {
  formatDateDDMMYYYY,
  formatDateTimeDDMMYYYY,
} from "@/utils/dateFormat";
import {
  DEFAULT_EMAIL_ERROR_EN,
  INDIAN_MOBILE_REGEX,
  isValidPersonName,
  isValidTrustAmount,
  MAX_TRUST_DONATION,
  MIN_TRUST_DONATION,
  normalizeEmail,
  sanitizeIndianMobile,
  validateDevoteeEmail,
} from "@/utils/formValidation";

const PAYMENT_ID_REGEX = /^pay_[A-Za-z0-9]{8,48}$/;
const ORDER_ID_REGEX = /^order_[A-Za-z0-9]{8,48}$/;
const HEX_SHA256_REGEX = /^[a-f0-9]{64}$/i;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const MAX_BODY_BYTES = 32_768;
const MAX_SHORT_FIELD = 120;
const MAX_EMAIL_LENGTH = 160;
const MAX_ADDRESS_LENGTH = 450;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonResponse(
  payload: VerifyRazorpayPaymentResponse,
  status = 200
): NextResponse<VerifyRazorpayPaymentResponse> {
  return NextResponse.json(payload, { status, headers: NO_STORE_HEADERS });
}

export async function POST(
  request: Request
): Promise<NextResponse<VerifyRazorpayPaymentResponse>> {
  const rate = checkRateLimit(request, {
    bucket: "razorpay:verify",
    limit: 15,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return rateLimitExceededResponse<VerifyRazorpayPaymentResponse>(
      {
        ok: false,
        error: "Too many payment verification attempts. Please wait a moment and try again.",
      },
      rate.retryAfterSeconds
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Request payload is too large." }, 413);
  }

  try {
    const body =
      (await request.json()) as Partial<VerifyRazorpayPaymentRequest>;
    const flowType: PaymentFlowType =
      body.flowType === "donation" ? "donation" : "seva";

    const paymentId = String(body.razorpay_payment_id || "").trim();
    const orderId = String(body.razorpay_order_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();

    if (!paymentId || !PAYMENT_ID_REGEX.test(paymentId)) {
      return jsonResponse(
        { ok: false, error: "Invalid or missing Razorpay payment ID." },
        400
      );
    }

    const keyId = (
      process.env.RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID ||
      ""
    ).trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    const isLiveKey = keyId.startsWith("rzp_live_");

    if (isLiveKey && !keySecret) {
      console.error(
        "[/api/razorpay/verify] Live Razorpay key configured without RAZORPAY_KEY_SECRET."
      );
      return jsonResponse(
        { ok: false, error: "Payment verification service is unavailable." },
        500
      );
    }

    // Strictly enforce HMAC-SHA256 verification whenever RAZORPAY_KEY_SECRET is configured
    // (cannot be bypassed by omitting razorpay_order_id).
    if (keySecret) {
      if (!orderId || !ORDER_ID_REGEX.test(orderId)) {
        return jsonResponse(
          { ok: false, error: "Missing or invalid Razorpay order ID." },
          400
        );
      }

      if (!signature || !HEX_SHA256_REGEX.test(signature)) {
        return jsonResponse(
          { ok: false, error: "Missing or invalid Razorpay payment signature." },
          400
        );
      }

      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expectedSignature, "hex");
      const actualBuf = Buffer.from(signature.toLowerCase(), "hex");
      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        return jsonResponse(
          { ok: false, error: "Razorpay signature verification failed." },
          400
        );
      }
    }

    const rawBookedBy = String(body.bookedBy || body.donorName || "").trim();
    const phone = sanitizeIndianMobile(String(body.phone || ""));
    const email = normalizeEmail(String(body.email || ""));
    const address = String(body.address || "").trim();

    if (
      rawBookedBy.length > MAX_SHORT_FIELD ||
      email.length > MAX_EMAIL_LENGTH ||
      address.length > MAX_ADDRESS_LENGTH
    ) {
      return jsonResponse(
        { ok: false, error: "One or more fields exceed maximum allowed length." },
        400
      );
    }

    if (!INDIAN_MOBILE_REGEX.test(phone)) {
      return jsonResponse(
        {
          ok: false,
          error:
            "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
        },
        400
      );
    }

    const emailCheck = validateDevoteeEmail(email);
    if (/[\r\n\0]/.test(email) || !emailCheck.valid) {
      return jsonResponse(
        {
          ok: false,
          error: emailCheck.errorEn || DEFAULT_EMAIL_ERROR_EN,
        },
        400
      );
    }

    const now = new Date();

    // Flow A: Education & General Trust Fund Donation
    if (flowType === "donation") {
      if (!isValidPersonName(rawBookedBy)) {
        return jsonResponse(
          {
            ok: false,
            error: "Name must start with a letter and be at least 2 characters.",
          },
          400
        );
      }

      if (body.amount === undefined || !isValidTrustAmount(body.amount)) {
        return jsonResponse(
          {
            ok: false,
            error: `Donation amount must be between ₹${MIN_TRUST_DONATION} and ₹${MAX_TRUST_DONATION.toLocaleString("en-IN")}.`,
          },
          400
        );
      }

      const finalAmount = Math.round(Number(body.amount));
      const receiptPrefix = IS_TEST_MODE ? "DEMO-TRUST" : "ULLUR-TRUST";
      const receiptData: ReceiptData = {
        type: "donation",
        receiptNo: `${receiptPrefix}-${now.getTime().toString().slice(-6)}`,
        paymentId,
        paymentMode: IS_TEST_MODE
          ? "Online (Razorpay Test)"
          : "Online (Razorpay)",
        dateTime: formatDateTimeDDMMYYYY(now),
        donorName: rawBookedBy,
        mobile: phone,
        email,
        address,
        purpose: "Education & General Trust Fund",
        sevaDate: "N/A",
        amount: finalAmount,
        emailStatus: { devoteeSent: true, trustSent: true },
      };

      return jsonResponse({
        ok: true,
        verified: true,
        receipt: receiptData,
      });
    }

    // Flow B: Seva Booking
    const sevaId = String(body.sevaId || "").trim();
    const selectedSeva = sevaList.find((item) => item.id === sevaId);
    if (!selectedSeva) {
      return jsonResponse({ ok: false, error: "Invalid Seva selection." }, 400);
    }

    const sevaDate = String(body.sevaDate || "").trim();
    if (!ISO_DATE_REGEX.test(sevaDate)) {
      return jsonResponse({ ok: false, error: "Invalid Seva date format." }, 400);
    }

    let sanitizedMembers: SankalpaMember[];
    if (Array.isArray(body.members)) {
      if (body.members.length < 1 || body.members.length > 15) {
        return jsonResponse(
          { ok: false, error: "Invalid Sankalpa member count." },
          400
        );
      }

      sanitizedMembers = body.members.map((m) => {
        const name = String(m?.name || "").trim();
        const rashi = String(m?.rashi || "").trim().slice(0, MAX_SHORT_FIELD);
        const nakshatra = String(m?.nakshatra || "")
          .trim()
          .slice(0, MAX_SHORT_FIELD);
        return {
          name,
          ...(rashi ? { rashi } : {}),
          ...(nakshatra ? { nakshatra } : {}),
        };
      });

      if (
        sanitizedMembers.some(
          (m) => m.name.length > MAX_SHORT_FIELD || !isValidPersonName(m.name)
        )
      ) {
        return jsonResponse(
          {
            ok: false,
            error:
              "Name must start with a letter and be at least 2 characters.",
          },
          400
        );
      }
    } else {
      if (!isValidPersonName(rawBookedBy)) {
        return jsonResponse(
          {
            ok: false,
            error:
              "Name must start with a letter and be at least 2 characters.",
          },
          400
        );
      }
      const rashi = String(body.rashi || "").trim().slice(0, MAX_SHORT_FIELD);
      const nakshatra = String(body.nakshatra || "")
        .trim()
        .slice(0, MAX_SHORT_FIELD);
      sanitizedMembers = [
        {
          name: rawBookedBy,
          ...(rashi ? { rashi } : {}),
          ...(nakshatra ? { nakshatra } : {}),
        },
      ];
    }

    const unitPrice = selectedSeva.price;
    const memberCount = sanitizedMembers.length;
    const totalAmount = unitPrice * memberCount;
    const bookedBy = rawBookedBy || sanitizedMembers[0]?.name || "Devotee";

    const receiptPrefix = IS_TEST_MODE ? "DEMO-SEVA" : "ULLUR-SEVA";
    const receiptData: ReceiptData = {
      type: "seva",
      receiptNo: `${receiptPrefix}-${now.getTime().toString().slice(-6)}`,
      paymentId,
      paymentMode: IS_TEST_MODE
        ? "Online (Razorpay Test)"
        : "Online (Razorpay)",
      dateTime: formatDateTimeDDMMYYYY(now),
      donorName: bookedBy,
      bookedBy,
      mobile: phone,
      email,
      address,
      purpose: `Seva Booking: ${selectedSeva.name}`,
      sevaId: selectedSeva.id,
      sevaName: selectedSeva.name,
      sevaDate: formatDateDDMMYYYY(sevaDate),
      unitPrice,
      memberCount,
      members: sanitizedMembers,
      ...(sanitizedMembers[0]?.rashi
        ? { rashi: sanitizedMembers[0].rashi }
        : {}),
      ...(sanitizedMembers[0]?.nakshatra
        ? { nakshatra: sanitizedMembers[0].nakshatra }
        : {}),
      amount: totalAmount,
      emailStatus: { devoteeSent: true, trustSent: true },
    };

    return jsonResponse({
      ok: true,
      verified: true,
      receipt: receiptData,
    });
  } catch (err) {
    console.error("[/api/razorpay/verify] Unexpected error:", err);
    return jsonResponse({ ok: false, error: "Unable to verify payment." }, 500);
  }
}
