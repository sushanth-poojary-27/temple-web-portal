import {
  formatAmountInWords,
  getCleanSevaName,
  getReceiptFileName,
  resolveReceiptType,
  type ReceiptData,
  type SankalpaMember,
} from "./generateReceipt";
import { GOOGLE_REVIEW_URL } from "@/data/siteData";
import { formatDateDDMMYYYY } from "./dateFormat";

export const TRUST_OFFICIAL_EMAIL = "shridurgaparameshwariullur@gmail.com";

export interface ReceiptEmailContent {
  fileName: string;
  replyTo: string;
  trustEmail: string;
  senderDisplayName: string;
  devoteeSubject: string;
  devoteeText: string;
  devoteeHtml: string;
  trustSubject: string;
  trustText: string;
  trustHtml: string;
}

function escapeHtml(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderLine(value: string): string {
  return String(value ?? "")
    .replace(/[\r\n\t\0]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function renderSankalpaTableHtml(members: SankalpaMember[]): string {
  if (members.length === 0) return "";

  const rows = members
    .map((member, idx) => {
      return [
        "    <tr>",
        `      <td style="border: 1px solid #C59B27; padding: 6px 8px; text-align: center;">${idx + 1}</td>`,
        `      <td style="border: 1px solid #C59B27; padding: 6px 8px; font-weight: 600;">${escapeHtml(member.name || "-")}</td>`,
        `      <td style="border: 1px solid #C59B27; padding: 6px 8px;">${escapeHtml(member.rashi || "-")}</td>`,
        `      <td style="border: 1px solid #C59B27; padding: 6px 8px;">${escapeHtml(member.nakshatra || "-")}</td>`,
        "    </tr>",
      ].join("\n");
    })
    .join("\n");

  return [
    `<table style="width: 100%; max-width: 640px; border-collapse: collapse; margin: 0 0 14px 0; font-size: 13px; color: #2B1810; background: #FFFDF8;">`,
    `  <thead>`,
    `    <tr style="background: #F6EEDC; color: #7A1C1C;">`,
    `      <th style="border: 1px solid #C59B27; padding: 6px 8px; text-align: center; width: 40px;">#</th>`,
    `      <th style="border: 1px solid #C59B27; padding: 6px 8px; text-align: left;">Devotee Name</th>`,
    `      <th style="border: 1px solid #C59B27; padding: 6px 8px; text-align: left;">Rashi</th>`,
    `      <th style="border: 1px solid #C59B27; padding: 6px 8px; text-align: left;">Nakshatra</th>`,
    `    </tr>`,
    `  </thead>`,
    `  <tbody>`,
    rows,
    `  </tbody>`,
    `</table>`,
  ].join("\n");
}

type LetterSection =
  | { kind: "paragraph"; lines: string[] }
  | { kind: "sankalpa_table"; members: SankalpaMember[] }
  | { kind: "review_cta" };

function renderReviewCtaHtml(): string {
  const safeUrl = escapeHtml(GOOGLE_REVIEW_URL);
  return [
    `<div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 16px 18px; margin: 16px 0; max-width: 640px;">`,
    `  <p style="margin: 0 0 8px 0; font-size: 15px; font-weight: 700; color: #78350f;">Share Your Experience With Fellow Devotees</p>`,
    `  <p style="margin: 0 0 12px 0; font-size: 13px; line-height: 1.55; color: #451a03;">Thank you for your contribution to Shree Durgaparameshwari Sannidhana (Regd.), Ullur. If you have a moment, please share your feedback on Google to help others find the temple.</p>`,
    `  <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #92400e; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 10px 18px; border-radius: 6px;">Leave a Google Review</a>`,
    `</div>`,
  ].join("\n");
}

function renderLetterText(sections: LetterSection[]): string {
  return sections
    .map((sec) => {
      if (sec.kind === "paragraph") {
        return sec.lines.join("\n");
      }
      if (sec.kind === "review_cta") {
        return [
          "Share Your Experience With Fellow Devotees",
          "Thank you for your contribution to Shree Durgaparameshwari Sannidhana (Regd.), Ullur. If you have a moment, please share your feedback on Google to help others find the temple.",
          `Leave a Google Review: ${GOOGLE_REVIEW_URL}`,
        ].join("\n");
      }
      const lines = sec.members.map((m, idx) => {
        const extras = [
          m.rashi ? `Rashi: ${m.rashi}` : "",
          m.nakshatra ? `Nakshatra: ${m.nakshatra}` : "",
        ]
          .filter(Boolean)
          .join(", ");
        return `${idx + 1}. ${m.name}${extras ? ` (${extras})` : ""}`;
      });
      return ["Sankalpa Devotees:", ...lines].join("\n");
    })
    .join("\n\n");
}

function renderLetterHtml(sections: LetterSection[]): string {
  const rendered = sections
    .map((sec, index) => {
      const isLast = index === sections.length - 1;
      if (sec.kind === "sankalpa_table") {
        return renderSankalpaTableHtml(sec.members);
      }
      if (sec.kind === "review_cta") {
        return renderReviewCtaHtml();
      }
      const marginStyle = isLast ? "margin: 0;" : "margin: 0 0 14px 0;";
      const body = sec.lines.map((line) => escapeHtml(line)).join("<br />");
      return `  <p style="${marginStyle}">${body}</p>`;
    })
    .join("\n");

  return [
    `<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #222222;">`,
    rendered,
    `</div>`,
  ].join("\n");
}

export function buildReceiptEmailContent(
  data: ReceiptData
): ReceiptEmailContent {
  const type = resolveReceiptType(data);
  const isSeva = type === "seva";
  const sevaName = getCleanSevaName(data);
  const formattedAmount = Number(data.amount).toLocaleString("en-IN");
  const amountInWords = formatAmountInWords(data.amount);
  const fileName = getReceiptFileName(data);
  const scheduledDate = data.sevaDate
    ? formatDateDDMMYYYY(data.sevaDate)
    : "N/A";
  const purposeDisplay = data.purpose || "Education & General Trust Fund";

  const sankalpaMembers: SankalpaMember[] =
    isSeva && Array.isArray(data.members) && data.members.length > 0
      ? data.members
      : isSeva
        ? [
            {
              name: data.donorName,
              rashi: data.rashi,
              nakshatra: data.nakshatra,
            },
          ]
        : [];

  const memberCount =
    data.memberCount || (sankalpaMembers.length > 0 ? sankalpaMembers.length : 1);
  const unitPrice =
    data.unitPrice ||
    (memberCount > 0
      ? Math.round(Number(data.amount) / memberCount)
      : Number(data.amount));
  const formattedUnitPrice = Number(unitPrice).toLocaleString("en-IN");

  const senderDisplayName = isSeva
    ? "Shree Durgaparameshwari Sannidhana, Ullur"
    : "Shree Durga Parameshwari Sannidhana Trust";

  const devoteeSubject = sanitizeHeaderLine(
    isSeva
      ? `Seva Booking Confirmation & Receipt (#${data.receiptNo}) - Shree Durgaparameshwari Sannidhana`
      : `Donation Receipt (#${data.receiptNo}) - Shree Durga Parameshwari Sannidhana Trust`
  );

  const devoteeSections: LetterSection[] = isSeva
    ? [
        { kind: "paragraph", lines: [`Namaskara ${data.donorName},`] },
        {
          kind: "paragraph",
          lines: [
            `Your sankalpa and booking for ${sevaName} scheduled on ${scheduledDate} (₹ ${formattedUnitPrice} × ${memberCount} ${memberCount === 1 ? "Member" : "Members"} = ₹ ${formattedAmount}) have been received and recorded at Shree Durgaparameshwari Sannidhana, Ullur.`,
          ],
        },
        ...(sankalpaMembers.length > 0
          ? [
              {
                kind: "sankalpa_table" as const,
                members: sankalpaMembers,
              },
            ]
          : []),
        {
          kind: "paragraph",
          lines: [
            `Please find your official seva booking receipt attached to this email as a PDF (${fileName}).`,
          ],
        },
        { kind: "review_cta" },
        {
          kind: "paragraph",
          lines: [
            "May Goddess Durgaparameshwari bless you and your family with peace, health, and prosperity.",
          ],
        },
        {
          kind: "paragraph",
          lines: [
            "Shree Durgaparameshwari Sannidhana, Ullur",
            "Post Kemundel, Ulluru Village, Yellur, Udupi District, Karnataka - 574119",
          ],
        },
      ]
    : [
        { kind: "paragraph", lines: [`Namaskara ${data.donorName},`] },
        {
          kind: "paragraph",
          lines: [
            `Thank you for your generous contribution of ₹ ${formattedAmount} (${amountInWords}) towards ${purposeDisplay} at Shree Durga Parameshwari Sannidhana Trust.`,
          ],
        },
        {
          kind: "paragraph",
          lines: [
            "Your kind support helps needy students, strengthens educational initiatives, and sustains community welfare programs.",
          ],
        },
        {
          kind: "paragraph",
          lines: [
            `Please find your official donation receipt attached to this email as a PDF (${fileName}).`,
          ],
        },
        { kind: "review_cta" },
        {
          kind: "paragraph",
          lines: [
            "With prayers and blessings of Goddess Durgaparameshwari,",
            "Shree Durga Parameshwari Sannidhana Trust",
            "Post Kemundel, Ulluru Village, Yellur, Udupi District, Karnataka - 574119",
          ],
        },
      ];

  const trustSubject = sanitizeHeaderLine(
    isSeva
      ? `New Seva Booking (#${data.receiptNo}) - ${data.donorName} (${sevaName})`
      : `New Trust Donation (#${data.receiptNo}) - ${data.donorName} (₹ ${formattedAmount})`
  );

  const trustSections: LetterSection[] = isSeva
    ? [
        { kind: "paragraph", lines: ["Namaskara Trust Office,"] },
        {
          kind: "paragraph",
          lines: [
            `A new online seva booking has been recorded for ${data.donorName}. Please find the official PDF receipt attached (${fileName}).`,
          ],
        },
        {
          kind: "paragraph",
          lines: [
            `Receipt No.: ${data.receiptNo}`,
            `Date & Time: ${data.dateTime}`,
            `Seva Booked: ${sevaName} (₹ ${formattedUnitPrice} × ${memberCount} ${memberCount === 1 ? "Member" : "Members"})`,
            `Scheduled Date: ${scheduledDate}`,
            `Total Amount: ₹ ${formattedAmount} (${amountInWords})`,
            `Payment Ref: ${data.paymentId}`,
            `Booked By: ${data.bookedBy || data.donorName}`,
            `Email: ${data.email}`,
            `Mobile: ${data.mobile}`,
            `Address: ${data.address || "-"}`,
          ],
        },
        ...(sankalpaMembers.length > 0
          ? [
              {
                kind: "sankalpa_table" as const,
                members: sankalpaMembers,
              },
            ]
          : []),
        {
          kind: "paragraph",
          lines: [
            "Shree Durgaparameshwari Sannidhana, Ullur",
            "Post Kemundel, Ulluru Village, Yellur, Udupi District, Karnataka - 574119",
          ],
        },
      ]
    : [
        { kind: "paragraph", lines: ["Namaskara Trust Office,"] },
        {
          kind: "paragraph",
          lines: [
            `A new online contribution of ₹ ${formattedAmount} has been received from ${data.donorName}. Please find the official PDF receipt attached (${fileName}).`,
          ],
        },
        {
          kind: "paragraph",
          lines: [
            `Receipt No.: ${data.receiptNo}`,
            `Date & Time: ${data.dateTime}`,
            `Purpose: ${purposeDisplay}`,
            `Amount: ₹ ${formattedAmount} (${amountInWords})`,
            `Payment Ref: ${data.paymentId}`,
            `Donor Name: ${data.donorName}`,
            `Email: ${data.email}`,
            `Mobile: ${data.mobile}`,
            `Address: ${data.address || "-"}`,
          ],
        },
        {
          kind: "paragraph",
          lines: [
            "Shree Durga Parameshwari Sannidhana Trust",
            "Post Kemundel, Ulluru Village, Yellur, Udupi District, Karnataka - 574119",
          ],
        },
      ];

  return {
    fileName,
    replyTo: TRUST_OFFICIAL_EMAIL,
    trustEmail: TRUST_OFFICIAL_EMAIL,
    senderDisplayName,
    devoteeSubject,
    devoteeText: renderLetterText(devoteeSections),
    devoteeHtml: renderLetterHtml(devoteeSections),
    trustSubject,
    trustText: renderLetterText(trustSections),
    trustHtml: renderLetterHtml(trustSections),
  };
}
