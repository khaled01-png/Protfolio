import {Monitor, Moon, Sun} from 'lucide-react';
import {useTheme, type ThemePreference} from '../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'compact' | 'segmented';
}

export function ThemeToggle({variant = 'compact'}: ThemeToggleProps) {
  const {preference, resolvedTheme, setPreference, cycleTheme} = useTheme();

  if (variant === 'segmented') {
    const options: {value: ThemePreference; label: string; icon: typeof Moon}[] = [
      {value: 'dark', label: 'Dark', icon: Moon},
      {value: 'light', label: 'Light', icon: Sun},
      {value: 'system', label: 'System', icon: Monitor},
    ];

    return (
      <div
        role="group"
        aria-label="Theme preference"
        className="grid grid-cols-3 gap-1 rounded-lg bg-surface-elevated p-1 border border-hairline"
      >
        {options.map(({value, label, icon: Icon}) => {
          const active = preference === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setPreference(value)}
              aria-pressed={active}
              className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                active
                  ? 'bg-surface text-ink shadow-xs border border-hairline'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const label =
    preference === 'system'
      ? `Theme: System (${resolvedTheme})`
      : preference === 'dark'
        ? 'Theme: Dark'
        : 'Theme: Light';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`${label}. Click to switch theme`}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface-elevated/70 text-ink-muted transition-colors hover:border-ink/25 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
    >
      {preference === 'system' ? (
        <Monitor className="h-4 w-4" aria-hidden="true" />
      ) : resolvedTheme === 'dark' ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
