import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface BaseButtonProps {
  variant?: ButtonVariant
  className?: string
  children: ReactNode
}

type ActionButtonProps = BaseButtonProps &
  (
    | {
        kind?: 'button'
        type?: 'button' | 'submit' | 'reset'
        onClick?: () => void
        disabled?: boolean
        ariaLabel?: string
      }
    | {
        kind: 'link'
        to: string
        onClick?: () => void
      }
    | {
        kind: 'anchor'
        href: string
        target?: string
        rel?: string
        download?: boolean | string
      }
  )

export function Button(props: ActionButtonProps) {
  const variant = props.variant ?? 'primary'
  const classes = ['btn', `btn-${variant}`, props.className ?? ''].filter(Boolean).join(' ')

  if (props.kind === 'link') {
    return (
      <Link to={props.to} onClick={props.onClick} className={classes}>
        {props.children}
      </Link>
    )
  }

  if (props.kind === 'anchor') {
    return (
      <a
        href={props.href}
        target={props.target}
        rel={props.rel}
        download={props.download}
        className={classes}
      >
        {props.children}
      </a>
    )
  }

  return (
    <button
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.ariaLabel}
      className={classes}
    >
      {props.children}
    </button>
  )
}
