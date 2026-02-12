// ============================================================
// @erudite/x402-tron - Client Plugin (AI Agent / Payer Side)
// Author: Erudite Intelligence LLC
// Date: 2026-02-11
// Purpose: Create signed x402 payment authorizations on Tron
// Changelog:
//   2026-02-11 - Initial build
//   2026-02-12 - Rebuild for npm publish
// ============================================================

// TronWeb v6 exports TronWeb as a named export
const TronWebLib = require("tronweb") as any;
import { randomBytes } from "crypto";
import {
  WRAPPER_CONTRACT_ADDRESS,
  USDT_TRC20_ADDRESS,
  EIP712_TYPES,
  EIP712_DOMAIN,
  SCHEME_ID,
  TRON_MAINNET_CHAIN_ID,
  TRON_NILE_CHAIN_ID,
} from "../constants";
import type {
  TronSchemeConfig,
  TronPaymentPayload,
  TronPaymentRequired,
} from "../types";

/**
 * Default payment validity window (5 minutes)
 */
const DEFAULT_VALIDITY_SECONDS = 300;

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
export async function createPayment(options: {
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
}): Promise<TronPaymentPayload> {
  const {
    privateKey,
    to,
    amount,
    token = USDT_TRC20_ADDRESS,
    validitySeconds = DEFAULT_VALIDITY_SECONDS,
    network = "mainnet",
    wrapperAddress = WRAPPER_CONTRACT_ADDRESS,
  } = options;

  // Create TronWeb instance with payer's key
  const tronWeb = new TronWebLib.TronWeb({
    fullHost:
      network === "nile"
        ? "https://nile.trongrid.io"
        : "https://api.trongrid.io",
    privateKey: privateKey.replace(/^0x/, ""),
  }) as any;

  // Get payer address from private key
  const from = tronWeb.defaultAddress.base58 as string;

  // Generate random nonce
  const nonce = "0x" + randomBytes(32).toString("hex");

  // Time window
  const now = Math.floor(Date.now() / 1000);
  const validAfter = now - 60; // Valid 1 minute ago (clock skew buffer)
  const validBefore = now + validitySeconds;

  // Build EIP-712 message
  const domain = {
    ...EIP712_DOMAIN,
    chainId:
      network === "nile" ? TRON_NILE_CHAIN_ID : TRON_MAINNET_CHAIN_ID,
    verifyingContract: wrapperAddress,
  };

  const message = {
    from: tronWeb.address.toHex(from),
    to: tronWeb.address.toHex(to),
    value: amount,
    validAfter,
    validBefore,
    nonce,
  };

  // Sign the typed data
  // TronWeb uses the same secp256k1 as Ethereum
  const msgHash = buildTypedDataHash(domain, message);
  const signature = signHash(msgHash, privateKey.replace(/^0x/, ""));

  return {
    x402Version: 1,
    scheme: "exact_tron",
    network: network === "nile" ? "tron-nile" : "tron-mainnet",
    payload: {
      signature: {
        v: signature.v,
        r: signature.r,
        s: signature.s,
      },
      from,
      to,
      value: amount,
      validAfter,
      validBefore,
      nonce,
      token,
    },
  };
}

/**
 * Parse a 402 response and create a payment for it
 *
 * @param paymentRequired - The parsed 402 response body
 * @param privateKey - Payer's private key
 * @returns Signed payment payload
 */
export async function payFor(
  paymentRequired: TronPaymentRequired,
  privateKey: string
): Promise<TronPaymentPayload | null> {
  // Find a tron scheme in the accepts list
  const tronScheme = paymentRequired.accepts.find(
    (a) => a.scheme === "exact_tron"
  );

  if (!tronScheme) {
    return null; // No Tron payment option available
  }

  return createPayment({
    privateKey,
    to: tronScheme.to,
    amount: tronScheme.maxAmountRequired,
    token: tronScheme.token,
    network: tronScheme.network === "tron-nile" ? "nile" : "mainnet",
  });
}

/**
 * Encode a payment payload for the X-PAYMENT header
 *
 * @param payload - The signed payment payload
 * @returns Base64-encoded string for the header
 */
export function encodePaymentHeader(payload: TronPaymentPayload): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

// ============================================================
// Internal helpers - EIP-712 hashing and signing
// ============================================================

import { createHash } from "crypto";
import { ec as EC } from "elliptic";

const secp256k1 = new EC("secp256k1");

/**
 * Build EIP-712 typed data hash
 */
function buildTypedDataHash(
  domain: Record<string, any>,
  message: Record<string, any>
): Buffer {
  const domainSeparator = hashStruct("EIP712Domain", domain, {
    EIP712Domain: [
      { name: "name", type: "string" },
      { name: "version", type: "string" },
      { name: "chainId", type: "uint256" },
      { name: "verifyingContract", type: "address" },
    ],
  });

  const messageHash = hashStruct(
    "TransferWithAuthorization",
    message,
    EIP712_TYPES
  );

  // EIP-712: \x19\x01 ++ domainSeparator ++ messageHash
  const prefix = Buffer.from("1901", "hex");
  return keccak256(Buffer.concat([prefix, domainSeparator, messageHash]));
}

/**
 * Hash a struct according to EIP-712
 */
function hashStruct(
  typeName: string,
  data: Record<string, any>,
  types: Record<string, Array<{ name: string; type: string }>>
): Buffer {
  const typeHash = keccak256(Buffer.from(encodeType(typeName, types)));
  const encodedValues = types[typeName].map((field) =>
    encodeValue(field.type, data[field.name])
  );
  return keccak256(Buffer.concat([typeHash, ...encodedValues]));
}

/**
 * Encode a type string for EIP-712
 */
function encodeType(
  typeName: string,
  types: Record<string, Array<{ name: string; type: string }>>
): string {
  const fields = types[typeName];
  return `${typeName}(${fields.map((f) => `${f.type} ${f.name}`).join(",")})`;
}

/**
 * Encode a value for EIP-712 hashing
 */
function encodeValue(type: string, value: any): Buffer {
  if (type === "string") {
    return keccak256(Buffer.from(value));
  }
  if (type === "bytes") {
    return keccak256(Buffer.from(value.replace(/^0x/, ""), "hex"));
  }
  if (type === "address") {
    // Pad address to 32 bytes
    const hex = value.replace(/^0x/, "").replace(/^41/, "").padStart(64, "0");
    return Buffer.from(hex, "hex");
  }
  if (type.startsWith("uint") || type.startsWith("int")) {
    const bn = BigInt(value);
    const hex = bn.toString(16).padStart(64, "0");
    return Buffer.from(hex, "hex");
  }
  if (type === "bytes32") {
    return Buffer.from(value.replace(/^0x/, "").padStart(64, "0"), "hex");
  }
  if (type === "bool") {
    return Buffer.from((value ? "1" : "0").padStart(64, "0"), "hex");
  }
  throw new Error(`Unsupported EIP-712 type: ${type}`);
}

/**
 * Keccak-256 hash (Ethereum-style)
 */
function keccak256(data: Buffer): Buffer {
  // Use TronWeb's keccak if available, otherwise SHA3
  try {
    const { keccak256: k } = require("js-sha3");
    return Buffer.from(k(data), "hex");
  } catch {
    // Fallback - this shouldn't happen with tronweb installed
    return createHash("sha256").update(data).digest();
  }
}

/**
 * Sign a hash with a private key using secp256k1
 */
function signHash(
  hash: Buffer,
  privateKey: string
): { v: number; r: string; s: string } {
  const key = secp256k1.keyFromPrivate(privateKey, "hex");
  const sig = key.sign(hash, { canonical: true });

  return {
    v: sig.recoveryParam! + 27,
    r: "0x" + sig.r.toString("hex").padStart(64, "0"),
    s: "0x" + sig.s.toString("hex").padStart(64, "0"),
  };
}

export default { createPayment, payFor, encodePaymentHeader };
