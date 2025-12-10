import type { ReactNode } from 'react'

interface DialogProps {
  // 是否打开对话框
  isOpen: boolean
  // 对话框内容（包括图标、标题、描述、按钮等）
  content: ReactNode
  // 是否显示关闭按钮
  showCloseButton?: boolean
  // 关闭回调（点击遮罩、ESC、关闭按钮）
  onClose?: () => void
  // 是否允许点击遮罩关闭
  closeOnBackdropClick?: boolean
}

/**
 * 通用弹框组件
 * 支持任意内容的对话框显示
 */
export default function Dialog({
  isOpen,
  content,
  showCloseButton = false,
  onClose,
  closeOnBackdropClick = true,
}: DialogProps) {
  if (!isOpen) {
    return null
  }

  // 处理点击背景时的关闭逻辑
  const handleBackdropClick = () => {
    if (closeOnBackdropClick && onClose) {
      onClose()
    }
  }

  // 处理 ESC 键关闭
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && closeOnBackdropClick && onClose) {
      onClose()
    }
  }

  return (
    <div
      className={cn(
        'fixed',
        'inset-0',
        'z-50',
        'flex',
        'items-center',
        'justify-center',
      )}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="presentation"
    >
      {/* 背景遮罩层 */}
      <div
        className={cn(
          'absolute',
          'inset-0',
          'bg-[rgba(0,0,0,0.4)]',
          'pointer-events-none',
        )}
        aria-hidden="true"
      />

      {/* 对话框内容 */}
      <div
        className={cn(
          'relative',
          'z-10',
          'w-[520px]',
          'bg-[#f3f3f3]',
          'border',
          'border-[rgba(255,255,255,0.1)]',
          'rounded-[16px]',
        )}
        role="dialog"
        aria-labelledby="dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        {/* 内容容器 */}
        <div
          className={cn(
            'flex',
            'flex-col',
            'items-center',
            'px-[40px]',
            'py-[40px]',
            'rounded-[16px]',
          )}
        >
          {/* 对话框内容 */}
          {content}
        </div>

        {/* 关闭按钮 */}
        {showCloseButton && onClose && (
          <button
            onClick={onClose}
            className={cn(
              'absolute',
              'top-[16px]',
              'right-[16px]',
              'size-[32px]',
              'flex',
              'items-center',
              'justify-center',
              'rounded-full',
              'bg-white',
              'text-[#141414]',
              'hover:bg-[#f0f0f0]',
              'transition-colors',
              'z-20',
              'cursor-pointer',
            )}
            aria-label="关闭对话框"
          >
            <svg className={cn('size-[12px]')} viewBox="0 0 16 16" fill="none">
              <path
                d="M2 2L14 14M14 2L2 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
