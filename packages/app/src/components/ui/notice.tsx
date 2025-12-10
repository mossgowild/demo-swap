import AlertCircle from '@/images/alert-circle.svg'
import Error from '@/images/error.svg'

export type NoticeVariant = 'info' | 'error'

export interface NoticeProps {
  /** 提示类型 */
  variant?: NoticeVariant
  /** 提示内容 */
  message: string
  /** 自定义类名 */
  className?: string
}

export default function Notice({
  variant = 'info',
  message,
  className,
}: NoticeProps) {
  const isError = variant === 'error'

  return (
    <div
      className={cn(
        'flex',
        'items-center',
        'justify-center',
        'gap-[8px]',
        'px-[9px]',
        'py-[14px]',
        isError ? 'bg-[rgba(234,52,13,0.1)]' : 'bg-[#eaeaf1]',
        className,
      )}
    >
      {/* 图标 */}
      <img
        src={isError ? Error : AlertCircle}
        alt=""
        className={cn('shrink-0', isError ? 'size-[16px]' : 'size-[20px]')}
      />

      {/* 文本内容 */}
      <p
        className={cn(
          'font-[Alexandria]',
          'font-normal',
          'text-[14px]',
          'leading-[1.5]',
          isError ? 'text-[#ea340d]' : 'text-[#555555]',
        )}
      >
        {message}
      </p>
    </div>
  )
}
