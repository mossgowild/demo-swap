import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  // 按钮变体：default（黑色），outline（透明带边框），ghost（透明无边框），link（链接样式）
  variant?: 'default' | 'outline' | 'ghost' | 'link'
  children: ReactNode
}

export default function Button({
  variant = 'default',
  children,
  className,
  ...props
}: ButtonProps) {
  // 基础样式（包含默认的边距和圆角）
  const baseStyles = cn(
    'flex',
    'items-center',
    'justify-center',
    'font-[Alexandria]',
    'transition-all',
    'cursor-pointer',
    'disabled:cursor-not-allowed',
    'px-[8px]',
    'py-[12px]',
    'rounded-[12px]',
    'text-[14px]',
  )

  // 变体样式
  const variantStyles = {
    default: cn(
      'bg-[#141414]',
      'text-[#f3f0eb]',
      'hover:bg-[#2a2a2a]',
      'active:bg-[#000000]',
      'disabled:bg-[#bbbcbe]',
      'disabled:text-[#eaeaf1]',
      'disabled:opacity-60',
    ),
    outline: cn(
      'bg-transparent',
      'text-[#1d1a19]',
      'border',
      'border-solid',
      'border-[rgba(41,88,228,0.2)]',
      'hover:bg-[#f9f9f9]',
      'active:bg-[#f0f0f0]',
      'disabled:opacity-50',
    ),
    ghost: cn(
      'bg-transparent',
      'text-[#888888]',
      'border-none',
      'p-0',
      'hover:text-[#666666]',
      'active:text-[#444444]',
      'disabled:opacity-50',
    ),
    link: cn(
      'bg-transparent',
      'text-[#888888]',
      'border-none',
      'p-0',
      'px-0',
      'py-0',
      'rounded-none',
      'text-[inherit]',
      'hover:text-[#666666]',
      'active:text-[#555555]',
      'disabled:opacity-50',
    ),
  }

  return (
    <button
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </button>
  )
}
