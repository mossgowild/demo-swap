export interface SwitchProps {
  /** 是否选中 */
  checked: boolean
  /** 值变化回调 */
  onChange: (checked: boolean) => void
  /** 是否禁用 */
  disabled?: boolean
  /** 自定义类名 */
  className?: string
}

export default function Switch({
  checked,
  onChange,
  disabled = false,
  className,
}: SwitchProps) {
  const handleClick = () => {
    if (!disabled) {
      onChange(!checked)
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        'relative',
        'inline-flex',
        'items-center',
        'w-[44px]',
        'h-[24px]',
        'rounded-[200px]',
        'transition-colors',
        'duration-200',
        'cursor-pointer',
        checked ? 'bg-[#2958e4]' : 'bg-[#dddddd]',
        disabled && 'opacity-50 cursor-not-allowed',
        className,
      )}
    >
      {/* 滑块 */}
      <span
        className={cn(
          'inline-block',
          'size-[20px]',
          'bg-white',
          'rounded-[200px]',
          'transition-transform',
          'duration-200',
          checked ? 'translate-x-[22px]' : 'translate-x-[2px]',
        )}
      />
    </button>
  )
}
