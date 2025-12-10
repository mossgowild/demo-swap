import { useState } from 'react'
import type { ReactNode } from 'react'

interface TooltipProps {
  /**
   * 触发元素的内容（鼠标移动到该元素时显示 tooltip）
   */
  children: ReactNode
  /**
   * 提示框内容
   */
  content: ReactNode
  /**
   * 提示框位置，默认在上方
   */
  position?: 'top' | 'bottom' | 'left' | 'right'
}

/**
 * Tooltip 组件
 * 在鼠标移动到 children 元素时显示提示框内容
 */
export default function Tooltip({
  children,
  content,
  position = 'top',
}: TooltipProps) {
  // 是否显示 tooltip
  const [isHovered, setIsHovered] = useState(false)

  // 根据位置获取对应的位置样式
  const getPositionStyles = () => {
    const baseStyles = cn(
      'absolute',
      'z-50',
      'bg-white',
      'rounded-[12px]',
      'p-[16px]',
      'flex',
      'flex-col',
      'gap-[8px]',
      'whitespace-nowrap',
    )

    switch (position) {
      case 'top':
        return cn(
          baseStyles,
          'bottom-full',
          'left-1/2',
          '-translate-x-1/2',
          'mb-[8px]',
        )
      case 'bottom':
        return cn(
          baseStyles,
          'top-full',
          'left-1/2',
          '-translate-x-1/2',
          'mt-[8px]',
        )
      case 'left':
        return cn(
          baseStyles,
          'right-full',
          'top-1/2',
          '-translate-y-1/2',
          'mr-[8px]',
        )
      case 'right':
        return cn(
          baseStyles,
          'left-full',
          'top-1/2',
          '-translate-y-1/2',
          'ml-[8px]',
        )
      default:
        return baseStyles
    }
  }

  return (
    <div
      className={cn('relative', 'inline-block', 'cursor-pointer')}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 触发元素 */}
      {children}

      {/* Tooltip 提示框 */}
      {isHovered && <div className={getPositionStyles()}>{content}</div>}
    </div>
  )
}
