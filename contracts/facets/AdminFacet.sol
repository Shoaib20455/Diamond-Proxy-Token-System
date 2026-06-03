// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "../libraries/LibAppStorage.sol";

contract AdminFacet {
    event Paused(address account);
    event Unpaused(address account);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    function owner() public view returns (address) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.owner;
    }
    
    function paused() public view returns (bool) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.paused;
    }
    
    function pause() public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(msg.sender == ts.owner, "Admin: only owner can pause");
        require(!ts.paused, "Admin: already paused");
        
        ts.paused = true;
        emit Paused(msg.sender);
    }
    
    function unpause() public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(msg.sender == ts.owner, "Admin: only owner can unpause");
        require(ts.paused, "Admin: not paused");
        
        ts.paused = false;
        emit Unpaused(msg.sender);
    }
    
    function transferOwnership(address newOwner) public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(msg.sender == ts.owner, "Admin: only owner can transfer");
        require(newOwner != address(0), "Admin: new owner is zero address");
        
        emit OwnershipTransferred(ts.owner, newOwner);
        ts.owner = newOwner;
    }
    
    // Initialize token (only call once after deployment)
    function initialize(string memory _name, string memory _symbol, uint256 _initialSupply) public {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(ts.owner == address(0), "Admin: already initialized");
        
        ts.name = _name;
        ts.symbol = _symbol;
        ts.totalSupply = _initialSupply;
        ts.balances[msg.sender] = _initialSupply;
        ts.owner = msg.sender;
        ts.paused = false;
    }
}