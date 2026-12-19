// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @notice One ballot per address. The three dates are fixed at deployment.
contract SlotVote {
    uint64[3] private dates;
    uint256[3] private counts;
    mapping(address => uint8) private choices;

    event VoteCast(address indexed voter, uint8 indexed slot, uint256 count);

    constructor(uint64[3] memory starts) {
        require(starts[0] > block.timestamp && starts[0] < starts[1]
            && starts[1] < starts[2], "Invalid schedule");
        dates = starts;
    }

    function results() external view returns (uint64[3] memory, uint256[3] memory, bool) {
        return (dates, counts, block.timestamp < dates[0]);
    }

    /// @return Zero for a new address, 1..3 for a submitted ballot.
    function choiceOf(address voter) external view returns (uint8) {
        return choices[voter];
    }

    function vote(uint8 slot) external {
        require(block.timestamp < dates[0], "Poll closed");
        require(slot >= 1 && slot <= 3, "Invalid slot");
        require(choices[msg.sender] == 0, "Already voted");
        choices[msg.sender] = slot;
        counts[slot - 1]++;
        emit VoteCast(msg.sender, slot, counts[slot - 1]);
    }
}
