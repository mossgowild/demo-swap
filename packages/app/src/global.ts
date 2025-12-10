import clsxLib from 'clsx'
import { twMerge } from 'tailwind-merge'

// 为 SSR 环境提供全局 cn 函数，结合 clsx 和 tailwind-merge
// clsx 用于条件类名，twMerge 用于正确处理 Tailwind 类的覆盖
if (typeof globalThis !== 'undefined') {
  ;(globalThis as any).cn = (...inputs: Array<any>) =>
    twMerge(clsxLib(...inputs))
}
