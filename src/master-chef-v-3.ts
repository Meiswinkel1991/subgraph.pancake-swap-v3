import { Harvest as HarvestEvent } from "../generated/MasterChefV3/MasterChefV3";
import { Harvest, UserPosition } from "../generated/schema";

export function handleHarvest(event: HarvestEvent): void {
  let userPosition = UserPosition.load(event.params.tokenId.toString());
  if (userPosition) {
    let entity = new Harvest(
      event.transaction.hash.concatI32(event.logIndex.toI32())
    );
    entity.sender = event.params.sender;
    entity.to = event.params.to;
    entity.pid = event.params.pid;
    entity.tokenId = event.params.tokenId;
    entity.reward = event.params.reward;

    entity.position = userPosition.id;

    entity.blockNumber = event.block.number;
    entity.blockTimestamp = event.block.timestamp;
    entity.transactionHash = event.transaction.hash;

    entity.save();
  }
}
