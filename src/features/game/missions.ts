import type { MissionId } from '@/game';

export const MISSION_TEXT: Record<MissionId, { en: string; bg: string; descEn: string; descBg: string }> = {
  atoms: {
    en: 'Why atoms stay together',
    bg: 'Защо атомите се държат заедно',
    descEn: 'A photon connects an e⁻e⁺γ vertex with a qq̄γ vertex: the electric force binds electrons to nuclei.',
    descBg: 'Фотон свързва връх e⁻e⁺γ с връх qq̄γ: електричната сила държи електроните около ядрото.',
  },
  blueSky: {
    en: 'The blue sky',
    bg: 'Синьото небе',
    descEn: 'A quark between two qq̄γ vertices: light is absorbed and re-emitted by matter.',
    descBg: 'Кварк между два върха qq̄γ: светлината се поглъща и излъчва отново от материята.',
  },
  nobel2004: {
    en: 'Nobel Prize 2004',
    bg: 'Нобелова награда 2004',
    descEn: 'A closed loop of quarks and gluons with all vertices complete and valid (asymptotic freedom).',
    descBg: 'Затворен цикъл от кварки и глуони с всички върхове завършени и валидни (асимптотична свобода).',
  },
  higgsDiscovery: {
    en: 'Discovery of the Higgs boson',
    bg: 'Откриването на Хигс бозона',
    descEn: 'An electron loop with a Higgs vertex and two photon vertices: H → γγ, seen at CERN in 2012.',
    descBg: 'Електронен цикъл с връх с Хигс и два върха с фотони: H → γγ, наблюдавано в CERN през 2012 г.',
  },
};
