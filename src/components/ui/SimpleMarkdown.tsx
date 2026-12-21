import type { ReactNode } from 'react'

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(<strong key={match.index}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(<code key={match.index}>{token.slice(1, -1)}</code>)
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (linkMatch) {
        const [, label, href] = linkMatch
        const isExternal = /^https?:\/\//i.test(href)
        if (isExternal) {
          nodes.push(
            <a key={match.index} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>,
          )
        } else {
          nodes.push(<span key={match.index}>{label}</span>)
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

/**
 * Lightweight, safe React renderer for project README markdown without
 * `dangerouslySetInnerHTML` or extra markdown parser dependencies.
 */
export function SimpleMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/)
  const blocks: ReactNode[] = []
  let i = 0
  let inHtmlHeader = false

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    // Skip the centered GitHub-only HTML logo banner because AboutPage renders BrandLogo natively.
    if (trimmed.startsWith('<div align="center">')) {
      inHtmlHeader = true
      i += 1
      continue
    }
    if (inHtmlHeader) {
      if (trimmed === '</div>') inHtmlHeader = false
      i += 1
      continue
    }

    if (!trimmed || trimmed === '---') {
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
        if (!/^\|[\s:-]+\|/.test(rowLine)) {
          rows.push(
            rowLine
              .split('|')
              .slice(1, -1)
              .map((cell) => cell.trim()),
          )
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
