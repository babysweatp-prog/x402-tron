"use strict";
// ============================================================
// @erudite/x402-tron - Main Entry Point
// Author: Erudite Intelligence LLC
// Date: 2026-02-11
// Purpose: Re-export all public modules
// ============================================================
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodePaymentHeader = exports.payFor = exports.createPayment = exports.settlePayment = exports.verifyPayment = exports.registerExactTronScheme = void 0;
__exportStar(require("./constants"), exports);
__exportStar(require("./types"), exports);
var server_1 = require("./exact/server");
Object.defineProperty(exports, "registerExactTronScheme", { enumerable: true, get: function () { return server_1.registerExactTronScheme; } });
Object.defineProperty(exports, "verifyPayment", { enumerable: true, get: function () { return server_1.verifyPayment; } });
Object.defineProperty(exports, "settlePayment", { enumerable: true, get: function () { return server_1.settlePayment; } });
var client_1 = require("./exact/client");
Object.defineProperty(exports, "createPayment", { enumerable: true, get: function () { return client_1.createPayment; } });
Object.defineProperty(exports, "payFor", { enumerable: true, get: function () { return client_1.payFor; } });
Object.defineProperty(exports, "encodePaymentHeader", { enumerable: true, get: function () { return client_1.encodePaymentHeader; } });
