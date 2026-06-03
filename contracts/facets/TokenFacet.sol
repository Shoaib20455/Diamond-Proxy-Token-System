// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "../libraries/LibAppStorage.sol";

contract TokenFacet {
    event Transfer(address indexed from, address indexed to, uint256 value);
    
    function name() public view returns (string memory) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.name;
    }
    
    function symbol() public view returns (string memory) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.symbol;
    }
    
    function totalSupply() public view returns (uint256) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.totalSupply;
    }
    
    function balanceOf(address account) public view returns (uint256) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.balances[account];
    }
    
    function transfer(address to, uint256 amount) public returns (bool) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(!ts.paused, "Token: transfers paused");
        require(ts.balances[msg.sender] >= amount, "Token: insufficient balance");
        
        ts.balances[msg.sender] -= amount;
        ts.balances[to] += amount;
        
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function allowance(address owner, address spender) public view returns (uint256) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        return ts.allowances[owner][spender];
    }
    
    function approve(address spender, uint256 amount) public returns (bool) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        ts.allowances[msg.sender][spender] = amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        LibAppStorage.TokenStorage storage ts = LibAppStorage.getTokenStorage();
        require(!ts.paused, "Token: transfers paused");
        require(ts.balances[from] >= amount, "Token: insufficient balance");
        require(ts.allowances[from][msg.sender] >= amount, "Token: insufficient allowance");
        
        ts.allowances[from][msg.sender] -= amount;
        ts.balances[from] -= amount;
        ts.balances[to] += amount;
        
        emit Transfer(from, to, amount);
        return true;
    }
}