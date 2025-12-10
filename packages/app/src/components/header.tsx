/**
 * Header 组件 - 钱包连接
 */
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { injected } from 'wagmi/connectors'
import Button from '@/components/ui/button'

export default function Header() {
  const { address, isConnected } = useAccount()
  const { connect, isPending } = useConnect()
  const { disconnect } = useDisconnect()

  // 格式化钱包地址
  const formatAddress = (addr: string) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  // 连接钱包
  const handleConnect = () => {
    connect({ connector: injected() })
  }

  return (
    <header
      className={cn(
        'bg-white',
        'border-b',
        'border-gray-200',
        'flex',
        'items-center',
        'justify-between',
        'h-16',
        'px-6',
      )}
    >
      {/* Logo */}
      <div className={cn('flex', 'items-center', 'gap-2')}>
        <span className={cn('text-xl', 'font-bold', 'text-blue-600')}>🦄</span>
        <span className={cn('text-lg', 'font-semibold')}>Demo Swap</span>
      </div>

      {/* 钱包连接按钮 */}
      <div>
        {isConnected ? (
          <div className={cn('flex', 'items-center', 'gap-4')}>
            <span className={cn('text-sm', 'text-gray-600')}>
              {formatAddress(address!)}
            </span>
            <Button
              variant="outline"
              onClick={() => disconnect()}
              className={cn('text-sm')}
            >
              Disconnect
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleConnect}
            disabled={isPending}
            className={cn('text-sm')}
          >
            {isPending ? 'Connecting...' : 'Connect Wallet'}
          </Button>
        )}
      </div>
    </header>
  )
}
