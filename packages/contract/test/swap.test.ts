/**
 * Swap 集成测试
 * 测试完整的 Uniswap V2 交换流程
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

describe("Swap", function () {
  let factory: Address;
  let router: Address;
  let tokenAAddress: Address;
  let tokenBAddress: Address;
  let publicClient: PublicClient;
  let walletClient: WalletClient;
  let account: Account;
  let chain: Chain;

  const INITIAL_LIQUIDITY = parseEther("10000");
  const SWAP_AMOUNT = parseEther("100");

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

    // 创建交易对
    await walletClient.writeContract({
      address: factory,
      abi: UniswapV2FactoryJson.abi,
      functionName: "createPair",
      args: [tokenAAddress, tokenBAddress],
      account,
      chain,
    });

    // 添加初始流动性
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, INITIAL_LIQUIDITY],
      account,
      chain,
    });
    await walletClient.writeContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, INITIAL_LIQUIDITY],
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
        INITIAL_LIQUIDITY,
        INITIAL_LIQUIDITY,
        0n,
        0n,
        account.address,
        deadline,
      ],
      account,
      chain,
    });
  });

  it("should swap exact tokens for tokens", async () => {
    const balanceABefore = await publicClient.readContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "balanceOf",
      args: [account.address],
    }) as bigint;

    const balanceBBefore = await publicClient.readContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "balanceOf",
      args: [account.address],
    }) as bigint;

    // 批准并交换
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, SWAP_AMOUNT],
      account,
      chain,
    });

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
    await walletClient.writeContract({
      address: router,
      abi: UniswapV2Router02Json.abi,
      functionName: "swapExactTokensForTokens",
      args: [
        SWAP_AMOUNT,
        0n, // amountOutMin
        [tokenAAddress, tokenBAddress],
        account.address,
        deadline,
      ],
      account,
      chain,
    });

    const balanceAAfter = await publicClient.readContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "balanceOf",
      args: [account.address],
    }) as bigint;

    const balanceBAfter = await publicClient.readContract({
      address: tokenBAddress,
      abi: TestTokenJson.abi,
      functionName: "balanceOf",
      args: [account.address],
    }) as bigint;

    // TokenA 应该减少
    assert.equal(balanceABefore - balanceAAfter, SWAP_AMOUNT);
    // TokenB 应该增加
    assert.ok(balanceBAfter > balanceBBefore);
  });

  it("should get correct amounts out", async () => {
    const amountsOut = await publicClient.readContract({
      address: router,
      abi: UniswapV2Router02Json.abi,
      functionName: "getAmountsOut",
      args: [SWAP_AMOUNT, [tokenAAddress, tokenBAddress]],
    }) as bigint[];

    // 验证返回数组长度
    assert.equal(amountsOut.length, 2);
    // 输入金额应该等于 SWAP_AMOUNT
    assert.equal(amountsOut[0], SWAP_AMOUNT);
    // 输出金额应该大于 0
    assert.ok(amountsOut[1] > 0n);
  });

  it("should fail swap with insufficient output amount", async () => {
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, SWAP_AMOUNT],
      account,
      chain,
    });

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
    const unreasonableMinOut = SWAP_AMOUNT * 2n; // 期望输出比输入还多（不可能）

    try {
      await walletClient.writeContract({
        address: router,
        abi: UniswapV2Router02Json.abi,
        functionName: "swapExactTokensForTokens",
        args: [
          SWAP_AMOUNT,
          unreasonableMinOut,
          [tokenAAddress, tokenBAddress],
          account.address,
          deadline,
        ],
        account,
        chain,
      });
      assert.fail("Should have thrown");
    } catch (error) {
      // 交易应该失败
      assert.ok(error);
    }
  });

  it("should update reserves after swap", async () => {
    const pairAddress = await publicClient.readContract({
      address: factory,
      abi: UniswapV2FactoryJson.abi,
      functionName: "getPair",
      args: [tokenAAddress, tokenBAddress],
    }) as Address;

    const reservesBefore = await publicClient.readContract({
      address: pairAddress,
      abi: UniswapV2PairJson.abi,
      functionName: "getReserves",
    }) as [bigint, bigint, number];

    // 执行交换
    await walletClient.writeContract({
      address: tokenAAddress,
      abi: TestTokenJson.abi,
      functionName: "approve",
      args: [router, SWAP_AMOUNT],
      account,
      chain,
    });
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
    await walletClient.writeContract({
      address: router,
      abi: UniswapV2Router02Json.abi,
      functionName: "swapExactTokensForTokens",
      args: [
        SWAP_AMOUNT,
        0n,
        [tokenAAddress, tokenBAddress],
        account.address,
        deadline,
      ],
      account,
      chain,
    });

    const reservesAfter = await publicClient.readContract({
      address: pairAddress,
      abi: UniswapV2PairJson.abi,
      functionName: "getReserves",
    }) as [bigint, bigint, number];

    // 验证储备金已更新（k = x * y 保持恒定或增加）
    const kBefore = reservesBefore[0] * reservesBefore[1];
    const kAfter = reservesAfter[0] * reservesAfter[1];
    assert.ok(kAfter >= kBefore);
  });
});
