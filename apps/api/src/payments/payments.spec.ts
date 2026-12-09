import { describe, expect, it } from '@jest/globals';
import { computeHmacSha256Hex, safeCompareHex } from './payments.module.js';

describe('Payments cryptographic signature verification', () => {
  it('computes and validates Razorpay HMAC-SHA256 payment signatures', () => {
    const secret = 'ezzance_razorpay_sandbox_secret';
    const orderId = 'order_test_1042';
    const paymentId = 'pay_test_9981';

    const validSignature = computeHmacSha256Hex(`${orderId}|${paymentId}`, secret);
    expect(safeCompareHex(validSignature, validSignature)).toBe(true);
    expect(safeCompareHex(validSignature, '0000invalid0000')).toBe(false);
  });

  it('rejects tampered webhook payloads', () => {
    const webhookSecret = 'ezzance_webhook_secret';
    const rawBody = JSON.stringify({ event: 'payment.captured', amount: 199000 });
    const signature = computeHmacSha256Hex(rawBody, webhookSecret);

    const tamperedBody = JSON.stringify({ event: 'payment.captured', amount: 100 });
    const tamperedSig = computeHmacSha256Hex(tamperedBody, webhookSecret);

    expect(safeCompareHex(signature, tamperedSig)).toBe(false);
  });
});
