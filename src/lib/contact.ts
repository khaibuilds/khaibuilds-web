/** Public contact channel explicitly supplied by the KhaiBuilds owner.
 * Publishing a mailto link does not verify mailbox delivery or ownership.
 * No server-side message collection or automatic response is implemented.
 */
export const CONTACT_EMAIL = "hi@khaibuilds.com" as const;
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}` as const;

export function inquiryMailto(topic: string, locale: "en" | "vi"): string {
  const subject = "KhaiBuilds — " + topic;
  const draft = locale === "vi"
    ? "Chào Khải,\n\nViệc tôi cần hỗ trợ là …\nKết quả mong muốn …\nĐường dẫn công khai hoặc ví dụ …\nThời hạn dự kiến …"
    : "Hi Khai,\n\nI need help with …\nExpected result …\nPublic link or example …\nPreferred timing …";
  return `${CONTACT_MAILTO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
}

/** Generates an editable email draft for a specific domain opportunity. */
export function domainInquiryMailto(domain: string, kind: "collaboration" | "leasing-or-transfer", locale: "en" | "vi"): string {
  const subject = locale === "vi"
    ? `KhaiBuilds — ${kind === "collaboration" ? "Hợp tác khai thác" : "Cho thuê hoặc chuyển nhượng"} — ${domain}`
    : `KhaiBuilds — ${kind === "collaboration" ? "Collaboration" : "Lease or Transfer"} — ${domain}`;
  const body = locale === "vi"
    ? `Xin chào KhaiBuilds,\n\nTôi muốn trao đổi về ${domain}.\n\nĐề xuất của tôi:\n\n`
    : `Hello KhaiBuilds,\n\nI'd like to inquire about ${domain}.\n\nMy proposal:\n\n`;
  return `${CONTACT_MAILTO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
