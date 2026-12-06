import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { ThemeToggle } from '@/features/theme/ThemeToggle';

/** Floating language + theme switcher shown on every page. */
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n();

  return (
    <div className="fixed bottom-3 right-3 z-[60] flex items-center gap-1 rounded-full border bg-background/85 p-1 shadow-sm backdrop-blur-md sm:right-4 md:bottom-auto md:top-4">
      <Languages className="ml-1 h-4 w-4 text-muted-foreground" aria-hidden />
      {(['bg', 'en'] as const).map(lang => (
        <Button
          key={lang}
          variant={language === lang ? 'default' : 'ghost'}
          size="sm"
          className="h-7 rounded-full px-2"
          onClick={() => setLanguage(lang)}
          aria-pressed={language === lang}
        >
          {t(`lang.${lang}`)}
        </Button>
      ))}
      <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
      <ThemeToggle />
    </div>
  );
}
