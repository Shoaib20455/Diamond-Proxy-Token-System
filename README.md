# Diamond Token

A Diamond Pattern implementation of an ERC20 token with modular facet architecture. Includes TokenFacet, MintBurnFacet, and AdminFacet for extensible token functionality.

## Setup

```shell
npm install
```

## Compile

```shell
npx hardhat compile
```

## Test

```shell
npx hardhat test
```

## Deploy

Local chain:

```shell
npx hardhat run scripts/deploy.ts
```

Sepolia (requires SEPOLIA_RPC_URL and SEPOLIA_PRIVATE_KEY):

```shell
npx hardhat run scripts/deploy.ts --network sepolia
```
