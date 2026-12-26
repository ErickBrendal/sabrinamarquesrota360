import { PROFILES } from '../rota/test-profiles';
// Perfis FICTÍCIOS usados na prévia antes de publicar uma nova versão da metodologia.
export const TEST_PROFILES_FOR_PREVIEW = Object.entries(PROFILES).map(([name, answers]) => ({ name, answers }));

import { PROFILES_V2 } from '../rota/v2/test-profiles';
export const TEST_PROFILES_V2_PREVIEW = Object.entries(PROFILES_V2).map(([name, answers]) => ({ name, answers }));
