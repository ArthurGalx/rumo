# Rumo

Organizador pessoal de tarefas e hábitos, em pixel art aconchegante (fazendinha / solarpunk).
Funciona no navegador do notebook e vira app no celular (PWA). Não depende de nenhum serviço: é HTML, CSS e JavaScript puro, sem build.

## O que tem

- **Quadros** no estilo Trello (Trabalho, Vida, o que você quiser), com colunas editáveis e arrastar e soltar (no celular: segure e arraste).
- **Lista** tipo backlog do Jira, com códigos como `TRB-12`, filtro por quadro e por concluídas.
- **Ordenação em camadas**, como no Notion: escolha campo e direção (ex.: *Impacto, maior → menor* e depois *Esforço, menor → maior*), adicione, suba ou tire regras. Atalhos para *maior impacto, menor esforço*, *impacto ÷ esforço*, *prazo* e *ordem manual* (arrastar).
- **Cartões personalizáveis**: escolha o que aparece neles (tags, impacto, esforço, prazo, checklist, código TRB-12, XP), no botão de ordenar ou em Ajustes.
- **Filtros** por qualquer campo (título, status, tags, impacto, esforço, prazo, campos criados…), com condições como *contém*, *é*, *maior ou igual a*, *já passou*.
- **Página da tarefa no estilo Notion**, com campos criados por você (escala 1 a 5, número, texto, seleção, data, caixa, link), e **Lista em tabela** em que cada coluna ordena, some ou aparece.
- **Novo cartão direto no quadro**: nome em cima e as propriedades logo abaixo. A barra lateral pode ser escondida.
- **Matriz impacto × esforço**: vitórias rápidas, grandes apostas, pequenas tarefas e repensar.
- **Hábitos** diários com meta (ex.: 2000 ml de água), sequência de dias, faixa da semana e relatório semanal.
- **Metas** do ano, de 5 e de 10 anos. Metas do ano por tema ou prioridade, com status (ainda não, tentando, feita) e barra de progresso. Metas longas guardam as versões antigas quando você reescreve. Tarefas e hábitos podem ser ligados a uma meta. Guia de revisão anual e botão para trazer o que ficou para o ano seguinte. Importa a planilha de metas em CSV (colunas Objetivo, Prioridade, Tema, Feito?, Tentando). Metas com número (começo, agora e alvo) mostram a barra e dizem se você está no ritmo do ano.
- **Hoje**: as tarefas com prazo hoje ou atrasadas, o foco da semana e os hábitos do dia, tudo numa tela. O app abre nela na primeira vez de cada dia.
- **Tarefas que se repetem** (todo dia, dias úteis, toda semana, todo mês, todo ano): ao concluir, a próxima aparece com o novo prazo.
- **Concluídas antigas** saem do quadro depois de 14 dias (dá para mudar em Ajustes). Continuam na busca e no XP.
- **Revisão da semana**: três passos (o que fez, o que ficou para trás, o próximo foco) e +30 XP.
- **Adicionar de fora**: o endereço `?add=texto` cria a tarefa (bom para o app Atalhos do iPhone). Com a sincronização ligada, arquivos `entrada…` no Gist também viram tarefas.
- **Prazos no Calendário**: baixa um arquivo .ics com as tarefas abertas que têm prazo.
- **Subtarefas** como no Jira: divida uma tarefa em subtarefas na página dela. Cada subtarefa é um cartão próprio, com status, e a principal mostra uma barra de conclusão. Dá para esconder as subtarefas do quadro em "Mostrar nos cartões".
- **Semana gamificada**: XP por tarefa e hábito, níveis, desafios semanais, conquistas, foco da semana e um **jardim em pixel que cresce** com o XP até florescer quando você bate a meta.
- **Personalização**: cor e fundo de cada quadro (grama em pixel, paisagem solarpunk pixelizada ou sua própria imagem), cor de destaque, claro/escuro, cartões compactos, meta semanal.
- **Sincronização** entre celular e notebook por um Gist secreto no seu GitHub (grátis, sem servidor que pausa).
- **Importar do Trello**: lê o JSON exportado do quadro; listas viram colunas, etiquetas Alta/Média/Baixa viram impacto e as outras viram tags.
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

Ficam **no próprio aparelho** (localStorage do navegador). Em **Ajustes → Backup** dá para baixar, copiar ou restaurar um arquivo JSON.

### Sincronização

O Rumo guarda uma cópia num **Gist secreto** do seu próprio GitHub (arquivo `rumo.json`, descrição `rumo-sync`). Não há servidor nem banco de dados para manter, então nada é pausado por falta de uso, como acontece no plano grátis do Supabase depois de 7 dias.

1. Crie um token em <https://github.com/settings/tokens/new?scopes=gist&description=Rumo> marcando **só** o escopo `gist`. Em *Expiration*, escolha *No expiration*, ou anote a data para trocar o token antes que ele vença.
2. No Rumo: **Ajustes → Sincronização entre aparelhos**, cole o token e toque em **Conectar**.
3. Repita no outro aparelho com o mesmo token. Num aparelho novo, conecte **antes** de criar quadros.

A mesclagem é feita item por item: vence a alteração mais recente de cada tarefa, quadro ou hábito, e exclusões também são levadas de um aparelho para o outro. Ela roda ao abrir o app, ao voltar para ele, uns segundos depois de cada mudança e a cada 1,5 min com o app aberto. Sem internet, tudo continua salvo no aparelho e sobe depois.
O token fica só no navegador de cada aparelho. Ele dá acesso apenas aos seus Gists; se ele vazar, basta apagá-lo no GitHub. As imagens de fundo dos quadros não são sincronizadas.

### Trazer cartões do Trello

No Trello, abra o quadro e vá em **menu … → Imprimir, exportar e compartilhar → Exportar como JSON**. No celular, também dá para abrir o endereço do quadro com `.json` no fim. Depois, no Rumo, vá em **Ajustes → Importar do Trello**, escolha o quadro de destino e o arquivo, ou cole o texto.
Listas com o mesmo nome (ou equivalente: *Em desenvolvimento* → *Em andamento*) vão para a coluna existente; as outras viram colunas novas. Cartões arquivados ficam de fora, e importar de novo traz só os cartões novos. Cartões que já estavam em *Feito* entram concluídos, mas sem XP.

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

- Timer de foco (pomodoro) que dá XP.
- Lembretes de hábitos.
