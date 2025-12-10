/**
 * 添加流动性表单组件
 */
import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { formatUnits, parseUnits } from 'viem'
import Button from '@/components/ui/button'
import { TOKENS } from '@/config/contracts'
import { useTokenBalance } from '@/hooks/use-token-balance'
import { useAllowance, useApprove } from '@/hooks/use-allowance'
import { useAddLiquidity, useLpBalance, useReserves } from '@/hooks/use-liquidity'

export default function LiquidityForm() {
  const { isConnected } = useAccount()
  const [amountA, setAmountA] = useState('')
  const [amountB, setAmountB] = useState('')
  const [slippage, setSlippage] = useState(0.5) // 0.5%

  const tokenA = TOKENS.tokenA
  const tokenB = TOKENS.tokenB

  // 余额查询
  const { data: balanceA, refetch: refetchBalanceA } = useTokenBalance(tokenA.address)
  const { data: balanceB, refetch: refetchBalanceB } = useTokenBalance(tokenB.address)
  const { data: lpBalance, refetch: refetchLpBalance } = useLpBalance()

  // 储备金
  const { data: reserves } = useReserves()

  // 授权状态
  const { data: allowanceA, refetch: refetchAllowanceA } = useAllowance(tokenA.address)
  const { data: allowanceB, refetch: refetchAllowanceB } = useAllowance(tokenB.address)
  const { approve: approveA, isPending: isApprovingA, isSuccess: approveASuccess } = useApprove(tokenA.address)
  const { approve: approveB, isPending: isApprovingB, isSuccess: approveBSuccess } = useApprove(tokenB.address)

  // 添加流动性
  const { addLiquidity, isPending: isAdding, isSuccess: addSuccess, error: addError, reset } = useAddLiquidity()

  // 解析金额
  const parsedAmountA = amountA ? parseUnits(amountA, tokenA.decimals) : undefined
  const parsedAmountB = amountB ? parseUnits(amountB, tokenB.decimals) : undefined

  // 检查授权
  const needsApprovalA = parsedAmountA && allowanceA !== undefined && allowanceA < parsedAmountA
  const needsApprovalB = parsedAmountB && allowanceB !== undefined && allowanceB < parsedAmountB

  // 根据储备金计算另一个代币的数量
  const handleAmountAChange = (value: string) => {
    setAmountA(value)
    if (value && reserves) {
      const [reserve0, reserve1] = reserves
      if (reserve0 > 0n && reserve1 > 0n) {
        const amountABig = parseUnits(value, tokenA.decimals)
        // 假设 tokenA 是 token0
        const amountBBig = (amountABig * reserve1) / reserve0
        setAmountB(formatUnits(amountBBig, tokenB.decimals))
      }
    }
  }

  const handleAmountBChange = (value: string) => {
    setAmountB(value)
    if (value && reserves) {
      const [reserve0, reserve1] = reserves
      if (reserve0 > 0n && reserve1 > 0n) {
        const amountBBig = parseUnits(value, tokenB.decimals)
        const amountABig = (amountBBig * reserve0) / reserve1
        setAmountA(formatUnits(amountABig, tokenA.decimals))
      }
    }
  }

  // 授权成功后刷新
  useEffect(() => {
    if (approveASuccess) refetchAllowanceA()
    if (approveBSuccess) refetchAllowanceB()
  }, [approveASuccess, approveBSuccess, refetchAllowanceA, refetchAllowanceB])

  // 添加成功后刷新
  useEffect(() => {
    if (addSuccess) {
      refetchBalanceA()
      refetchBalanceB()
      refetchLpBalance()
      setAmountA('')
      setAmountB('')
      reset()
    }
  }, [addSuccess, refetchBalanceA, refetchBalanceB, refetchLpBalance, reset])

  // 处理授权
  const handleApproveA = () => {
    if (parsedAmountA) approveA(parsedAmountA)
  }

  const handleApproveB = () => {
    if (parsedAmountB) approveB(parsedAmountB)
  }

  // 处理添加流动性
  const handleAddLiquidity = () => {
    if (!parsedAmountA || !parsedAmountB) return

    const slippageBps = Math.floor(slippage * 100)
    addLiquidity(tokenA.address, tokenB.address, parsedAmountA, parsedAmountB, slippageBps)
  }

  return (
    <div className={cn('bg-white', 'rounded-lg', 'p-6', 'shadow-sm', 'w-full', 'max-w-md')}>
      <h2 className={cn('text-xl', 'font-bold', 'mb-4')}>Add Liquidity</h2>

      {/* Token A 输入 */}
      <div className={cn('bg-gray-50', 'rounded-lg', 'p-4', 'mb-2')}>
        <div className={cn('flex', 'justify-between', 'mb-2')}>
          <span className={cn('text-sm', 'text-gray-500')}>{tokenA.symbol}</span>
          <span className={cn('text-sm', 'text-gray-500')}>
            Balance: {balanceA ? formatUnits(balanceA, tokenA.decimals) : '0'}
          </span>
        </div>
        <div className={cn('flex', 'items-center', 'gap-2')}>
          <input
            type="number"
            value={amountA}
            onChange={(e) => handleAmountAChange(e.target.value)}
            placeholder="0.0"
            className={cn(
              'flex-1',
              'bg-transparent',
              'text-2xl',
              'outline-none',
              '[appearance:textfield]',
              '[&::-webkit-outer-spin-button]:appearance-none',
              '[&::-webkit-inner-spin-button]:appearance-none'
            )}
          />
          <div className={cn('px-3', 'py-1', 'bg-gray-200', 'rounded-lg', 'font-medium')}>
            {tokenA.symbol}
          </div>
        </div>
      </div>

      {/* Plus 图标 */}
      <div className={cn('flex', 'justify-center', 'py-2')}>
        <span className={cn('text-2xl', 'text-gray-400')}>+</span>
      </div>

      {/* Token B 输入 */}
      <div className={cn('bg-gray-50', 'rounded-lg', 'p-4', 'mb-4')}>
        <div className={cn('flex', 'justify-between', 'mb-2')}>
          <span className={cn('text-sm', 'text-gray-500')}>{tokenB.symbol}</span>
          <span className={cn('text-sm', 'text-gray-500')}>
            Balance: {balanceB ? formatUnits(balanceB, tokenB.decimals) : '0'}
          </span>
        </div>
        <div className={cn('flex', 'items-center', 'gap-2')}>
          <input
            type="number"
            value={amountB}
            onChange={(e) => handleAmountBChange(e.target.value)}
            placeholder="0.0"
            className={cn(
              'flex-1',
              'bg-transparent',
              'text-2xl',
              'outline-none',
              '[appearance:textfield]',
              '[&::-webkit-outer-spin-button]:appearance-none',
              '[&::-webkit-inner-spin-button]:appearance-none'
            )}
          />
          <div className={cn('px-3', 'py-1', 'bg-gray-200', 'rounded-lg', 'font-medium')}>
            {tokenB.symbol}
          </div>
        </div>
      </div>

      {/* LP Token 信息 */}
      <div className={cn('bg-blue-50', 'rounded-lg', 'p-4', 'mb-4')}>
        <div className={cn('flex', 'justify-between', 'text-sm')}>
          <span className={cn('text-gray-600')}>Your LP Tokens</span>
          <span className={cn('font-medium')}>
            {lpBalance ? formatUnits(lpBalance, 18) : '0'}
          </span>
        </div>
      </div>

      {/* 滑点设置 */}
      <div className={cn('flex', 'items-center', 'justify-between', 'mb-4', 'text-sm')}>
        <span className={cn('text-gray-500')}>Slippage Tolerance</span>
        <div className={cn('flex', 'gap-2')}>
          {[0.5, 1, 3].map((s) => (
            <button
              key={s}
              onClick={() => setSlippage(s)}
              className={cn(
                'px-2',
                'py-1',
                'rounded',
                slippage === s ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200'
              )}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      {/* 错误提示 */}
      {addError && (
        <div className={cn('text-red-500', 'text-sm', 'mb-4')}>
          {addError.message}
        </div>
      )}

      {/* 操作按钮 */}
      {!isConnected ? (
        <Button className={cn('w-full')} disabled>
          Connect Wallet
        </Button>
      ) : needsApprovalA ? (
        <Button
          className={cn('w-full')}
          onClick={handleApproveA}
          disabled={isApprovingA}
        >
          {isApprovingA ? 'Approving...' : `Approve ${tokenA.symbol}`}
        </Button>
      ) : needsApprovalB ? (
        <Button
          className={cn('w-full')}
          onClick={handleApproveB}
          disabled={isApprovingB}
        >
          {isApprovingB ? 'Approving...' : `Approve ${tokenB.symbol}`}
        </Button>
      ) : (
        <Button
          className={cn('w-full')}
          onClick={handleAddLiquidity}
          disabled={isAdding || !parsedAmountA || !parsedAmountB}
        >
          {isAdding ? 'Adding Liquidity...' : 'Add Liquidity'}
        </Button>
      )}
    </div>
  )
}
