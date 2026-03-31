/* eslint-disable prefer-const */
import { Address } from "@graphprotocol/graph-ts";
import {
  DecreaseLiquidity as DecreaseLiquidityEvent,
  IncreaseLiquidity,
  Transfer,
  Collect as CollectEvent,
} from "../generated/NonfungiblePositionManager/NonfungiblePositionManager";
import { loadTransaction, updateUserPosition } from "./utils/schema";
import { ADDRESS_ZERO, MASTERCHEF_ADDRESS, ZERO_BI } from "./utils/constants";
import { Collect, DecreaseLiquidity, UserPosition } from "../generated/schema";

export function handleIncreaseLiquidity(event: IncreaseLiquidity): void {
  let transaction = loadTransaction(event);
  transaction.tokenId = event.params.tokenId;
  transaction.increaseLiquidityAmount = event.params.liquidity;
  transaction.save();
  updateUserPosition(event, transaction);
}

export function handleDecreaseLiquidity(event: DecreaseLiquidityEvent): void {
  let transaction = loadTransaction(event);
  transaction.tokenId = event.params.tokenId;
  transaction.decreaseLiquidityAmount = event.params.liquidity;
  transaction.save();

  let userPosition = UserPosition.load(event.params.tokenId.toString());
  if (userPosition) {
    let decreaseLiquidity = DecreaseLiquidity.load(
      event.transaction.hash.concatI32(event.logIndex.toI32())
    );

    if (!decreaseLiquidity) {
      decreaseLiquidity = new DecreaseLiquidity(
        event.transaction.hash.concatI32(event.logIndex.toI32())
      );
      decreaseLiquidity.liquidity = event.params.liquidity;
      decreaseLiquidity.amount0 = event.params.amount0;
      decreaseLiquidity.amount1 = event.params.amount1;
      decreaseLiquidity.position = userPosition.id;
      decreaseLiquidity.blockNumber = event.block.number;
      decreaseLiquidity.blockTimestamp = event.block.timestamp;
      decreaseLiquidity.transactionHash = event.transaction.hash;
      decreaseLiquidity.save();
    }
  }

  updateUserPosition(event, transaction);
}

export function handleTransfer(event: Transfer): void {
  let transaction = loadTransaction(event);
  if (event.params.from.equals(Address.fromString(ADDRESS_ZERO))) {
    transaction.positionOwner = event.params.to;
  } else {
    let userPosition = UserPosition.load(event.params.tokenId.toString());
    if (userPosition) {
      userPosition.owner = event.params.to;
      if (!event.params.to.equals(Address.fromString(MASTERCHEF_ADDRESS))) {
        userPosition.originOwner = event.params.to;
      }
      userPosition.save();
    }
  }
  transaction.save();
}

export function handleCollect(event: CollectEvent): void {
  let userPosition = UserPosition.load(event.params.tokenId.toString());
  if (userPosition) {
    let collect = Collect.load(
      event.transaction.hash.concatI32(event.logIndex.toI32())
    );
    if (!collect) {
      collect = new Collect(
        event.transaction.hash.concatI32(event.logIndex.toI32())
      );
      collect.amount0 = ZERO_BI;
      collect.amount1 = ZERO_BI;
    }

    collect.amount0 = collect.amount0.plus(event.params.amount0);
    collect.amount1 = collect.amount1.plus(event.params.amount1);
    collect.tokenId = event.params.tokenId;
    collect.recipient = event.params.recipient;

    collect.position = userPosition.id;

    collect.blockNumber = event.block.number;
    collect.blockTimestamp = event.block.timestamp;
    collect.transactionHash = event.transaction.hash;

    collect.save();
  }
}
