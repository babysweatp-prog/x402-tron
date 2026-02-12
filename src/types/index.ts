// ============================================================
// @erudite/x402-tron - Type Definitions
// Author: Erudite Intelligence LLC
// Date: 2026-02-11
// Purpose: TypeScript types for x402 Tron payment payloads
// ============================================================

/**
 * Network configuration options
 */
export type TronNetwork = "mainnet" | "nile";

/**
 * Configuration for the Tron x402 scheme
 */
export interface TronSchemeConfig {
  /** TronWeb configuration or instance */
  tronWebConfig?: {
    fullHost?: string;
    headers?: Record<string, string>;
    privateKey?: string;
  };
  /** Network to use (default: mainnet) */
  network?: TronNetwork;
  /** Override wrapper contract address */
  wrapperAddress?: string;
  /** Override USDT contract address */
  usdtAddress?: string;
  /** Override facilitator URL */
  facilitatorUrl?: string;
}

/**
 * x402 payment payload for Tron (exact scheme)
 * Sent by the client in the X-PAYMENT header
 */
export interface TronPaymentPayload {
  /** x402 protocol version */
  x402Version: number;
  /** Scheme identifier */
  scheme: "exact_tron";
  /** Payment network */
  network: "tron-mainnet" | "tron-nile";
  /** Payment details */
  payload: {
    /** Signature components */
    signature: {
      v: number;
      r: string;
      s: string;
    };
    /** Payer's Tron address (base58) */
    from: string;
    /** Merchant's Tron address (base58) */
    to: string;
    /** Amount in smallest unit (sun for USDT = 6 decimals) */
    value: string;
    /** Unix timestamp - payment valid after */
    validAfter: number;
    /** Unix timestamp - payment valid before */
    validBefore: number;
    /** Unique nonce (bytes32 hex) */
    nonce: string;
    /** Token contract address */
    token: string;
  };
}

/**
 * x402 payment requirements returned in 402 response
 */
export interface TronPaymentRequired {
  /** x402 protocol version */
  x402Version: number;
  /** Accepted payment schemes */
  accepts: Array<{
    scheme: "exact_tron";
    network: "tron-mainnet" | "tron-nile";
    /** Maximum amount in smallest unit */
    maxAmountRequired: string;
    /** Token contract address (USDT TRC-20) */
    token: string;
    /** Merchant address to pay */
    to: string;
    /** Optional: additional metadata */
    extra?: Record<string, unknown>;
  }>;
  /** Human-readable description */
  description?: string;
  /** Payment timeout in seconds */
  timeout?: number;
}

/**
 * Facilitator verify response
 */
export interface VerifyResponse {
  /** Whether the payment authorization is valid */
  valid: boolean;
  /** Error message if invalid */
  error?: string;
  /** Decoded payment details */
  details?: {
    from: string;
    to: string;
    value: string;
    nonce: string;
    validAfter: number;
    validBefore: number;
  };
}

/**
 * Facilitator settle response
 */
export interface SettleResponse {
  /** Whether settlement was successful */
  success: boolean;
  /** On-chain transaction hash */
  txHash?: string;
  /** Error message if failed */
  error?: string;
  /** Amount settled (after fee) */
  amountSettled?: string;
  /** Fee deducted */
  feeAmount?: string;
}
