import type { ReactNode } from 'react'

export interface FlowStep {
  /** 步骤标题 */
  title: string
  /** 是否已完成 */
  active?: boolean
  completed?: boolean
  /** 额外信息（由调用者自定义渲染） */
  extra?: ReactNode
}

export interface FlowProps {
  /** 步骤列表 */
  steps: Array<FlowStep>
  /** 自定义类名 */
  className?: string
}

export default function Flow({ steps, className }: FlowProps) {
  return (
    <div className={cn('flex', 'flex-col', 'gap-[8px]', 'py-0', className)}>
      {steps.map((step, index) => {
        return (
          <div
            key={index}
            className={cn('flex', 'gap-[12px]', 'items-start', 'w-full')}
          >
            {/* 左侧：状态指示器和连接线 */}
            <div
              className={cn('flex', 'flex-col', 'gap-[8px]', 'items-center')}
            >
              {/* 状态框 */}
              <div
                className={cn(
                  'flex',
                  'items-center',
                  'justify-center',
                  'h-[20px]',
                  'w-[16px]',
                  'pt-[4px]',
                )}
              >
                <div
                  className={cn(
                    'flex',
                    'items-center',
                    'justify-center',
                    'size-[16px]',
                    'border-2',
                    'border-solid',
                    'rounded-[2px]',
                    step.active || step.completed
                      ? 'border-[#5cb853] bg-white'
                      : 'border-[#bbbcbe] bg-[#dddddd]',
                  )}
                >
                  {step.completed && (
                    <svg
                      width="10"
                      height="8"
                      viewBox="0 0 10 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 4L3.5 6.5L9 1"
                        stroke="#5cb853"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {step.active && !step.completed && (
                    <div className="size-[6px] rounded-full bg-[#5cb853]" />
                  )}
                </div>
              </div>

              {/* 连接线（最后一个步骤不显示） */}
              {!(index === steps.length - 1) && (
                <div
                  className={cn(
                    'flex-1',
                    'w-[1px]',
                    'min-h-[96px]',
                    'bg-[#dddddd]',
                  )}
                />
              )}
            </div>

            {/* 右侧：内容 */}
            <div className={cn('flex', 'flex-col', 'gap-[4px]')}>
              {/* 步骤标题 */}
              <p
                className={cn(
                  'font-[Alexandria]',
                  'font-normal',
                  'text-[16px]',
                  'leading-[1.5]',
                  step.active || step.completed
                    ? 'text-[#555555]'
                    : 'text-[#bbbcbe]',
                )}
              >
                {step.title}
              </p>

              {/* 额外信息 */}
              {step.extra && <div>{step.extra}</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
