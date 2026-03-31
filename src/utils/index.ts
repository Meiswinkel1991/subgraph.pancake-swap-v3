/* eslint-disable prefer-const */
import { BigInt, BigDecimal, Address } from "@graphprotocol/graph-ts";
import { ONE_BI, ZERO_BI } from "./constants";
import { PancakeV3Factory } from "../../generated/PancakeV3Factory/PancakeV3Factory";

export function exponentToBigDecimal(decimals: BigInt): BigDecimal {
  let bd = BigDecimal.fromString("1");
  for (let i = ZERO_BI; i.lt(decimals as BigInt); i = i.plus(ONE_BI)) {
    bd = bd.times(BigDecimal.fromString("10"));
  }
  return bd;
}

export function isNullEthValue(value: string): boolean {
  return (
    value ==
    "0x0000000000000000000000000000000000000000000000000000000000000001"
  );
}

export function convertTokenToDecimal(
  tokenAmount: BigInt,
  exchangeDecimals: BigInt
): BigDecimal {
  if (exchangeDecimals == ZERO_BI) {
    return tokenAmount.toBigDecimal();
  }
  return tokenAmount.toBigDecimal().div(exponentToBigDecimal(exchangeDecimals));
}

const FEE_TIERS: i32[] = [100, 500, 2500, 10000]; // 0.01%, 0.05%, 0.3%, 1%

/**
 * @notice Berechne alle Pool-Kombinationen für ein Array von Token-Adressen
 * @param tokenAddresses Array von Token-Adressen
 * @param factoryAddress Adresse des Factory-Contracts (z.B. Uniswap V3 Factory)
 * @returns Array von PoolCombination-Objekten mit Pool-Adressen
 */
export function getAllPoolCombinations(
  tokenAddresses: Address[],
  factoryAddress: Address
): Address[] {
  let pools: Address[] = [];
  let poolSet: Set<string> = new Set<string>();
  let factory = PancakeV3Factory.bind(factoryAddress);

  // Iterate über alle Token-Paare
  for (let i = 0; i < tokenAddresses.length; i++) {
    for (let j = i + 1; j < tokenAddresses.length; j++) {
      let token0 = tokenAddresses[i];
      let token1 = tokenAddresses[j];

      // Stelle sicher, dass token0 < token1 (Uniswap V3 Standard)
      if (token0.toHexString() > token1.toHexString()) {
        let temp = token0;
        token0 = token1;
        token1 = temp;
      }

      // Iterate über alle Fee-Tiers
      for (let k = 0; k < FEE_TIERS.length; k++) {
        let fee = FEE_TIERS[k];

        // Versuche den Pool vom Factory zu laden
        let poolAddress: Address | null = null;

        let getPoolResult = factory.try_getPool(token0, token1, fee as u32);
        if (!getPoolResult.reverted) {
          poolAddress = getPoolResult.value;
        }

        // Nur hinzufügen, wenn Pool existiert
        if (
          poolAddress !== null &&
          poolAddress.toHexString() !==
            "0x0000000000000000000000000000000000000000"
        ) {
          let poolHex = poolAddress.toHexString();

          // Überprüfe, ob Pool bereits im Set existiert
          if (!poolSet.has(poolHex)) {
            poolSet.add(poolHex);
            pools.push(poolAddress);
          }
        }
      }
    }
  }

  return pools;
}
