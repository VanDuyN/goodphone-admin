import { useTranslation } from 'react-i18next';
import { LANGUAGES, setLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

const NAMES = { vi: 'Tiếng Việt', en: 'English' };

export function LanguageSwitch({ onShell = false }: { onShell?: boolean }) {
  const { t, i18n } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('shell.language')}
      className={cn('flex rounded-md p-0.5', onShell ? 'bg-shell-hover' : 'bg-muted')}
    >
      {LANGUAGES.map((language) => {
        const active = i18n.language === language;
        return (
          <button
            key={language}
            type="button"
            lang={language}
            aria-pressed={active}
            onClick={() => setLanguage(language)}
            className={cn(
              'h-8 flex-1 rounded-sm px-3 text-sm font-medium transition-colors duration-150 pointer-coarse:h-10',
              onShell && 'focus-visible:outline-signal',
              active && (onShell ? 'bg-shell text-white' : 'bg-card text-foreground'),
              !active &&
                (onShell ? 'hover:text-white' : 'text-muted-foreground hover:text-foreground'),
            )}
          >
            {NAMES[language]}
          </button>
        );
      })}
    </div>
  );
}
