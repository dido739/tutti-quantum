import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';

/** Sticky header used by all game screens. */
export function GameHeader({ children, onRestart }: { children?: ReactNode; onRestart?: () => void }) {
  const navigate = useNavigate();
  const { t, tr } = useI18n();
  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3 md:pr-56">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t('common.exit')}
        </Button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-3 text-sm">{children}</div>
        {onRestart ? (
          <Button variant="outline" size="sm" onClick={onRestart} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">{tr('Restart', 'Нова игра')}</span>
          </Button>
        ) : (
          <span className="w-20" />
        )}
      </div>
    </header>
  );
}
