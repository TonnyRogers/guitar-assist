/**
 * Configuração do áudio.
 *
 * - 'synth'   → violão sintetizado (padrão, não precisa de arquivos).
 * - 'samples' → carrega gravações reais a partir do manifesto. Se algo
 *               falhar (arquivo ausente, rede), cai automaticamente na síntese.
 *
 * Passo a passo para adicionar seus samples: docs/audio-samples.md
 */
export const AUDIO_CONFIG = {
  engine: 'synth' as 'synth' | 'samples',
  manifestUrl: '/audio/guitar/manifest.json',
};
