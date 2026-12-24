const SENSITIVE_HEADERS = new Set(['authorization', 'cookie', 'set-cookie']);

/** Removes keys, signing secrets and client secrets. Runs before saving and again before exporting. */
export function redact(text: string): string {
  return text
    .replace(/\b(sk|rk|pk)_(test|live)_[A-Za-z0-9_]+/g, '$1_$2_***')
    .replace(/\bwhsec_[A-Za-z0-9+/=_-]+/g, 'whsec_***')
    .replace(/\b((?:pi|seti|cs|src)_[A-Za-z0-9_]*?)_secret_[A-Za-z0-9_]+/g, '$1_secret_***')
    .replace(/((?:\\?")client_secret(?:\\?")\s*:\s*\\?")(?:[^"\\])+/g, '$1***');
}

export function redactHeaders(headers: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers).map(([name, value]) => [name, SENSITIVE_HEADERS.has(name.toLowerCase()) ? '***' : redact(value)]),
  );
}
