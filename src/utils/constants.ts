/* eslint-disable prefer-const */
import { BigInt, BigDecimal, Address } from "@graphprotocol/graph-ts";

export const ADDRESS_ZERO = "0x0000000000000000000000000000000000000000";

export let ZERO_BI = BigInt.fromI32(0);
export let ONE_BI = BigInt.fromI32(1);
export let ZERO_BD = BigDecimal.fromString("0");
export let ONE_BD = BigDecimal.fromString("1");

export const MASTERCHEF_ADDRESS = "0x556b9306565093c855aea9ae92a594704c2cd59e";

export const ALLOWED_TOKENS: Address[] = [
  Address.fromString("0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c"), //BTC
  Address.fromString("0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"), //BNB
  Address.fromString("0x55d398326f99059fF775485246999027B3197955"), //USDT
  Address.fromString("0x2170Ed0880ac9A755fd29B2688956BD959F933F8"), //ETH
  Address.fromString("0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d"), //USDC
  Address.fromString("0x26c5e01524d2E6280A48F2c50fF6De7e52E9611C"), //wstETH
];
