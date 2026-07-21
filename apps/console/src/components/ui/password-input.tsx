import { cva, type VariantProps } from 'class-variance-authority'
import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const passwordInputVariants = cva('', {
  variants: {
    variant: {
      default: '',
      confirm: '',
      login: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export interface PasswordInputProps
  extends
    Omit<React.ComponentProps<'input'>, 'type'>,
    VariantProps<typeof passwordInputVariants> {
  showStrengthMeter?: boolean
  confirmPasswordValue?: string
  icon?: LucideIcon
}

interface PasswordRequirement {
  label: string
  test: (password: string) => boolean
}

const passwordRequirements: PasswordRequirement[] = [
  { label: 'At least 8 characters', test: (pwd) => pwd.length >= 8 },
  { label: 'At least one uppercase letter', test: (pwd) => /[A-Z]/.test(pwd) },
  { label: 'At least one lowercase letter', test: (pwd) => /[a-z]/.test(pwd) },
  { label: 'At least one number', test: (pwd) => /[0-9]/.test(pwd) },
  {
    label: 'At least one special character',
    test: (pwd) => /[^A-Za-z0-9]/.test(pwd),
  },
]

function getPasswordStrength(password: string): {
  strength: 'weak' | 'medium' | 'strong'
  score: number
} {
  const requirementsMet = passwordRequirements.filter((req) =>
    req.test(password),
  ).length
  const score = requirementsMet

  if (score <= 2) return { strength: 'weak', score }
  if (score <= 4) return { strength: 'medium', score }
  return { strength: 'strong', score }
}

function PasswordStrengthMeter({ password }: { password: string }) {
  const { strength } = getPasswordStrength(password)
  const requirements = passwordRequirements.map((req) => ({
    ...req,
    met: req.test(password),
  }))

  if (!password) return null

  return (
    <div className="space-y-2 pt-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span
          className={cn(
            'font-medium',
            strength === 'weak' && 'text-destructive',
            strength === 'medium' && 'text-yellow-600 dark:text-yellow-500',
            strength === 'strong' && 'text-green-600 dark:text-green-500',
          )}
        >
          {strength.charAt(0).toUpperCase() + strength.slice(1)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full transition-all',
            strength === 'weak' && 'w-1/3 bg-destructive',
            strength === 'medium' && 'w-2/3 bg-yellow-600 dark:bg-yellow-500',
            strength === 'strong' && 'w-full bg-green-600 dark:bg-green-500',
          )}
        />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {requirements.map((req, index) => (
          <div key={index} className="flex items-center gap-1.5 text-xs">
            {req.met ? (
              <CheckIcon className="size-3 text-green-600 dark:text-green-500 shrink-0" />
            ) : (
              <XIcon className="size-3 text-muted-foreground shrink-0" />
            )}
            <span
              className={cn(
                req.met ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {req.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      variant = 'default',
      showStrengthMeter = false,
      confirmPasswordValue,
      icon: Icon,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [password, setPassword] = React.useState('')

    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

    React.useEffect(() => {
      if (typeof props.value === 'string') {
        setPassword(props.value)
      }
    }, [props.value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setPassword(value)
      props.onChange?.(e)
    }

    return (
      <div className="space-y-0">
        <div className="relative">
          {Icon && (
            <Icon
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
          )}
          <Input
            {...props}
            ref={inputRef}
            type={showPassword ? 'text' : 'password'}
            className={cn('pr-12', Icon && 'pl-10', className)}
            onChange={handleChange}
            aria-invalid={
              variant === 'confirm' &&
              confirmPasswordValue &&
              password !== confirmPasswordValue
                ? true
                : undefined
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 p-0 hover:bg-transparent"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOffIcon className="size-4 text-muted-foreground" />
            ) : (
              <EyeIcon className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        {showStrengthMeter && variant !== 'login' && (
          <PasswordStrengthMeter password={password} />
        )}
      </div>
    )
  },
)

PasswordInput.displayName = 'PasswordInput'

export { PasswordInput, passwordInputVariants }
