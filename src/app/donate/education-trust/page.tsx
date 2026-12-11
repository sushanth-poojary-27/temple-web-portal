"use client";

import {
  useCallback,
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
  CreditCard,
  ExternalLink,
  Images,
  IndianRupee,
  Languages,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  User,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { DAIJIWORLD_PRESS_REPORT_URL, siteData } from "@/data/siteData";
import Reveal from "@/components/Reveal";
import StructuredAddressFields, {
  formatStructuredAddress,
  type StructuredAddressValues,
} from "@/components/StructuredAddressFields";
import { useLanguage } from "@/context/LanguageContext";
import type {
  CreateRazorpayOrderResponse,
  RazorpayFailureResponse,
  RazorpayOptions,
  RazorpaySuccessResponse,
  VerifyRazorpayPaymentResponse,
} from "@/types/razorpay";
import { IS_TEST_MODE, type ReceiptData } from "@/utils/generateReceipt";
import { formatDateTimeDDMMYYYY } from "@/utils/dateFormat";
import {
  focusFirstInvalidElement,
  getDevoteeEmailError,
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
} from "@/utils/formValidation";
import { sendReceiptEmails } from "@/utils/sendReceiptEmails";

interface TrustDonationFormData {
  name: string;
  phone: string;
  email: string;
  amount: string;
  street: string;
  pincode: string;
  city: string;
  state: string;
  acknowledgedReceiptWait: boolean;
}

interface TrustDonationErrors {
  name?: string;
  phone?: string;
  email?: string;
  amount?: string;
  street?: string;
  pincode?: string;
  city?: string;
  state?: string;
  acknowledgedReceiptWait?: string;
}

const QUICK_AMOUNTS = [501, 1001, 2501, 5001];
const VIDYANIDHI_PRESETS = [
  { amount: 3000, label: "₹3,000 (Primary)", labelKn: "₹3,000 (ಪ್ರಾಥಮಿಕ)" },
  { amount: 7000, label: "₹7,000 (PUC)", labelKn: "₹7,000 (PUC)" },
  { amount: 10000, label: "₹10,000 (College)", labelKn: "₹10,000 (ಕಾಲೇಜು)" },
];

const INITIAL_FORM_DATA: TrustDonationFormData = {
  name: "",
  phone: "",
  email: "",
  amount: "501",
  street: "",
  pincode: "",
  city: "",
  state: "",
  acknowledgedReceiptWait: false,
};

const TRUST_DONATION_DRAFT_KEY = "education_trust_donation_draft";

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

export default function EducationTrustDonationPage() {
  const router = useRouter();
  const { language, toggleLanguage, t } = useLanguage();
  const [formData, setFormData] =
    useState<TrustDonationFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<TrustDonationErrors>({});
  const [isLoadingGateway, setIsLoadingGateway] = useState(false);
  const [isGeneratingReceipt, setIsGeneratingReceipt] = useState(false);
  const [gatewayError, setGatewayError] = useState<string | null>(null);
  const [paymentFailedMessage, setPaymentFailedMessage] = useState<
    string | null
  >(null);
  const hasHydratedDraftRef = useRef(false);

  // Restore saved draft when returning from impact gallery (deferred tick satisfies React 19 ESLint)
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      try {
        const raw = sessionStorage.getItem(TRUST_DONATION_DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<TrustDonationFormData>;
          if (parsed && typeof parsed === "object") {
            setFormData((prev) => ({
              name: typeof parsed.name === "string" ? parsed.name : prev.name,
              phone:
                typeof parsed.phone === "string" ? parsed.phone : prev.phone,
              email:
                typeof parsed.email === "string" ? parsed.email : prev.email,
              amount:
                typeof parsed.amount === "string" ? parsed.amount : prev.amount,
              street:
                typeof parsed.street === "string" ? parsed.street : prev.street,
              pincode:
                typeof parsed.pincode === "string"
                  ? parsed.pincode
                  : prev.pincode,
              city: typeof parsed.city === "string" ? parsed.city : prev.city,
              state:
                typeof parsed.state === "string" ? parsed.state : prev.state,
              acknowledgedReceiptWait:
                typeof parsed.acknowledgedReceiptWait === "boolean"
                  ? parsed.acknowledgedReceiptWait
                  : prev.acknowledgedReceiptWait,
            }));
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        hasHydratedDraftRef.current = true;
      }
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  // Persist draft after hydration so visiting past impact photos keeps entered fields
  useEffect(() => {
    if (!hasHydratedDraftRef.current) return;
    try {
      sessionStorage.setItem(
        TRUST_DONATION_DRAFT_KEY,
        JSON.stringify(formData)
      );
    } catch {
      // Ignore storage errors
    }
  }, [formData]);

  const displayAmount = isValidTrustAmount(formData.amount)
    ? Number(formData.amount.trim())
    : 0;

  const validateTextField = (
    field: Exclude<keyof TrustDonationFormData, "acknowledgedReceiptWait">,
    value: string
  ): string | undefined => {
    switch (field) {
      case "name":
        if (!isValidPersonName(value)) {
          return t(
            "Name must start with a letter and be at least 2 characters.",
            "ಹೆಸರು ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭವಾಗಬೇಕು ಮತ್ತು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
          );
        }
        return undefined;
      case "phone":
        if (!INDIAN_MOBILE_REGEX.test(sanitizeIndianMobile(value))) {
          return t(
            "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
            "6, 7, 8, ಅಥವಾ 9 ರಿಂದ ಪ್ರಾರಂಭವಾಗುವ ಮಾನ್ಯ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
          );
        }
        return undefined;
      case "email":
        return getDevoteeEmailError(value, t);
      case "amount": {
        if (!value.trim()) {
          return t(
            "Contribution amount is required.",
            "ದೇಣಿಗೆ ಮೊತ್ತವನ್ನು ನಮೂದಿಸುವುದು ಕಡ್ಡಾಯವಾಗಿದೆ."
          );
        }
        if (!isValidTrustAmount(value)) {
          return t(
            `Enter a whole rupee amount between ₹${MIN_TRUST_DONATION} and ₹${MAX_TRUST_DONATION.toLocaleString("en-IN")}.`,
            `₹${MIN_TRUST_DONATION} ರಿಂದ ₹${MAX_TRUST_DONATION.toLocaleString("en-IN")} ಒಳಗಿನ ಪೂರ್ಣ ರೂಪಾಯಿ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ.`
          );
        }
        return undefined;
      }
      case "street":
        if (!isValidStreet(value)) {
          return t(
            "Street / Village / Locality must be at least 3 characters and include a letter.",
            "ರಸ್ತೆ / ಗ್ರಾಮ / ಬಡಾವಣೆ ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು ಮತ್ತು ಅಕ್ಷರವನ್ನು ಒಳಗೊಂಡಿರಬೇಕು."
          );
        }
        return undefined;
      case "pincode":
        if (!INDIAN_PINCODE_REGEX.test(sanitizePincode(value))) {
          return t(
            "Enter a valid 6-digit Pincode (e.g., 574119).",
            "ಮಾನ್ಯ 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ (ಉದಾ: 574119)."
          );
        }
        return undefined;
      case "city":
        if (!isValidPlaceName(value)) {
          return t(
            "City / District must contain at least 2 letters.",
            "ನಗರ / ಜಿಲ್ಲೆ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
          );
        }
        return undefined;
      case "state":
        if (!isValidPlaceName(value)) {
          return t(
            "State must contain at least 2 letters.",
            "ರಾಜ್ಯ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು."
          );
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const validateAll = (): boolean => {
    const newErrors: TrustDonationErrors = {
      amount: validateTextField("amount", formData.amount),
      name: validateTextField("name", formData.name),
      phone: validateTextField("phone", formData.phone),
      email: validateTextField("email", formData.email),
      street: validateTextField("street", formData.street),
      pincode: validateTextField("pincode", formData.pincode),
      city: validateTextField("city", formData.city),
      state: validateTextField("state", formData.state),
      acknowledgedReceiptWait: formData.acknowledgedReceiptWait
        ? undefined
        : t(
            "Please check the box above to confirm your Email ID and receipt generation instructions.",
            "ಪಾವತಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಮೇಲಿನ ದೃಢೀಕರಣ ಪೆಟ್ಟಿಗೆಯನ್ನು ಗುರುತಿಸಿ."
          ),
    };

    const orderedFieldIds: Array<[keyof TrustDonationErrors, string]> = [
      ["amount", "trust-amount"],
      ["name", "trust-name"],
      ["phone", "trust-phone"],
      ["email", "trust-email"],
      ["street", "trust-street"],
      ["pincode", "trust-pincode"],
      ["city", "trust-city"],
      ["state", "trust-state"],
      ["acknowledgedReceiptWait", "trust-receipt-ack"],
    ];

    let firstInvalidId: string | null = null;
    for (const [key, elementId] of orderedFieldIds) {
      if (newErrors[key]) {
        firstInvalidId = elementId;
        break;
      }
    }

    Object.keys(newErrors).forEach((key) => {
      const k = key as keyof TrustDonationErrors;
      if (!newErrors[k]) delete newErrors[k];
    });

    setErrors(newErrors);
    if (firstInvalidId) {
      focusFirstInvalidElement(firstInvalidId);
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    if (gatewayError) setGatewayError(null);
    if (paymentFailedMessage) setPaymentFailedMessage(null);

    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        acknowledgedReceiptWait: checked,
      }));
      setErrors((prev) => ({
        ...prev,
        acknowledgedReceiptWait: checked
          ? undefined
          : prev.acknowledgedReceiptWait,
      }));
      return;
    }

    const fieldName = name as Exclude<
      keyof TrustDonationFormData,
      "acknowledgedReceiptWait"
    >;
    const normalizedValue =
      fieldName === "phone"
        ? sanitizeIndianMobile(value)
        : fieldName === "email"
          ? value.replace(/\s+/g, "").toLowerCase()
          : fieldName === "amount"
            ? value.replace(/\D/g, "")
            : value;

    setFormData((prev) => ({
      ...prev,
      [fieldName]: normalizedValue,
    }));

    const fieldError = validateTextField(fieldName, normalizedValue);
    setErrors((prev) => ({
      ...prev,
      [fieldName]: fieldError,
    }));
  };

  const handleAddressFieldChange = useCallback(
    (field: keyof StructuredAddressValues, value: string) => {
      if (gatewayError) setGatewayError(null);
      if (paymentFailedMessage) setPaymentFailedMessage(null);

      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      setErrors((prev) => ({
        ...prev,
        [field]: validateTextField(field, value),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gatewayError, paymentFailedMessage, language]
  );

  const handleAutoFillCityState = useCallback((city: string, state: string) => {
    setFormData((prev) => ({
      ...prev,
      city: city || prev.city,
      state: state || prev.state,
    }));
    setErrors((prev) => ({
      ...prev,
      city: city ? undefined : prev.city,
      state: state ? undefined : prev.state,
    }));
  }, []);

  const handleQuickAmountSelect = (chipAmount: number) => {
    if (gatewayError) setGatewayError(null);
    if (paymentFailedMessage) setPaymentFailedMessage(null);

    const amountStr = String(chipAmount);
    setFormData((prev) => ({
      ...prev,
      amount: amountStr,
    }));
    setErrors((prev) => ({
      ...prev,
      amount: undefined,
    }));
  };

  const openRazorpayGateway = async () => {
    setGatewayError(null);
    setPaymentFailedMessage(null);

    if (!validateAll()) {
      return;
    }

    setIsLoadingGateway(true);

    try {
      const requestedAmount = Math.round(Number(formData.amount));
      const cleanName = formData.name.trim();
      const cleanPhone = sanitizeIndianMobile(formData.phone);
      const cleanEmail = normalizeEmail(formData.email);
      const cleanStreet = formData.street.trim();
      const cleanPincode = sanitizePincode(formData.pincode);
      const cleanCity = formData.city.trim();
      const cleanState = formData.state.trim();
      const fullAddress = formatStructuredAddress({
        street: cleanStreet,
        pincode: cleanPincode,
        city: cleanCity,
        state: cleanState,
      });

      const [loaded, createOrderRes] = await Promise.all([
        loadRazorpayScript(),
        fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            flowType: "donation",
            amount: requestedAmount,
            donorName: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
            street: cleanStreet,
            pincode: cleanPincode,
            city: cleanCity,
            state: cleanState,
            address: fullAddress,
          }),
        }),
      ]);

      if (!loaded || !window.Razorpay) {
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
              "Unable to initialize donation payment order. Please try again.",
              "ದೇಣಿಗೆ ಪಾವತಿಯನ್ನು ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
            )
        );
        setIsLoadingGateway(false);
        return;
      }

      const finalAmount = orderPayload.totalAmount ?? requestedAmount;
      const finalPaise = orderPayload.amountInPaise ?? finalAmount * 100;

      const options: RazorpayOptions = {
        key: orderPayload.keyId,
        amount: finalPaise,
        currency: "INR",
        name: siteData.trustName,
        description: `${IS_TEST_MODE ? "DEMO / TEST " : ""}Donation: Education & General Trust Fund (₹${finalAmount})`,
        ...(orderPayload.orderId ? { order_id: orderPayload.orderId } : {}),
        image: `${window.location.origin}/trust-logo.png`,
        handler: async (response: RazorpaySuccessResponse) => {
          // 1. Immediately switch UI into full-card receipt generation state
          setIsGeneratingReceipt(true);

          let verifiedReceipt: ReceiptData | undefined;
          let rejectedError: string | undefined;

          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                flowType: "donation",
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                amount: finalAmount,
                donorName: cleanName,
                phone: cleanPhone,
                email: cleanEmail,
                address: fullAddress,
              }),
            });

            const verifyJson =
              (await verifyRes.json()) as VerifyRazorpayPaymentResponse;

            if (verifyRes.ok && verifyJson.ok && verifyJson.receipt) {
              verifiedReceipt = verifyJson.receipt;
            } else if (!verifyRes.ok && verifyRes.status >= 400 && verifyRes.status < 500) {
              rejectedError =
                verifyJson.error ||
                t(
                  "Payment signature verification failed. Please contact the temple office with your payment reference.",
                  "ಪಾವತಿ ದೃಢೀಕರಣ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಾವತಿ ಉಲ್ಲೇಖದೊಂದಿಗೆ ದೇವಸ್ಥಾನದ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ."
                );
            }
          } catch (err) {
            console.error("[EducationTrustDonationPage] Verify error:", err);
          }

          if (rejectedError || (!verifiedReceipt && orderPayload.mode === "order")) {
            setIsGeneratingReceipt(false);
            setPaymentFailedMessage(
              rejectedError ||
                t(
                  "Unable to verify payment signature with the server. Please contact the temple office with your payment ID.",
                  "ಸರ್ವರ್ ಮೂಲಕ ಪಾವತಿಯನ್ನು ದೃಢೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಾವತಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ದೇವಸ್ಥಾನದ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ."
                )
            );
            return;
          }

          if (!verifiedReceipt) {
            const now = new Date();
            verifiedReceipt = {
              type: "donation",
              receiptNo: `${IS_TEST_MODE ? "DEMO-TRUST" : "ULLUR-TRUST"}-${now.getTime().toString().slice(-6)}`,
              paymentId: response.razorpay_payment_id,
              paymentMode: IS_TEST_MODE
                ? "Online (Razorpay Test)"
                : "Online (Razorpay)",
              dateTime: formatDateTimeDDMMYYYY(now),
              donorName: cleanName,
              mobile: cleanPhone,
              email: cleanEmail,
              address: fullAddress,
              purpose: "Education & General Trust Fund",
              sevaDate: "N/A",
              amount: finalAmount,
              emailStatus: { devoteeSent: true, trustSent: true },
            };
          }

          // 2. Persist verified receipt payload, clear draft & fire email dispatch non-blocking
          sessionStorage.setItem(
            "latest_receipt",
            JSON.stringify(verifiedReceipt)
          );
          try {
            sessionStorage.removeItem(TRUST_DONATION_DRAFT_KEY);
          } catch {
            // Ignore storage errors
          }
          void sendReceiptEmails(verifiedReceipt);
          router.push("/donate/seva/receipt");
        },
        prefill: {
          name: cleanName,
          email: cleanEmail,
          contact: cleanPhone,
        },
        notes: {
          fund_type: "Education & General Trust Fund",
          amount_inr: String(finalAmount),
          donor_address: fullAddress,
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
            "Your test payment could not be completed. No amount was deducted.",
            "ಪರೀಕ್ಷಾ ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ. ಯಾವುದೇ ಹಣ ಕಡಿತಗೊಂಡಿಲ್ಲ."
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
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F5EED1] text-[#1C1C1C] pb-24">
      <PageHeader
        backHref="/#donate"
        backLabelEn="Back to Home"
        backLabelKn="ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ"
        eyebrowEn={siteData.trustName}
        eyebrowKn={siteData.trustNameKn}
        titleEn="Education & General Trust Fund"
        titleKn="ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸಾಮಾನ್ಯ ಟ್ರಸ್ಟ್ ನಿಧಿ"
        subtitleEn={`Support student scholarships, educational assistance, Annadana, and temple preservation initiatives at ${siteData.shortName}.`}
        subtitleKn={`${siteData.shortNameKn} ಕ್ಷೇತ್ರದ ವತಿಯಿಂದ ನೀಡಲಾಗುವ ವಿದ್ಯಾರ್ಥಿ ವೇತನ, ಶೈಕ್ಷಣಿಕ ನೆರವು, ನಿತ್ಯ ಅನ್ನದಾನ ಹಾಗೂ ದೇವಸ್ಥಾನದ ಅಭಿವೃದ್ಧಿ ಕಾರ್ಯಗಳಿಗೆ ದೇಣಿಗೆ ನೀಡಿ.`}
        actions={
          <>
            {IS_TEST_MODE && (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#F0AE3B] border border-[#F0AE3B]/60 leading-snug break-words">
                <Sparkles className="w-3.5 h-3.5 text-[#F0AE3B] shrink-0" />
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
              className="btn-temple-pill bg-[#F0AE3B] hover:bg-[#e09d28] text-[#1C1C1C] font-bold shadow-xs shrink-0"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{language === "en" ? "ಕನ್ನಡ" : "English"}</span>
            </button>
          </>
        }
      />

      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-7 min-w-0 space-y-5">
        {/* Top Impact Gallery Link Pill & Press Report Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <Link
            href="/gallery?category=education-trust&from=/donate/education-trust"
            className="btn-temple-secondary w-full sm:w-auto rounded-full text-xs sm:text-sm"
          >
            <Images className="w-4 h-4 shrink-0" />
            <span>
              {t(
                "See Past Scholarship & Trust Impact →",
                "ಹಿಂದಿನ ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಟ್ರಸ್ಟ್ ಸೇವಾ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ →"
              )}
            </span>
          </Link>

          <a
            href={DAIJIWORLD_PRESS_REPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 w-full sm:w-auto rounded-full bg-[#FFFDF8] hover:bg-blue-50 text-[#1D4ED8] hover:text-[#1E40AF] border-[1.5px] border-[#1D4ED8] font-semibold text-xs sm:text-sm underline underline-offset-2 transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none motion-reduce:transform-none cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
            <span>
              {t(
                "Featured in Daijiworld News: See Our Pooja & Scholarship Coverage ↗",
                "ದೈಜಿವರ್ಲ್ಡ್ ಸುದ್ದಿಯಲ್ಲಿ ಪ್ರಕಟ: ನಮ್ಮ ಪೂಜೆ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ವರದಿ ನೋಡಿ ↗"
              )}
            </span>
          </a>
        </div>

        {/* Donation Form Card (or Instant Full-Card Receipt Generation State) */}
        <Reveal variant="card-open" delay={0} amount="some">
          <div className="min-w-0 temple-card p-4 sm:p-6 md:p-8">
          {isGeneratingReceipt ? (
            <div
              role="status"
              aria-live="assertive"
              className="min-h-[300px] flex flex-col items-center justify-center text-center py-10 px-4 space-y-4"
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
                  "Please stay on this screen for a moment — opening your printable PDF receipt now.",
                  "ದಯವಿಟ್ಟು ಒಂದು ಕ್ಷಣ ಇದೇ ಪರದೆಯಲ್ಲಿರಿ — ನಿಮ್ಮ ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ರಸೀದಿಯನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ."
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Payment Failed Alert Banner with Try Again Button */}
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

              {/* Gateway / Configuration Error Alert */}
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
                    SECTION 1. SELECT CONTRIBUTION AMOUNT
                ============================================================ */}
                <section
                  aria-labelledby="trust-step-1-heading"
                  className="space-y-4 pb-6 border-b border-[#E5D3A3]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6A0D01] text-xs font-extrabold text-white shrink-0">
                      1
                    </span>
                    <h2
                      id="trust-step-1-heading"
                      className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#6A0D01]"
                    >
                      {t(
                        "1. SELECT CONTRIBUTION AMOUNT",
                        "1. ದೇಣಿಗೆ ಮೊತ್ತವನ್ನು ಆಯ್ಕೆಮಾಡಿ"
                      )}
                    </h2>
                  </div>

                  {/* Concise Vidyanidhi Education Aid Guide Note */}
                  <div className="rounded-xl bg-[#FAF7F2] border border-[#E5D3A3] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#5C3A21] leading-relaxed break-words">
                    {t(
                      "Vidyanidhi Education Aid Guide: Primary School: ₹3,000 • PUC: ₹7,000 • College: ₹10,000+",
                      "ವಿದ್ಯಾನಿಧಿ ಶೈಕ್ಷಣಿಕ ನೆರವಿನ ಮಾರ್ಗದರ್ಶಿ: ಪ್ರಾಥಮಿಕ ಶಾಲೆ: ₹3,000 • PUC: ₹7,000 • ಕಾಲೇಜು: ₹10,000+"
                    )}
                  </div>

                  {/* Quick-Select Amount Pills */}
                  <div className="flex flex-wrap gap-2">
                    {QUICK_AMOUNTS.map((chip) => {
                      const isSelected = Number(formData.amount) === chip;
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleQuickAmountSelect(chip)}
                          className={`inline-flex items-center justify-center min-h-[42px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] cursor-pointer ${
                            isSelected
                              ? "bg-[#6A0D01] text-white border-[#6A0D01] shadow-xs"
                              : "bg-[#FFFDF8] text-[#6A0D01] border-[#E5D3A3] hover:border-[#6A0D01] hover:bg-[#FFF6DC]"
                          }`}
                        >
                          ₹{chip.toLocaleString("en-IN")}
                        </button>
                      );
                    })}
                    {VIDYANIDHI_PRESETS.map((preset) => {
                      const isSelected =
                        Number(formData.amount) === preset.amount;
                      return (
                        <button
                          key={preset.amount}
                          type="button"
                          onClick={() => handleQuickAmountSelect(preset.amount)}
                          className={`inline-flex items-center justify-center min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] cursor-pointer ${
                            isSelected
                              ? "bg-[#6A0D01] text-white border-[#6A0D01] shadow-xs"
                              : "bg-[#FFFDF8] text-[#6A0D01] border-[#E5D3A3] hover:border-[#6A0D01] hover:bg-[#FFF6DC]"
                          }`}
                        >
                          {t(preset.label, preset.labelKn)}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Contribution Input */}
                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="trust-amount"
                      className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                    >
                      {t("Contribution Amount (₹)", "ದೇಣಿಗೆ ಮೊತ್ತ (₹)")}{" "}
                      <span className="text-red-600">*</span>{" "}
                      <span className="text-xs font-semibold text-[#9A7214]">
                        {t("(Minimum ₹101)", "(ಕನಿಷ್ಠ ₹101)")}
                      </span>
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="trust-amount"
                        name="amount"
                        type="number"
                        min={MIN_TRUST_DONATION}
                        max={MAX_TRUST_DONATION}
                        step={1}
                        required
                        value={formData.amount}
                        onChange={handleChange}
                        placeholder={t(
                          "Enter custom amount (Minimum ₹101)",
                          "ನಿಮ್ಮ ಇಚ್ಛೆಯ ಮೊತ್ತ ನಮೂದಿಸಿ (ಕನಿಷ್ಠ ₹101)"
                        )}
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-base font-extrabold text-[#1C1C1C] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.amount
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#E5D3A3] focus:border-[#6A0D01] focus:ring-[#6A0D01]/25"
                        }`}
                      />
                    </div>
                    {errors.amount && (
                      <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.amount}</span>
                      </p>
                    )}
                  </div>
                </section>

                {/* ============================================================
                    SECTION 2. DONOR & RECEIPT CONTACT DETAILS
                ============================================================ */}
                <section
                  aria-labelledby="trust-step-2-heading"
                  className="space-y-4 pb-6 border-b border-[#E5D3A3]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6A0D01] text-xs font-extrabold text-white shrink-0">
                      2
                    </span>
                    <h2
                      id="trust-step-2-heading"
                      className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#6A0D01]"
                    >
                      {t(
                        "2. DONOR & RECEIPT CONTACT DETAILS",
                        "2. ದಾನಿಗಳ ಮತ್ತು ರಸೀದಿ ಸಂಪರ್ಕ ವಿವರಗಳು"
                      )}
                    </h2>
                  </div>

                  {/* Row 1: Full Name * + 10-Digit Mobile Number * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="trust-name"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("Full Name", "ದಾನಿಗಳ ಪೂರ್ಣ ಹೆಸರು")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="trust-name"
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={t(
                            "Enter donor full name",
                            "ದಾನಿಗಳ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ"
                          )}
                          className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#1C1C1C] border focus:outline-none focus:ring-2 transition-colors ${
                            errors.name
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#E5D3A3] focus:border-[#6A0D01] focus:ring-[#6A0D01]/25"
                          }`}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <label
                        htmlFor="trust-phone"
                        className="block text-sm font-bold text-[#4A1C1C] leading-snug"
                      >
                        {t("10-Digit Mobile Number", "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#9A7214] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="trust-phone"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={14}
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder={t("e.g. 9876543210", "ಉದಾ: 9876543210")}
                          className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#1C1C1C] border focus:outline-none focus:ring-2 transition-colors ${
                            errors.phone
                              ? "border-red-500 focus:ring-red-500"
                              : "border-[#E5D3A3] focus:border-[#6A0D01] focus:ring-[#6A0D01]/25"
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
                      htmlFor="trust-email"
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
                        id="trust-email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={() => {
                          const normalized = normalizeEmail(formData.email);
                          setFormData((prev) => ({
                            ...prev,
                            email: normalized,
                          }));
                          setErrors((prev) => ({
                            ...prev,
                            email: validateTextField("email", normalized),
                          }));
                        }}
                        placeholder="e.g., name@gmail.com"
                        className={`w-full max-w-full min-h-[46px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm sm:text-base text-[#1C1C1C] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.email
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#E5D3A3] focus:border-[#6A0D01] focus:ring-[#6A0D01]/25"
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

                  {/* Row 3: 4-Column Desktop Address Row + 6-Digit Pincode Autofill */}
                  <StructuredAddressFields
                    idPrefix="trust"
                    values={{
                      street: formData.street,
                      pincode: formData.pincode,
                      city: formData.city,
                      state: formData.state,
                    }}
                    errors={{
                      street: errors.street,
                      pincode: errors.pincode,
                      city: errors.city,
                      state: errors.state,
                    }}
                    onFieldChange={handleAddressFieldChange}
                    onAutoFillCityState={handleAutoFillCityState}
                  />
                </section>

                {/* ============================================================
                    MANDATORY WARM-GOLD ACKNOWLEDGMENT BANNER & TOTAL CTA FOOTER
                ============================================================ */}
                <div className="space-y-4 pt-1">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="trust-receipt-ack"
                      className={`rounded-xl bg-[#B47D08] text-white p-4 flex items-start gap-3 cursor-pointer shadow-xs transition-colors ${
                        errors.acknowledgedReceiptWait
                          ? "ring-3 ring-red-500"
                          : "hover:bg-[#9E6D07]"
                      }`}
                    >
                      <input
                        id="trust-receipt-ack"
                        name="acknowledgedReceiptWait"
                        type="checkbox"
                        required
                        checked={formData.acknowledgedReceiptWait}
                        onChange={handleChange}
                        className="mt-0.5 h-[20px] w-[20px] shrink-0 rounded border-white accent-[#6A0D01] cursor-pointer"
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

                  {/* Bottom 2-Line Total Summary & Proceed to Donate CTA */}
                  <div className="pt-3 border-t border-[#E5D3A3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-medium text-[#5C3A21] leading-snug">
                        {t(
                          "Education & General Trust Fund • Instant Digital Receipt",
                          "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸಾಮಾನ್ಯ ಟ್ರಸ್ಟ್ ನಿಧಿ • ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ರಸೀದಿ"
                        )}
                      </p>
                      <p className="text-xl font-bold text-[#6A0D01] leading-snug">
                        {t("Total:", "ಒಟ್ಟು ಮೊತ್ತ:")} ₹
                        {displayAmount > 0
                          ? displayAmount.toLocaleString("en-IN")
                          : "0"}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingGateway}
                      className="btn-temple-primary btn-gold-shimmer w-full sm:w-auto text-sm sm:text-base disabled:opacity-60 leading-snug"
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
                          <CreditCard className="w-4 h-4 text-[#1C1C1C] shrink-0" />
                          <span>
                            {t(
                              `Proceed to Donate ₹${displayAmount > 0 ? displayAmount.toLocaleString("en-IN") : "0"}`,
                              `ದೇಣಿಗೆ ಪಾವತಿಸಲು ಮುಂದುವರಿಯಿರಿ ₹${displayAmount > 0 ? displayAmount.toLocaleString("en-IN") : "0"}`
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
        </Reveal>
      </div>
    </div>
  );
}
