require("@nomicfoundation/hardhat-ethers");
const { subtask } = require("hardhat/config");
const {
  TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD,
} = require("hardhat/builtin-tasks/task-names");
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async () => ({
  compilerPath: require.resolve("solc/soljson.js"),
  isSolcJs: true,
  version: "0.8.26",
  longVersion: require("solc").version(),
}));
module.exports = {
  solidity: "0.8.26",
  paths: {
    sources: "packages/hardhat/contracts",
    tests: "packages/hardhat/test",
  },
};
