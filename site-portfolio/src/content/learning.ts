export const openaiArtwork = { light: 'openai-black', dark: 'openai-white' } as const;

export const learningTools = [
  { id: 'codex', name: 'Codex', ...openaiArtwork },
  { id: 'claude', name: 'Claude Code' },
  { id: 'cursor', name: 'Cursor', light: 'cursor-light', dark: 'cursor-dark' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'copilot', name: 'GitHub Copilot' },
] as const;

// Each key also identifies the localized editorial outline.
export const courses = [
  {
    key: 'dev',
    provider: 'curso.dev',
    title: 'IA para quem programa de verdade',
    author: 'Filipe Deschamps',
  },
] as const;
