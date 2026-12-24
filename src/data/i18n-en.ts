// Dictionnaire anglais (clé = texte français). Chargé seulement en mode EN.
import ui1 from './i18n/ui1.json';
import ui2 from './i18n/ui2.json';
import ui3 from './i18n/ui3.json';
import ui4 from './i18n/ui4.json';
import ui5 from './i18n/ui5.json';

export const EN: Record<string, string> = { ...ui1, ...ui2, ...ui3, ...ui4, ...ui5 };
