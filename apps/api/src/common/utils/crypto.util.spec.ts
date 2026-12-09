import { describe, expect, it } from '@jest/globals';
import {
  hashPassword,
  parseCookieHeader,
  signJwt,
  verifyJwt,
  verifyPassword,
} from './crypto.util.js';

describe('crypto.util (Auth hashing & JWT)', () => {
  it('hashes and verifies scrypt passwords', () => {
    const hash = hashPassword('EzzanceAdmin@2026');
    expect(hash.startsWith('scrypt:')).toBe(true);
    expect(verifyPassword('EzzanceAdmin@2026', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies HS256 JWT tokens with RBAC claims', () => {
    const secret = 'test-jwt-secret-key-for-ezzance';
    const token = signJwt(
      {
        sub: 'user-1',
        email: 'director@ezzance.com',
        role: 'SUPER_ADMIN',
        permissions: ['products.write', 'pricing.manage'],
        type: 'access',
      },
      secret,
      60,
    );

    const claims = verifyJwt(token, secret);
    expect(claims).not.toBeNull();
    expect(claims?.email).toBe('director@ezzance.com');
    expect(claims?.role).toBe('SUPER_ADMIN');
    expect(verifyJwt(token, 'wrong-secret')).toBeNull();
  });

  it('parses HTTP cookie headers cleanly', () => {
    const parsed = parseCookieHeader('access_token=abc.123.xyz; theme=light');
    expect(parsed.access_token).toBe('abc.123.xyz');
    expect(parsed.theme).toBe('light');
  });
});
