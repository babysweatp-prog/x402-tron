"use strict";
// ============================================================
// @erudite/x402-tron - Constants
// Author: Erudite Intelligence LLC
// Date: 2026-02-11
// Purpose: Contract addresses, ABI, and chain configuration
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROTOCOL_FEE_BPS = exports.USDT_DECIMALS = exports.EIP712_DOMAIN = exports.EIP712_TYPES = exports.WRAPPER_ABI = exports.SCHEME_ID = exports.DEFAULT_FACILITATOR_URL = exports.USDT_TRC20_ADDRESS = exports.WRAPPER_CONTRACT_ADDRESS = exports.TRON_NILE_CHAIN_ID = exports.TRON_MAINNET_CHAIN_ID = void 0;
/**
 * Tron Mainnet chain identifier
 * Using Tron's internal chain ID for EIP-712 domain
 */
exports.TRON_MAINNET_CHAIN_ID = 728126428;
/**
 * Tron Nile Testnet chain ID
 */
exports.TRON_NILE_CHAIN_ID = 3448148188;
/**
 * TronTransferAuthorization wrapper contract on Tron mainnet
 * Deployed by Erudite Intelligence LLC
 */
exports.WRAPPER_CONTRACT_ADDRESS = "THGkLBrLY1G5VovZjjK1jP9upyxRdMNL3b";
/**
 * USDT TRC-20 contract on Tron mainnet
 */
exports.USDT_TRC20_ADDRESS = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
/**
 * Default facilitator endpoint (Erudite Intelligence load balancer)
 */
exports.DEFAULT_FACILITATOR_URL = "http://49.13.47.185:3000";
/**
 * x402 scheme identifier for Tron
 */
exports.SCHEME_ID = "exact_tron";
/**
 * Minimal ABI for the TronTransferAuthorization contract
 * Only includes functions needed by the SDK
 */
exports.WRAPPER_ABI = [
    {
        name: "transferWithAuthorization",
        type: "function",
        stateMutability: "nonpayable",
        inputs: [
            { name: "from", type: "address" },
            { name: "to", type: "address" },
            { name: "value", type: "uint256" },
            { name: "validAfter", type: "uint256" },
            { name: "validBefore", type: "uint256" },
            { name: "nonce", type: "bytes32" },
            { name: "v", type: "uint8" },
            { name: "r", type: "bytes32" },
            { name: "s", type: "bytes32" },
        ],
        outputs: [],
    },
    {
        name: "cancelAuthorization",
        type: "function",
        stateMutability: "nonpayable",
        inputs: [
            { name: "authorizer", type: "address" },
            { name: "nonce", type: "bytes32" },
            { name: "v", type: "uint8" },
            { name: "r", type: "bytes32" },
            { name: "s", type: "bytes32" },
        ],
        outputs: [],
    },
    {
        name: "authorizationState",
        type: "function",
        stateMutability: "view",
        inputs: [
            { name: "authorizer", type: "address" },
            { name: "nonce", type: "bytes32" },
        ],
        outputs: [{ name: "", type: "bool" }],
    },
    {
        name: "DOMAIN_SEPARATOR",
        type: "function",
        stateMutability: "view",
        inputs: [],
        outputs: [{ name: "", type: "bytes32" }],
    },
    {
        name: "protocolFeeBps",
        type: "function",
        stateMutability: "pure",
        inputs: [],
        outputs: [{ name: "", type: "uint256" }],
    },
];
/**
 * EIP-712 type definitions for signing
 */
exports.EIP712_TYPES = {
    TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
    ],
    CancelAuthorization: [
        { name: "authorizer", type: "address" },
        { name: "nonce", type: "bytes32" },
    ],
};
/**
 * EIP-712 domain for the wrapper contract
 */
exports.EIP712_DOMAIN = {
    name: "TronTransferAuthorization",
    version: "1",
    chainId: 728126428, // Tron mainnet chain ID
    verifyingContract: exports.WRAPPER_CONTRACT_ADDRESS,
};
/**
 * USDT decimals on Tron (6, same as everywhere)
 */
exports.USDT_DECIMALS = 6;
/**
 * Protocol fee in basis points (0.25%)
 */
exports.PROTOCOL_FEE_BPS = 25;
