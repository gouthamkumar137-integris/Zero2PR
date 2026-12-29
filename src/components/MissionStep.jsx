import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Lightbulb } from 'lucide-react';
import Badge from './ui/Badge';
import CodeBlock from './ui/CodeBlock';

function StepLink({ link }) {
  const className =
    'inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark';

  if (link.to) {
    return (
      <Link to={link.to} className={className}>
        {link.label}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <a href={link.href} target="_blank" rel="noreferrer noopener" className={className}>
      {link.label}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default function MissionStep({ step, index, completed, onToggle }) {
  const stepNumber = String(index + 1).padStart(2, '0');

  return (
    <li
      className={`rounded-2xl border bg-surface p-5 shadow-card transition-colors duration-200 sm:p-6 ${
        completed ? 'border-moss/30' : 'border-line'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={completed}
          aria-label={`${step.title} (step ${index + 1})`}
          onClick={onToggle}
          className="group flex min-w-0 flex-1 items-start gap-4 text-left"
        >
          <span
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-200 ${
              completed
                ? 'border-moss bg-moss text-surface'
                : 'border-line-strong bg-paper text-ink-soft group-hover:border-accent group-hover:text-accent'
            }`}
            aria-hidden="true"
          >
            {completed ? (
              <Check className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              stepNumber
            )}
          </span>

          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Step {stepNumber}
            </span>
            <span
              className={`mt-1 block font-display text-2xl leading-tight transition-colors duration-200 ${
                completed ? 'text-ink-soft' : 'text-ink group-hover:text-accent-dark'
              }`}
            >
              {step.title}
            </span>
          </span>
        </button>

        {completed && (
          <Badge variant="moss" className="mt-3.5 shrink-0 sm:mt-4">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Done
          </Badge>
        )}
      </div>

      <div className="mt-4 space-y-3 sm:pl-11">
        {step.body?.map((paragraph) => (
          <p key={paragraph} className="text-pretty text-sm leading-relaxed text-ink-soft sm:text-[15px]">
            {paragraph}
          </p>
        ))}

        {step.commands?.length > 0 && (
          <div className="space-y-3 pt-1">
            {step.commands.map((command) => (
              <CodeBlock
                key={`${command.label}-${command.command}`}
                label={command.label || 'In your terminal'}
                code={command.command}
              />
            ))}
          </div>
        )}

        {step.snippets?.length > 0 && (
          <div className="space-y-3 pt-1">
            {step.snippets.map((snippet) => (
              <CodeBlock
                key={snippet.label}
                label={snippet.label || 'Example'}
                code={snippet.code}
              />
            ))}
          </div>
        )}

        {step.tip && (
          <div className="flex gap-3 rounded-xl border border-line bg-paper px-4 py-3.5">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-ink-soft">
              <span className="font-medium text-ink">Tip: </span>
              {step.tip}
            </p>
          </div>
        )}

        {step.links?.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-2.5 pt-1">
            {step.links.map((link) => (
              <StepLink key={link.label} link={link} />
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
