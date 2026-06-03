import { network } from "hardhat";

const { ethers } = await network.connect({
  network: "hardhatOp",
  chainType: "op",
});

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy Diamond
  const Diamond = await ethers.getContractFactory("Diamond");
  const diamond = await Diamond.deploy(deployer.address);
  await diamond.waitForDeployment();
  console.log("Diamond deployed to:", await diamond.getAddress());

  // Deploy Facets
  const TokenFacet = await ethers.getContractFactory("TokenFacet");
  const tokenFacet = await TokenFacet.deploy();
  await tokenFacet.waitForDeployment();
  console.log("TokenFacet deployed to:", await tokenFacet.getAddress());

  const MintBurnFacet = await ethers.getContractFactory("MintBurnFacet");
  const mintBurnFacet = await MintBurnFacet.deploy();
  await mintBurnFacet.waitForDeployment();
  console.log("MintBurnFacet deployed to:", await mintBurnFacet.getAddress());

  const AdminFacet = await ethers.getContractFactory("AdminFacet");
  const adminFacet = await AdminFacet.deploy();
  await adminFacet.waitForDeployment();
  console.log("AdminFacet deployed to:", await adminFacet.getAddress());

  // Add facets to Diamond
  console.log("\nAdding facets to Diamond...");
  
  // TokenFacet functions
  const tokenSelectors = [
    "0x06fdde03", // name()
    "0x95d89b41", // symbol()
    "0x18160ddd", // totalSupply()
    "0x70a08231", // balanceOf(address)
    "0xa9059cbb", // transfer(address,uint256)
    "0xdd62ed3e", // allowance(address,address)
    "0x095ea7b3", // approve(address,uint256)
    "0x23b872dd"  // transferFrom(address,address,uint256)
  ];
  
  await diamond.diamondCut(await tokenFacet.getAddress(), tokenSelectors);
  console.log("✅ TokenFacet added");

  // MintBurnFacet functions
  const mintBurnSelectors = [
    "0x40c10f19", // mint(address,uint256)
    "0x42966c68"  // burn(uint256)
  ];
  
  await diamond.diamondCut(await mintBurnFacet.getAddress(), mintBurnSelectors);
  console.log("✅ MintBurnFacet added");

  // AdminFacet functions
 const adminSelectors = [
  "0x8da5cb5b", // owner()
  "0x5c975abb", // paused()
  "0x8456cb59", // pause()
  "0x3f4ba83a", // unpause()
  "0xf2fde38b", // transferOwnership(address)
  "0xb119490e"  // initialize(string,string,uint256) ← CORRECTED!
];
  //diamondcut: diamond me naye functions add krny ka function
  await diamond.diamondCut(await adminFacet.getAddress(), adminSelectors);
  console.log("✅ AdminFacet added");

  // Initialize the token
  console.log("\nInitializing token...");
  const diamondAsAdmin = await ethers.getContractAt("AdminFacet", await diamond.getAddress());
  await diamondAsAdmin.initialize("Diamond Token", "DMD", ethers.parseEther("1000000"));
  console.log("✅ Token initialized: Diamond Token (DMD)");

  console.log("\n🎉 Diamond Token deployment complete!");
  console.log("Diamond Address:", await diamond.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});