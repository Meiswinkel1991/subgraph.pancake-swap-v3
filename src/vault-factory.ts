import { VaultProxyDeployed } from "../generated/VaultFactory/VaultFactory";
import { Vault } from "../generated/schema";

export function handleVaultProxyDeployed(event: VaultProxyDeployed): void {
  let vault = new Vault(event.params.proxyAddress.toHexString());
  vault.owner = event.params.owner;
  vault.vaultIndex = event.params.vaultIndex;
  vault.createdAt = event.params.timestamp;
  vault.save();
}
