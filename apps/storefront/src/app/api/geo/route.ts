import { NextRequest, NextResponse } from 'next/server';
import { SUPPORTED_COUNTRIES, type CountryCode } from '@/lib/store-data';

const VALID_CODES = new Set<string>(SUPPORTED_COUNTRIES.map((c) => c.code));

/**
 * Automatic visitor country detection endpoint.
 * Inspects standard CDN/reverse-proxy geolocation headers (Cloudflare, Railway, Render, Vercel)
 * and returns a supported Ezzance CountryCode (IN, AE, QA, SA, US, GB).
 */
export function GET(request: NextRequest) {
  const headerCandidates = [
    request.headers.get('x-country-code'),
    request.headers.get('cf-ipcountry'),
    request.headers.get('x-vercel-ip-country'),
    request.headers.get('x-appengine-country'),
  ];

  for (const raw of headerCandidates) {
    const code = raw?.trim().toUpperCase();
    if (code && VALID_CODES.has(code)) {
      return NextResponse.json({
        detectedCountryCode: code as CountryCode,
        source: 'geo-header',
      });
    }
  }

  return NextResponse.json({
    detectedCountryCode: null,
    source: 'fallback-client-timezone',
  });
}
