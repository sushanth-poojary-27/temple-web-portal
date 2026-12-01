"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Flame,
  Languages,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { sevaList, siteData, type SevaItem } from "@/data/siteData";
import { NAKSHATRA_OPTIONS, RASHI_OPTIONS } from "@/data/sankalpaOptions";
import type {
  CreateRazorpayOrderResponse,
  RazorpayFailureResponse,
  RazorpayOptions,
  RazorpaySuccessResponse,
  SankalpaMember,
  VerifyRazorpayPaymentResponse,
} from "@/types/razorpay";
import { useLanguage } from "@/context/LanguageContext";
import {
  formatDateDDMMYYYY,
  formatDateTimeDDMMYYYY,
} from "@/utils/dateFormat";
import {
  focusFirstInvalidElement,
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
import { IS_TEST_MODE, type ReceiptData } from "@/utils/generateReceipt";
import { sendReceiptEmails } from "@/utils/sendReceiptEmails";

interface SankalpaMemberRow {
  id: string;
  name: string;
  rashi: string;
  nakshatra: string;
}

interface PostalPincodeApiEntry {
  Status?: string;
  PostOffice?: Array<{
    Name?: string;
    Block?: string;
    District?: string;
    State?: string;
  }> | null;
}

interface SevaFormErrors {
  sevaId?: string;
  sevaDate?: string;
  memberNames?: Record<string, string>;
  bookedBy?: string;
  phone?: string;
  email?: string;
  street?: string;
  pincode?: string;
  city?: string;
  state?: string;
  acknowledgedReceiptWait?: string;
}

const MAX_FAMILY_MEMBERS = 15;

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function SevaBookingPage() {
  const router = useRouter();
  const { language, toggleLanguage, t } = useLanguage();
  const nextMemberIdRef = useRef<number>(2);
  const lastLookedUpPinRef = useRef<string>("");

  const [todayIso, setTodayIso] = useState<string>("");
  const [sevaId, setSevaId] = useState<string>(
    sevaList[0]?.id ?? "alankara-pooja"
  );
  const [sevaDate, setSevaDate] = useState<string>("");
  const [members, setMembers] = useState<SankalpaMemberRow[]>([
    {
      id: "member-1",
      name: "",
      rashi: "",
      nakshatra: "",
    },
  ]);

  const [bookedBy, setBookedBy] = useState<string>("");
  const [isBookedByManuallyEdited, setIsBookedByManuallyEdited] =
    useState<boolean>(false);
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [street, setStreet] = useState<string>("");
  const [pincode, setPincode] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [stateName, setStateName] = useState<string>("");
  const [pincodeStatus, setPincodeStatus] = useState<
    "idle" | "loading" | "resolved" | "manual"
  >("idle");
  const [acknowledgedReceiptWait, setAcknowledgedReceiptWait] =
    useState<boolean>(false);

  const [errors, setErrors] = useState<SevaFormErrors>({});
  const [isLoadingGateway, setIsLoadingGateway] = useState<boolean>(false);
  const [isGeneratingReceipt, setIsGeneratingReceipt] =
    useState<boolean>(false);
  const [gatewayError, setGatewayError] = useState<string | null>(null);
  const [paymentFailedMessage, setPaymentFailedMessage] = useState<
    string | null
  >(null);

  const selectedSeva: SevaItem =
    sevaList.find((item) => item.id === sevaId) ?? sevaList[0];
  const totalAmount = selectedSeva.price * members.length;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTodayIso(getLocalTodayIso());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // 6-Digit Pincode City/State Autofill via api.postalpincode.in
  useEffect(() => {
    const cleanPin = pincode.trim();
    if (!INDIAN_PINCODE_REGEX.test(cleanPin)) {
      lastLookedUpPinRef.current = "";
      return;
    }

    if (lastLookedUpPinRef.current === cleanPin) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPincodeStatus("loading");
      try {
        const res = await fetch(
          `https://api.postalpincode.in/pincode/${cleanPin}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setPincodeStatus("manual");
          return;
        }

        const data = (await res.json()) as PostalPincodeApiEntry[];
        const first = Array.isArray(data) ? data[0] : undefined;
        const office =
          first?.Status === "Success" &&
          Array.isArray(first.PostOffice) &&
          first.PostOffice.length > 0
            ? first.PostOffice[0]
            : null;

        lastLookedUpPinRef.current = cleanPin;

        if (office && (office.District || office.State)) {
          const resolvedCity = (
            office.District ||
            office.Block ||
            office.Name ||
            ""
          ).trim();
          const resolvedState = (office.State || "").trim();

          if (resolvedCity) {
            setCity(resolvedCity);
          }
          if (resolvedState) {
            setStateName(resolvedState);
          }
          setErrors((prev) => ({
            ...prev,
            city: resolvedCity ? undefined : prev.city,
            state: resolvedState ? undefined : prev.state,
          }));
          setPincodeStatus("resolved");
        } else {
          setPincodeStatus("manual");
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setPincodeStatus("manual");
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [pincode]);

  const clearBannerAlerts = () => {
    if (gatewayError) setGatewayError(null);
    if (paymentFailedMessage) setPaymentFailedMessage(null);
  };

  const handleMemberChange = (
    index: number,
    field: "name" | "rashi" | "nakshatra",
    value: string
  ) => {
    clearBannerAlerts();
    const targetRow = members[index];
    if (!targetRow) return;

    setMembers((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );

    if (field === "name") {
      const nameErr = isValidPersonName(value)
        ? undefined
        : t(
            "Name must start with a letter and be at least 2 characters.",
            "ಹೆಸರು ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭವಾಗಬೇಕು ಮತ್ತು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
          );

      setErrors((prev) => {
        const nextMemberNames = { ...(prev.memberNames || {}) };
        if (nameErr) {
          nextMemberNames[targetRow.id] = nameErr;
        } else {
          delete nextMemberNames[targetRow.id];
        }
        return {
          ...prev,
          memberNames:
            Object.keys(nextMemberNames).length > 0
              ? nextMemberNames
              : undefined,
        };
      });

      // Smart Auto-Sync: pre-fill Booked By from Member 1 unless manually edited
      if (index === 0 && !isBookedByManuallyEdited) {
        setBookedBy(value);
        if (isValidPersonName(value)) {
          setErrors((prev) => ({ ...prev, bookedBy: undefined }));
        }
      }
    }
  };

  const handleAddMember = () => {
    clearBannerAlerts();
    if (members.length >= MAX_FAMILY_MEMBERS) return;
    const newId = `member-${nextMemberIdRef.current++}`;
    setMembers((prev) => [
      ...prev,
      {
        id: newId,
        name: "",
        rashi: "",
        nakshatra: "",
      },
    ]);
  };

  const handleRemoveMember = (idToRemove: string) => {
    clearBannerAlerts();
    if (members.length <= 1) return;
    setMembers((prev) => prev.filter((m) => m.id !== idToRemove));
    setErrors((prev) => {
      if (!prev.memberNames?.[idToRemove]) return prev;
      const nextMemberNames = { ...prev.memberNames };
      delete nextMemberNames[idToRemove];
      return {
        ...prev,
        memberNames:
          Object.keys(nextMemberNames).length > 0 ? nextMemberNames : undefined,
      };
    });
  };

  const handleBookedByChange = (e: ChangeEvent<HTMLInputElement>) => {
    clearBannerAlerts();
    const val = e.target.value;
    setBookedBy(val);
    setIsBookedByManuallyEdited(val.trim().length > 0);
    setErrors((prev) => ({
      ...prev,
      bookedBy: isValidPersonName(val)
        ? undefined
        : t(
            "Name must start with a letter and be at least 2 characters.",
            "ಹೆಸರು ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭವಾಗಬೇಕು ಮತ್ತು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
          ),
    }));
  };

  const handlePincodeChange = (e: ChangeEvent<HTMLInputElement>) => {
    clearBannerAlerts();
    const digitsOnly = sanitizePincode(e.target.value);
    if (!INDIAN_PINCODE_REGEX.test(digitsOnly)) {
      lastLookedUpPinRef.current = "";
      setPincodeStatus("idle");
    } else if (digitsOnly !== lastLookedUpPinRef.current) {
      setPincodeStatus("loading");
    }
    setPincode(digitsOnly);
    setErrors((prev) => ({
      ...prev,
      pincode: INDIAN_PINCODE_REGEX.test(digitsOnly)
        ? undefined
        : t(
            "Enter a valid 6-digit Pincode (e.g., 574119).",
            "ಮಾನ್ಯ 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ (ಉದಾ: 574119)."
          ),
    }));
  };

  const validateAll = (): boolean => {
    const nextErrors: SevaFormErrors = {};
    const memberNames: Record<string, string> = {};
    let firstInvalidId: string | null = null;
    const markInvalid = (id: string) => {
      if (!firstInvalidId) firstInvalidId = id;
    };

    if (!sevaId.trim()) {
      nextErrors.sevaId = t(
        "Please select a Seva.",
        "ದಯವಿಟ್ಟು ಸೇವೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ."
      );
      markInvalid("seva-offering");
    }

    const currentTodayIso = todayIso || getLocalTodayIso();
    if (!sevaDate.trim()) {
      nextErrors.sevaDate = t(
        "Preferred Seva Date is required.",
        "ಸೇವೆಯ ದಿನಾಂಕ ಕಡ್ಡಾಯವಾಗಿದೆ."
      );
      markInvalid("seva-date");
    } else if (sevaDate < currentTodayIso) {
      nextErrors.sevaDate = t(
        "Please choose today or an upcoming date.",
        "ದಯವಿಟ್ಟು ಇಂದಿನ ಅಥವಾ ಮುಂದಿನ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
      );
      markInvalid("seva-date");
    }

    members.forEach((m) => {
      if (!isValidPersonName(m.name)) {
        memberNames[m.id] = t(
          "Name must start with a letter and be at least 2 characters.",
          "ಹೆಸರು ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭವಾಗಬೇಕು ಮತ್ತು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
        );
        markInvalid(`${m.id}-name`);
      }
    });
    if (Object.keys(memberNames).length > 0) {
      nextErrors.memberNames = memberNames;
    }

    if (!isValidPersonName(bookedBy)) {
      nextErrors.bookedBy = t(
        "Name must start with a letter and be at least 2 characters.",
        "ಹೆಸರು ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭವಾಗಬೇಕು ಮತ್ತು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
      );
      markInvalid("booked-by");
    }

    const cleanPhoneVal = sanitizeIndianMobile(phone);
    if (!INDIAN_MOBILE_REGEX.test(cleanPhoneVal)) {
      nextErrors.phone = t(
        "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
        "6, 7, 8, ಅಥವಾ 9 ರಿಂದ ಪ್ರಾರಂಭವಾಗುವ ಮಾನ್ಯ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
      );
      markInvalid("contact-phone");
    }

    const cleanEmailVal = normalizeEmail(email);
    if (!GMAIL_REGEX.test(cleanEmailVal)) {
      nextErrors.email = t(
        "Please enter a valid @gmail.com address (e.g., name@gmail.com) so your receipt delivers properly.",
        "ನಿಮ್ಮ ರಸೀದಿ ಸರಿಯಾಗಿ ತಲುಪಲು ಮಾನ್ಯ @gmail.com ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com)."
      );
      markInvalid("contact-email");
    }

    if (!isValidStreet(street)) {
      nextErrors.street = t(
        "Street / Village / Locality must be at least 3 characters and include a letter.",
        "ರಸ್ತೆ / ಗ್ರಾಮ / ಬಡಾವಣೆ ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು ಮತ್ತು ಅಕ್ಷರವನ್ನು ಒಳಗೊಂಡಿರಬೇಕು."
      );
      markInvalid("contact-street");
    }

    if (!INDIAN_PINCODE_REGEX.test(pincode.trim())) {
      nextErrors.pincode = t(
        "Enter a valid 6-digit Pincode (e.g., 574119).",
        "ಮಾನ್ಯ 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ (ಉದಾ: 574119)."
      );
      markInvalid("contact-pincode");
    }

    if (!isValidPlaceName(city)) {
      nextErrors.city = t(
        "City / District must contain at least 2 letters.",
        "ನಗರ / ಜಿಲ್ಲೆ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
      );
      markInvalid("contact-city");
    }

    if (!isValidPlaceName(stateName)) {
      nextErrors.state = t(
        "State must contain at least 2 letters.",
        "ರಾಜ್ಯ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
      );
      markInvalid("contact-state");
    }

    if (!acknowledgedReceiptWait) {
      nextErrors.acknowledgedReceiptWait = t(
        "Please check this acknowledgment box before proceeding to payment.",
        "ಪಾವತಿಗೆ ಮುಂದುವರಿಯುವ ಮೊದಲು ದಯವಿಟ್ಟು ಈ ದೃಢೀಕರಣ ಪೆಟ್ಟಿಗೆಯನ್ನು ಗುರುತಿಸಿ."
      );
      markInvalid("seva-receipt-ack");
    }

    setErrors(nextErrors);
    if (firstInvalidId) {
      focusFirstInvalidElement(firstInvalidId);
    }
    return Object.keys(nextErrors).length === 0;
  };

  const openRazorpayGateway = async () => {
    setGatewayError(null);
    setPaymentFailedMessage(null);

    if (!validateAll()) {
      return;
    }

    setIsLoadingGateway(true);

    try {
      const sanitizedMembers: SankalpaMember[] = members.map((m) => ({
        name: m.name.trim(),
        ...(m.rashi ? { rashi: m.rashi } : {}),
        ...(m.nakshatra ? { nakshatra: m.nakshatra } : {}),
      }));
      const cleanBookedBy = bookedBy.trim();
      const cleanPhone = sanitizeIndianMobile(phone);
      const cleanEmail = normalizeEmail(email);
      const cleanStreet = street.trim();
      const cleanPincode = sanitizePincode(pincode);
      const cleanCity = city.trim();
      const cleanState = stateName.trim();
      const composedAddress = `${cleanStreet}, ${cleanCity}, ${cleanState} - ${cleanPincode}`;

      const [sdkLoaded, createOrderRes] = await Promise.all([
        loadRazorpayScript(),
        fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sevaId: selectedSeva.id,
            sevaDate,
            members: sanitizedMembers,
            bookedBy: cleanBookedBy,
            phone: cleanPhone,
            email: cleanEmail,
            street: cleanStreet,
            pincode: cleanPincode,
            city: cleanCity,
            state: cleanState,
            address: composedAddress,
          }),
        }),
      ]);

      if (!sdkLoaded || !window.Razorpay) {
        setGatewayError(
          t(
            "Failed to load Razorpay Checkout SDK. Please check your internet connection.",
            "ರೇಜರ್‌ಪೇ ಪಾವತಿ ಗೇಟ್‌ವೇ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ."
          )
        );
        setIsLoadingGateway(false);
        return;
      }

      const orderPayload =
        (await createOrderRes.json()) as CreateRazorpayOrderResponse;

      if (!createOrderRes.ok || !orderPayload.ok || !orderPayload.keyId) {
        setGatewayError(
          orderPayload.error ||
            t(
              "Unable to initialize Seva payment order. Please try again.",
              "ಸೇವಾ ಪಾವತಿಯನ್ನು ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
            )
        );
        setIsLoadingGateway(false);
        return;
      }

      const finalTotal = orderPayload.totalAmount ?? totalAmount;
      const finalPaise = orderPayload.amountInPaise ?? finalTotal * 100;

      const options: RazorpayOptions = {
        key: orderPayload.keyId,
        amount: finalPaise,
        currency: "INR",
        name: siteData.trustName,
        description: `${IS_TEST_MODE ? "DEMO / TEST " : ""}Seva Booking: ${selectedSeva.name} (${sanitizedMembers.length} ${sanitizedMembers.length === 1 ? "Member" : "Members"})`,
        ...(orderPayload.orderId ? { order_id: orderPayload.orderId } : {}),
        image: `${window.location.origin}/trust-logo.png`,
        handler: async (response: RazorpaySuccessResponse) => {
          // 1. Immediately switch into full-card receipt generation state
          setIsGeneratingReceipt(true);

          let verifiedReceipt: ReceiptData | undefined;
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                sevaId: selectedSeva.id,
                sevaDate,
                members: sanitizedMembers,
                bookedBy: cleanBookedBy,
                phone: cleanPhone,
                email: cleanEmail,
                address: composedAddress,
              }),
            });

            if (verifyRes.ok) {
              const verifyJson =
                (await verifyRes.json()) as VerifyRazorpayPaymentResponse;
              if (verifyJson.ok && verifyJson.receipt) {
                verifiedReceipt = verifyJson.receipt;
              }
            }
          } catch (err) {
            console.error("[SevaBookingPage] Verify fallback:", err);
          }

          if (!verifiedReceipt) {
            const now = new Date();
            verifiedReceipt = {
              type: "seva",
              receiptNo: `${IS_TEST_MODE ? "DEMO-SEVA" : "ULLUR-SEVA"}-${now.getTime().toString().slice(-6)}`,
              paymentId: response.razorpay_payment_id,
              paymentMode: IS_TEST_MODE
                ? "Online (Razorpay Test)"
                : "Online (Razorpay)",
              dateTime: formatDateTimeDDMMYYYY(now),
              donorName: cleanBookedBy,
              bookedBy: cleanBookedBy,
              mobile: cleanPhone,
              email: cleanEmail,
              address: composedAddress,
              purpose: `Seva Booking: ${selectedSeva.name}`,
              sevaId: selectedSeva.id,
              sevaName: selectedSeva.name,
              sevaDate: formatDateDDMMYYYY(sevaDate),
              unitPrice: selectedSeva.price,
              memberCount: sanitizedMembers.length,
              members: sanitizedMembers,
              amount: finalTotal,
              emailStatus: { devoteeSent: true, trustSent: true },
            };
          }

          // 2. Store verified receipt & dispatch email non-blocking in background
          sessionStorage.setItem(
            "latest_receipt",
            JSON.stringify(verifiedReceipt)
          );
          void sendReceiptEmails(verifiedReceipt);
          router.push("/donate/seva/receipt");
        },
        prefill: {
          name: cleanBookedBy,
          email: cleanEmail,
          contact: cleanPhone,
        },
        notes: {
          seva_name: selectedSeva.name,
          preferred_date: formatDateDDMMYYYY(sevaDate),
          member_count: String(sanitizedMembers.length),
          booked_by: cleanBookedBy,
          devotee_address: composedAddress,
          ...(IS_TEST_MODE ? { mode: "DEMO / TEST, not a valid receipt" } : {}),
        },
        theme: {
          color: "#7A1C1C",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (failure: RazorpayFailureResponse) => {
        const desc =
          failure?.error?.description ||
          t(
            "Your payment could not be completed. No amount was deducted.",
            "ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ. ಯಾವುದೇ ಹಣ ಕಡಿತಗೊಂಡಿಲ್ಲ."
          );
        setPaymentFailedMessage(desc);
      });
      rzp.open();
    } catch {
      setGatewayError(
        t(
          "Unable to initialize Razorpay Checkout modal. Please try again.",
          "ಪಾವತಿ ವಿಂಡೋ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        )
      );
    } finally {
      setIsLoadingGateway(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await openRazorpayGateway();
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAF7F2] text-[#2B1810] pt-4 sm:pt-7 pb-24 px-3.5 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto min-w-0 space-y-5">
        {/* Top Bar: Back to Home + Synced Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/#donate"
            className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-[#FFFDF8] px-4 py-2 text-xs sm:text-sm font-bold text-[#7A1C1C] border-2 border-[#C59B27]/75 shadow-xs hover:bg-[#7A1C1C] hover:text-[#FFFDF7] hover:border-[#7A1C1C] active:scale-[0.99] transition duration-200 leading-snug"
          >
            <span>{t("← Back to Home", "← ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ")}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            {IS_TEST_MODE && (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#F7F0E2] px-3 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#7A1C1C] border border-[#C59B27]/80 leading-snug break-words">
                <Sparkles className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                <span className="min-w-0 break-words">
                  {t(siteData.demoDisclaimer, siteData.demoDisclaimerKn)}
                </span>
              </span>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t(
                "Switch language to Kannada",
                "ಭಾಷೆಯನ್ನು ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸಿ"
              )}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border-2 border-amber-600 bg-amber-100/80 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-600 hover:text-white hover:brightness-105 active:scale-[0.99] transition duration-200 cursor-pointer shrink-0 leading-snug"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{language === "en" ? "ಕನ್ನಡ" : "English"}</span>
            </button>
          </div>
        </div>

        {/* Compact Sacred Maroon & Gold Header */}
        <header className="rounded-2xl bg-[#7A1C1C] text-[#FFFDF7] py-5 px-5 sm:px-6 border-2 border-[#C59B27] shadow-md space-y-1.5">
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#F4D078] leading-relaxed max-w-full">
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span className="min-w-0 break-words">
              {t(
                "SHREE DURGAPARAMESHWARI SANNIDHANA (REGD.), ULLUR",
                "ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಸನ್ನಿಧಾನ (ರಿ.), ಉಳ್ಳೂರು"
              )}
            </span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFDF7] leading-snug break-words">
            {t("Online Seva Booking", "ಆನ್‌ಲೈನ್ ಪೂಜಾ ಸೇವಾ ನೋಂದಣಿ")}
          </h1>
          <p className="text-xs sm:text-sm text-[#FAF7F2]/90 leading-relaxed break-words">
            {t(
              "Choose your Seva, add family Sankalpa names, and get an instant digital receipt.",
              "ನಿಮ್ಮ ಸೇವೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಕುಟುಂಬದ ಸಂಕಲ್ಪ ಹೆಸರುಗಳನ್ನು ಸೇರಿಸಿ ಮತ್ತು ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ರಸೀದಿಯನ್ನು ಪಡೆಯಿರಿ."
            )}
          </p>
        </header>

        {/* Main 3-Step Family Sankalpa Booking Card */}
        <div className="min-w-0 bg-[#FFFDF8] border border-[#C59B27]/50 rounded-2xl shadow-md p-4 sm:p-6 md:p-8">
          {isGeneratingReceipt ? (
            <div
              role="status"
              aria-live="assertive"
              className="min-h-[320px] flex flex-col items-center justify-center text-center py-12 px-4 space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-[#FDF8EE] border-2 border-[#C59B27] flex items-center justify-center shadow-xs">
                <Loader2 className="w-8 h-8 text-[#7A1C1C] animate-spin" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#7A1C1C] leading-snug max-w-md">
                {t(
                  "Verifying Payment & Generating Your Official Receipt...",
                  "ಪಾವತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ ಮತ್ತು ನಿಮ್ಮ ಅಧಿಕೃತ ರಸೀದಿಯನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ..."
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#4A2511] max-w-md leading-relaxed">
                {t(
                  "Please stay on this screen for a moment — opening your official family Sankalpa receipt now.",
                  "ದಯವಿಟ್ಟು ಒಂದು ಕ್ಷಣ ಇದೇ ಪರದೆಯಲ್ಲಿರಿ — ನಿಮ್ಮ ಅಧಿಕೃತ ಸಂಕಲ್ಪ ರಸೀದಿಯನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ."
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Payment Failed Alert Banner */}
              {paymentFailedMessage && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-red-50 p-4 border-2 border-red-400 text-red-900"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="text-sm space-y-1">
                      <p className="font-bold text-base">
                        {t("Payment Failed", "ಪಾವತಿ ವಿಫಲವಾಗಿದೆ")}
                      </p>
                      <p className="text-red-800">{paymentFailedMessage}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openRazorpayGateway}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-red-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-red-800 active:scale-[0.99] transition duration-200 shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t("Try Again", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ")}</span>
                  </button>
                </div>
              )}

              {/* Gateway Error Alert */}
              {gatewayError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="flex items-start gap-3 rounded-xl bg-red-50 p-4 border border-red-300 text-red-900"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1">
                    <p className="font-bold">
                      {t("Payment Gateway Notice", "ಪಾವತಿ ಗೇಟ್‌ವೇ ಸೂಚನೆ")}
                    </p>
                    <p className="text-red-800">{gatewayError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                {/* ============================================================
                    SECTION 1. SELECT SEVA & DATE
                ============================================================ */}
                <section aria-labelledby="step-1-heading" className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#7A1C1C] text-xs font-extrabold text-[#FFFDF7] shrink-0">
                      1
                    </span>
                    <h2
                      id="step-1-heading"
                      className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7A1C1C]"
                    >
                      {t(
                        "1. SELECT SEVA & DATE",
                        "1. ಸೇವೆ ಮತ್ತು ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ"
                      )}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Seva Offering * */}
                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="seva-offering"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("Seva Offering", "ಪೂಜಾ ಸೇವೆ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Flame className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          id="seva-offering"
                          name="sevaId"
                          required
                          value={sevaId}
                          onChange={(e) => {
                            clearBannerAlerts();
                            setSevaId(e.target.value);
                            setErrors((prev) => ({
                              ...prev,
                              sevaId: undefined,
                            }));
                          }}
                          className="w-full max-w-full min-h-[48px] rounded-xl bg-[#FDF8EE] pl-10 pr-4 py-2.5 text-sm sm:text-base font-bold text-[#2B1810] border border-[#C59B27]/80 focus:border-[#7A1C1C] focus:outline-none focus:ring-2 focus:ring-[#7A1C1C]/30 transition-colors cursor-pointer"
                        >
                          {sevaList.map((seva) => (
                            <option key={seva.id} value={seva.id}>
                              {seva.name} ({seva.nameKn}) — ₹
                              {seva.price.toLocaleString("en-IN")}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.sevaId && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.sevaId}</span>
                        </p>
                      )}
                    </div>

                    {/* Preferred Seva Date * */}
                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="seva-date"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("Preferred Seva Date", "ಸೇವೆಯ ದಿನಾಂಕ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                        <input
                          id="seva-date"
                          name="sevaDate"
                          type="date"
                          required
                          min={todayIso || undefined}
                          value={sevaDate}
                          onClick={(e) => {
                            try {
                              (
                                e.currentTarget as HTMLInputElement & {
                                  showPicker?: () => void;
                                }
                              ).showPicker?.();
                            } catch {
                              // Fallback to default browser date picker
                            }
                          }}
                          onChange={(e) => {
                            clearBannerAlerts();
                            const val = e.target.value;
                            const minIso = todayIso || getLocalTodayIso();
                            setSevaDate(val);
                            setErrors((prev) => ({
                              ...prev,
                              sevaDate:
                                val && val >= minIso
                                  ? undefined
                                  : prev.sevaDate,
                            }));
                          }}
                          className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FDF8EE] pl-10 pr-4 py-2.5 text-sm sm:text-base font-semibold text-transparent focus:text-transparent caret-transparent border focus:outline-none focus:ring-2 transition-colors cursor-pointer ${
                            errors.sevaDate
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#C59B27]/80 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-10 right-10 top-1/2 -translate-y-1/2 text-sm sm:text-base font-semibold truncate ${
                            sevaDate ? "text-[#2B1810]" : "text-[#7A5420]/70"
                          }`}
                        >
                          {sevaDate
                            ? formatDateDDMMYYYY(sevaDate)
                            : "DD/MM/YYYY"}
                        </span>
                      </div>
                      {errors.sevaDate && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.sevaDate}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Soft Gold Hairline Divider */}
                <hr className="border-t border-[#C59B27]/35" />

                {/* ============================================================
                    SECTION 2. SANKALPA DEVOTEE NAMES ([N Members] Badge)
                ============================================================ */}
                <section aria-labelledby="step-2-heading" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#7A1C1C] text-xs font-extrabold text-[#FFFDF7] shrink-0">
                        2
                      </span>
                      <h2
                        id="step-2-heading"
                        className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7A1C1C]"
                      >
                        {t(
                          "2. SANKALPA DEVOTEE NAMES",
                          "2. ಸಂಕಲ್ಪ ಭಕ್ತರ ಹೆಸರುಗಳು"
                        )}
                      </h2>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0E2] border border-[#C59B27]/75 px-3 py-1 text-xs font-extrabold text-[#7A1C1C]">
                      <Users className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                      <span>
                        {members.length}{" "}
                        {members.length === 1
                          ? t("Member", "ಸದಸ್ಯರು")
                          : t("Members", "ಸದಸ್ಯರು")}
                      </span>
                    </span>
                  </div>

                  {/* Family Member Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {members.map((member, index) => {
                      const memberNameError = errors.memberNames?.[member.id];
                      return (
                        <div
                          key={member.id}
                          className="min-w-0 rounded-xl border border-[#C59B27]/50 bg-[#FDF8EE]/80 p-4 space-y-3"
                        >
                          {/* Card Header Row */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-[#7A1C1C]">
                              {t(
                                `Member ${index + 1}`,
                                `ಸದಸ್ಯರು ${index + 1}`
                              )}
                            </span>

                            {index > 0 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(member.id)}
                                className="inline-flex items-center gap-1 min-h-[32px] rounded-lg border border-[#7A1C1C]/35 bg-[#FFFDF8] hover:bg-red-50 hover:border-red-400 px-2.5 py-1 text-xs font-bold text-[#7A1C1C] hover:text-red-700 transition-colors cursor-pointer"
                              >
                                <span>{t("Remove", "ತೆಗೆದುಹಾಕಿ")}</span>
                                <X className="w-3.5 h-3.5 shrink-0" />
                              </button>
                            )}
                          </div>

                          {/* Full Name * */}
                          <div className="min-w-0 space-y-1">
                            <label
                              htmlFor={`${member.id}-name`}
                              className="block text-xs sm:text-sm font-bold text-[#4A1C1C]"
                            >
                              {t("Full Name", "ಪೂರ್ಣ ಹೆಸರು")}{" "}
                              <span className="text-red-600">*</span>
                            </label>
                            <input
                              id={`${member.id}-name`}
                              type="text"
                              required
                              value={member.name}
                              onChange={(e) =>
                                handleMemberChange(
                                  index,
                                  "name",
                                  e.target.value
                                )
                              }
                              placeholder={t(
                                "Enter devotee full name",
                                "ಭಕ್ತರ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ"
                              )}
                              className={`w-full max-w-full min-h-[44px] rounded-lg bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                                memberNameError
                                  ? "border-red-500 focus:ring-red-500"
                                  : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                              }`}
                            />
                            {memberNameError && (
                              <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{memberNameError}</span>
                              </p>
                            )}
                          </div>

                          {/* 2-Column Row: Bilingual Rashi & Nakshatra */}
                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="min-w-0 space-y-1">
                              <label
                                htmlFor={`${member.id}-rashi`}
                                className="block text-[11px] sm:text-xs font-bold text-[#4A1C1C] truncate"
                              >
                                {t("Rashi (Optional)", "ರಾಶಿ (ಐಚ್ಛಿಕ)")}
                              </label>
                              <select
                                id={`${member.id}-rashi`}
                                value={member.rashi}
                                onChange={(e) =>
                                  handleMemberChange(
                                    index,
                                    "rashi",
                                    e.target.value
                                  )
                                }
                                className="w-full min-w-0 max-w-full min-h-[44px] rounded-lg bg-[#FFFDF8] px-2.5 py-2 text-xs sm:text-sm text-[#2B1810] border border-[#C59B27]/70 focus:border-[#7A1C1C] focus:outline-none focus:ring-2 focus:ring-[#7A1C1C]/30 transition-colors cursor-pointer"
                              >
                                <option value="">
                                  Select Rashi (ರಾಶಿ ಆಯ್ಕೆಮಾಡಿ)
                                </option>
                                {RASHI_OPTIONS.map((rashiOpt) => (
                                  <option key={rashiOpt} value={rashiOpt}>
                                    {rashiOpt}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="min-w-0 space-y-1">
                              <label
                                htmlFor={`${member.id}-nakshatra`}
                                className="block text-[11px] sm:text-xs font-bold text-[#4A1C1C] truncate"
                              >
                                {t(
                                  "Nakshatra (Optional)",
                                  "ನಕ್ಷತ್ರ (ಐಚ್ಛಿಕ)"
                                )}
                              </label>
                              <select
                                id={`${member.id}-nakshatra`}
                                value={member.nakshatra}
                                onChange={(e) =>
                                  handleMemberChange(
                                    index,
                                    "nakshatra",
                                    e.target.value
                                  )
                                }
                                className="w-full min-w-0 max-w-full min-h-[44px] rounded-lg bg-[#FFFDF8] px-2.5 py-2 text-xs sm:text-sm text-[#2B1810] border border-[#C59B27]/70 focus:border-[#7A1C1C] focus:outline-none focus:ring-2 focus:ring-[#7A1C1C]/30 transition-colors cursor-pointer"
                              >
                                <option value="">
                                  Select Nakshatra (ನಕ್ಷತ್ರ ಆಯ್ಕೆಮಾಡಿ)
                                </option>
                                {NAKSHATRA_OPTIONS.map((nakOpt) => (
                                  <option key={nakOpt} value={nakOpt}>
                                    {nakOpt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* + Add Another Family Member Button */}
                  <button
                    type="button"
                    disabled={members.length >= MAX_FAMILY_MEMBERS}
                    onClick={handleAddMember}
                    className="w-full min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[#7A1C1C] hover:bg-[#5E1414] active:scale-[0.99] text-[#FFFDF7] border-2 border-[#C59B27]/80 px-5 py-3 text-sm sm:text-base font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 cursor-pointer"
                  >
                    {members.length >= MAX_FAMILY_MEMBERS
                      ? t(
                          "Maximum 15 Family Members Added",
                          "ಗರಿಷ್ಠ 15 ಕುಟುಂಬ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಲಾಗಿದೆ"
                        )
                      : t(
                          "+ Add Another Family Member (Optional)",
                          "+ ಮತ್ತೊಬ್ಬ ಕುಟುಂಬ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)"
                        )}
                  </button>
                </section>

                {/* Soft Gold Hairline Divider */}
                <hr className="border-t border-[#C59B27]/35" />

                {/* ============================================================
                    SECTION 3. BOOKED BY & RECEIPT CONTACT (Filled Once)
                ============================================================ */}
                <section aria-labelledby="step-3-heading" className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#7A1C1C] text-xs font-extrabold text-[#FFFDF7] shrink-0">
                      3
                    </span>
                    <h2
                      id="step-3-heading"
                      className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7A1C1C]"
                    >
                      {t(
                        "3. BOOKED BY & RECEIPT CONTACT (Filled Once)",
                        "3. ಬುಕ್ ಮಾಡಿದವರ ಮತ್ತು ರಸೀದಿ ಸಂಪರ್ಕ ವಿವರ (ಒಮ್ಮೆ ಮಾತ್ರ)"
                      )}
                    </h2>
                  </div>

                  {/* Row 1: Booked By (Your Name) * + 10-Digit Mobile Number * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="booked-by"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("Booked By (Your Name)", "ಬುಕ್ ಮಾಡಿದವರ ಹೆಸರು")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="booked-by"
                          name="bookedBy"
                          type="text"
                          required
                          value={bookedBy}
                          onChange={handleBookedByChange}
                          placeholder={t(
                            "Auto-filled from Member 1 or enter name",
                            "ಸದಸ್ಯ 1 ರಿಂದ ಸ್ವಯಂ ಭರ್ತಿ ಅಥವಾ ನಿಮ್ಮ ಹೆಸರು"
                          )}
                          className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                            errors.bookedBy
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                          }`}
                        />
                      </div>
                      {errors.bookedBy && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.bookedBy}</span>
                        </p>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("10-Digit Mobile Number", "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={14}
                          required
                          value={phone}
                          onChange={(e) => {
                            clearBannerAlerts();
                            const digits = sanitizeIndianMobile(e.target.value);
                            setPhone(digits);
                            setErrors((prev) => ({
                              ...prev,
                              phone: INDIAN_MOBILE_REGEX.test(digits)
                                ? undefined
                                : t(
                                    "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
                                    "6, 7, 8, ಅಥವಾ 9 ರಿಂದ ಪ್ರಾರಂಭವಾಗುವ ಮಾನ್ಯ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
                                  ),
                            }));
                          }}
                          placeholder={t("e.g. 9876543210", "ಉದಾ: 9876543210")}
                          className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                            errors.phone
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Email ID (For Official Receipt) * */}
                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                    >
                      {t(
                        "Email ID (For Official Receipt)",
                        "ಇಮೇಲ್ ವಿಳಾಸ (ಅಧಿಕೃತ ರಸೀದಿಗಾಗಿ)"
                      )}{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          clearBannerAlerts();
                          const val = e.target.value
                            .replace(/\s+/g, "")
                            .toLowerCase();
                          setEmail(val);
                          setErrors((prev) => ({
                            ...prev,
                            email: GMAIL_REGEX.test(val)
                              ? undefined
                              : t(
                                  "Please enter a valid @gmail.com address (e.g., name@gmail.com) so your receipt delivers properly.",
                                  "ನಿಮ್ಮ ರಸೀದಿ ಸರಿಯಾಗಿ ತಲುಪಲು ಮಾನ್ಯ @gmail.com ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com)."
                                ),
                          }));
                        }}
                        onBlur={() => {
                          const normalized = normalizeEmail(email);
                          setEmail(normalized);
                          setErrors((prev) => ({
                            ...prev,
                            email: GMAIL_REGEX.test(normalized)
                              ? undefined
                              : t(
                                  "Please enter a valid @gmail.com address (e.g., name@gmail.com) so your receipt delivers properly.",
                                  "ನಿಮ್ಮ ರಸೀದಿ ಸರಿಯಾಗಿ ತಲುಪಲು ಮಾನ್ಯ @gmail.com ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com)."
                                ),
                          }));
                        }}
                        placeholder="name@gmail.com"
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.email
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Row 3: 12-Column Address Grid (5 + 2 + 3 + 2) */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                    {/* Street / Village / Locality * (sm:col-span-5) */}
                    <div className="sm:col-span-5 min-w-0 space-y-1.5">
                      <label
                        htmlFor="contact-street"
                        className="block text-xs sm:text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t(
                          "Street / Village / Locality",
                          "ರಸ್ತೆ / ಗ್ರಾಮ / ಬಡಾವಣೆ"
                        )}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-street"
                        name="street"
                        type="text"
                        required
                        value={street}
                        onChange={(e) => {
                          clearBannerAlerts();
                          const val = e.target.value;
                          setStreet(val);
                          setErrors((prev) => ({
                            ...prev,
                            street: isValidStreet(val)
                              ? undefined
                              : t(
                                  "Street / Village / Locality must be at least 3 characters and include a letter.",
                                  "ರಸ್ತೆ / ಗ್ರಾಮ / ಬಡಾವಣೆ ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು ಮತ್ತು ಅಕ್ಷರವನ್ನು ಒಳಗೊಂಡಿರಬೇಕು."
                                ),
                          }));
                        }}
                        placeholder={t(
                          "House No., Village / Street",
                          "ಮನೆ ಸಂಖ್ಯೆ, ಗ್ರಾಮ / ರಸ್ತೆ"
                        )}
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.street
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                        }`}
                      />
                      {errors.street && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.street}</span>
                        </p>
                      )}
                    </div>

                    {/* 6-Digit Pincode * (sm:col-span-2) */}
                    <div className="sm:col-span-2 min-w-0 space-y-1.5">
                      <label
                        htmlFor="contact-pincode"
                        className="block text-xs sm:text-sm font-bold text-[#4A1C1C] leading-snug truncate"
                      >
                        {t("6-Digit Pincode", "ಪಿನ್ ಕೋಡ್")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="contact-pincode"
                          name="pincode"
                          type="tel"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={pincode}
                          onChange={handlePincodeChange}
                          placeholder="574119"
                          className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-3 pr-7 py-2.5 text-sm font-semibold text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                            errors.pincode
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                          }`}
                        />
                        {pincodeStatus === "loading" && (
                          <Loader2
                            aria-hidden="true"
                            className="w-3.5 h-3.5 text-[#7A1C1C] animate-spin absolute right-2 top-1/2 -translate-y-1/2"
                          />
                        )}
                        {pincodeStatus === "resolved" && !errors.pincode && (
                          <CheckCircle2
                            aria-hidden="true"
                            className="w-3.5 h-3.5 text-emerald-600 absolute right-2 top-1/2 -translate-y-1/2"
                          />
                        )}
                      </div>
                      {errors.pincode ? (
                        <p className="text-[11px] font-semibold text-red-600 leading-tight">
                          {errors.pincode}
                        </p>
                      ) : pincodeStatus === "resolved" ? (
                        <p className="text-[11px] font-semibold text-emerald-700 leading-tight">
                          {t("Auto-filled", "ಸ್ವಯಂ ಭರ್ತಿ")}
                        </p>
                      ) : null}
                    </div>

                    {/* City / District * (sm:col-span-3) */}
                    <div className="sm:col-span-3 min-w-0 space-y-1.5">
                      <label
                        htmlFor="contact-city"
                        className="block text-xs sm:text-sm font-bold text-[#4A1C1C] leading-snug truncate"
                      >
                        {t("City / District", "ನಗರ / ಜಿಲ್ಲೆ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-city"
                        name="city"
                        type="text"
                        required
                        value={city}
                        onChange={(e) => {
                          clearBannerAlerts();
                          const val = e.target.value;
                          setCity(val);
                          setErrors((prev) => ({
                            ...prev,
                            city: isValidPlaceName(val)
                              ? undefined
                              : t(
                                  "City / District must contain at least 2 letters.",
                                  "ನಗರ / ಜಿಲ್ಲೆ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
                                ),
                          }));
                        }}
                        placeholder={t("e.g. Udupi", "ಉದಾ: ಉಡುಪಿ")}
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.city
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                        }`}
                      />
                      {errors.city && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.city}</span>
                        </p>
                      )}
                    </div>

                    {/* State * (sm:col-span-2) */}
                    <div className="sm:col-span-2 min-w-0 space-y-1.5">
                      <label
                        htmlFor="contact-state"
                        className="block text-xs sm:text-sm font-bold text-[#4A1C1C] leading-snug truncate"
                      >
                        {t("State", "ರಾಜ್ಯ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-state"
                        name="state"
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => {
                          clearBannerAlerts();
                          const val = e.target.value;
                          setStateName(val);
                          setErrors((prev) => ({
                            ...prev,
                            state: isValidPlaceName(val)
                              ? undefined
                              : t(
                                  "State must contain at least 2 letters.",
                                  "ರಾಜ್ಯ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
                                ),
                          }));
                        }}
                        placeholder={t("Karnataka", "ಕರ್ನಾಟಕ")}
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.state
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
                        }`}
                      />
                      {errors.state && (
                        <p className="text-[11px] font-semibold text-red-600 leading-tight">
                          {errors.state}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* ============================================================
                    MANDATORY WARM-GOLD ACKNOWLEDGMENT CALLOUT & LIVE PAY BAR
                ============================================================ */}
                <div className="space-y-4 pt-1">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="seva-receipt-ack"
                      className={`rounded-xl bg-[#B8860B] text-white p-4 flex items-start gap-3 cursor-pointer shadow-xs transition-all ${
                        errors.acknowledgedReceiptWait
                          ? "ring-3 ring-red-500"
                          : "hover:bg-[#A47709]"
                      }`}
                    >
                      <input
                        id="seva-receipt-ack"
                        name="acknowledgedReceiptWait"
                        type="checkbox"
                        required
                        checked={acknowledgedReceiptWait}
                        onChange={(e) => {
                          clearBannerAlerts();
                          const checked = e.target.checked;
                          setAcknowledgedReceiptWait(checked);
                          if (checked) {
                            setErrors((prev) => ({
                              ...prev,
                              acknowledgedReceiptWait: undefined,
                            }));
                          }
                        }}
                        className="mt-0.5 h-[20px] w-[20px] shrink-0 rounded border-white accent-[#7A1C1C] cursor-pointer"
                      />
                      <span className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                        {t(
                          "I have entered my correct Email ID and understand that after completing payment, I must wait a few seconds on this screen for my official receipt to generate (also sent to my email).",
                          "ನಾನು ನನ್ನ ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿದ್ದೇನೆ ಮತ್ತು ಪಾವತಿ ಪೂರ್ಣಗೊಂಡ ನಂತರ ನನ್ನ ಅಧಿಕೃತ ರಸೀದಿ ಸಿದ್ಧವಾಗಲು (ಮತ್ತು ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಲು) ಈ ಪರದೆಯ ಮೇಲೆ ಕೆಲವು ಕ್ಷಣ ಕಾಯಬೇಕೆಂದು ತಿಳಿದಿದ್ದೇನೆ."
                        )}
                      </span>
                    </label>
                    {errors.acknowledgedReceiptWait && (
                      <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.acknowledgedReceiptWait}</span>
                      </p>
                    )}
                  </div>

                  {/* Live Total Breakdown & Proceed to Pay CTA */}
                  <div className="pt-3 border-t border-[#C59B27]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-medium text-[#4A2511] leading-snug">
                        {t(selectedSeva.name, selectedSeva.nameKn)} (₹
                        {selectedSeva.price.toLocaleString("en-IN")} ×{" "}
                        {members.length}{" "}
                        {members.length === 1
                          ? t("Member", "ಸದಸ್ಯರು")
                          : t("Members", "ಸದಸ್ಯರು")}
                        )
                      </p>
                      <p className="text-lg sm:text-xl font-extrabold text-[#7A1C1C] leading-snug">
                        {t("Total:", "ಒಟ್ಟು ಮೊತ್ತ:")} ₹
                        {totalAmount.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingGateway}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#7A1C1C] hover:bg-[#5E1414] text-white font-semibold text-sm sm:text-base shadow-md inline-flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60 transition duration-200 cursor-pointer"
                    >
                      {isLoadingGateway ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {t(
                              "Opening Razorpay...",
                              "ಪಾವತಿ ವಿಂಡೋ ತೆರೆಯುತ್ತಿದೆ..."
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4 text-[#F4D078] shrink-0" />
                          <span>
                            {t(
                              `Proceed to Pay ₹${totalAmount.toLocaleString("en-IN")}`,
                              `ಪಾವತಿಸಲು ಮುಂದುವರಿಯಿರಿ ₹${totalAmount.toLocaleString("en-IN")}`
                            )}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
