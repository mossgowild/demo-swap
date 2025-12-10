import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi'
import { CONTRACTS, PAIR_ABI, ROUTER_ABI } from '@/config/contracts'

export function useReserves() {
  return useReadContract({
    address: CONTRACTS.pair,
    abi: PAIR_ABI,
    functionName: 'getReserves',
    query: {
      refetchInterval: 10000,
    },
  })
}

export function useLpBalance() {
  const { address } = useAccount()

  return useReadContract({
    address: CONTRACTS.pair,
    abi: PAIR_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 5000,
    },
  })
}

export function useLpTotalSupply() {
  return useReadContract({
    address: CONTRACTS.pair,
    abi: PAIR_ABI,
    functionName: 'totalSupply',
    query: {
      refetchInterval: 10000,
    },
  })
}

export function useAddLiquidity() {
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

  const addLiquidity = (
    tokenA: `0x${string}`,
    tokenB: `0x${string}`,
    amountADesired: bigint,
    amountBDesired: bigint,
    slippageBps: number = 50, // 默认 0.5% 滑点
  ) => {
    if (!address) return

    const amountAMin = (amountADesired * BigInt(10000 - slippageBps)) / 10000n
    const amountBMin = (amountBDesired * BigInt(10000 - slippageBps)) / 10000n
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200)

    writeContract({
      address: CONTRACTS.router,
      abi: ROUTER_ABI,
      functionName: 'addLiquidity',
      args: [
        tokenA,
        tokenB,
        amountADesired,
        amountBDesired,
        amountAMin,
        amountBMin,
        address,
        deadline,
      ],
    })
  }

  return {
    addLiquidity,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    reset,
  }
}
