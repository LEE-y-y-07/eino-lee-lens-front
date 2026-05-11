'use client';

import { useTheme } from 'next-themes';
import { useEffect, useId, useRef, useState } from 'react';

/**
 * 修复 Mermaid 节点文本中包含特殊符号且未加引号的情况，自动为节点文本添加双引号。
 * 从旧前端 MermaidRender.tsx 移植，以便兼容 AI 生成的不严谨 Mermaid 代码。
 */
function fixMermaidNodeQuotes(src: string): string {
  const idCharPattern = /[A-Za-z0-9_]/;
  let result = '';
  let index = 0;
  while (index < src.length) {
    const ch = src[index];
    if (!idCharPattern.test(ch)) {
      result += ch;
      index += 1;
      continue;
    }
    const idStart = index;
    index += 1;
    while (index < src.length && idCharPattern.test(src[index])) index += 1;
    const nodeId = src.slice(idStart, index);
    const openBracket = src[index];
    if (openBracket !== '[' && openBracket !== '{') {
      result += nodeId;
      continue;
    }
    const closeBracket = openBracket === '[' ? ']' : '}';
    const textStart = index + 1;
    let textEnd = textStart;
    let depth = 1;
    while (textEnd < src.length && depth > 0) {
      const c = src[textEnd];
      if (c === openBracket) depth += 1;
      else if (c === closeBracket) depth -= 1;
      if (depth > 0) textEnd += 1;
    }
    if (depth !== 0) {
      result += nodeId;
      continue;
    }
    const text = src.slice(textStart, textEnd);
    const trimmed = text.trim();
    const alreadyQuoted =
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"));
    // 任何非纯 ASCII 字母数字/下划线/连字符的 label 都加引号 ——
    // mermaid 11 严格 parser 对中文、空格、< > / @ : . , ? ! 等都会拒绝。
    // 加引号后 label 当作字面文本处理，<br/> 等仍由渲染层解析为换行。
    const hasSpecial = !/^[A-Za-z0-9_\-]+$/.test(trimmed);
    const finalText = !alreadyQuoted && hasSpecial
      ? `"${text.replace(/"/g, '&quot;')}"`
      : text;
    result += `${nodeId}${openBracket}${finalText}${closeBracket}`;
    index = textEnd + 1;
  }
  return result;
}

/**
 * 修复 subgraph 标题里包含半角括号的问题。
 * mermaid 11.x 的 lexer 即便在引号内也会把 `()` 识别为分组操作符，导致解析崩盘。
 * 本函数把 subgraph "..." 标题里的半角括号替换为全角（）。
 *
 * 例：
 *   subgraph "Spring Boot 应用 (端口 8899)"
 * → subgraph "Spring Boot 应用 （端口 8899）"
 */
function fixMermaidSubgraphTitles(src: string): string {
  return src.replace(
    /subgraph\s+"([^"\n]*)"/g,
    (_match, title: string) => {
      const safe = title.replace(/\(/g, '（').replace(/\)/g, '）');
      return `subgraph "${safe}"`;
    }
  );
}

function sanitizeMermaid(src: string): string {
  return fixMermaidNodeQuotes(fixMermaidSubgraphTitles(src));
}

export function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [err, setErr] = useState<string>('');
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const mod = (await import('mermaid')).default;
        mod.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: resolvedTheme === 'dark' ? 'dark' : 'default',
        });
        const { svg } = await mod.render(`m-${id}`, sanitizeMermaid(code));
        if (alive) {
          setSvg(svg);
          setErr('');
        }
      } catch (e) {
        if (alive) setErr((e as Error).message);
      }
    })();
    return () => {
      alive = false;
    };
  }, [code, id, resolvedTheme]);

  if (err) {
    return (
      <div className="my-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
        <div className="font-medium">Mermaid render error</div>
        <div className="mt-1 text-xs">{err}</div>
        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-4 flex justify-center overflow-x-auto rounded-md border bg-muted/30 p-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
