import { Address, BigInt } from "@graphprotocol/graph-ts";
import {
  DecreaseLiquidity as DecreaseLiquidityEvent,
  IncreaseLiquidity,
  Transfer,
  Collect as CollectEvent,
  NonfungiblePositionManager,
} from "../generated/NonfungiblePositionManager/NonfungiblePositionManager";
import { PancakeV3Factory } from "../generated/NonfungiblePositionManager/PancakeV3Factory";
import { Collect, DecreaseLiquidity, UserPosition, Vault } from "../generated/schema";
import { NONFUNGIBLE_POSITION_MANAGER, PANCAKE_V3_FACTORY } from "./constants";

function isVault(address: Address): boolean {
  return Vault.load(address.toHexString()) != null;
}

export function handleTransfer(event: Transfer): void {
  if (!isVault(event.params.to)) return;

  let npm = NonfungiblePositionManager.bind(
    Address.fromString(NONFUNGIBLE_POSITION_MANAGER)
  );
  let posResult = npm.try_positions(event.params.tokenId);
  if (posResult.reverted) return;

  let token0 = posResult.value.getToken0();
  let token1 = posResult.value.getToken1();
  let fee = posResult.value.getFee();
  let tickLower = posResult.value.getTickLower();
  let tickUpper = posResult.value.getTickUpper();
  let liquidity = posResult.value.getLiquidity();

  let factory = PancakeV3Factory.bind(Address.fromString(PANCAKE_V3_FACTORY));
  let poolResult = factory.try_getPool(token0, token1, fee);
  let pool = poolResult.reverted ? "" : poolResult.value.toHexString();

  let position = new UserPosition(event.params.tokenId.toString());
  position.vault = event.params.to.toHexString();
  position.pool = pool;
  position.liquidity = liquidity;
  position.tickLower = BigInt.fromI32(tickLower);
  position.tickUpper = BigInt.fromI32(tickUpper);
  position.createdAtTimestamp = event.block.timestamp;
  position.createdAtBlockNumber = event.block.number;
  position.save();
}

export function handleIncreaseLiquidity(event: IncreaseLiquidity): void {
  let position = UserPosition.load(event.params.tokenId.toString());
  if (position == null) return;
  position.liquidity = position.liquidity.plus(event.params.liquidity);
  position.save();
}

export function handleDecreaseLiquidity(event: DecreaseLiquidityEvent): void {
  let position = UserPosition.load(event.params.tokenId.toString());
  if (position == null) return;
  position.liquidity = position.liquidity.minus(event.params.liquidity);
  position.save();

  let entity = new DecreaseLiquidity(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  entity.liquidity = event.params.liquidity;
  entity.amount0 = event.params.amount0;
  entity.amount1 = event.params.amount1;
  entity.position = position.id;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();
}

export function handleCollect(event: CollectEvent): void {
  let position = UserPosition.load(event.params.tokenId.toString());
  if (position == null) return;

  let entity = new Collect(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  entity.tokenId = event.params.tokenId;
  entity.recipient = event.params.recipient;
  entity.amount0 = event.params.amount0;
  entity.amount1 = event.params.amount1;
  entity.position = position.id;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();
}
