// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

library LibAppStorage {
    bytes32 constant TOKEN_STORAGE_POSITION = keccak256("diamond.token.storage");
    
    struct TokenStorage {
        mapping(address => uint256) balances;
        mapping(address => mapping(address => uint256)) allowances;
        string name;
        string symbol;
        uint256 totalSupply;
        bool paused;
        address owner;
    }
    
    function getTokenStorage() internal pure returns (TokenStorage storage ts) {
        bytes32 position = TOKEN_STORAGE_POSITION;
        assembly {
            ts.slot := position
        }
    }
}