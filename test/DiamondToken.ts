import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Diamond Token", function () {
  let diamond:any, tokenFacet:any, adminFacet:any, mintBurnFacet:any;
  let owner:any, user1:any, user2:any;

  before(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy Diamond
    const Diamond = await ethers.getContractFactory("Diamond");
    diamond = await Diamond.deploy(owner.address);
    
    // Deploy Facets
    const TokenFacet = await ethers.getContractFactory("TokenFacet");
    tokenFacet = await TokenFacet.deploy();
    
    const MintBurnFacet = await ethers.getContractFactory("MintBurnFacet");
    mintBurnFacet = await MintBurnFacet.deploy();
    
    const AdminFacet = await ethers.getContractFactory("AdminFacet");
    adminFacet = await AdminFacet.deploy();

    // Add facets to Diamond - USE CORRECT SELECTORS
    const tokenSelectors = [
      "0x06fdde03", "0x95d89b41", "0x18160ddd", "0x70a08231",
      "0xa9059cbb", "0xdd62ed3e", "0x095ea7b3", "0x23b872dd"
    ];
    await diamond.diamondCut(await tokenFacet.getAddress(), tokenSelectors);

    const mintBurnSelectors = ["0x40c10f19", "0x42966c68"];
    await diamond.diamondCut(await mintBurnFacet.getAddress(), mintBurnSelectors);

    const adminSelectors = [
      "0x8da5cb5b", "0x5c975abb", "0x8456cb59", "0x3f4ba83a",
      "0xf2fde38b", "0xb119490e"  
    ];
    await diamond.diamondCut(await adminFacet.getAddress(), adminSelectors);

    // Initialize token
    const diamondAsAdmin = await ethers.getContractAt("AdminFacet", await diamond.getAddress());
    await diamondAsAdmin.initialize("Diamond Token", "DMD", ethers.parseEther("1000000"));
    
    // Get contract instances for testing
    tokenFacet = await ethers.getContractAt("TokenFacet", await diamond.getAddress());
    adminFacet = await ethers.getContractAt("AdminFacet", await diamond.getAddress());
    mintBurnFacet = await ethers.getContractAt("MintBurnFacet", await diamond.getAddress());
  });

  describe("Token Basics", function () {
    it("Should return correct name and symbol", async function () {
      expect(await tokenFacet.name()).to.equal("Diamond Token");
      expect(await tokenFacet.symbol()).to.equal("DMD");
    });

    it("Should have correct initial supply", async function () {
      expect(await tokenFacet.totalSupply()).to.equal(ethers.parseEther("1000000"));
      expect(await tokenFacet.balanceOf(owner.address)).to.equal(ethers.parseEther("1000000"));
    });
  });

  describe("Transfer Functionality", function () {
    it("Should transfer tokens between accounts", async function () {
      const amount = ethers.parseEther("100");
      
      await expect(tokenFacet.transfer(user1.address, amount))
        .to.emit(tokenFacet, "Transfer")
        .withArgs(owner.address, user1.address, amount);
      
      expect(await tokenFacet.balanceOf(owner.address)).to.equal(ethers.parseEther("999900"));
      expect(await tokenFacet.balanceOf(user1.address)).to.equal(amount);
    });

    it("Should fail transfer with insufficient balance", async function () {
      const amount = ethers.parseEther("10000000");
      await expect(tokenFacet.connect(user1).transfer(user2.address, amount))
        .to.be.revertedWith("Token: insufficient balance");
    });
  });

  describe("Mint/Burn Functionality", function () {
  it("Should mint new tokens (owner only)", async function () {
    const amount = ethers.parseEther("500");
    
    await expect(mintBurnFacet.mint(user1.address, amount))
      .to.emit(mintBurnFacet, "Mint")
      .withArgs(user1.address, amount);
    
    expect(await tokenFacet.balanceOf(user1.address)).to.equal(ethers.parseEther("600")); // 100 + 500
  });

  it("Should burn tokens", async function () {
    const amount = ethers.parseEther("50");
    
    await expect(mintBurnFacet.connect(user1).burn(amount))
      .to.emit(mintBurnFacet, "Burn")
      .withArgs(user1.address, amount);
    
    expect(await tokenFacet.balanceOf(user1.address)).to.equal(ethers.parseEther("550")); // 600 - 50
  });

  it("Should fail mint if not owner", async function () {
    await expect(mintBurnFacet.connect(user1).mint(user2.address, 100))
      .to.be.revertedWith("MintBurn: only owner can mint");
  });
});

  describe("Admin Functionality", function () {
    it("Should pause and unpause transfers", async function () {
      await adminFacet.pause();
      expect(await adminFacet.paused()).to.be.true;
      
      await expect(tokenFacet.transfer(user1.address, 100))
        .to.be.revertedWith("Token: transfers paused");
      
      await adminFacet.unpause();
      expect(await adminFacet.paused()).to.be.false;
    });

    it("Should transfer ownership", async function () {
      await adminFacet.transferOwnership(user1.address);
      expect(await adminFacet.owner()).to.equal(user1.address);
      
      // Transfer back to owner for other tests
      const adminAsUser1 = await ethers.getContractAt("AdminFacet", await diamond.getAddress(), user1);
      await adminAsUser1.transferOwnership(owner.address);
    });
  });
});