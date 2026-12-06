import { Link } from 'react-router-dom';
import { BookOpen, Bot, ChevronRight, Globe, LogIn, LogOut, Shield, Trophy, User, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { Button } from '@/components/ui/button';
import { normalizeBadgeTypes, UserBadge } from '@/components/UserBadge';
import { PARTICLES, PARTICLE_TYPES, createCard } from '@/game';
import { CardArt } from '@/features/cards/CardArt';
import { HeroDiagram } from '@/features/home/HeroDiagram';

function Logo() {
  return (
    <span className="flex items-center gap-2">
      <CardArt card={createCard('higgs')} width={26} minimal />
      <span className="font-display text-lg font-extrabold tracking-tight">TUTTI QUANTUM</span>
    </span>
  );
}

export default function Index() {
  const { user, profile, signOut, loading } = useAuth();
  const { t, tr, language } = useI18n();
  const isAdmin = normalizeBadgeTypes(profile?.badge_type, profile?.badge_types).some(b => b === 'admin' || b === 'dev');

  const modes = [
    { to: '/ai-game', icon: Bot, title: t('index.playAi'), desc: t('index.mode.ai.desc'), tone: 'text-accent bg-accent/10' },
    { to: '/local-game', icon: Users, title: t('index.localMultiplayer'), desc: tr('Competitive or cooperative, on one device.', 'Състезателен или кооперативен режим на едно устройство.'), tone: 'text-primary bg-primary/10' },
    { to: '/online-game', icon: Globe, title: t('online.title'), desc: t('index.mode.online.desc'), tone: 'text-particle-photon bg-particle-photon/10' },
  ];

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3 md:pr-56">
          <Link to="/" aria-label="Tutti Quantum">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            {loading ? (
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
            ) : user ? (
              <>
                <span className="hidden items-center gap-2 text-sm sm:flex">
                  <User className="h-4 w-4 text-primary" />
                  {profile?.username || t('index.playerFallback')}
                  <UserBadge badgeType={profile?.badge_type} badgeTypes={profile?.badge_types} size="sm" />
                </span>
                {isAdmin && (
                  <Button asChild variant="secondary" size="sm" className="gap-1">
                    <Link to="/admin">
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={signOut} className="gap-1">
                  <LogOut className="h-4 w-4" />
                  {t('common.signOut')}
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="gap-1">
                  <Link to="/login">
                    <LogIn className="h-4 w-4" />
                    {t('common.signIn')}
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">{t('common.getStarted')}</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="tq-hero text-white">
        <div className="container mx-auto grid items-center gap-10 px-4 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <p className="mb-4 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">{t('index.badge')}</p>
            <h1 className="mb-5 text-4xl leading-tight md:text-6xl">
              {t('index.heroTitle1')} <span className="text-[hsl(var(--tq-yellow))]">{t('index.heroTitle2')}</span>
            </h1>
            <p className="mb-8 max-w-xl text-lg text-white/85">{t('index.heroSubtitle')}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-white font-display text-[hsl(var(--tq-indigo))] hover:bg-white/90">
                <Link to="/ai-game">
                  <Bot className="mr-2 h-5 w-5" />
                  {t('index.playAi')}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-white/60 bg-transparent font-display text-white hover:bg-white/10 hover:text-white">
                <Link to="/how-to-play">
                  <BookOpen className="mr-2 h-5 w-5" />
                  {t('index.howToPlay')}
                </Link>
              </Button>
            </div>
          </div>
          <HeroDiagram />
        </div>
      </header>

      <main className="container mx-auto space-y-16 px-4 py-14">
        <section>
          <h2 className="mb-2 text-center text-3xl">{t('index.features.title')}</h2>
          <p className="mx-auto mb-8 max-w-xl text-center text-muted-foreground">{t('index.features.subtitle')}</p>
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
            {modes.map(({ to, icon: Icon, title, desc, tone }) => (
              <Link key={to} to={to} className="tq-surface group block p-6 transition-transform hover:-translate-y-1">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-1 text-xl">{title}</h3>
                <p className="mb-3 text-sm text-muted-foreground">{desc}</p>
                <span className="inline-flex items-center text-sm font-medium text-primary">
                  {t('index.mode.playNow')}
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl">
          <h2 className="mb-2 text-center text-3xl">{tr('44 particle cards', '44 карти с частици')}</h2>
          <p className="mx-auto mb-8 max-w-xl text-center text-muted-foreground">
            {tr('Five families of elementary particles. Connect them following the seven rules of nature.', 'Пет семейства елементарни частици. Свързвай ги по седемте правила на природата.')}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {PARTICLE_TYPES.map(type => (
              <div key={type} className="tq-surface flex flex-col items-center p-4 text-center">
                <CardArt card={createCard(type)} width={86} language={language} />
                <p className="mt-2 font-display font-semibold">{PARTICLES[type].name[language]}</p>
                <p className="text-xs text-muted-foreground">× {PARTICLES[type].count}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="tq-surface mx-auto flex max-w-4xl flex-col items-center justify-between gap-6 p-8 md:flex-row">
          <div>
            <h3 className="mb-1 text-2xl">{t('index.cta.title')}</h3>
            <p className="text-muted-foreground">{t('index.cta.desc')}</p>
          </div>
          <Button asChild size="lg" variant="outline" className="font-display">
            <Link to="/leaderboard">
              <Trophy className="mr-2 h-5 w-5" />
              {t('index.cta.button')}
            </Link>
          </Button>
        </section>
      </main>

      <footer className="border-t">
        <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground md:flex-row">
          <span>{t('index.footer')}</span>
          <span className="max-w-xl text-center md:text-right">
            {tr(
              'Fan-made educational version. Game design: Tutti Quantum by EPFL+ECAL Lab & UNIGE (UNSOLVeD), published by Helvetiq. Code and card artwork: original, GPL-3.0.',
              'Неофициална образователна версия. Дизайн на играта: Tutti Quantum от EPFL+ECAL Lab и UNIGE (UNSOLVeD), издател Helvetiq. Кодът и графиката на картите са оригинални, GPL-3.0.',
            )}
          </span>
        </div>
      </footer>
    </div>
  );
}
