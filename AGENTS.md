# AGENTS.md

As instruções para agentes de código deste repositório estão em:

- [CLAUDE.md](CLAUDE.md): visão geral, comandos, arquitetura, convenções, receitas e verificação.
- [src/core/CLAUDE.md](src/core/CLAUDE.md): invariantes do domínio musical (grafia de notas,
  campo harmônico, gerador de digitações, áudio). Leia antes de alterar qualquer coisa em `src/core/`.

Resumo mínimo: TypeScript strict, React 18, CSS Modules com tokens, UI em pt-BR com cifras no
padrão brasileiro. Antes de concluir uma tarefa, rode `npm test && npm run lint && npm run build`.
