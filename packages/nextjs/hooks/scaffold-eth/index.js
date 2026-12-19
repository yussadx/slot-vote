import scaffoldConfig from "../../scaffold.config";
export { useDeployedContractInfo } from "./useDeployedContractInfo";
export { useScaffoldReadContract } from "./useScaffoldReadContract";
export function useSelectedNetwork() {
  return scaffoldConfig.targetNetworks[0];
}
