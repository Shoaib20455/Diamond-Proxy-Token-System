// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "../libraries/LibAppStorage.sol";

contract MintBurnFacet {
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
    
    function mint(address to, uint256 amount) public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(msg.sender == ts.owner, "MintBurn: only owner can mint");
        require(!ts.paused, "MintBurn: token paused");
        
        ts.balances[to] += amount;
        ts.totalSupply += amount;
        
        emit Mint(to, amount);
    }
    
    function burn(uint256 amount) public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(!ts.paused, "MintBurn: token paused");
        require(ts.balances[msg.sender] >= amount, "MintBurn: insufficient balance");
        
        ts.balances[msg.sender] -= amount;
        ts.totalSupply -= amount;
        
        emit Burn(msg.sender, amount);
    }
}