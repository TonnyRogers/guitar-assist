# Samples de áudio (opcional)

Por padrão o app usa um **violão sintetizado** (Karplus-Strong), sem arquivos.
Para usar gravações reais:

1. Grave notas isoladas de violão/guitarra (uma a cada 3–4 semitons é suficiente;
   o motor reafina a amostra mais próxima). Faixa útil: E2 (MIDI 40) a E5 (MIDI 76).
2. Exporte em `.mp3` ou `.ogg`, mono, sem silêncio no início, ~2–3 s cada.
3. Coloque os arquivos em `public/audio/guitar/`.
4. Crie `public/audio/guitar/manifest.json` (exemplo fictício):

   ```json
   {
     "baseUrl": "/audio/guitar/",
     "samples": {
       "40": "E2.mp3",
       "43": "G2.mp3",
       "47": "B2.mp3",
       "50": "D3.mp3",
       "53": "F3.mp3",
       "57": "A3.mp3",
       "60": "C4.mp3",
       "64": "E4.mp3",
       "67": "G4.mp3",
       "71": "B4.mp3",
       "76": "E5.mp3"
     }
   }
   ```

5. Em `src/config/audio.ts`, troque `engine: 'synth'` por `engine: 'samples'`.

Se o manifesto ou algum arquivo não carregar, o app volta para a síntese
automaticamente (aviso no console).

Atenção à licença: use apenas gravações próprias ou com licença que permita
redistribuição.
