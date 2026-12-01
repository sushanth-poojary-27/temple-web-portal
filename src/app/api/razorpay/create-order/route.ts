import { NextResponse } from "next/server";
import { sevaList } from "@/data/siteData";
import type {
  CreateRazorpayOrderRequest,
  CreateRazorpayOrderResponse,
  SankalpaMember,
} from "@/types/razorpay";
import { formatDateDDMMYYYY } from "@/utils/dateFormat";
import {
  getIstTodayIso,
  GMAIL_REGEX,
  INDIAN_MOBILE_REGEX,
  INDIAN_PINCODE_REGEX,
  isValidPersonName,
  isValidPlaceName,
  isValidStreet,
  normalizeEmail,
  sanitizeIndianMobile,
  sanitizePincode,
} from "@/utils/formValidation";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(
  request: Request
): Promise<NextResponse<CreateRazorpayOrderResponse>> {
  try {
    const body = (await request.json()) as Partial<CreateRazorpayOrderRequest>;

    const sevaId = (body.sevaId || "").trim();
    const selectedSeva = sevaList.find((item) => item.id === sevaId);
    if (!selectedSeva) {
      return NextResponse.json(
        { ok: false, error: "Invalid Seva selection." },
        { status: 400 }
      );
    }

    const sevaDate = (body.sevaDate || "").trim();
    if (!ISO_DATE_REGEX.test(sevaDate) || sevaDate < getIstTodayIso()) {
      return NextResponse.json(
        {
          ok: false,
          error: "Preferred Seva Date must be today or an upcoming date.",
        },
        { status: 400 }
      );
    }

    const bookedBy = (body.bookedBy || body.donorName || "").trim();
    const phone = sanitizeIndianMobile(body.phone || "");
    const email = normalizeEmail(body.email || "");
    const address = (body.address || "").trim();

    // Support optional `members` array (1..15); fallback to single devotee when omitted
    let sanitizedMembers: SankalpaMember[];
    if (Array.isArray(body.members)) {
      if (body.members.length < 1 || body.members.length > 15) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Please include between 1 and 15 family members for Sankalpa.",
          },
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

      const invalidMemberIndex = sanitizedMembers.findIndex(
        (m) => !isValidPersonName(m.name)
      );
      if (invalidMemberIndex !== -1) {
        return NextResponse.json(
          {
            ok: false,
            error: `Member ${invalidMemberIndex + 1}: Name must start with a letter and be at least 2 characters.`,
          },
          { status: 400 }
        );
      }
    } else {
      if (!isValidPersonName(bookedBy)) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Name must start with a letter and be at least 2 characters.",
          },
          { status: 400 }
        );
      }
      sanitizedMembers = [
        {
          name: bookedBy,
          ...(String(body.rashi || "").trim()
            ? { rashi: String(body.rashi || "").trim() }
            : {}),
          ...(String(body.nakshatra || "").trim()
            ? { nakshatra: String(body.nakshatra || "").trim() }
            : {}),
        },
      ];
    }

    const effectiveBookedBy = bookedBy || sanitizedMembers[0]?.name || "";
    if (!isValidPersonName(effectiveBookedBy)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Name must start with a letter and be at least 2 characters.",
        },
        { status: 400 }
      );
    }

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

    const hasStructuredAddress =
      body.street !== undefined ||
      body.pincode !== undefined ||
      body.city !== undefined ||
      body.state !== undefined;

    if (hasStructuredAddress) {
      const streetVal = (body.street || "").trim();
      const pincodeVal = sanitizePincode(body.pincode || "");
      const cityVal = (body.city || "").trim();
      const stateVal = (body.state || "").trim();

      if (!isValidStreet(streetVal)) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Street / Village / Locality must contain at least 3 characters and include letters.",
          },
          { status: 400 }
        );
      }
      if (!INDIAN_PINCODE_REGEX.test(pincodeVal)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Enter a valid 6-digit Indian Pincode (e.g., 574119).",
          },
          { status: 400 }
        );
      }
      if (!isValidPlaceName(cityVal) || !isValidPlaceName(stateVal)) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "City / District and State must each contain at least 2 letters.",
          },
          { status: 400 }
        );
      }
    } else if (!isValidStreet(address) || !/[1-9][0-9]{5}/.test(address)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Complete address with a valid 6-digit pincode is required.",
        },
        { status: 400 }
      );
    }

    const unitPrice = selectedSeva.price;
    const memberCount = sanitizedMembers.length;
    const totalAmount = unitPrice * memberCount;
    const amountInPaise = totalAmount * 100;

    const keyId = (
      process.env.RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID ||
      ""
    ).trim();

    if (!keyId) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Razorpay Key ID (NEXT_PUBLIC_RAZORPAY_KEY_ID) is not configured in .env.local.",
        },
        { status: 500 }
      );
    }

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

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
            seva_id: selectedSeva.id,
            seva_name: selectedSeva.name,
            seva_date: formatDateDDMMYYYY(sevaDate),
            member_count: String(memberCount),
            booked_by: effectiveBookedBy,
          },
        }),
      });

      if (!orderResponse.ok) {
        const errText = await orderResponse.text();
        console.error("[/api/razorpay/create-order] Order error:", errText);
        return NextResponse.json(
          {
            ok: false,
            error: "Unable to create Razorpay order. Please try again.",
          },
          { status: 502 }
        );
      }

      const orderJson = (await orderResponse.json()) as { id: string };
      return NextResponse.json({
        ok: true,
        mode: "order",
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

    return NextResponse.json({
      ok: true,
      mode: "client_test",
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
    return NextResponse.json(
      { ok: false, error: "Invalid Seva booking request." },
      { status: 400 }
    );
  }
}
