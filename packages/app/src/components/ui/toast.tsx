import { useEffect, useState } from 'react'

export interface ToastProps {
  /** 提示文本 */
  message: string
  /** 是否显示 */
  isOpen: boolean
  /** 自动关闭时间（毫秒），0 表示不自动关闭 */
  duration?: number
  /** 关闭回调 */
  onClose?: () => void
}

/**
 * Toast 组件
 * 居中显示白色文字，带淡入淡出动画
 */
export default function Toast({
  message,
  isOpen,
  duration = 2000,
  onClose,
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(isOpen)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
      // 下一帧开始淡入动画
      requestAnimationFrame(() => {
        setIsAnimating(true)
      })

      if (duration > 0) {
        const timer = setTimeout(() => {
          // 开始淡出动画
          setIsAnimating(false)
          // 动画时长后隐藏组件
          const animationTimer = setTimeout(() => {
            setIsVisible(false)
            onClose?.()
          }, 300) // 动画时长

          return () => clearTimeout(animationTimer)
        }, duration)

        return () => clearTimeout(timer)
      }
    }
  }, [isOpen, duration, onClose])

  if (!isVisible) {
    return null
  }

  return (
    <div
      className={cn(
        'fixed',
        'inset-0',
        'flex',
        'items-center',
        'justify-center',
        'pointer-events-none',
        'z-50',
      )}
    >
      {/* Toast 内容 - 黑色半透明背景 + 白色文字 + 淡入淡出动画 */}
      <div
        className={cn(
          'relative',
          'bg-[rgba(0,0,0,0.75)]',
          'text-white',
          'px-[24px]',
          'py-[12px]',
          'rounded-[8px]',
          'font-[Alexandria]',
          'text-[14px]',
          'leading-[1.5]',
          'max-w-[320px]',
          'text-center',
          'break-words',
          'transition-opacity',
          'duration-300',
          isAnimating ? 'opacity-100' : 'opacity-0',
        )}
      >
        {message}
      </div>
    </div>
  )
}
