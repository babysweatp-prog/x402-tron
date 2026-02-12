import type { TronPaymentPayload, TronPaymentRequired } from "../types";
/**
 * Create a signed x402 payment authorization for Tron
 *
 * Usage:
 * ```typescript
 * import { createPayment } from "@erudite/x402-tron/exact/client";
 *
 * const payment = await createPayment({
 *   privateKey: "YOUR_PRIVATE_KEY",
 *   to: "MERCHANT_TRON_ADDRESS",
 *   amount: "1000000", // 1 USDT
 * });
 *
 * // Send as X-PAYMENT header
 * const encoded = Buffer.from(JSON.stringify(payment)).toString("base64");
 * fetch(url, { headers: { "X-PAYMENT": encoded } });
 * ```
 *
 * @param options - Payment creation options
 * @returns Signed payment payload for X-PAYMENT header
 */
export declare function createPayment(options: {
    /** Payer's private key (hex, with or without 0x prefix) */
    privateKey: string;
    /** Merchant's Tron address (base58) */
    to: string;
    /** Amount in smallest unit (1 USDT = 1000000) */
    amount: string;
    /** Token address (default: USDT TRC-20) */
    token?: string;
    /** Validity window in seconds (default: 300) */
    validitySeconds?: number;
    /** Network (default: mainnet) */
    network?: "mainnet" | "nile";
    /** Override wrapper contract address */
    wrapperAddress?: string;
}): Promise<TronPaymentPayload>;
/**
 * Parse a 402 response and create a payment for it
 *
 * @param paymentRequired - The parsed 402 response body
 * @param privateKey - Payer's private key
 * @returns Signed payment payload
 */
export declare function payFor(paymentRequired: TronPaymentRequired, privateKey: string): Promise<TronPaymentPayload | null>;
/**
 * Encode a payment payload for the X-PAYMENT header
 *
 * @param payload - The signed payment payload
 * @returns Base64-encoded string for the header
 */
export declare function encodePaymentHeader(payload: TronPaymentPayload): string;
declare const _default: {
    createPayment: typeof createPayment;
    payFor: typeof payFor;
    encodePaymentHeader: typeof encodePaymentHeader;
};
export default _default;
