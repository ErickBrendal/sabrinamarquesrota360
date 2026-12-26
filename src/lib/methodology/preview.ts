import { PROFILES } from '../rota/test-profiles';
// Perfis FICTÍCIOS usados na prévia antes de publicar uma nova versão da metodologia.
export const TEST_PROFILES_FOR_PREVIEW = Object.entries(PROFILES).map(([name, answers]) => ({ name, answers }));
