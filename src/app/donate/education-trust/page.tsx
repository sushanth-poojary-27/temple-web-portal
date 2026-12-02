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
  BookOpen,
  CreditCard,
  Images,
  IndianRupee,
  Languages,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { siteData } from "@/data/siteData";
import StructuredAddressFields, {
  formatStructuredAddress,
  type StructuredAddressValues,
} from "@/components/StructuredAddressFields";
import { useLanguage } from "@/context/LanguageContext";
import type {
  RazorpayFailureResponse,
  RazorpayOptions,
  RazorpaySuccessResponse,
} from "@/types/razorpay";
import { IS_TEST_MODE, type ReceiptData } from "@/utils/generateReceipt";
import { formatDateTimeDDMMYYYY } from "@/utils/dateFormat";
import {
  focusFirstInvalidElement,
  GMAIL_REGEX,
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
        if (!GMAIL_REGEX.test(normalizeEmail(value))) {
          return t(
            "Please enter a valid @gmail.com address (e.g., name@gmail.com) so your receipt delivers properly.",
            "ನಿಮ್ಮ ರಸೀದಿ ಸರಿಯಾಗಿ ತಲುಪಲು ಮಾನ್ಯ @gmail.com ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com)."
          );
        }
        return undefined;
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
      const loaded = await loadRazorpayScript();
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

      const razorpayKey =
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID ||
        "";

      if (!razorpayKey) {
        setGatewayError(
          t(
            "Razorpay Test Key ID (NEXT_PUBLIC_RAZORPAY_KEY_ID) is not configured in .env.local.",
            "ರೇಜರ್‌ಪೇ ಪರೀಕ್ಷಾ ಕೀ (NEXT_PUBLIC_RAZORPAY_KEY_ID) ಹೊಂದಿಸಲಾಗಿಲ್ಲ."
          )
        );
        setIsLoadingGateway(false);
        return;
      }

      const finalAmount = Math.round(Number(formData.amount));
      const cleanName = formData.name.trim();
      const cleanPhone = sanitizeIndianMobile(formData.phone);
      const cleanEmail = normalizeEmail(formData.email);
      const fullAddress = formatStructuredAddress({
        street: formData.street,
        pincode: sanitizePincode(formData.pincode),
        city: formData.city,
        state: formData.state,
      });

      const options: RazorpayOptions = {
        key: razorpayKey,
        amount: finalAmount * 100, // Amount in paise
        currency: "INR",
        name: siteData.trustName,
        description: `DEMO / TEST Donation: Education & General Trust Fund (₹${finalAmount})`,
        image: `${window.location.origin}/trust-logo.png`,
        handler: (response: RazorpaySuccessResponse) => {
          // 1. Immediately switch UI into full-card receipt generation state
          setIsGeneratingReceipt(true);

          const now = new Date();
          const receiptData: ReceiptData = {
            type: "donation",
            receiptNo: `DEMO-TRUST-${now.getTime().toString().slice(-6)}`,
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
          };

          // 2. Persist receipt payload immediately, clear draft & fire email dispatch non-blocking
          sessionStorage.setItem(
            "latest_receipt",
            JSON.stringify({
              ...receiptData,
              emailStatus: { devoteeSent: true, trustSent: true },
            })
          );
          try {
            sessionStorage.removeItem(TRUST_DONATION_DRAFT_KEY);
          } catch {
            // Ignore storage errors
          }
          void sendReceiptEmails(receiptData);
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
          mode: "DEMO / TEST, not a valid receipt",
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
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAF7F2] text-[#2B1810] pt-5 sm:pt-8 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto min-w-0 space-y-5">
        {/* Top Bar: Back to Home Link, Test Mode Pill & Consistent Header Language Switcher */}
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

        {/* Compact Sacred Maroon & Gold Page Header */}
        <div className="rounded-2xl bg-[#7A1C1C] text-[#FFFDF7] py-5 px-6 border-2 border-[#C59B27] shadow-md space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F4D078] leading-relaxed max-w-full">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="min-w-0 break-words">
              {t(siteData.trustName, siteData.trustNameKn)}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFDF7] leading-snug break-words">
            {t(
              "Education & General Trust Fund",
              "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸಾಮಾನ್ಯ ಟ್ರಸ್ಟ್ ನಿಧಿ"
            )}
          </h1>
          <p className="text-xs sm:text-sm text-[#FAF7F2]/90 leading-relaxed break-words">
            {t(
              `Support student scholarships, educational assistance, Annadana, and temple preservation initiatives at ${siteData.shortName}.`,
              `${siteData.shortNameKn} ಕ್ಷೇತ್ರದ ವತಿಯಿಂದ ನೀಡಲಾಗುವ ವಿದ್ಯಾರ್ಥಿ ವೇತನ, ಶೈಕ್ಷಣಿಕ ನೆರವು, ನಿತ್ಯ ಅನ್ನದಾನ ಹಾಗೂ ದೇವಸ್ಥಾನದ ಅಭಿವೃದ್ಧಿ ಕಾರ್ಯಗಳಿಗೆ ದೇಣಿಗೆ ನೀಡಿ.`
            )}
          </p>
        </div>

        {/* Top Impact Gallery Link Pill */}
        <div className="flex justify-center sm:justify-start">
          <Link
            href="/gallery?category=education-trust&from=education-trust"
            className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#FDF8EE] hover:bg-[#7A1C1C] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#7A1C1C] hover:text-[#FFFDF7] border-2 border-[#C59B27] hover:border-[#7A1C1C] shadow-xs transition-colors"
          >
            <Images className="w-4 h-4 text-[#9A7214] group-hover:text-[#F4D078] shrink-0 transition-colors" />
            <span>
              {t(
                "See Past Scholarship & Trust Impact →",
                "ಹಿಂದಿನ ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಟ್ರಸ್ಟ್ ಸೇವಾ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ →"
              )}
            </span>
          </Link>
        </div>

        {/* Donation Form Card (or Instant Full-Card Receipt Generation State) */}
        <div className="min-w-0 rounded-2xl bg-[#FFFDF8] p-5 sm:p-7 md:p-8 border-2 border-[#C59B27]/60 shadow-md">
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

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Vidyanidhi Education Aid Guidance Note */}
                <div className="rounded-xl bg-[#F7F0E2] border border-[#C59B27]/75 px-4 py-3 text-xs sm:text-sm font-semibold text-[#4A1C1C] leading-relaxed break-words">
                  {t(
                    "Vidyanidhi Education Aid Guide: Primary School Student — ₹3,000 | Higher Secondary (PUC) — ₹7,000 | College Student — ₹10,000 & above (or enter any custom contribution below).",
                    "ವಿದ್ಯಾನಿಧಿ ಶೈಕ್ಷಣಿಕ ನೆರವಿನ ಮಾರ್ಗದರ್ಶಿ: ಪ್ರಾಥಮಿಕ ಶಾಲಾ ವಿದ್ಯಾರ್ಥಿ — ₹3,000 | ಪದವಿಪೂರ್ವ (PUC) — ₹7,000 | ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿ — ₹10,000 ಮತ್ತು ಮೇಲ್ಪಟ್ಟು (ಅಥವಾ ಕೆಳಗೆ ನಿಮ್ಮ ಇಚ್ಛೆಯ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ)."
                  )}
                </div>

                {/* Contribution Amount (₹) with Senior-Friendly Preset Buttons */}
                <div className="space-y-3 rounded-xl bg-[#FDF8EE] p-4 border border-[#C59B27]/55">
                  <label
                    htmlFor="trust-amount"
                    className="block text-sm font-extrabold text-[#7A1C1C]"
                  >
                    {t("Contribution Amount (₹)", "ದೇಣಿಗೆ ಮೊತ್ತ (₹)")}{" "}
                    <span className="text-red-600">*</span>{" "}
                    <span className="text-xs font-semibold text-[#9A7214]">
                      {t("(Minimum ₹101)", "(ಕನಿಷ್ಠ ₹101)")}
                    </span>
                  </label>

                  {/* Quick-Select Amount Chips & Vidyanidhi Presets */}
                  <div className="flex flex-wrap gap-2">
                    {QUICK_AMOUNTS.map((chip) => {
                      const isSelected = Number(formData.amount) === chip;
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleQuickAmountSelect(chip)}
                          className={`inline-flex items-center justify-center min-h-[44px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border-2 transition duration-200 active:scale-[0.99] cursor-pointer ${
                            isSelected
                              ? "bg-[#7A1C1C] text-[#FFFDF7] border-[#7A1C1C] shadow-xs"
                              : "bg-[#FFFDF8] text-[#7A1C1C] border-[#C59B27]/70 hover:border-[#7A1C1C] hover:bg-[#F7F0E2]"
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
                          className={`inline-flex items-center justify-center min-h-[44px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border-2 transition duration-200 active:scale-[0.99] cursor-pointer ${
                            isSelected
                              ? "bg-[#7A1C1C] text-[#FFFDF7] border-[#7A1C1C] shadow-xs"
                              : "bg-[#FFFDF8] text-[#7A1C1C] border-[#C59B27]/70 hover:border-[#7A1C1C] hover:bg-[#F7F0E2]"
                          }`}
                        >
                          {t(preset.label, preset.labelKn)}
                        </button>
                      );
                    })}
                  </div>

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
                      className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FFFDF8] pl-10 pr-4 py-3 text-base font-extrabold text-[#2B1810] border-2 focus:outline-none focus:ring-2 transition-colors ${
                        errors.amount
                          ? "border-red-500 focus:ring-red-500"
                          : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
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

                {/* Donor Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="trust-name"
                      className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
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
                        className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                          errors.name
                            ? "border-red-500 focus:ring-red-500"
                            : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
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

                  {/* 10-Digit Indian Mobile Number */}
                  <div className="min-w-0 space-y-1.5">
                    <label
                      htmlFor="trust-phone"
                      className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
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
                        className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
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

                {/* Email ID */}
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="trust-email"
                    className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
                  >
                    {t("Email ID", "ಇಮೇಲ್ ವಿಳಾಸ")}{" "}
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
                        setFormData((prev) => ({ ...prev, email: normalized }));
                        setErrors((prev) => ({
                          ...prev,
                          email: validateTextField("email", normalized),
                        }));
                      }}
                      placeholder="name@gmail.com"
                      className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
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

                {/* Structured Address Fields + 6-Digit Pincode Autofill */}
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

                {/* Registered Trust & Instant Digital Receipt Badge */}
                <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 border border-[#C59B27]/45 text-xs font-semibold text-[#4A2511] leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-[#9A7214] shrink-0" />
                  <span>
                    {t(
                      "Registered Public Charitable Trust • Instant Digital Receipt",
                      "ನೋಂದಾಯಿತ ಸಾರ್ವಜನಿಕ ಧಾರ್ಮಿಕ ಟ್ರಸ್ಟ್ • ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ರಸೀದಿ"
                    )}
                  </span>
                </div>

                {/* Mandatory Receipt-Wait Acknowledgment Checkbox */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trust-receipt-ack"
                    className={`flex items-start gap-3 rounded-xl bg-[#FDF8EE] p-3.5 sm:p-4 border-2 cursor-pointer transition-colors ${
                      errors.acknowledgedReceiptWait
                        ? "border-red-500 bg-red-50/40"
                        : "border-[#C59B27]/80 hover:border-[#7A1C1C]"
                    }`}
                  >
                    <input
                      id="trust-receipt-ack"
                      name="acknowledgedReceiptWait"
                      type="checkbox"
                      required
                      checked={formData.acknowledgedReceiptWait}
                      onChange={handleChange}
                      className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#7A1C1C] accent-[#7A1C1C] cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-[#2B1810] leading-relaxed">
                      {t(
                        "I have entered my correct Email ID and understand that after completing payment, I must wait a few seconds on this screen for my official receipt to generate (also sent to my email).",
                        "ನಾನು ನನ್ನ ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿದ್ದೇನೆ ಮತ್ತು ಪಾವತಿ ಪೂರ್ಣಗೊಂಡ ನಂತರ ನನ್ನ ಅಧಿಕೃತ ರಸೀದಿ ಸಿದ್ಧವಾಗಲು (ಮತ್ತು ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಲು) ಈ ಪರದೆಯ ಮೇಲೆ ಕೆಲವು ಕ್ಷಣ ಕಾಯಬೇಕೆಂದು ತಿಳಿದಿದ್ದೇನೆ."
                      )}{" "}
                      <span className="text-red-600 font-bold">*</span>
                    </span>
                  </label>
                  {errors.acknowledgedReceiptWait && (
                    <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.acknowledgedReceiptWait}</span>
                    </p>
                  )}
                </div>

                {/* Submit Button showing entered rupee amount (Donate ₹501 by default) */}
                <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#C59B27]/35">
                  <div className="text-xs sm:text-sm text-[#4A2511] leading-relaxed">
                    {t("Fund:", "ನಿಧಿ:")}{" "}
                    <strong className="text-[#7A1C1C]">
                      {t(
                        "Education & General Trust Fund",
                        "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸಾಮಾನ್ಯ ಟ್ರಸ್ಟ್ ನಿಧಿ"
                      )}
                    </strong>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoadingGateway}
                    className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1C1C] hover:bg-[#5E1414] px-8 py-3.5 text-sm sm:text-base font-bold text-[#FFFDF7] border-2 border-[#C59B27]/85 shadow-md active:scale-[0.99] disabled:opacity-60 transition duration-200 cursor-pointer leading-snug"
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
                        <CreditCard className="w-4 h-4 text-[#F4D078]" />
                        <span>
                          {t(
                            `Donate ₹${displayAmount > 0 ? displayAmount.toLocaleString("en-IN") : "0"}`,
                            `ದೇಣಿಗೆ ನೀಡಿ ₹${displayAmount > 0 ? displayAmount.toLocaleString("en-IN") : "0"}`
                          )}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
