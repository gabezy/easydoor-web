export interface DecodedTokenClaims {
  [key: string]: unknown;
}

export function decodeTokenClaims(token: string): DecodedTokenClaims | null {
  const segments = token.split('.');
  if (segments.length < 2) {
    return null;
  }

  try {
    const payload = segments[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(segments[1].length / 4) * 4, '=');

    return JSON.parse(atob(payload)) as DecodedTokenClaims;
  } catch {
    return null;
  }
}

export function readStringClaim(claims: DecodedTokenClaims | null, keys: string[]): string | null {
  for (const key of keys) {
    const value = claims?.[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

export function readNumberClaim(claims: DecodedTokenClaims | null, keys: string[]): number | null {
  for (const key of keys) {
    const value = claims?.[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

export function readStringArrayClaim(claims: DecodedTokenClaims | null, keys: string[]): string[] {
  for (const key of keys) {
    const value = claims?.[key];

    if (Array.isArray(value)) {
      const strings = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (strings.length) {
        return [...new Set(strings.map((item) => item.trim()))];
      }
    }

    if (typeof value === 'string' && value.trim()) {
      const parts = value
        .split(/[,\s]+/)
        .map((item) => item.trim())
        .filter(Boolean);

      if (parts.length) {
        return [...new Set(parts)];
      }
    }
  }

  return [];
}
