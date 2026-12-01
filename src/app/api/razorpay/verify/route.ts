import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { sevaList } from "@/data/siteData";
import type {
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
  GMAIL_REGEX,
  INDIAN_MOBILE_REGEX,
  isValidPersonName,
  normalizeEmail,
  sanitizeIndianMobile,
} from "@/utils/formValidation";

export async function POST(
  request: Request
): Promise<NextResponse<VerifyRazorpayPaymentResponse>> {
  try {
    const body =
      (await request.json()) as Partial<VerifyRazorpayPaymentRequest>;

    const paymentId = (body.razorpay_payment_id || "").trim();
    const orderId = (body.razorpay_order_id || "").trim();
    const signature = (body.razorpay_signature || "").trim();

    if (!paymentId) {
      return NextResponse.json(
        { ok: false, error: "Missing Razorpay payment ID." },
        { status: 400 }
      );
    }

    const sevaId = (body.sevaId || "").trim();
    const selectedSeva = sevaList.find((item) => item.id === sevaId);
    if (!selectedSeva) {
      return NextResponse.json(
        { ok: false, error: "Invalid Seva selection." },
        { status: 400 }
      );
    }

    const rawBookedBy = (body.bookedBy || body.donorName || "").trim();

    // Support optional `members` array (1..15); fallback to single devotee when omitted
    let sanitizedMembers: SankalpaMember[];
    if (Array.isArray(body.members)) {
      if (body.members.length < 1 || body.members.length > 15) {
        return NextResponse.json(
          { ok: false, error: "Invalid Sankalpa member count." },
          { status: 400 }
        );
      }

      sanitizedMembers = body.members.map((m) => ({
        name: String(m?.name || "").trim(),
        ...(String(m?.rashi || "").trim()
          ? { rashi: String(m?.rashi || "").trim() }
          : {}),
        ...(String(m?.nakshatra || "").trim()
          ? { nakshatra: String(m?.nakshatra || "").trim() }
          : {}),
      }));

      if (sanitizedMembers.some((m) => !isValidPersonName(m.name))) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Name must start with a letter and be at least 2 characters.",
          },
          { status: 400 }
        );
      }
    } else {
      const fallbackName = rawBookedBy || "Devotee";
      sanitizedMembers = [
        {
          name: fallbackName,
          ...(String(body.rashi || "").trim()
            ? { rashi: String(body.rashi || "").trim() }
            : {}),
          ...(String(body.nakshatra || "").trim()
            ? { nakshatra: String(body.nakshatra || "").trim() }
            : {}),
        },
      ];
    }

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (keySecret && orderId) {
      if (!signature) {
        return NextResponse.json(
          { ok: false, error: "Missing Razorpay payment signature." },
          { status: 400 }
        );
      }

      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expectedSignature, "utf8");
      const actualBuf = Buffer.from(signature, "utf8");
      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        return NextResponse.json(
          { ok: false, error: "Razorpay signature verification failed." },
          { status: 400 }
        );
      }
    }

    const unitPrice = selectedSeva.price;
    const memberCount = sanitizedMembers.length;
    const totalAmount = unitPrice * memberCount;
    const bookedBy = rawBookedBy || sanitizedMembers[0]?.name || "Devotee";
    const phone = sanitizeIndianMobile(body.phone || "");
    const email = normalizeEmail(body.email || "");
    const address = (body.address || "").trim();
    const sevaDate = (body.sevaDate || "").trim();

    if (!INDIAN_MOBILE_REGEX.test(phone)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
        },
        { status: 400 }
      );
    }

    if (!GMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Please enter a valid @gmail.com address (e.g., name@gmail.com) so your receipt delivers properly.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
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

    return NextResponse.json({
      ok: true,
      verified: true,
      receipt: receiptData,
    });
  } catch (err) {
    console.error("[/api/razorpay/verify] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
