import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi'
import { CONTRACTS, ROUTER_ABI } from '@/config/contracts'

export function useGetAmountsOut(
  amountIn: bigint | undefined,
  path: ReadonlyArray<`0x${string}`>,
) {
  return useReadContract({
    address: CONTRACTS.router,
    abi: ROUTER_ABI,
    functionName: 'getAmountsOut',
    args: amountIn && amountIn > 0n ? [amountIn, path] : undefined,
    query: {
      enabled: !!amountIn && amountIn > 0n && path.length >= 2,
    },
  })
}

export function useSwap() {
  const { address } = useAccount()
  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset,
  } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const swap = (
    amountIn: bigint,
    amountOutMin: bigint,
    path: ReadonlyArray<`0x${string}`>,
  ) => {
    if (!address) return

    // deadline: 20 分钟后
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200)

    writeContract({
      address: CONTRACTS.router,
      abi: ROUTER_ABI,
      functionName: 'swapExactTokensForTokens',
      args: [amountIn, amountOutMin, path, address, deadline],
    })
  }

  return {
    swap,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    reset,
  }
}
