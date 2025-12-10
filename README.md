# Demo Swap - Uniswap V2 学习项目

一个用于学习 Uniswap V2 机制的 monorepo 项目，包含两个包：

- `packages/contract`: Hardhat 3 智能合约，包含 Uniswap V2 Factory/Router/WETH 和测试代币
- `packages/app`: React 19 前端，演示 Swap 和 Add Liquidity 功能

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动本地 Hardhat 网络

```bash
npm run start:contract
```

这会启动本地 Hardhat 网络 (http://127.0.0.1:8545)

### 3. 部署合约（新终端）

```bash
npm run deploy:local
```

这个命令会：
- 部署所有合约（Factory, Router, WETH, TokenA, TokenB）
- 创建 TokenA/TokenB 交易对并添加初始流动性
- 将部署地址保存到 `packages/contract/deployments/localhost.json`

### 4. 启动前端应用（新终端）

```bash
npm run dev
```

访问 http://localhost:3000

### 5. 配置 MetaMask

1. 添加 Hardhat 本地网络：
   - 网络名称：`Localhost 8545`
   - RPC URL：`http://127.0.0.1:8545`
   - Chain ID：`31337`
   - 货币符号：`ETH`

2. 导入测试账户（Hardhat 默认账户，拥有 10000 ETH 和测试代币）：
   - 地址：`0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
   - 私钥：`ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

> ⚠️ **注意**：这些私钥仅用于本地测试，绝对不要在主网或任何真实网络使用！

## 项目结构

```
demo-swap/
├── packages/
│   ├── contract/           # Hardhat 3 合约项目
│   │   ├── contracts/      # Solidity 合约源码
│   │   ├── scripts/        # 部署脚本
│   │   ├── test/           # 合约测试
│   │   └── deployments/    # 部署地址（自动生成）
│   └── app/                # React 前端
│       └── src/
│           ├── components/ # UI 组件（SwapForm, LiquidityForm）
│           ├── hooks/      # React Hooks（useSwap, useLiquidity 等）
│           ├── config/     # Wagmi 和合约配置
│           └── routes/     # TanStack Router 路由
└── package.json            # Workspace 配置
```

## 功能

- **Swap**：在 TKA 和 TKB 之间交换代币，支持滑点保护
- **Add Liquidity**：向流动性池添加代币，获得 LP Token

## 技术栈

- **合约**: Solidity 0.8.x, Hardhat 3, Uniswap V2 Core/Periphery, OpenZeppelin
- **前端**: React 19, TanStack Start, TanStack Router, Wagmi 2, Viem 2, Tailwind CSS 4

## 开发命令

| 命令 | 说明 |
|------|------|
| `npm run start:contract` | 启动本地 Hardhat 网络 |
| `npm run deploy:local` | 部署合约到本地网络 |
| `npm run dev` | 启动前端开发服务器 |
| `npm test` | 运行所有测试 |

## 注意事项

本项目仅用于学习目的，不适用于生产环境。
