/**
 * Swap 表单组件
 */
import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { formatUnits, parseUnits } from 'viem'
import Button from '@/components/ui/button'
import { TOKENS } from '@/config/contracts'
import { useTokenBalance } from '@/hooks/use-token-balance'
import { useAllowance, useApprove } from '@/hooks/use-allowance'
import { useGetAmountsOut, useSwap } from '@/hooks/use-swap'

type TokenKey = 'tokenA' | 'tokenB'

export default function SwapForm() {
  const { isConnected } = useAccount()
  const [inputToken, setInputToken] = useState<TokenKey>('tokenA')
  const [outputToken, setOutputToken] = useState<TokenKey>('tokenB')
  const [inputAmount, setInputAmount] = useState('')
  const [slippage, setSlippage] = useState(0.5) // 0.5%

  const inputTokenInfo = TOKENS[inputToken]
  const outputTokenInfo = TOKENS[outputToken]

  // 余额查询
  const { data: inputBalance, refetch: refetchInputBalance } = useTokenBalance(inputTokenInfo.address)
  const { data: outputBalance, refetch: refetchOutputBalance } = useTokenBalance(outputTokenInfo.address)

  // 授权状态
  const { data: allowance, refetch: refetchAllowance } = useAllowance(inputTokenInfo.address)
  const { approve, isPending: isApproving, isSuccess: approveSuccess } = useApprove(inputTokenInfo.address)

  // 解析输入金额
  const parsedInputAmount = inputAmount
    ? parseUnits(inputAmount, inputTokenInfo.decimals)
    : undefined

  // 获取预估输出
  const path = [inputTokenInfo.address, outputTokenInfo.address] as const
  const { data: amountsOut } = useGetAmountsOut(parsedInputAmount, path)
  const estimatedOutput = amountsOut?.[1]

  // Swap 执行
  const { swap, isPending: isSwapping, isSuccess: swapSuccess, error: swapError, reset } = useSwap()

  // 检查是否需要授权
  const needsApproval = parsedInputAmount && allowance !== undefined && allowance < parsedInputAmount

  // 授权成功后刷新
  useEffect(() => {
    if (approveSuccess) {
      refetchAllowance()
    }
  }, [approveSuccess, refetchAllowance])

  // Swap 成功后刷新余额
  useEffect(() => {
    if (swapSuccess) {
      refetchInputBalance()
      refetchOutputBalance()
      setInputAmount('')
      reset()
    }
  }, [swapSuccess, refetchInputBalance, refetchOutputBalance, reset])

  // 交换输入输出代币
  const handleSwitch = () => {
    setInputToken(outputToken)
    setOutputToken(inputToken)
    setInputAmount('')
  }

  // 处理授权
  const handleApprove = () => {
    if (parsedInputAmount) {
      approve(parsedInputAmount)
    }
  }

  // 处理 Swap
  const handleSwap = () => {
    if (!parsedInputAmount || !estimatedOutput) return

    // 计算最小输出（考虑滑点）
    const slippageBps = Math.floor(slippage * 100)
    const minOutput = (estimatedOutput * BigInt(10000 - slippageBps)) / 10000n

    swap(parsedInputAmount, minOutput, path)
  }

  // 设置最大输入
  const handleMax = () => {
    if (inputBalance) {
      setInputAmount(formatUnits(inputBalance, inputTokenInfo.decimals))
    }
  }

  return (
    <div className={cn('bg-white', 'rounded-lg', 'p-6', 'shadow-sm', 'w-full', 'max-w-md')}>
      <h2 className={cn('text-xl', 'font-bold', 'mb-4')}>Swap</h2>

      {/* 输入 */}
      <div className={cn('bg-gray-50', 'rounded-lg', 'p-4', 'mb-2')}>
        <div className={cn('flex', 'justify-between', 'mb-2')}>
          <span className={cn('text-sm', 'text-gray-500')}>From</span>
          <span className={cn('text-sm', 'text-gray-500')}>
            Balance: {inputBalance ? formatUnits(inputBalance, inputTokenInfo.decimals) : '0'}
          </span>
        </div>
        <div className={cn('flex', 'items-center', 'gap-2')}>
          <input
            type="number"
            value={inputAmount}
            onChange={(e) => setInputAmount(e.target.value)}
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
          <button
            onClick={handleMax}
            className={cn('text-sm', 'text-blue-500', 'hover:text-blue-600')}
          >
            MAX
          </button>
          <div className={cn('px-3', 'py-1', 'bg-gray-200', 'rounded-lg', 'font-medium')}>
            {inputTokenInfo.symbol}
          </div>
        </div>
      </div>

      {/* 切换按钮 */}
      <div className={cn('flex', 'justify-center', '-my-2', 'relative', 'z-10')}>
        <button
          onClick={handleSwitch}
          className={cn(
            'w-10',
            'h-10',
            'bg-white',
            'border',
            'border-gray-200',
            'rounded-lg',
            'flex',
            'items-center',
            'justify-center',
            'hover:bg-gray-50',
            'transition-colors'
          )}
        >
          ↓
        </button>
      </div>

      {/* 输出 */}
      <div className={cn('bg-gray-50', 'rounded-lg', 'p-4', 'mb-4')}>
        <div className={cn('flex', 'justify-between', 'mb-2')}>
          <span className={cn('text-sm', 'text-gray-500')}>To</span>
          <span className={cn('text-sm', 'text-gray-500')}>
            Balance: {outputBalance ? formatUnits(outputBalance, outputTokenInfo.decimals) : '0'}
          </span>
        </div>
        <div className={cn('flex', 'items-center', 'gap-2')}>
          <input
            type="text"
            value={estimatedOutput ? formatUnits(estimatedOutput, outputTokenInfo.decimals) : ''}
            readOnly
            placeholder="0.0"
            className={cn('flex-1', 'bg-transparent', 'text-2xl', 'outline-none')}
          />
          <div className={cn('px-3', 'py-1', 'bg-gray-200', 'rounded-lg', 'font-medium')}>
            {outputTokenInfo.symbol}
          </div>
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
      {swapError && (
        <div className={cn('text-red-500', 'text-sm', 'mb-4')}>
          {swapError.message}
        </div>
      )}

      {/* 操作按钮 */}
      {!isConnected ? (
        <Button className={cn('w-full')} disabled>
          Connect Wallet
        </Button>
      ) : needsApproval ? (
        <Button
          className={cn('w-full')}
          onClick={handleApprove}
          disabled={isApproving || !parsedInputAmount}
        >
          {isApproving ? 'Approving...' : `Approve ${inputTokenInfo.symbol}`}
        </Button>
      ) : (
        <Button
          className={cn('w-full')}
          onClick={handleSwap}
          disabled={isSwapping || !parsedInputAmount || !estimatedOutput}
        >
          {isSwapping ? 'Swapping...' : 'Swap'}
        </Button>
      )}
    </div>
  )
}
