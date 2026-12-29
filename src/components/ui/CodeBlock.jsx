import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy approach below.
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error('Copy command was rejected');
  }
}

export default function CodeBlock({ label = 'Code', code, className = '' }) {
  const [status, setStatus] = useState('idle');
  const timeoutRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(timeoutRef.current);
  }, []);

  function selectCode() {
    const node = codeRef.current;
    const selection = window.getSelection();
    if (!node || !selection) return;

    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  async function handleCopy() {
    window.clearTimeout(timeoutRef.current);

    try {
      await copyText(code);
      setStatus('copied');
    } catch {
      // If the browser blocks clipboard access, at least select the code so Ctrl/Cmd+C works.
      selectCode();
      setStatus('error');
    }

    timeoutRef.current = window.setTimeout(() => setStatus('idle'), 2500);
  }

  const buttonLabel =
    status === 'copied'
      ? 'Copied to clipboard'
      : status === 'error'
        ? 'Copy blocked. Code selected — press Ctrl+C to copy'
        : `Copy ${label}`;

  const liveMessage =
    status === 'copied'
      ? `${label} copied to clipboard`
      : status === 'error'
        ? 'Clipboard access was blocked. The code is selected — press Ctrl+C or Cmd+C to copy it.'
        : '';

  return (
    <div className={`overflow-hidden rounded-xl border border-ink/10 bg-ink text-paper ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-paper/10 px-4 py-2.5">
        <span className="min-w-0 truncate font-mono text-[11px] uppercase tracking-[0.12em] text-paper/60">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={buttonLabel}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-paper/75 transition-colors duration-200 hover:bg-paper/10 hover:text-paper"
        >
          {status === 'copied' ? (
            <Check className="h-3.5 w-3.5 text-moss-soft" aria-hidden="true" />
          ) : status === 'error' ? (
            <AlertCircle className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span aria-hidden="true">
            {status === 'copied' ? 'Copied' : status === 'error' ? 'Selected' : 'Copy'}
          </span>
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 text-[13px] leading-relaxed">
        <code ref={codeRef} className="whitespace-pre-wrap break-words font-mono text-paper/90">{code}</code>
      </pre>
      <span className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </span>
    </div>
  );
}
