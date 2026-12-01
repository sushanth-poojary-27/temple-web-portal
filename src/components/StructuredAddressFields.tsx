"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  INDIAN_PINCODE_REGEX,
  sanitizePincode,
} from "@/utils/formValidation";

export interface StructuredAddressValues {
  street: string;
  pincode: string;
  city: string;
  state: string;
}

export interface StructuredAddressErrors {
  street?: string;
  pincode?: string;
  city?: string;
  state?: string;
}

export const PINCODE_REGEX = INDIAN_PINCODE_REGEX;

export function formatStructuredAddress(
  values: StructuredAddressValues
): string {
  const street = values.street.trim();
  const city = values.city.trim();
  const state = values.state.trim();
  const pincode = values.pincode.trim();
  return `${street}, ${city}, ${state} - ${pincode}`;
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

interface StructuredAddressFieldsProps {
  idPrefix: string;
  values: StructuredAddressValues;
  errors: StructuredAddressErrors;
  onFieldChange: (field: keyof StructuredAddressValues, value: string) => void;
  onAutoFillCityState: (city: string, state: string) => void;
}

export default function StructuredAddressFields({
  idPrefix,
  values,
  errors,
  onFieldChange,
  onAutoFillCityState,
}: StructuredAddressFieldsProps) {
  const { t } = useLanguage();
  const [lookupStatus, setLookupStatus] = useState<
    "idle" | "loading" | "resolved" | "manual"
  >("idle");
  const lastLookedUpRef = useRef<string>("");
  const onAutoFillRef = useRef(onAutoFillCityState);

  useEffect(() => {
    onAutoFillRef.current = onAutoFillCityState;
  }, [onAutoFillCityState]);

  useEffect(() => {
    const cleanPin = values.pincode.trim();
    if (!PINCODE_REGEX.test(cleanPin)) {
      lastLookedUpRef.current = "";
      return;
    }

    if (lastLookedUpRef.current === cleanPin) {
      return;
    }

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLookupStatus("loading");
      try {
        const res = await fetch(
          `https://api.postalpincode.in/pincode/${cleanPin}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setLookupStatus("manual");
          return;
        }
        const json = (await res.json()) as PostalPincodeApiEntry[];
        const first = Array.isArray(json) ? json[0] : undefined;
        const office =
          first?.Status === "Success" &&
          Array.isArray(first.PostOffice) &&
          first.PostOffice.length > 0
            ? first.PostOffice[0]
            : null;

        lastLookedUpRef.current = cleanPin;

        if (office && (office.District || office.State)) {
          const resolvedCity = (
            office.District ||
            office.Block ||
            office.Name ||
            ""
          ).trim();
          const resolvedState = (office.State || "").trim();
          onAutoFillRef.current(resolvedCity, resolvedState);
          setLookupStatus("resolved");
        } else {
          setLookupStatus("manual");
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setLookupStatus("manual");
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [values.pincode]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const field = name as keyof StructuredAddressValues;
    if (field === "pincode") {
      const digitsOnly = sanitizePincode(value);
      if (!INDIAN_PINCODE_REGEX.test(digitsOnly)) {
        lastLookedUpRef.current = "";
        setLookupStatus("idle");
      } else if (digitsOnly !== lastLookedUpRef.current) {
        setLookupStatus("loading");
      }
      onFieldChange("pincode", digitsOnly);
      return;
    }
    onFieldChange(field, value);
  };

  return (
    <div className="space-y-4 rounded-xl bg-[#FDF8EE]/70 p-4 sm:p-5 border border-[#C59B27]/50">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7A1C1C]">
        <MapPin className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
        <span>{t("Address Details", "ವಿಳಾಸದ ವಿವರಗಳು")}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        {/* 1. Street / Village / Locality */}
        <div className="sm:col-span-8 min-w-0 space-y-1.5">
          <label
            htmlFor={`${idPrefix}-street`}
            className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
          >
            {t("Street / Village / Locality", "ರಸ್ತೆ / ಗ್ರಾಮ / ಬಡಾವಣೆ")}{" "}
            <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-street`}
            name="street"
            type="text"
            required
            value={values.street}
            onChange={handleInputChange}
            placeholder={t(
              "e.g. House No., Post Kemundel, Ulluru Village",
              "ಉದಾ: ಮನೆ ಸಂಖ್ಯೆ, ಪೋಸ್ಟ್ ಕೆಮುಂಡೇಲ್, ಉಳ್ಳೂರು ಗ್ರಾಮ"
            )}
            className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FFFDF8] px-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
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

        {/* 2. 6-Digit Pincode */}
        <div className="sm:col-span-4 min-w-0 space-y-1.5">
          <label
            htmlFor={`${idPrefix}-pincode`}
            className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
          >
            {t("6-Digit Pincode", "6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್")}{" "}
            <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <input
              id={`${idPrefix}-pincode`}
              name="pincode"
              type="tel"
              inputMode="numeric"
              maxLength={6}
              required
              value={values.pincode}
              onChange={handleInputChange}
              placeholder={t("e.g. 574119", "ಉದಾ: 574119")}
              className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FFFDF8] pl-4 pr-9 py-3 text-sm sm:text-base font-semibold text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
                errors.pincode
                  ? "border-red-500 focus:ring-red-500"
                  : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
              }`}
            />
            {lookupStatus === "loading" && (
              <Loader2
                aria-hidden="true"
                className="w-4 h-4 text-[#7A1C1C] animate-spin absolute right-3 top-1/2 -translate-y-1/2"
              />
            )}
            {lookupStatus === "resolved" && !errors.pincode && (
              <CheckCircle2
                aria-hidden="true"
                className="w-4 h-4 text-emerald-600 absolute right-3 top-1/2 -translate-y-1/2"
              />
            )}
          </div>
          {errors.pincode ? (
            <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.pincode}</span>
            </p>
          ) : lookupStatus === "resolved" ? (
            <p className="text-[11px] font-semibold text-emerald-700">
              {t("City & State auto-filled", "ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯ ಸ್ವಯಂ ಭರ್ತಿಯಾಗಿದೆ")}
            </p>
          ) : lookupStatus === "manual" ? (
            <p className="text-[11px] font-medium text-[#7A5420]">
              {t(
                "Please verify or enter City & State below",
                "ದಯವಿಟ್ಟು ಕೆಳಗೆ ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯವನ್ನು ನಮೂದಿಸಿ"
              )}
            </p>
          ) : null}
        </div>
      </div>

      {/* 3. City / District & State in a 2-column row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor={`${idPrefix}-city`}
            className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
          >
            {t("City / District", "ನಗರ / ಜಿಲ್ಲೆ")}{" "}
            <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-city`}
            name="city"
            type="text"
            required
            value={values.city}
            onChange={handleInputChange}
            placeholder={t("e.g. Udupi", "ಉದಾ: ಉಡುಪಿ")}
            className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FFFDF8] px-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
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

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor={`${idPrefix}-state`}
            className="block text-sm font-bold text-[#4A1C1C] leading-snug break-words"
          >
            {t("State", "ರಾಜ್ಯ")} <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-state`}
            name="state"
            type="text"
            required
            value={values.state}
            onChange={handleInputChange}
            placeholder={t("e.g. Karnataka", "ಉದಾ: ಕರ್ನಾಟಕ")}
            className={`w-full max-w-full min-h-[48px] rounded-xl bg-[#FFFDF8] px-4 py-3 text-sm sm:text-base text-[#2B1810] border focus:outline-none focus:ring-2 transition-colors ${
              errors.state
                ? "border-red-500 focus:ring-red-500"
                : "border-[#C59B27]/70 focus:border-[#7A1C1C] focus:ring-[#7A1C1C]/30"
            }`}
          />
          {errors.state && (
            <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.state}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
