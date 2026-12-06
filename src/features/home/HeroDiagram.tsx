import { useI18n } from '@/contexts/I18nContext';
import { ATOM_DIAGRAM } from '@/game';
import { GameBoard } from '@/features/board/GameBoard';

export function HeroDiagram() {
  const { tr } = useI18n();
  return (
    <figure className="animate-float">
      <GameBoard diagram={ATOM_DIAGRAM} cellSize={48} className="border-white/15 bg-white/10 [background-image:none]" minHeight={300} />
      <figcaption className="mt-2 text-center text-xs text-white/80">
        {tr('A photon holds an electron to a quark: why atoms stay together.', 'Фотон свързва електрон и кварк: затова атомите се държат заедно.')}
      </figcaption>
    </figure>
  );
}
