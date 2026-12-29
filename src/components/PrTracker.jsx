import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  ExternalLink,
  GitMerge,
  GitPullRequest,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import Badge from './ui/Badge';
import { Button } from './ui/Button';
import { REPO_SLUG, repoUrl } from '../lib/config';
import {
  PR_STATE_META,
  fetchPullRequestStatus,
  removeTrackedPr,
  saveTrackedPr,
  useTrackedPrs,
} from '../lib/prTracking';

const STATUS_ICONS = {
  open: GitPullRequest,
  merged: GitMerge,
  closed: AlertCircle,
  invalid: AlertCircle,
};

function StatusBadge({ status }) {
  const meta = PR_STATE_META[status] ?? PR_STATE_META.invalid;
  const Icon = STATUS_ICONS[status] ?? AlertCircle;

  return (
    <Badge variant={meta.variant}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {meta.label}
    </Badge>
  );
}

function formatDate(value, withTime = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString(
    undefined,
    withTime
      ? { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { month: 'short', day: 'numeric', year: 'numeric' },
  );
}

function resultDetail(pr) {
  if (pr.status === 'merged') {
    const date = formatDate(pr.mergedAt);
    return `${date ? `Merged on ${date}. ` : ''}Verified through GitHub's public API.`;
  }
  if (pr.status === 'open') {
    const date = formatDate(pr.createdAt);
    const draft = pr.draft ? 'Still a draft. ' : '';
    return `${draft}${date ? `Opened on ${date}. ` : ''}Open and waiting for review or merge.`;
  }
  const date = formatDate(pr.closedAt);
  return `${date ? `Closed on ${date}. ` : ''}This pull request was closed without being merged.`;
}

function SuccessResult({ pr }) {
  const meta = PR_STATE_META[pr.status] ?? PR_STATE_META.closed;
  const tone =
    pr.status === 'merged'
      ? 'border-moss/30 bg-moss-soft'
      : pr.status === 'open'
        ? 'border-accent/20 bg-accent-soft'
        : 'border-line bg-paper';
  const iconTone =
    pr.status === 'merged'
      ? 'bg-surface text-moss'
      : pr.status === 'open'
        ? 'bg-surface text-accent-dark'
        : 'bg-surface text-ink-soft';

  return (
    <div role="status" className={`rounded-xl border p-4 ${tone}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line ${iconTone}`}
          >
            {pr.status === 'merged' ? (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            ) : pr.status === 'open' ? (
              <Clock className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={pr.status} />
              <span className="font-mono text-xs text-ink-faint">#{pr.number}</span>
            </div>
            <p className="mt-2 break-words text-sm font-medium leading-snug text-ink">
              {pr.title}
            </p>
            <p className="mt-1 break-words text-xs text-ink-soft">
              @{pr.author} · {pr.repo}
              {pr.baseBranch ? ` · into ${pr.baseBranch}` : ''}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {resultDetail(pr)}
              <span className="sr-only"> Status: {meta.label}.</span>
            </p>
          </div>
        </div>

        <a
          href={pr.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-sm text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
        >
          View PR
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

function ErrorResult({ result }) {
  const isRateLimit = result.errorType === 'rate-limit';
  const isInvalid = result.state === 'invalid';

  if (isInvalid) {
    return (
      <div role="alert" className="rounded-xl border border-line bg-paper p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status="invalid" />
              <span className="text-sm font-medium text-ink">Could not verify that pull request</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{result.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div role="alert" className="rounded-xl border border-accent/20 bg-surface p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium text-ink">
            {isRateLimit
              ? 'GitHub rate limit reached'
              : result.errorType === 'network'
                ? 'Could not reach GitHub'
                : 'GitHub request failed'}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{result.message}</p>
          {isRateLimit && (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
              Unauthenticated GitHub API requests are limited to 60 per hour per IP address.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PrTracker() {
  const headingId = useId();
  const usernameId = useId();
  const prInputId = useId();
  const tracked = useTrackedPrs();

  const [username, setUsername] = useState('');
  const [prInput, setPrInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [refreshing, setRefreshing] = useState(null);
  const [refreshErrors, setRefreshErrors] = useState({});
  const abortRef = useRef(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setResult(null);

    try {
      const outcome = await fetchPullRequestStatus({
        username,
        prInput,
        signal: controller.signal,
      });
      if (abortRef.current !== controller) return;

      if (outcome.state === 'success') {
        saveTrackedPr(outcome.pr);
        setResult({ state: 'success', pr: outcome.pr });
      } else {
        setResult(outcome);
      }
    } catch (error) {
      if (error?.name !== 'AbortError' && abortRef.current === controller) {
        setResult({
          state: 'error',
          errorType: 'network',
          message: 'Could not reach GitHub. Check your internet connection and try again.',
        });
      }
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }

  async function handleRefresh(entry) {
    setRefreshing(entry.number);
    setRefreshErrors((previous) => {
      const next = { ...previous };
      delete next[entry.number];
      return next;
    });

    try {
      const outcome = await fetchPullRequestStatus({
        username: entry.author,
        prInput: String(entry.number),
      });

      if (outcome.state === 'success') {
        saveTrackedPr(outcome.pr);
      } else {
        setRefreshErrors((previous) => ({
          ...previous,
          [entry.number]: outcome.message,
        }));
      }
    } catch {
      setRefreshErrors((previous) => ({
        ...previous,
        [entry.number]: 'Could not reach GitHub. Check your internet connection and try again.',
      }));
    } finally {
      setRefreshing(null);
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
            Pull request tracker
          </p>
          <h2 id={headingId} className="mt-1 font-display text-2xl leading-tight text-ink">
            Check a real pull request.
          </h2>
        </div>
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper text-accent sm:flex">
          <GitPullRequest className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-soft">
        Enter your GitHub username and a pull request in {REPO_SLUG}. The status comes from
        GitHub&apos;s public REST API — no token is requested or stored.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            <label
              htmlFor={usernameId}
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint"
            >
              GitHub username
            </label>
            <input
              id={usernameId}
              name="github-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="ada-lovelace"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck="false"
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-base text-ink placeholder:text-ink-faint transition-colors duration-200 hover:border-line-strong focus:border-ink/40 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={prInputId}
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint"
            >
              PR number or URL
            </label>
            <input
              id={prInputId}
              name="pull-request"
              type="text"
              value={prInput}
              onChange={(event) => setPrInput(event.target.value)}
              placeholder="42 or a GitHub pull request URL"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck="false"
              aria-describedby={`${prInputId}-hint`}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-base text-ink placeholder:text-ink-faint transition-colors duration-200 hover:border-line-strong focus:border-ink/40 sm:text-sm"
            />
          </div>
        </div>

        <p id={`${prInputId}-hint`} className="mt-2.5 text-xs leading-relaxed text-ink-faint">
          Only pull requests opened by that username in {REPO_SLUG} are accepted. Use a number
          or a link like {repoUrl('/pull/42')}.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" disabled={loading} className="w-full shrink-0 whitespace-nowrap sm:w-auto">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? 'Checking GitHub…' : 'Check PR status'}
          </Button>
          <p className="text-xs leading-relaxed text-ink-faint">
            Public requests are limited by GitHub to 60 per hour per IP address.
          </p>
        </div>
      </form>

      <div className="mt-4">
        {loading && (
          <p role="status" className="flex items-center gap-2 text-sm text-ink-soft">
            <Loader2 className="h-4 w-4 animate-spin text-ink-faint" aria-hidden="true" />
            Checking pull request status on GitHub…
          </p>
        )}
        {!loading && result?.state === 'success' && <SuccessResult pr={result.pr} />}
        {!loading && result && result.state !== 'success' && <ErrorResult result={result} />}
      </div>

      {tracked.length > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Saved checks
            </h3>
            <span className="text-xs text-ink-faint">
              {tracked.length} saved in this browser
            </span>
          </div>

          <ul className="mt-3 space-y-2.5">
            {tracked.map((entry) => {
              const isMerged = entry.status === 'merged';
              const isRefreshing = refreshing === entry.number;
              const error = refreshErrors[entry.number];

              return (
                <li
                  key={`${entry.repo}#${entry.number}`}
                  className={`rounded-xl border p-3.5 ${
                    isMerged ? 'border-moss/30 bg-moss-soft' : 'border-line bg-paper'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="font-mono text-xs text-ink-faint">#{entry.number}</span>
                        <span className="text-xs text-ink-soft">@{entry.author}</span>
                      </div>
                      <p className="mt-2 break-words text-sm font-medium leading-snug text-ink">
                        {entry.title}
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        Last checked {formatDate(entry.verifiedAt, true)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`View pull request #${entry.number} on GitHub (opens in a new tab)`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-soft transition-colors duration-200 hover:border-line-strong hover:text-ink"
                      >
                        View
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRefresh(entry)}
                        disabled={isRefreshing}
                        aria-label={`Refresh pull request #${entry.number} status`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-soft transition-colors duration-200 hover:border-line-strong hover:text-ink disabled:cursor-wait disabled:opacity-60"
                      >
                        {isRefreshing ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isRefreshing ? 'Checking' : 'Refresh'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTrackedPr(entry.number)}
                        aria-label={`Remove pull request #${entry.number} from saved checks`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink-faint transition-colors duration-200 hover:border-accent/40 hover:text-accent-dark"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="mt-3 text-xs leading-relaxed text-accent-dark">
                      {error}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
