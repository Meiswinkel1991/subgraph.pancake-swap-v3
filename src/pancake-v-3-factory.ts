/* eslint-disable prefer-const */
import { Address, log } from "@graphprotocol/graph-ts";
import { PoolCreated } from "../generated/PancakeV3Factory/PancakeV3Factory";
import { Pool, PoolsInit, Token } from "../generated/schema";
import { PancakeV3Pool as PoolTemplate } from "../generated/templates";
import {
  fetchTokenSymbol,
  fetchTokenName,
  fetchTokenDecimals,
} from "./utils/token";
import { ALLOWED_TOKENS, ZERO_BI } from "./utils/constants";
import { getAllPoolCombinations } from "./utils";
import { PancakeV3Pool } from "../generated/templates/PancakeV3Pool/PancakeV3Pool";

export function handlePoolCreated(event: PoolCreated): void {
  let init = PoolsInit.load(1);

  if (!init) {
    init = new PoolsInit(1);
    init.save();

    const pools: Address[] = getAllPoolCombinations(
      ALLOWED_TOKENS,
      event.address
    );

    for (let i = 0; i < pools.length; i++) {
      PoolTemplate.create(pools[i]);

      let poolContract = PancakeV3Pool.bind(pools[i]);

      let token0Addr = poolContract.try_token0();
      let token1Addr = poolContract.try_token1();
      let fee = poolContract.try_fee();

      if (!token0Addr.reverted && !token1Addr.reverted && !fee.reverted) {
        let pool = new Pool(pools[i].toHexString()) as Pool;
        let token0 = Token.load(token0Addr.value.toHexString());
        let token1 = Token.load(token1Addr.value.toHexString());

        // fetch info if null
        if (token0 === null) {
          token0 = new Token(token0Addr.value.toHexString());
          token0.symbol = fetchTokenSymbol(token0Addr.value);
          token0.name = fetchTokenName(token0Addr.value);
          let decimals = fetchTokenDecimals(token0Addr.value);

          // bail if we couldn't figure out the decimals
          if (decimals === null) {
            log.debug("mybug the decimal on token 0 was null", []);
            return;
          }

          token0.decimals = decimals;
        }

        if (token1 === null) {
          token1 = new Token(token1Addr.value.toHexString());
          token1.symbol = fetchTokenSymbol(token1Addr.value);
          token1.name = fetchTokenName(token1Addr.value);
          let decimals = fetchTokenDecimals(token1Addr.value);
          // bail if we couldn't figure out the decimals
          if (decimals === null) {
            log.debug("mybug the decimal on token 0 was null", []);
            return;
          }
          token1.decimals = decimals;
        }

        pool.token0 = token0.id;
        pool.token1 = token1.id;
        pool.txCount = ZERO_BI;

        pool.save();
        // create the tracked contract based on the template

        token0.save();
        token1.save();
      }
    }
  }
}
