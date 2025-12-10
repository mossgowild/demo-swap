/**
 * 首页 - Swap 和 Liquidity 功能
 */
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import SwapForm from '@/components/swap-form'
import LiquidityForm from '@/components/liquidity-form'

export const Route = createFileRoute('/')({ component: Index })

function Index() {
  const [activeTab, setActiveTab] = useState<'swap' | 'liquidity'>('swap')

  return (
    <div className={cn('flex', 'flex-col', 'items-center', 'justify-center', 'min-h-full', 'p-8')}>
      <div className={cn('w-full', 'max-w-md')}>
        {/* Tab 切换 */}
        <div className={cn('flex', 'gap-2', 'mb-4')}>
          <button
            onClick={() => setActiveTab('swap')}
            className={cn(
              'flex-1',
              'py-2',
              'px-4',
              'rounded-lg',
              'font-medium',
              'transition-colors',
              activeTab === 'swap'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            Swap
          </button>
          <button
            onClick={() => setActiveTab('liquidity')}
            className={cn(
              'flex-1',
              'py-2',
              'px-4',
              'rounded-lg',
              'font-medium',
              'transition-colors',
              activeTab === 'liquidity'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            Liquidity
          </button>
        </div>

        {/* 表单内容 */}
        {activeTab === 'swap' ? <SwapForm /> : <LiquidityForm />}
      </div>
    </div>
  )
}
