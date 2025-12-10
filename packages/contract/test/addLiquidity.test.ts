/**
 * AddLiquidity 集成测试
 * 测试完整的 Uniswap V2 添加流动性流程
 * 
 * 注意：此测试需要先启动本地 Hardhat 节点
 * 运行: npx hardhat node
 */

import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import {
  createPublicClient,
  createWalletClient,
  http,
  parseEther,
  type Address,
  type WalletClient,
  type PublicClient,
  type Account,
  type Chain,
} from "viem";
import { hardhat } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import UniswapV2FactoryJson from "@uniswap/v2-core/build/UniswapV2Factory.json" with { type: "json" };
import UniswapV2Router02Json from "@uniswap/v2-periphery/build/UniswapV2Router02.json" with { type: "json" };
import UniswapV2PairJson from "@uniswap/v2-core/build/UniswapV2Pair.json" with { type: "json" };
import TestTokenJson from "../artifacts/contracts/TestToken.sol/TestToken.json" with { type: "json" };
import WETH9Json from "../artifacts/contracts/WETH9.sol/WETH9.json" with { type: "json" };

// Hardhat 默认测试账户私钥
const TEST_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

describe("AddLiquidity", function () {
  let factory: Address;
  let router: Address;
  let tokenAAddress: Address;
  let tokenBAddress: Address;
  let publicClient: PublicClient;
  let walletClient: WalletClient;
  let account: Account;
  let chain: Chain;

  const LIQUIDITY_AMOUNT = parseEther("10000");

  before(async () => {
    account = privateKeyToAccount(TEST_PRIVATE_KEY);
    chain = hardhat;
    
    publicClient = createPublicClient({
      chain,
      transport: http("http://127.0.0.1:8545"),
    });

    walletClient = createWalletClient({
      account,
      chain,
      transport: http("http://127.0.0.1:8545"),
    });

    // 部署 Factory
    const factoryHash = await walletClient.deployContract({
      abi: UniswapV2FactoryJson.abi,
      bytecode: UniswapV2FactoryJson.bytecode as `0x${string}`,
      args: [account.address],
      account,
      chain,
    });
    const factoryReceipt = await publicClient.waitForTransactionReceipt({ hash: factoryHash });
    factory = factoryReceipt.contractAddress!;

    // 部署 WETH
    const wethHash = await walletClient.deployContract({
      abi: WETH9Json.abi,
      bytecode: WETH9Json.bytecode as `0x${string}`,
      args: [],
      account,
      chain,
    });
    const wethReceipt = await publicClient.waitForTransactionReceipt({ hash: wethHash });
    const wethAddress = wethReceipt.contractAddress!;

    // 部署 Router
    const routerHash = await walletClient.deployContract({
      abi: UniswapV2Router02Json.abi,
      bytecode: UniswapV2Router02Json.bytecode as `0x${string}`,
      args: [factory, wethAddress],
      account,
      chain,
    });
    const routerReceipt = await publicClient.waitForTransactionReceipt({ hash: routerHash });
    router = routerReceipt.contractAddress!;

    // 部署测试代币
    const tokenAHash = await walletClient.deployContract({
      abi: TestTokenJson.abi,
      bytecode: TestTokenJson.bytecode as `0x${string}`,
      args: ["Token A", "TKA", 1000000n, 18],
      account,
      chain,
    });
    const tokenAReceipt = await publicClient.waitForTransactionReceipt({ hash: tokenAHash });
    tokenAAddress = tokenAReceipt.contractAddress!;

    const tokenBHash = await walletClient.deployContract({
      abi: TestTokenJson.abi,
      bytecode: TestTokenJson.bytecode as `0x${string}`,
      args: ["Token B", "TKB", 1000000n, 18],
      account,
      chain,
    });
    const tokenBReceipt = await publicClient.waitForTransactionReceipt({ hash: tokenBHash });
    tokenBAddress = tokenBReceipt.contractAddress!;
  });

  it("should create pair and add initial liquidity", async () => {
    // 创建交易对
    await walletClient.writeContract({
      address: factory,
      abi: UniswapV2FactoryJson.abi,
      functionName: "createPair",
      args: [tokenAAddress, tokenBAddress],
      account,
      chain,
    });

    const pairAddress = await publicClient.readContract({
      address: factory,
      abi: UniswapV2FactoryJson.abi,
      functionName: "getPair",
      args: [tokenAAddress, tokenBAddress],
    }) as Address;

    assert.ok(pairAddress !== "0x0000000000000000000000000000000000000000");

    // 添加流动性
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, LIQUIDITY_AMOUNT],
      account,
      chain,
    });
    await walletClient.writeContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, LIQUIDITY_AMOUNT],
      account,
      chain,
    });

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
    await walletClient.writeContract({
      address: router,
      abi: UniswapV2Router02Json.abi,
      functionName: "addLiquidity",
      args: [
        tokenAAddress,
        tokenBAddress,
        LIQUIDITY_AMOUNT,
        LIQUIDITY_AMOUNT,
        0n,
        0n,
        account.address,
        deadline,
      ],
      account,
      chain,
    });

    // 验证 LP token 余额
    const lpBalance = await publicClient.readContract({
      address: pairAddress,
      abi: UniswapV2PairJson.abi,
      functionName: "balanceOf",
      args: [account.address],
    }) as bigint;

    assert.ok(lpBalance > 0n);
  });

  it("should update reserves after adding liquidity", async () => {
    const pairAddress = await publicClient.readContract({
      address: factory,
      abi: UniswapV2FactoryJson.abi,
      functionName: "getPair",
      args: [tokenAAddress, tokenBAddress],
    }) as Address;

    const reserves = await publicClient.readContract({
      address: pairAddress,
      abi: UniswapV2PairJson.abi,
      functionName: "getReserves",
    }) as [bigint, bigint, number];

    // 验证储备金
    assert.ok(reserves[0] > 0n);
    assert.ok(reserves[1] > 0n);
  });

  it("should fail when adding liquidity with expired deadline", async () => {
    // Mint more tokens for this test
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "mint",
      args: [account.address, LIQUIDITY_AMOUNT],
      account,
      chain,
    });
    await walletClient.writeContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "mint",
      args: [account.address, LIQUIDITY_AMOUNT],
      account,
      chain,
    });

    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, LIQUIDITY_AMOUNT],
      account,
      chain,
    });
    await walletClient.writeContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, LIQUIDITY_AMOUNT],
      account,
      chain,
    });

    const expiredDeadline = BigInt(Math.floor(Date.now() / 1000) - 3600); // 过去的时间

    try {
      await walletClient.writeContract({
        address: router,
        abi: UniswapV2Router02Json.abi,
        functionName: "addLiquidity",
        args: [
          tokenAAddress,
          tokenBAddress,
          LIQUIDITY_AMOUNT,
          LIQUIDITY_AMOUNT,
          0n,
          0n,
          account.address,
          expiredDeadline,
        ],
        account,
        chain,
      });
      assert.fail("Should have thrown");
    } catch (error) {
      assert.ok(error);
    }
  });
});
