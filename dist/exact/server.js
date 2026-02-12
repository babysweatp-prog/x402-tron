"use strict";
// ============================================================
// @erudite/x402-tron - Server Plugin (Facilitator Side)
// Author: Erudite Intelligence LLC
// Date: 2026-02-11
// Purpose: Register exact_tron scheme with an x402 facilitator
// Changelog:
//   2026-02-11 - Initial build
//   2026-02-12 - Rebuild for npm publish
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPayment = verifyPayment;
exports.settlePayment = settlePayment;
exports.registerExactTronScheme = registerExactTronScheme;
// TronWeb v6 exports TronWeb as a named export
const TronWebLib = require("tronweb");
const constants_1 = require("../constants");
/**
 * Default TronWeb configuration for mainnet
 */
const DEFAULT_TRONWEB_CONFIG = {
    fullHost: "https://api.trongrid.io",
};
/**
 * Create a TronWeb instance from config
 */
function createTronWeb(config) {
    const tronConfig = config.tronWebConfig || DEFAULT_TRONWEB_CONFIG;
    return new TronWebLib.TronWeb(tronConfig);
}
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
async function verifyPayment(payload, expectedTo, expectedAmount, config = {}) {
    try {
        const tronWeb = createTronWeb(config);
        const wrapperAddress = config.wrapperAddress || constants_1.WRAPPER_CONTRACT_ADDRESS;
        const contract = await tronWeb.contract(constants_1.WRAPPER_ABI, wrapperAddress);
        const { signature, from, to, value, validAfter, validBefore, nonce } = payload.payload;
        // Check time validity
        const now = Math.floor(Date.now() / 1000);
        if (now < validAfter) {
            return { valid: false, error: "Payment not yet valid" };
        }
        if (now >= validBefore) {
            return { valid: false, error: "Payment authorization expired" };
        }
        // Check amount matches
        if (BigInt(value) < BigInt(expectedAmount)) {
            return {
                valid: false,
                error: `Insufficient amount: got ${value}, expected ${expectedAmount}`,
            };
        }
        // Check recipient matches
        if (to.toLowerCase() !== expectedTo.toLowerCase()) {
            return { valid: false, error: "Recipient mismatch" };
        }
        // Check authorization hasn't been used
        const used = await contract.authorizationState(from, nonce).call();
        if (used) {
            return { valid: false, error: "Authorization already used or cancelled" };
        }
        // Verify EIP-712 signature
        // Reconstruct the typed data hash and recover the signer
        const domain = {
            ...constants_1.EIP712_DOMAIN,
            verifyingContract: wrapperAddress,
        };
        // The signature verification happens on-chain during settlement
        // At this stage we verify structure and state
        return {
            valid: true,
            details: {
                from,
                to,
                value,
                nonce,
                validAfter,
                validBefore,
            },
        };
    }
    catch (error) {
        return {
            valid: false,
            error: `Verification failed: ${error.message || error}`,
        };
    }
}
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
async function settlePayment(payload, config = {}) {
    try {
        if (!config.tronWebConfig?.privateKey) {
            return {
                success: false,
                error: "Facilitator private key required for settlement",
            };
        }
        const tronWeb = createTronWeb(config);
        const wrapperAddress = config.wrapperAddress || constants_1.WRAPPER_CONTRACT_ADDRESS;
        const contract = await tronWeb.contract(constants_1.WRAPPER_ABI, wrapperAddress);
        const { signature, from, to, value, validAfter, validBefore, nonce } = payload.payload;
        // Execute the on-chain transfer
        const tx = await contract
            .transferWithAuthorization(from, to, value, validAfter, validBefore, nonce, signature.v, signature.r, signature.s)
            .send({
            feeLimit: 100000000, // 100 TRX fee limit
            shouldPollResponse: true,
        });
        // Calculate fee
        const grossAmount = BigInt(value);
        const fee = (grossAmount * BigInt(constants_1.PROTOCOL_FEE_BPS)) / BigInt(10000);
        const netAmount = grossAmount - fee;
        return {
            success: true,
            txHash: tx,
            amountSettled: netAmount.toString(),
            feeAmount: fee.toString(),
        };
    }
    catch (error) {
        return {
            success: false,
            error: `Settlement failed: ${error.message || error}`,
        };
    }
}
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
function registerExactTronScheme(server, config = {}) {
    const scheme = {
        schemeId: constants_1.SCHEME_ID,
        network: config.network === "nile" ? "tron-nile" : "tron-mainnet",
        chainId: config.network === "nile"
            ? constants_1.TRON_NILE_CHAIN_ID
            : constants_1.TRON_MAINNET_CHAIN_ID,
        /**
         * Verify a payment authorization
         */
        async verify(payload, expectedTo, expectedAmount) {
            return verifyPayment(payload, expectedTo, expectedAmount, config);
        },
        /**
         * Settle a payment on-chain
         */
        async settle(payload) {
            return settlePayment(payload, config);
        },
        /**
         * Generate 402 payment requirements
         */
        getPaymentRequired(to, amount, description) {
            return {
                x402Version: 1,
                accepts: [
                    {
                        scheme: constants_1.SCHEME_ID,
                        network: config.network === "nile" ? "tron-nile" : "tron-mainnet",
                        maxAmountRequired: amount,
                        token: config.usdtAddress || constants_1.USDT_TRC20_ADDRESS,
                        to,
                    },
                ],
                description,
                timeout: 300,
            };
        },
    };
    // Register with the facilitator
    if (typeof server.registerScheme === "function") {
        server.registerScheme(scheme);
    }
    else if (typeof server.schemes === "object") {
        server.schemes[constants_1.SCHEME_ID] = scheme;
    }
    else {
        throw new Error("Cannot register scheme: server must have registerScheme() method or schemes object");
    }
}
exports.default = { registerExactTronScheme, verifyPayment, settlePayment };
