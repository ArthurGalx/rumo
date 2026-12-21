# Rumo

Organizador pessoal de tarefas e hábitos, em pixel art aconchegante (fazendinha / solarpunk).
Funciona no navegador do notebook e vira app no celular (PWA). Não depende de nenhum serviço: é HTML, CSS e JavaScript puro, sem build.

## O que tem

- **Quadros** no estilo Trello (Trabalho, Vida, o que você quiser), com colunas editáveis e arrastar e soltar (no celular: segure e arraste).
- **Lista** tipo backlog do Jira, com códigos como `TRB-12`, filtro por quadro e por concluídas.
- **Prioridade dupla**: ordenar por *maior impacto, menor esforço* (impacto ↓, depois esforço ↑), por razão impacto ÷ esforço, por prazo ou manual.
- **Matriz impacto × esforço**: vitórias rápidas, grandes apostas, pequenas tarefas e repensar.
- **Hábitos** diários com meta (ex.: 2000 ml de água), sequência de dias, faixa da semana e relatório semanal.
- **Semana gamificada**: XP por tarefa e hábito, níveis, desafios semanais, conquistas, foco da semana e um **jardim em pixel que cresce** com o XP até florescer quando você bate a meta.
- **Personalização**: cor e fundo de cada quadro (grama em pixel, paisagem solarpunk pixelizada ou sua própria imagem), cor de destaque, claro/escuro, cartões compactos, meta semanal.
- Digitação rápida: `Comprar presente #casa !4 ~2` cria a tarefa com tag `casa`, impacto 4 e esforço 2.

## Rodar no computador

Qualquer servidor estático serve. Por exemplo, dentro da pasta:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Usar no celular como app

Publique a pasta em qualquer hospedagem estática com HTTPS (GitHub Pages, Netlify, Cloudflare Pages: todas grátis).
Abra o endereço no celular e escolha **Adicionar à tela de início** (Safari) ou **Instalar app** (Chrome). Ele abre em tela cheia e funciona sem internet.

## Seus dados

Ficam **no próprio aparelho** (localStorage do navegador). Em **Ajustes → Backup** dá para baixar, copiar ou restaurar um arquivo JSON; use isso para levar tudo de um aparelho para outro.
Sincronização automática entre celular e notebook é o próximo passo (ver abaixo).

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Estrutura da página |
| `styles.css` | Visual (paleta, pixel art, layout de celular) |
| `pixel.js` | Sprites em pixel, grama, paisagem e jardim |
| `app.js` | Lógica: quadros, tarefas, hábitos, XP, armazenamento |
| `sw.js` | Service worker (funcionar offline); mude `VERSION` a cada atualização |
| `manifest.webmanifest`, `icons/` | Instalação como app |

## Próximos passos possíveis

- Sincronizar entre aparelhos (por exemplo com Supabase, que tem plano grátis).
- Timer de foco (pomodoro) que dá XP.
- Lembretes de hábitos.
