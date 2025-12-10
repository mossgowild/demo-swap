# @demo-swap/contracts

Uniswap V2 合约部署包 - 用于学习和测试目的。

## 包含的合约

- **TestToken**: 用于测试的 ERC20 代币合约
- **WETH9**: 轻量级 Wrapped Ether 实现

## 外部依赖合约（通过 npm 包引用）

- **UniswapV2Factory**: 交易对工厂合约（来自 @uniswap/v2-core）
- **UniswapV2Router02**: 路由合约（来自 @uniswap/v2-periphery）

## 快速开始

### 安装依赖

```bash
npm install
```

### 编译合约

```bash
npm run compile
```

### 运行测试

```bash
npm run test
```

### 启动本地节点

```bash
npm run start
```

### 部署到本地网络

首先在一个终端启动本地节点：

```bash
npm run start
```

然后在另一个终端运行部署脚本：

```bash
npm run deploy:local
```

部署后会在 `deployments/` 目录生成合约地址 JSON 文件。

## 目录结构

```
contracts/
├── contracts/          # Solidity 合约
│   ├── TestToken.sol   # 测试代币
│   ├── WETH9.sol       # Wrapped Ether
│   ├── TestToken.t.sol # TestToken 单元测试（Foundry 风格）
│   └── WETH9.t.sol     # WETH9 单元测试（Foundry 风格）
├── scripts/
│   └── deploy.ts       # 部署脚本
├── test/
│   ├── swap.test.ts    # Swap 集成测试
│   └── addLiquidity.test.ts  # 添加流动性集成测试
├── deployments/        # 部署结果（自动生成）
├── hardhat.config.ts   # Hardhat 配置
└── package.json
```

## 测试覆盖

- TestToken: 初始供应量、转账、授权、铸造、不同小数位
- WETH9: 存款、取款、转账、授权
- Swap: 代币兑换、价格查询、滑点保护、储备金更新
- AddLiquidity: 创建交易对、添加流动性、储备金更新、deadline 过期检查

## 许可证

本项目中的自定义合约使用 MIT 许可证。
Uniswap V2 合约使用 GPL-3.0 许可证。
