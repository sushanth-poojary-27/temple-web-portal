import { NextResponse } from "next/server";
import { sevaList } from "@/data/siteData";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rateLimit";
import type {
  CreateRazorpayOrderRequest,
  CreateRazorpayOrderResponse,
  PaymentFlowType,
  SankalpaMember,
} from "@/types/razorpay";
import { formatDateDDMMYYYY } from "@/utils/dateFormat";
import {
  DEFAULT_EMAIL_ERROR_EN,
  getIstTodayIso,
  INDIAN_MOBILE_REGEX,
  INDIAN_PINCODE_REGEX,
  isValidPersonName,
  isValidPlaceName,
  isValidStreet,
  isValidTrustAmount,
  MAX_TRUST_DONATION,
  MIN_TRUST_DONATION,
  normalizeEmail,
  sanitizeIndianMobile,
  sanitizePincode,
  validateDevoteeEmail,
} from "@/utils/formValidation";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_BODY_BYTES = 32_768;
const MAX_SHORT_FIELD = 120;
const MAX_EMAIL_LENGTH = 160;
const MAX_STREET_LENGTH = 250;
const MAX_ADDRESS_LENGTH = 450;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonResponse(
  payload: CreateRazorpayOrderResponse,
  status = 200
): NextResponse<CreateRazorpayOrderResponse> {
  return NextResponse.json(payload, { status, headers: NO_STORE_HEADERS });
}

export async function POST(
  request: Request
): Promise<NextResponse<CreateRazorpayOrderResponse>> {
  const rate = checkRateLimit(request, {
    bucket: "razorpay:create-order",
    limit: 15,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return rateLimitExceededResponse<CreateRazorpayOrderResponse>(
      {
        ok: false,
        error: "Too many payment initialization requests. Please wait a moment and try again.",
      },
      rate.retryAfterSeconds
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Request payload is too large." }, 413);
  }

  try {
    const body = (await request.json()) as Partial<CreateRazorpayOrderRequest>;
    const flowType: PaymentFlowType =
      body.flowType === "donation" ? "donation" : "seva";

    const rawDonorName = String(body.bookedBy || body.donorName || "").trim();
    const phone = sanitizeIndianMobile(String(body.phone || ""));
    const email = normalizeEmail(String(body.email || ""));
    const address = String(body.address || "").trim();

    if (
      rawDonorName.length > MAX_SHORT_FIELD ||
      email.length > MAX_EMAIL_LENGTH ||
      address.length > MAX_ADDRESS_LENGTH
    ) {
      return jsonResponse(
        { ok: false, error: "One or more fields exceed the maximum allowed length." },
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

    const hasStructuredAddress =
      body.street !== undefined ||
      body.pincode !== undefined ||
      body.city !== undefined ||
      body.state !== undefined;

    if (hasStructuredAddress) {
      const streetVal = String(body.street || "").trim();
      const pincodeVal = sanitizePincode(String(body.pincode || ""));
      const cityVal = String(body.city || "").trim();
      const stateVal = String(body.state || "").trim();

      if (
        streetVal.length > MAX_STREET_LENGTH ||
        cityVal.length > MAX_SHORT_FIELD ||
        stateVal.length > MAX_SHORT_FIELD
      ) {
        return jsonResponse(
          { ok: false, error: "Address fields exceed maximum allowed length." },
          400
        );
      }

      if (!isValidStreet(streetVal)) {
        return jsonResponse(
          {
            ok: false,
            error:
              "Street / Village / Locality must contain at least 3 characters and include letters.",
          },
          400
        );
      }
      if (!INDIAN_PINCODE_REGEX.test(pincodeVal)) {
        return jsonResponse(
          {
            ok: false,
            error: "Enter a valid 6-digit Indian Pincode (e.g., 574119).",
          },
          400
        );
      }
      if (!isValidPlaceName(cityVal) || !isValidPlaceName(stateVal)) {
        return jsonResponse(
          {
            ok: false,
            error:
              "City / District and State must each contain at least 2 letters.",
          },
          400
        );
      }
    } else if (!isValidStreet(address) || !/[1-9][0-9]{5}/.test(address)) {
      return jsonResponse(
        {
          ok: false,
          error: "Complete address with a valid 6-digit pincode is required.",
        },
        400
      );
    }

    const keyId = (
      process.env.RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID ||
      ""
    ).trim();

    if (!keyId) {
      console.error(
        "[/api/razorpay/create-order] Missing RAZORPAY_KEY_ID / NEXT_PUBLIC_RAZORPAY_KEY_ID environment variable."
      );
      return jsonResponse(
        {
          ok: false,
          error: "Payment gateway is currently not configured. Please try again later.",
        },
        500
      );
    }

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    const isLiveKey = keyId.startsWith("rzp_live_");

    // Never allow live Razorpay keys to proceed without server-side order & HMAC secret
    if (isLiveKey && !keySecret) {
      console.error(
        "[/api/razorpay/create-order] Live Razorpay Key ID detected without RAZORPAY_KEY_SECRET."
      );
      return jsonResponse(
        {
          ok: false,
          error: "Payment gateway security configuration is incomplete. Please contact the temple office.",
        },
        500
      );
    }

    // Flow A: Education & General Trust Fund Donation
    if (flowType === "donation") {
      if (!isValidPersonName(rawDonorName)) {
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
            error: `Donation amount must be a whole rupee value between ₹${MIN_TRUST_DONATION} and ₹${MAX_TRUST_DONATION.toLocaleString("en-IN")}.`,
          },
          400
        );
      }

      const totalAmount = Math.round(Number(body.amount));
      const amountInPaise = totalAmount * 100;

      if (keySecret) {
        const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
        const receiptRef = `TRUST-${Date.now().toString().slice(-8)}`;
        const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: amountInPaise,
            currency: "INR",
            receipt: receiptRef,
            notes: {
              flow_type: "donation",
              fund_type: "Education & General Trust Fund",
              donor_name: rawDonorName.slice(0, 80),
              amount_inr: String(totalAmount),
            },
          }),
        });

        if (!orderResponse.ok) {
          console.error(
            "[/api/razorpay/create-order] Razorpay donation order creation failed with status:",
            orderResponse.status
          );
          return jsonResponse(
            {
              ok: false,
              error: "Unable to create Razorpay order. Please try again.",
            },
            502
          );
        }

        const orderJson = (await orderResponse.json()) as { id: string };
        return jsonResponse({
          ok: true,
          mode: "order",
          flowType: "donation",
          keyId,
          orderId: orderJson.id,
          totalAmount,
          amountInPaise,
        });
      }

      return jsonResponse({
        ok: true,
        mode: "client_test",
        flowType: "donation",
        keyId,
        orderId: null,
        totalAmount,
        amountInPaise,
      });
    }

    // Flow B: Seva Booking (server-locked catalog price * memberCount)
    const sevaId = String(body.sevaId || "").trim();
    const selectedSeva = sevaList.find((item) => item.id === sevaId);
    if (!selectedSeva) {
      return jsonResponse({ ok: false, error: "Invalid Seva selection." }, 400);
    }

    const sevaDate = String(body.sevaDate || "").trim();
    if (!ISO_DATE_REGEX.test(sevaDate) || sevaDate < getIstTodayIso()) {
      return jsonResponse(
        {
          ok: false,
          error: "Preferred Seva Date must be today or an upcoming date.",
        },
        400
      );
    }

    let sanitizedMembers: SankalpaMember[];
    if (Array.isArray(body.members)) {
      if (body.members.length < 1 || body.members.length > 15) {
        return jsonResponse(
          {
            ok: false,
            error:
              "Please include between 1 and 15 family members for Sankalpa.",
          },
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

      const invalidMemberIndex = sanitizedMembers.findIndex(
        (m) => m.name.length > MAX_SHORT_FIELD || !isValidPersonName(m.name)
      );
      if (invalidMemberIndex !== -1) {
        return jsonResponse(
          {
            ok: false,
            error: `Member ${invalidMemberIndex + 1}: Name must start with a letter and be between 2 and ${MAX_SHORT_FIELD} characters.`,
          },
          400
        );
      }
    } else {
      if (!isValidPersonName(rawDonorName)) {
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
          name: rawDonorName,
          ...(rashi ? { rashi } : {}),
          ...(nakshatra ? { nakshatra } : {}),
        },
      ];
    }

    const effectiveBookedBy = rawDonorName || sanitizedMembers[0]?.name || "";
    if (
      effectiveBookedBy.length > MAX_SHORT_FIELD ||
      !isValidPersonName(effectiveBookedBy)
    ) {
      return jsonResponse(
        {
          ok: false,
          error: "Name must start with a letter and be at least 2 characters.",
        },
        400
      );
    }

    const unitPrice = selectedSeva.price;
    const memberCount = sanitizedMembers.length;
    const totalAmount = unitPrice * memberCount;
    const amountInPaise = totalAmount * 100;

    if (keySecret) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const receiptRef = `SEVA-${Date.now().toString().slice(-8)}`;
      const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: "INR",
          receipt: receiptRef,
          notes: {
            flow_type: "seva",
            seva_id: selectedSeva.id,
            seva_name: selectedSeva.name,
            seva_date: formatDateDDMMYYYY(sevaDate),
            member_count: String(memberCount),
            booked_by: effectiveBookedBy.slice(0, 80),
          },
        }),
      });

      if (!orderResponse.ok) {
        console.error(
          "[/api/razorpay/create-order] Razorpay Seva order creation failed with status:",
          orderResponse.status
        );
        return jsonResponse(
          {
            ok: false,
            error: "Unable to create Razorpay order. Please try again.",
          },
          502
        );
      }

      const orderJson = (await orderResponse.json()) as { id: string };
      return jsonResponse({
        ok: true,
        mode: "order",
        flowType: "seva",
        keyId,
        orderId: orderJson.id,
        sevaId: selectedSeva.id,
        sevaName: selectedSeva.name,
        unitPrice,
        memberCount,
        totalAmount,
        amountInPaise,
      });
    }

    return jsonResponse({
      ok: true,
      mode: "client_test",
      flowType: "seva",
      keyId,
      orderId: null,
      sevaId: selectedSeva.id,
      sevaName: selectedSeva.name,
      unitPrice,
      memberCount,
      totalAmount,
      amountInPaise,
    });
  } catch (err) {
    console.error("[/api/razorpay/create-order] Unexpected error:", err);
    return jsonResponse(
      { ok: false, error: "Invalid payment initialization request." },
      400
    );
  }
}
