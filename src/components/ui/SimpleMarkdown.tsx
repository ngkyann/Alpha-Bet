import type { ReactNode } from 'react'
import { SITE_META } from '../../data/navigation'

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*\n]+\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(<strong key={match.index}>{renderInline(token.slice(2, -2))}</strong>)
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(<code key={match.index}>{token.slice(1, -1)}</code>)
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(<em key={match.index}>{token.slice(1, -1)}</em>)
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (linkMatch) {
        const [, label, href] = linkMatch
        const isExternal = /^https?:\/\//i.test(href)
        const isSafeRelative = /^[a-z0-9._/-]+$/i.test(href) && !href.includes('..')
        if (isExternal) {
          nodes.push(
            <a key={match.index} href={href} target="_blank" rel="noopener noreferrer">
              {renderInline(label)}
            </a>,
          )
        } else if (isSafeRelative) {
          const cleanPath = href.replace(/^\.?\//, '')
          nodes.push(
            <a
              key={match.index}
              href={`${SITE_META.repositoryUrl}/blob/main/${cleanPath}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {renderInline(label)}
            </a>,
          )
        } else {
          nodes.push(<span key={match.index}>{renderInline(label)}</span>)
        }
      } else {
        nodes.push(token)
      }
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

function splitTableRow(rowLine: string): string[] {
  let content = rowLine.trim()
  if (content.startsWith('|')) content = content.slice(1)
  if (content.endsWith('|') && !content.endsWith('\\|')) content = content.slice(0, -1)

  const cells: string[] = []
  let current = ''
  for (let idx = 0; idx < content.length; idx += 1) {
    const ch = content[idx]
    if (ch === '\\' && content[idx + 1] === '|') {
      current += '|'
      idx += 1
    } else if (ch === '|') {
      cells.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

/**
 * Lightweight, safe React renderer for project README markdown without
 * `dangerouslySetInnerHTML` or extra markdown parser dependencies.
 */
export function SimpleMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/)
  const blocks: ReactNode[] = []
  let i = 0
  let headerDivDepth = 0

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    // Skip only the opening centered GitHub HTML logo banner because AboutPage renders BrandLogo natively.
    if (blocks.length === 0 && headerDivDepth === 0 && trimmed.startsWith('<div align="center">')) {
      headerDivDepth = 1
      i += 1
      continue
    }
    if (headerDivDepth > 0) {
      if (/<div\b/i.test(trimmed)) headerDivDepth += 1
      if (trimmed.includes('</div>')) headerDivDepth = Math.max(0, headerDivDepth - 1)
      i += 1
      continue
    }

    if (!trimmed || trimmed === '---' || (trimmed.startsWith('<!--') && trimmed.endsWith('-->'))) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push(
        <pre key={`code-${i}`} className="doc-pre">
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(<h3 key={`h2-${i}`}>{renderInline(trimmed.slice(3))}</h3>)
      i += 1
      continue
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(<h2 key={`h1-${i}`}>{renderInline(trimmed.slice(2))}</h2>)
      i += 1
      continue
    }

    if (trimmed.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowLine = lines[i].trim()
        if (!/^\|[\s:|-]+\|$/.test(rowLine)) {
          rows.push(splitTableRow(rowLine))
        }
        i += 1
      }
      if (rows.length > 0) {
        const [head, ...body] = rows
        blocks.push(
          <div key={`tbl-${i}`} className="simple-md-table-wrap">
            <table className="simple-md-table">
              <thead>
                <tr>
                  {head.map((cell, idx) => (
                    <th key={idx}>{renderInline(cell)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        )
      }
      continue
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      blocks.push(
        <ol key={`ol-${i}`} className="simple-md-list">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      )
      continue
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2))
        i += 1
      }
      blocks.push(
        <ul key={`ul-${i}`} className="simple-md-list">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    blocks.push(<p key={`p-${i}`}>{renderInline(trimmed)}</p>)
    i += 1
  }

  return <div className="simple-md">{blocks}</div>
}
