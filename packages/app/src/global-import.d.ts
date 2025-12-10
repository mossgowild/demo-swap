/* eslint-disable */
export {}
declare global {
  // cn 函数结合了 clsx 和 tailwind-merge
  // 接受 clsx 的参数，返回合并后的类名字符串
  const cn: (...inputs: import('clsx').ClassValue[]) => string
}
