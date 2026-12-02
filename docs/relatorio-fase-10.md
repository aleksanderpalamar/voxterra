# Relatório técnico — Fase 10: NPCs e sociedades procedurais

Versão 1.4.0. Este relatório descreve como os povoados, os moradores, as regras sociais, o comércio e a diplomacia foram construídos, quais decisões foram tomadas e o que ficou de fora.

## 1. Escopo entregue

| Etapa | Entrega |
| --- | --- |
| 10.1 | Espécies Halfling, Gnome, Dragonborn e Tiefling do SRD 5.2.1, com traços jogáveis; altura dos olhos e área de colisão pelo porte da espécie |
| 10.2 | Núcleo social: testes de atributo, Influence, Insight, atitudes, reputação e estados diplomáticos |
| 10.3 | Geração procedural de regiões, culturas, economia, povoados, facções, relações iniciais e identidades de NPC |
| 10.4 | Ciclo de dia e noite de 24 minutos, com sol, lua, estrelas e paleta do céu |
| 10.5 | Povoados construídos no terreno, com oito estilos de arquitetura e cinco blocos novos |
| 10.6 | Moradores com rotina pelas horas do dia e simulação em dois níveis |
| 10.7 | Moedas, lojas, conversa, serviços e reputação salva |
| 10.8 | Diplomacia dinâmica, mediação e intriga, painel de facções |
| 10.9 | Documentação, atribuição e versão 1.4.0 |

Fora do escopo, como definido na spec: monstros, combate com NPCs e guerras com efeito no mundo.

## 2. Arquitetura

Cada pasta tem uma responsabilidade, e as regras de domínio não conhecem o Three.js nem o DOM:

```
src/society/    Regiões, culturas, economia, povoados, facções, identidades de NPC e diplomacia dinâmica
src/settlement/ Estilos de arquitetura, planta do povoado e carimbo nos chunks
src/npc/        Rotina, destinos, rotas, movimento e simulação dos moradores
src/social/     Influence, Insight, atitudes, reputação, relações entre facções e memória social
src/trade/      Moedas, preços, catálogos, serviços, hospedagem e o balcão de comércio
src/time/       Relógio do mundo, posição do sol e da lua e paleta do céu
src/game/       Sessões que ligam o domínio ao jogo (residentes, cidade, janelas)
src/ui/, src/hud/ Modelos de tela, textos em português e vistas em DOM
src/render/     Modelos dos moradores, céu, astros e luz
```

O fluxo de dependência é de fora para dentro:
- **Vistas** recebem modelos prontos (`describeConversation`, `describeFactions`) e devolvem cliques por callbacks.
- **Sessões** (`TownSession`, `ResidentsSession`) orquestram o domínio.
- **Domínio:** tudo em `society/`, `social/`, `trade/`, `npc/` e `time/` é função pura ou classe pequena, testada no Node.

O `Game` não conhece conversas nem lojas: inventário, conversa e painel de facções são "telas" com a mesma interface (`open`, `close`, `key`), controladas por um único estado `GameState.SCREEN`.

## 3. Determinismo

Tudo o que existe no mundo sai da seed e de coordenadas, nunca da ordem em que os chunks carregam:

- **Regiões e povoados:** o mundo é dividido em regiões de 512 blocos, cada uma com quatro células de 256 para povoados.
  - O sorteio usa `seededRandom(seed, salt, ...chaves)`, com um sal por assunto (sítio, povoado, facção, relação, NPC, vínculo, planta, diplomacia).
  - Os IDs são estáveis: o povoado é `s:regiãoX:regiãoZ:célula`, a facção é `f:regiãoX:regiãoZ:cultura` e o NPC é `s:…:índice`.
- **Moradores:** são gerados sob demanda pelo índice. Ninguém guarda uma lista; o morador 7 de um povoado é sempre o mesmo.
- **Construção nos chunks:** a planta de cada povoado é calculada uma vez a partir do terreno gerado pela seed. Cada chunk recebe apenas a parte da planta que cai dentro dele. Há teste que gera os mesmos chunks em ordens diferentes e compara os blocos.
- **Eventos diplomáticos:** cada par de facções tem no máximo um evento por dia, sorteado por seed, dia e par, na mesma ordem dos dois lados.

## 4. Povoados

- **Escolha do sítio:** o local depende do bioma e do relevo. A cultura sai do bioma, com pesos por cultura. A população varia com o tamanho: aldeia, vila ou cidade.
- **Planta:** há um salão do líder, um santuário quando a população chega a 12 e uma casa por família de três. Os lotes ficam em anéis de 10 blocos em volta do poço, as portas voltadas para o centro, com caminhos e corredores de entrada.
- **Arquitetura:** cada estilo define parede, quina, piso, telhado, formato do telhado, altura, palafitas e tolerância a encosta. Os salões anões são escavados na montanha e mantêm a rocha por cima.
- **Flora:** não nasce vegetação dentro do povoado (mais a margem de copa das árvores).

## 5. Tempo

- **Escala:** 1 minuto real equivale a 1 hora do jogo, e um mundo novo começa às 8h.
- **Astros:** o sol nasce a leste, numa órbita inclinada de 25°, e a lua fica do lado oposto. A luz principal troca entre os dois conforme a altura de cada um.
- **Céu:** quadros-chave da paleta são interpolados por hora e movem céu, névoa, nuvens e o brilho do braço em primeira pessoa.
- **Salvamento:** o horário é salvo como `metadata.time`.

## 6. Moradores e simulação em dois níveis

**Rotina:**
- Os trabalhadores dormem até as 6h, trabalham das 7h às 12h e das 13h às 18h, almoçam na praça ao meio-dia e conversam lá das 18h às 21h.
- Os guardas se dividem entre turno de dia e de noite.
- Cada morador tem um desvio pessoal de até 45 minutos no horário.
- Artesãos e líder trabalham em casa, o sacerdote no santuário e o mercador na praça.

**Simulação em dois níveis:**

| Nível | Onde | O que acontece |
| --- | --- | --- |
| Detalhado | Até 72 blocos do jogador; liberado a 96; no máximo 40 moradores | Cada morador tem corpo físico (a mesma colisão do jogador), animação de caminhada e rota |
| Abstrato | Além disso | Nada fica na memória. A posição sai da função pura `whereabouts(plano, npc, hora)` |

- **Caminho:** as rotas passam pela porta de saída, por um ponto ao lado do poço e pela porta de chegada.
- **Moradores presos:** depois de 2,5 segundos sem avançar, o morador pula para o próximo ponto da rota.
- **Ao voltar ao povoado:** os moradores reaparecem onde a rotina manda. Por isso não é preciso salvar a posição de cada um.

## 7. Regras sociais: SRD e extensões

| Regra | Origem |
| --- | --- |
| Teste de atributo d20 + modificador + proficiência, disputas, vantagem e desvantagem | SRD |
| Atitudes Amigável, Indiferente e Hostil, que dão vantagem ou desvantagem na Influence | SRD |
| Influence: CD = máx(15, Inteligência do alvo), pedidos voluntários, hesitantes ou recusados | SRD |
| Insight contra Deception | SRD |
| Fichas de NPC (Commoner, Guard, Noble, Priest Acolyte, Scout) | SRD |
| Reputação de −100 a 100 por morador, povoado e facção, com pesos 1, 0,5 e 0,25 | Voxterra |
| Limiares de atitude em ±25 | Voxterra |
| Bloqueio de 24 horas após falha | Voxterra (o SRD deixa a repetição ao mestre) |
| Sete estados diplomáticos, um degrau por vez, margem de 5 para melhorar | Voxterra |

**Pedidos ao morador:**
- **Notícias:** pedido voluntário. Ele aponta o povoado vizinho mais próximo e a relação entre os dois povos.
- **Desconto:** pedido hesitante, que exige o teste. O sucesso dá 20% de desconto por 24 horas.
- **Mediação e intriga com o líder:** pedidos hesitantes, feitos com Persuasion e Deception. O sucesso muda a relação em +8 ou −8.

## 8. Comércio e serviços

- **Moedas:** CP, SP e GP são itens, cada um com 1/50 de libra. O troco sai nas moedas maiores, e a transação só acontece se houver espaço no inventário.
- **Ouro inicial:** vem da opção A do antecedente: Acolyte 8 GP, Criminal 16, Sage 8, Soldier 14. Saves antigos recebem esse ouro uma vez, pela edição do kit inicial.
- **Preços:**
  - Os preços do SRD e os do Voxterra ficam marcados no código com `PriceSource`.
  - A venda rende metade do preço, como no SRD.
  - Amigável paga 0,9× e Hostil paga 1,25× (regra do Voxterra).
  - Não há arbitragem: o pior preço de compra é sempre maior que o melhor preço de venda.
- **Catálogos:** cada ofício vende o que produz. O mercador vende armas e equipamento e compra qualquer item com preço.
- **Hospedagem (Inn Stay Modest, 5 SP):** libera o descanso longo dentro do povoado por 24 horas.
- **Healing Word (50 GP, Spellcasting Services de nível 1):** só uma vez por dia por sacerdote, por causa do Divine Aid 1/Day do Priest Acolyte.

## 9. Diplomacia dinâmica

- **Facções acompanhadas:** as da região do jogador e das vizinhas. As relações começam no valor gerado pela seed na 10.3, que considera temperamento, cultura comum, recursos complementares ou disputados e expansão.
- **Eventos diários:**

  | Evento | Efeito | Fica mais provável quando… |
  |---|---|---|
  | Acordo comercial | +4 | os recursos se complementam ou alguma facção tem objetivo de comércio |
  | Escassez | −6 | as facções disputam os mesmos recursos |
  | Disputa territorial | −10 | alguma facção quer se expandir |

- **Volta ao normal:** sem eventos, a relação volta 1 ponto por dia ao valor inicial.
- **Simulação preguiçosa:** os dias pendentes só são processados quando o jogador abre uma conversa ou o painel, com até 60 dias de uma vez. Como cada evento depende só da seed, do dia e do par, o resultado é o mesmo de uma simulação contínua.
- **Crônica:** guarda as últimas 40 mudanças de estado e as intervenções do jogador.

## 10. Persistência

Tudo o que é social fica em `metadata.social`, sem mudar a versão do save (continua 5):
- reputação;
- bloqueios;
- favores;
- usos de serviços;
- hospedagem;
- relações entre facções;
- crônica;
- último dia simulado.

Cada parte se valida sozinha ao carregar, e dado corrompido vira estado vazio sem derrubar o mundo.

O que **não** é salvo, porque sai da seed e da hora:
- povoados;
- moradores;
- rotinas;
- posição dos moradores.

## 11. Preparação para multiplayer

- **Estado por jogador:** reputação, bloqueios e favores são indexados por um `subject`; hoje ele vale sempre `player`. Cada jogador terá a sua reputação sem mudar o modelo.
- **Estado compartilhado:** povoados, moradores e eventos diários são determinísticos. Clientes com a mesma seed e a mesma hora calculam o mesmo mundo, e o servidor não precisa enviar a posição de cada morador distante.
- **Estado que exigirá autoridade do servidor:** as relações entre facções, os usos de serviços e as intervenções dos jogadores. Esse estado já está isolado em `WorldDiplomacy` e `ServiceUses`.

## 12. Desempenho

Medições em Node, na máquina de desenvolvimento:

| Operação | Custo |
| --- | --- |
| Gerar uma região (sítios, povoados, facções) | ~0,33 ms |
| Gerar um NPC | ~0,02 ms |
| Gerar um chunk com povoado | 1,2 a 2,5 ms, sem diferença mensurável para um chunk sem povoado |
| Simulação detalhada (física + rotina) | ~0,002 ms por morador por quadro (10 moradores: 0,019 ms) |
| Recuperar 60 dias de diplomacia (9 pares) | ~13 ms, uma vez, ao abrir a conversa ou o painel |

Ainda não foi medido o custo de desenho de muitos moradores no navegador. Cada um é um modelo completo, como o do jogador, e por isso o limite de 40 moradores ativos existe.

## 13. Testes

São 978 testes com o `node --test`, rodando em segundos e sem dependências:
- unidade para as regras puras: SRD, preços, rotina, diplomacia e persistência;
- integração com o gerador real na seed 12345: povoados nos chunks, moradores andando até o destino, o painel de facções e a mediação pela conversa.

O jogo também foi verificado no Chrome headless em cada etapa:
- os oito estilos de povoado;
- a rotina ao longo do dia;
- a conversa e o comércio;
- o salvamento depois de recarregar;
- a crônica após 20 dias.

## 14. Limitações conhecidas

- **Interiores e lavouras:** os interiores estão vazios e não há lavouras.
- **À noite:** os povoados não têm luz própria, e quem dorme simplesmente some.
- **Colisão e rotas:** os moradores não colidem entre si nem com o jogador. As rotas são retas entre pontos, sem desviar de obstáculos.
- **Estoque e preços:**
  - o estoque das lojas e o dinheiro do mercador são infinitos;
  - a compra é por unidade, ou de 20 em 20 no caso das flechas;
  - o Healing Word, a 50 GP, está fora do alcance no início.
- **Diplomacia:**
  - Guerra é só um estado, sem efeito no mundo;
  - a diplomacia não altera a atitude dos moradores;
  - facções longe do jogador ficam paradas.
- **Saves antigos:** chunks salvos antes da 1.4.0 não recebem povoados.
- **Arquivos grandes:** dois arquivos passam um pouco das 200 linhas: o `game.js` da raiz (208) e o `src/game/inventorySession.js` (216).
