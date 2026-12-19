/** Public contact channel explicitly supplied by the KhaiBuilds owner.
 * Publishing a mailto link does not verify mailbox delivery or ownership.
 * No server-side message collection or automatic response is implemented.
 */
export const CONTACT_EMAIL = "hi@khaibuilds.com" as const;
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}` as const;

function draftLink(topic: string, body: string): string {
  const subject = "KhaiBuilds — " + topic;
  return `${CONTACT_MAILTO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function inquiryMailto(topic: string, locale: "en" | "vi"): string {
  const draft = locale === "vi"
    ? "Chào Khải,\n\nViệc tôi cần hỗ trợ là …\nKết quả mong muốn …\nĐường dẫn công khai hoặc ví dụ …\nThời hạn dự kiến …"
    : "Hi Khai,\n\nI need help with …\nExpected result …\nPublic link or example …\nPreferred timing …";
  return draftLink(topic, draft);
}

/** A shared action never assumes which name the visitor has in mind. */
export function domainRequest(locale: "en" | "vi", kind: "collaboration" | "general"): string {
  const collaboration = kind === "collaboration";
  return locale === "vi"
    ? draftLink(collaboration ? "Đề xuất hợp tác tên miền" : "Trao đổi về tên miền",
        "Chào Khải,\n\nTên miền tôi quan tâm…\nMục đích sử dụng…\nĐề xuất của tôi…")
    : draftLink(collaboration ? "Domain collaboration proposal" : "Domain inquiry",
        "Hi Khai,\n\nDomain name…\nIntended use…\nMy proposal…");
}

export function leaseOrTransferMailto(domain: string, locale: "en" | "vi"): string {
  const topic = locale === "vi" ? "Cho thuê hoặc chuyển nhượng" : "Lease or Transfer";
  const body = locale === "vi"
    ? `Xin chào KhaiBuilds,\n\nTôi muốn trao đổi về ${domain}.\n\nĐề xuất của tôi:\n\n`
    : `Hello KhaiBuilds,\n\nI'd like to inquire about ${domain}.\n\nMy proposal:\n\n`;
  return draftLink(`${topic} — ${domain}`, body);
}
