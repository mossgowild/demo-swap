import type { ReactNode } from 'react'

export interface TabItem {
  label: string
  value: string
  content?: ReactNode
}

export interface TabsProps {
  items: Array<TabItem>
  value: string
  onChange: (value: string) => void
  className?: string
}

export default function Tabs({ items, value, onChange, className }: TabsProps) {
  const activeTab = items.find((item) => item.value === value)

  return (
    <div className={className}>
      {/* Tab List */}
      <div
        className={cn(
          'flex',
          'items-center',
          'gap-[10px]',
          'p-[4px]',
          'border',
          'border-solid',
          'border-[#dddddd]',
          'bg-[#f3f3f3]',
          'rounded-[12px]',
        )}
      >
        {items.map((item) => {
          const isActive = item.value === value

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={cn(
                'flex',
                'flex-1',
                'items-center',
                'justify-center',
                'gap-[10px]',
                'rounded-[12px]',
                'px-[8px]',
                'py-[8px]',
                'cursor-pointer',
                'min-w-0',
                'min-h-0',
                'transition-colors',
                'duration-200',
                'border-transparent',
                isActive && 'bg-[rgba(41,88,228,0.06)]',
                isActive && 'border',
                isActive && 'border-solid',
                isActive && 'border-[rgba(41,88,228,0.2)]!',
              )}
            >
              <span
                className={cn(
                  'font-[Alexandria]',
                  'font-normal',
                  'text-[14px]',
                  'leading-[22px]',
                  'whitespace-nowrap',
                  isActive ? 'text-[#2958e4]' : 'text-[#555555]',
                )}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab?.content && (
        <div className={cn('mt-[16px]')}>{activeTab.content}</div>
      )}
    </div>
  )
}
