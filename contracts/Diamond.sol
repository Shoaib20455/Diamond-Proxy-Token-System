// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Diamond {
    // Simple mapping approach - much more reliable
    mapping(bytes4 => address) public selectorToFacet;
    address[] public facetAddresses;
    
    address public contractOwner;
    
    constructor(address _contractOwner) {
        contractOwner = _contractOwner;
    }
    
    function diamondCut(
        address _facetAddress,
        bytes4[] memory _functionSelectors
    ) external {
        require(msg.sender == contractOwner, "Only owner can add functions");
        
        // Add to facet addresses if new
        bool isNewFacet = true;
        for (uint i = 0; i < facetAddresses.length; i++) {
            if (facetAddresses[i] == _facetAddress) {
                isNewFacet = false;
                break;
            }
        }
        
        if (isNewFacet) {
            facetAddresses.push(_facetAddress);
        }
        
        // Store function selectors
        for (uint256 i = 0; i < _functionSelectors.length; i++) {
            bytes4 selector = _functionSelectors[i];
            selectorToFacet[selector] = _facetAddress;
        }
    }
    
    // Find facet for function selector
    fallback() external payable {
        address facet = selectorToFacet[msg.sig];
        require(facet != address(0), "Diamond: Function does not exist");
        
        assembly {
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(gas(), facet, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            switch result
            case 0 { revert(0, returndatasize()) }
            default { return(0, returndatasize()) }
        }
    }
    
    receive() external payable {}
}