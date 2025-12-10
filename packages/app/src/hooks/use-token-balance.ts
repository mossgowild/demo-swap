import { useAccount, useReadContract } from 'wagmi'
import { ERC20_ABI } from '@/config/contracts'

export function useTokenBalance(tokenAddress: `0x${string}`) {
  const { address } = useAccount()

  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 5000,
    },
  })
}
