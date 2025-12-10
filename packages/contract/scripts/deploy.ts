/**
 * 部署脚本 - 部署 Uniswap V2 相关合约
 *
 * 部署顺序：
 * 1. UniswapV2Factory
 * 2. WETH9
 * 3. UniswapV2Router02
 * 4. TestToken (TokenA, TokenB)
 * 5. 创建交易对并添加初始流动性
 * 
 * 运行方式：
 * 1. 启动本地节点: npx hardhat node
 * 2. 部署: npx hardhat run scripts/deploy.ts --network localhost
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createPublicClient, createWalletClient, http, parseEther, type Address } from "viem";
import { hardhat } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

// Uniswap V2 合约 ABI 和 Bytecode
import UniswapV2FactoryJson from "@uniswap/v2-core/build/UniswapV2Factory.json" with { type: "json" };
import UniswapV2Router02Json from "@uniswap/v2-periphery/build/UniswapV2Router02.json" with { type: "json" };
import TestTokenJson from "../artifacts/contracts/TestToken.sol/TestToken.json" with { type: "json" };
import WETH9Json from "../artifacts/contracts/WETH9.sol/WETH9.json" with { type: "json" };

// Hardhat 默认测试账户私钥
const DEPLOYER_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

async function main() {
  console.log("🚀 开始部署 Uniswap V2 合约...\n");

  const account = privateKeyToAccount(DEPLOYER_PRIVATE_KEY);

  const publicClient = createPublicClient({
    chain: hardhat,
    transport: http("http://127.0.0.1:8545"),
  });

  const walletClient = createWalletClient({
    account,
    chain: hardhat,
    transport: http("http://127.0.0.1:8545"),
  });

  console.log(`📝 部署者地址: ${account.address}`);

  // 1. 部署 UniswapV2Factory
  console.log("\n1️⃣ 部署 UniswapV2Factory...");
  const factoryHash = await walletClient.deployContract({
    abi: UniswapV2FactoryJson.abi,
    bytecode: UniswapV2FactoryJson.bytecode as `0x${string}`,
    args: [account.address], // feeToSetter
  });
  const factoryReceipt = await publicClient.waitForTransactionReceipt({ hash: factoryHash });
  const factoryAddress = factoryReceipt.contractAddress!;
  console.log(`   ✅ Factory 部署成功: ${factoryAddress}`);

  // 2. 部署 WETH9
  console.log("\n2️⃣ 部署 WETH9...");
  const wethHash = await walletClient.deployContract({
    abi: WETH9Json.abi,
    bytecode: WETH9Json.bytecode as `0x${string}`,
    args: [],
  });
  const wethReceipt = await publicClient.waitForTransactionReceipt({ hash: wethHash });
  const wethAddress = wethReceipt.contractAddress!;
  console.log(`   ✅ WETH9 部署成功: ${wethAddress}`);

  // 3. 部署 UniswapV2Router02
  console.log("\n3️⃣ 部署 UniswapV2Router02...");
  const routerHash = await walletClient.deployContract({
    abi: UniswapV2Router02Json.abi,
    bytecode: UniswapV2Router02Json.bytecode as `0x${string}`,
    args: [factoryAddress, wethAddress],
  });
  const routerReceipt = await publicClient.waitForTransactionReceipt({ hash: routerHash });
  const routerAddress = routerReceipt.contractAddress!;
  console.log(`   ✅ Router 部署成功: ${routerAddress}`);

  // 4. 部署测试代币
  console.log("\n4️⃣ 部署测试代币...");
  const tokenAHash = await walletClient.deployContract({
    abi: TestTokenJson.abi,
    bytecode: TestTokenJson.bytecode as `0x${string}`,
    args: ["Token A", "TKA", 1000000n, 18],
  });
  const tokenAReceipt = await publicClient.waitForTransactionReceipt({ hash: tokenAHash });
  const tokenAAddress = tokenAReceipt.contractAddress!;
  console.log(`   ✅ TokenA 部署成功: ${tokenAAddress}`);

  const tokenBHash = await walletClient.deployContract({
    abi: TestTokenJson.abi,
    bytecode: TestTokenJson.bytecode as `0x${string}`,
    args: ["Token B", "TKB", 1000000n, 18],
  });
  const tokenBReceipt = await publicClient.waitForTransactionReceipt({ hash: tokenBHash });
  const tokenBAddress = tokenBReceipt.contractAddress!;
  console.log(`   ✅ TokenB 部署成功: ${tokenBAddress}`);

  // 5. 创建交易对
  console.log("\n5️⃣ 创建交易对...");
  await walletClient.writeContract({
    address: factoryAddress,
    abi: UniswapV2FactoryJson.abi,
    functionName: "createPair",
    args: [tokenAAddress, tokenBAddress],
  });

  // 获取交易对地址
  const pairAddress = await publicClient.readContract({
    address: factoryAddress,
    abi: UniswapV2FactoryJson.abi,
    functionName: "getPair",
    args: [tokenAAddress, tokenBAddress],
  }) as Address;
  console.log(`   ✅ TokenA-TokenB 交易对创建成功: ${pairAddress}`);

  // 6. 添加初始流动性
  console.log("\n6️⃣ 添加初始流动性...");
  const liquidityAmountA = parseEther("10000"); // 10000 TokenA
  const liquidityAmountB = parseEther("10000"); // 10000 TokenB

  // 批准 Router 使用代币
  await walletClient.writeContract({
    address: tokenAAddress,
    abi: TestTokenJson.abi,
    functionName: "approve",
    args: [routerAddress, liquidityAmountA],
  });
  await walletClient.writeContract({
    address: tokenBAddress,
    abi: TestTokenJson.abi,
    functionName: "approve",
    args: [routerAddress, liquidityAmountB],
  });

  // 添加流动性
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600); // 1小时后过期
  await walletClient.writeContract({
    address: routerAddress,
    abi: UniswapV2Router02Json.abi,
    functionName: "addLiquidity",
    args: [
      tokenAAddress,
      tokenBAddress,
      liquidityAmountA,
      liquidityAmountB,
      0n, // amountAMin
      0n, // amountBMin
      account.address,
      deadline,
    ],
  });
  console.log(`   ✅ 初始流动性添加成功: 10000 TokenA + 10000 TokenB`);

  // 保存部署结果
  const deployedContracts = {
    network: "localhost",
    deployer: account.address,
    contracts: {
      factory: factoryAddress,
      weth: wethAddress,
      router: routerAddress,
      tokenA: tokenAAddress,
      tokenB: tokenBAddress,
      pair: pairAddress,
    },
    timestamp: new Date().toISOString(),
  };

  // 确保目录存在
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const deployDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deployDir)) {
    fs.mkdirSync(deployDir, { recursive: true });
  }

  const deployPath = path.join(deployDir, "localhost.json");
  fs.writeFileSync(deployPath, JSON.stringify(deployedContracts, null, 2));
  console.log(`\n📄 部署信息已保存至: ${deployPath}`);

  console.log("\n🎉 所有合约部署完成！");
  console.log("\n📋 合约地址汇总:");
  console.log(`   Factory:  ${factoryAddress}`);
  console.log(`   WETH:     ${wethAddress}`);
  console.log(`   Router:   ${routerAddress}`);
  console.log(`   TokenA:   ${tokenAAddress}`);
  console.log(`   TokenB:   ${tokenBAddress}`);
  console.log(`   Pair:     ${pairAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
