const PHONE_E164_RE = /^\+[1-9]\d{6,14}$/;

export function isPhoneE164(s: string): boolean {
  return PHONE_E164_RE.test(s);
}
