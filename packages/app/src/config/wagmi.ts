import { createConfig, http } from 'wagmi'
import { hardhat } from 'wagmi/chains'

const localhost = {
  ...hardhat,
  id: 31337,
  name: 'Localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: { http: ['http://127.0.0.1:8545'] },
  },
} as const

export const config = createConfig({
  chains: [localhost],
  transports: {
    [localhost.id]: http('http://127.0.0.1:8545'),
  },
})

export { localhost }

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
