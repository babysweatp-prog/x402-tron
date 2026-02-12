import type { TronSchemeConfig, TronPaymentPayload, VerifyResponse, SettleResponse } from "../types";
/**
 * Verify a Tron x402 payment authorization
 *
 * Checks:
 * 1. Signature is valid (EIP-712 typed data)
 * 2. Authorization hasn't been used or cancelled
 * 3. Payment is within valid time window
 * 4. Amount and recipient match expected values
 *
 * @param payload - The payment payload from the X-PAYMENT header
 * @param expectedTo - Expected merchant address
 * @param expectedAmount - Expected payment amount (smallest unit)
 * @param config - Tron scheme configuration
 * @returns Verification result
 */
export declare function verifyPayment(payload: TronPaymentPayload, expectedTo: string, expectedAmount: string, config?: TronSchemeConfig): Promise<VerifyResponse>;
/**
 * Settle a Tron x402 payment on-chain
 *
 * Calls transferWithAuthorization on the wrapper contract,
 * which executes the USDT transfer and deducts the 0.25% protocol fee.
 *
 * @param payload - The verified payment payload
 * @param config - Tron scheme configuration (must include privateKey)
 * @returns Settlement result with tx hash
 */
export declare function settlePayment(payload: TronPaymentPayload, config?: TronSchemeConfig): Promise<SettleResponse>;
/**
 * Register the exact_tron scheme with an x402 facilitator server
 *
 * This is the main entry point. Call this once during server setup:
 *
 * ```typescript
 * import { registerExactTronScheme } from "@erudite/x402-tron/exact/server";
 * registerExactTronScheme(server, { tronWebConfig: { fullHost: "https://api.trongrid.io" } });
 * ```
 *
 * @param server - The x402 facilitator server instance
 * @param config - Tron scheme configuration
 */
export declare function registerExactTronScheme(server: any, config?: TronSchemeConfig): void;
declare const _default: {
    registerExactTronScheme: typeof registerExactTronScheme;
    verifyPayment: typeof verifyPayment;
    settlePayment: typeof settlePayment;
};
export default _default;
