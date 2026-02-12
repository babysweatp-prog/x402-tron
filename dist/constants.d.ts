/**
 * Tron Mainnet chain identifier
 * Using Tron's internal chain ID for EIP-712 domain
 */
export declare const TRON_MAINNET_CHAIN_ID = 728126428;
/**
 * Tron Nile Testnet chain ID
 */
export declare const TRON_NILE_CHAIN_ID = 3448148188;
/**
 * TronTransferAuthorization wrapper contract on Tron mainnet
 * Deployed by Erudite Intelligence LLC
 */
export declare const WRAPPER_CONTRACT_ADDRESS = "THGkLBrLY1G5VovZjjK1jP9upyxRdMNL3b";
/**
 * USDT TRC-20 contract on Tron mainnet
 */
export declare const USDT_TRC20_ADDRESS = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
/**
 * Default facilitator endpoint (Erudite Intelligence load balancer)
 */
export declare const DEFAULT_FACILITATOR_URL = "http://49.13.47.185:3000";
/**
 * x402 scheme identifier for Tron
 */
export declare const SCHEME_ID = "exact_tron";
/**
 * Minimal ABI for the TronTransferAuthorization contract
 * Only includes functions needed by the SDK
 */
export declare const WRAPPER_ABI: readonly [{
    readonly name: "transferWithAuthorization";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly name: "from";
        readonly type: "address";
    }, {
        readonly name: "to";
        readonly type: "address";
    }, {
        readonly name: "value";
        readonly type: "uint256";
    }, {
        readonly name: "validAfter";
        readonly type: "uint256";
    }, {
        readonly name: "validBefore";
        readonly type: "uint256";
    }, {
        readonly name: "nonce";
        readonly type: "bytes32";
    }, {
        readonly name: "v";
        readonly type: "uint8";
    }, {
        readonly name: "r";
        readonly type: "bytes32";
    }, {
        readonly name: "s";
        readonly type: "bytes32";
    }];
    readonly outputs: readonly [];
}, {
    readonly name: "cancelAuthorization";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly name: "authorizer";
        readonly type: "address";
    }, {
        readonly name: "nonce";
        readonly type: "bytes32";
    }, {
        readonly name: "v";
        readonly type: "uint8";
    }, {
        readonly name: "r";
        readonly type: "bytes32";
    }, {
        readonly name: "s";
        readonly type: "bytes32";
    }];
    readonly outputs: readonly [];
}, {
    readonly name: "authorizationState";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly name: "authorizer";
        readonly type: "address";
    }, {
        readonly name: "nonce";
        readonly type: "bytes32";
    }];
    readonly outputs: readonly [{
        readonly name: "";
        readonly type: "bool";
    }];
}, {
    readonly name: "DOMAIN_SEPARATOR";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly name: "";
        readonly type: "bytes32";
    }];
}, {
    readonly name: "protocolFeeBps";
    readonly type: "function";
    readonly stateMutability: "pure";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly name: "";
        readonly type: "uint256";
    }];
}];
/**
 * EIP-712 type definitions for signing
 */
export declare const EIP712_TYPES: {
    TransferWithAuthorization: {
        name: string;
        type: string;
    }[];
    CancelAuthorization: {
        name: string;
        type: string;
    }[];
};
/**
 * EIP-712 domain for the wrapper contract
 */
export declare const EIP712_DOMAIN: {
    name: string;
    version: string;
    chainId: number;
    verifyingContract: string;
};
/**
 * USDT decimals on Tron (6, same as everywhere)
 */
export declare const USDT_DECIMALS = 6;
/**
 * Protocol fee in basis points (0.25%)
 */
export declare const PROTOCOL_FEE_BPS = 25;
