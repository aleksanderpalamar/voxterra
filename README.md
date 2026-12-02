<div align="center">

# VOXTERRA

**_Every world begins with a seed._**

[English](#english) · [Português](#português)

![VOXTERRA — view from a mountain peak](docs/gameplay.png)

</div>

## English

VOXTERRA is a first-person voxel sandbox that runs entirely in the browser. Explore an infinite, procedurally generated world, break and place blocks, and pick up right where you left off: your world is saved automatically.

No build step, no bundler and no runtime dependencies besides [Three.js](https://threejs.org/), loaded from a CDN.

### Features

- **Infinite procedural world**: rolling hills, rocky peaks and trees generated chunk by chunk from a seed (Perlin noise with fractal octaves).
- **Continents and oceans**: a continentalness map shapes oceans, coasts and inland terrain around a fixed sea level, with lakes wherever the land dips below it. Lakes have dirt and stone beds, and they freeze over in the tundra.
- **Biomes**: temperature and humidity maps shape eight land biomes (Plains, Forest, Taiga, Tundra, Desert, Savanna, Rainforest and Mountains), plus Ocean and Beach, with sand dunes, snowfields, snowy peaks and irregular borders between them. The snow line rises with temperature, so mountains in cold climates are white from their base while those near deserts stay bare rock. Grass and leaves take on the local climate's hue, yellowish on dry plains and savannas, lush in rainforests and blue-green in cold forests, blending gradually from one biome to the next.
- **Flora**: each biome has its own vegetation and density: sparse oaks on plains, dense forests, conifers in taigas, flat-topped acacias in savannas, tall trees in rainforests and cacti in deserts. Each species has its own wood and leaves: brown oak, dark spruce with blue-green needles, grey acacia with an orange core and olive leaves, and golden jungle wood with vivid green leaves. Near borders, species from both sides mix. Natural leaves decay once no log is left within six blocks, while leaves you place stay put.
- **Water**: a translucent fluid you can walk into and swim in, with buoyancy, slower movement and a separate underwater atmosphere (short blue fog, tint and no sky).
- **Chunk streaming**: chunks are generated around the player and unloaded when they fall behind.
- **Web Workers**: terrain generation and meshing run off the main thread, so new terrain appears without stutters.
- **Voxel rendering**: face-culled chunk meshes, per-vertex ambient occlusion, see-through leaves and textures painted by code (no image assets).
- **Atmosphere and day/night cycle**: a full day lasts 24 real minutes (one minute per game hour). The sun rises in the east and crosses a tilted orbit, the moon follows on the opposite side, stars come out at night, and sky, fog, clouds and light change color with the hour. The time of day is saved with the world.
- **First-person controller**: gravity, jumping and AABB collision against the world.
- **Building**: voxel raycasting to break and place blocks. The name of the block under the crosshair appears above the hotbar.
- **Survival inventory**: breaking a block collects it and placing one spends it. The inventory has 5 slots (10 with a backpack), stacks of 32 and item weights; carrying more than Strength × 15 lb slows you to 5 feet, up to Strength × 30 lb. Characters start with a backpack, a campfire, their class weapon and a training dummy (Rangers also get 20 arrows). `I` opens the inventory, where items are assigned to the five hotbar shortcuts; dragging a slot out of the window drops the stack (one item with `Shift`) as a small floating item that vanishes after 5 minutes. Aim at a dropped item and press `F` to pick it up. When you die, your items and backpack stay in a sack where you fell, marked by a beam of light; aim at it and press `F` to recover them.
- **Character creation**: before entering a world you build a level 1 character with fifth edition rules: species (Human, Elf with Drow, High Elf or Wood Elf lineages, Dwarf, Orc, Halfling, Gnome with Forest or Rock lineages, Dragonborn with ten draconic ancestries, Tiefling with three fiendish legacies), class and subclass (Wizard, Druid, Ranger, Fighter), background (Acolyte, Criminal, Sage, Soldier), ability scores by standard array, point buy or 4d6 rolls, plus the skill and origin feat choices granted by the species, the cantrips of spellcasting classes, and a skin tone and hair color from the palette of the species or lineage.
- **Visible character**: `F5` cycles first person, third person from behind and third person from the front; in third person the camera moves closer when a wall is in the way. The blocky model is built in layers: the species sets build and traits (pointed ears, tusks, beard), the lineage sets the palette, and the class and subclass set the outfit and gear (Wizard hat and staff, Druid leaf crown, Ranger hood with bow and quiver, Fighter armor with sword and shield). Arms and legs swing as you walk, the class weapon is a real inventory item held only while its shortcut is selected (otherwise it rides on the back), and in first person your arm shows the class sleeve and the held item.
- **Combat**: attacks follow the fifth edition rules: d20 + ability modifier + proficiency against armor class, critical hits on a natural 20, misses on a natural 1, advantage and disadvantage, and weapons from the SRD table (Quarterstaff, Longsword, Longbow). Right click uses the held weapon: the sword strikes within 5 feet, and the bow shoots an arrow with gravity that costs ammunition, has disadvantage past 150 feet and can be recovered half the time. One action every 1.5 seconds. A training dummy block (AC 12, 20 hit points, recovers after a minute) lets every class practice, and each roll is shown under the crosshair.
- **Magic**: Wizards, Druids and Rangers cast with their class ability (spell attack = modifier + proficiency, save DC = 8 + modifier + proficiency) and have two level 1 spell slots that return on a long rest; Wizards recover one with Arcane Recovery on a short rest, and Rangers cast Hunter's Mark twice for free. Spells cover each SRD resolution type: ranged and melee spell attacks (Fire Bolt, Ray of Frost, Starry Wisp, Poison Spray, Produce Flame, Shocking Grasp), saving throws in a sphere, cube or cone (Acid Splash, Thunderwave, Burning Hands), auto-hit darts (Magic Missile), healing (Cure Wounds) and concentration (Hunter's Mark, Ensnaring Strike), which taking damage can break. Spells fly from the staff tip and arrows from the bow toward the crosshair.
- **Character in play**: a badge shows name, species and class, and `C` opens the full sheet (abilities, saving throws, hit points, armor class, skills and feats). Species speed sets walking speed, Strength adjusts jump height, and Orcs can trigger Adrenaline Rush to run twice as fast for a round and gain temporary hit points.
- **Health and survival**: a health bar tracks hit points. Falls deal 1d6 per 10 feet (halved into water), and running out of breath underwater adds Exhaustion, which slows you down and kills at level 6. At 0 hit points you fall unconscious and roll death saving throws; dying respawns you at the world start, remembering where you fell. Short and long rests (`Z` and `X`, standing still) recharge abilities: a short rest spends a Hit Die and heals half of its roll plus Constitution (house rule), and a long rest restores all hit points but needs a camp: stand within 4 blocks of a campfire.
- **Species traits**: each species plays differently: Halfling Luck rerolls natural 1s, the Dragonborn breathes a cone or line of its ancestry's damage (`R`, `Shift+R` for the line), species cantrips are cast bare-handed, and body size sets the eye height and the collision box, so Small characters fit through one-block tunnels.
- **Settlements**: villages are generated from the seed in every region and built into the terrain, with houses, a hall for the leader, a shrine, a well and paths. Eight cultures have their own architecture: timber houses, stone cottages, longhouses, dwarven halls carved into mountains, hide tents, leaf-roofed huts, mud-brick courtyards and stilt houses. Five new building blocks come with them. `F3` shows the nearest settlement and its direction.
- **Residents**: each settlement is home to people generated from the seed, with species, appearance, family, personality, profession and an NPC stat block from the SRD (Commoner, Guard, Noble, Priest Acolyte, Scout). They follow daily routines (sleep, work, lunch and evening at the plaza, guard shifts by day and night), walk between their homes and workplaces with real physics, and are simulated in detail only near the player; far away, where they are is computed from the hour.
- **Conversation and trade**: aim at a resident and press `E`. Ask for news, read their intentions with Insight, or ask for a discount with the SRD Influence rules (Persuade, Amuse, Deceive or Intimidate). Coins (CP, SP, GP) are items, characters start with their background's gold, and each trade sells what it produces at SRD prices; equipment sells for half. Leaders rent a modest inn stay that allows a long rest in the village, and priests cast Healing Word once a day.
- **Reputation and diplomacy**: what you do changes your standing with each resident, settlement and faction, which changes their attitude and prices. Neighboring factions trade, compete for resources and dispute territory day after day, and leaders accept your mediation or intrigue. `P` opens the factions panel with your standing, the relations between them and a chronicle of what happened.
- **Automatic saving**: modified chunks, seed, player position, character, health, inventory, time of day, reputation and diplomacy are stored in IndexedDB, with **Continue** and **New world** in the menu.

### Getting started

Requirements: a modern browser with WebGL 2 and module workers (developed and tested on Chrome), plus an internet connection to load Three.js from the CDN.

Serve the project folder with any static HTTP server, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> and click **Play**. Opening `index.html` straight from the file system does not work, because ES modules and workers require HTTP.

To start a new world from a specific seed, open `http://localhost:8000/?seed=123`. The seed only applies to new worlds: an existing save always takes priority.

<img src="docs/menu.jpg" alt="VOXTERRA main menu" width="640">

### Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` | Move |
| `Space` | Jump; in water, swim up (against a ledge, climb out) |
| Mouse | Look around |
| Left click | Break block |
| Right click | Place block, or use the held weapon: cast with a staff, shoot with a bow, strike with a sword |
| `Q` | Next spell (Ranger: switch between Arrow and spells) |
| `1`–`5` or mouse wheel | Choose hotbar shortcut |
| `I` | Open the inventory (assign shortcuts; `I` returns to the game, `Esc` to the menu) |
| `F` | Pick up the aimed item or recover your belongings |
| `C` | Open or close the character sheet |
| `R` | Species ability: Adrenaline Rush (Orc) or Breath Weapon cone (Dragonborn); `Shift+R` breathes a line |
| `E` | Talk to the aimed resident: news, Insight, Influence, trade, services and diplomacy |
| `P` | Open the factions panel (relations, your standing and chronicle) |
| `Z` / `X` | Short rest / long rest (stand still; long rest near a campfire or inside a village where you rented a room) |
| `F2` | Show or hide the FPS and shortcuts panel |
| `F3` | Toggle the debug panel (position, chunk, biome and climate) |
| `F5` | Cycle the camera: first person, third person from behind, third person from the front |
| `Esc` | Pause and open the menu |

### Saving

The world is stored in the browser (IndexedDB) while you play: every 5 seconds, when you pause, when the tab is hidden or closed, and whenever a modified chunk is unloaded. Only chunks you changed are stored; untouched terrain is regenerated from the seed.

Saves belong to the address the game is served from, so `localhost:8000` and another port or domain keep separate worlds. **New world** erases the current save after confirmation. If IndexedDB is unavailable, the game still runs and the menu warns that progress will not be kept.

### Running the tests

The tests use Node's built-in test runner and need no packages (Node.js 20 or newer; developed with Node.js 26):

```bash
npm test
```

### Project structure

```
index.html, style.css, styles/   Page, HUD and menu
game.js                          Composition root: builds and wires every module
src/core/         Seeded random numbers and noise
src/character/    Character rules: species, classes, backgrounds, abilities, ability checks and sheet values
src/appearance/   Character look: palettes, class outfits and the model blueprint
src/animation/    Walk cycle poses
src/camera/       First and third person camera placement
src/combat/       Attack rolls, weapons, saving throws, areas, projectiles and the training dummy
src/magic/        Spells, class spellcasting, spell slots and concentration
src/survival/     Hit points, death saves, falling, breath, exhaustion and rests
src/inventory/    Items and weights, inventory slots, carrying capacity, starting kit and death sacks
src/world/        Blocks, chunks, terrain and tree generation, chunk streaming
src/time/         World clock, sun and moon positions and the sky palette
src/society/      Regions, cultures, settlements, factions, NPC identities and dynamic diplomacy
src/settlement/   Architecture styles, settlement layout and stamping into chunks
src/npc/          Resident routines, routes, movement and the two-level simulation
src/social/       Influence, Insight, attitudes, reputation and faction relations
src/trade/        Coins, prices, shop catalogs, services and lodging
src/physics/      Bounding boxes and voxel collision
src/player/       Player state and movement rules
src/input/        Keyboard, mouse, pointer lock and key bindings
src/interaction/  Voxel raycasting, block targeting, breaking and placing
src/hotbar/       Hotbar selection
src/render/       Three.js scene, chunk meshing, textures, sky, clouds and lighting
src/workers/      Worker pool and chunk jobs (generation and meshing)
src/persistence/  IndexedDB storage, autosave and save migration
src/hud/, src/ui/ HUD elements and the start menu
src/game/         Game loop and state
tests/            Unit tests
```

Domain modules never import Three.js, which keeps them testable in Node and usable inside workers. The design of the settlements, residents and diplomacy is described in the [phase 10 technical report](docs/relatorio-fase-10.md) (Portuguese).

### Roadmap

- [ ] Multiplayer (coming soon)

### License

Copyright (C) 2026 Aleksander Palamar

VOXTERRA is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See [LICENSE](LICENSE) for the full text.

Three.js is distributed under the MIT license by its authors.

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

The SRD material was adapted to a real-time voxel game. Reputation, faction diplomacy, settlement generation, attitude-based prices and the prices of items that do not exist in the SRD are VOXTERRA's own rules and are not part of the SRD. [docs/srd-attribution.md](docs/srd-attribution.md) lists what was used and what was changed.

---

## Português

VOXTERRA é um sandbox voxel em primeira pessoa que roda inteiramente no navegador. Explore um mundo infinito gerado proceduralmente, quebre e coloque blocos e continue exatamente de onde parou: o mundo é salvo automaticamente.

Sem etapa de build, sem bundler e sem dependências além do [Three.js](https://threejs.org/), carregado de uma CDN.

### Funcionalidades

- **Mundo procedural infinito**: colinas, picos rochosos e árvores gerados chunk a chunk a partir de uma seed (ruído Perlin com oitavas fractais).
- **Continentes e oceanos**: um mapa de continentalidade molda oceanos, costas e interior em volta de um nível do mar fixo, com lagos onde o terreno fica abaixo dele. Os lagos têm fundo de terra e pedra e congelam na tundra.
- **Biomas**: mapas de temperatura e umidade formam oito biomas terrestres (Plains, Forest, Taiga, Tundra, Desert, Savanna, Rainforest e Mountains), além de Ocean e Beach, com dunas de areia, campos de neve, picos nevados e fronteiras irregulares entre eles. A linha de neve sobe com a temperatura: montanhas de clima frio ficam brancas desde a base, e as vizinhas do deserto ficam só na rocha. Grama e folhas assumem o tom do clima local, amareladas na planície seca e na savana, viçosas na floresta tropical e verde-azuladas nas florestas frias, mudando aos poucos de um bioma para o outro.
- **Flora**: cada bioma tem vegetação e densidade próprias: poucos carvalhos na planície, florestas densas, coníferas na taiga, acácias de copa achatada na savana, árvores altas na floresta tropical e cactos no deserto. Cada espécie tem madeira e folhas próprias: carvalho castanho, spruce escuro com agulhas verde-azuladas, acácia cinza com cerne alaranjado e folhas cor de oliva, e madeira tropical dourada com folhas de um verde vivo. Perto das fronteiras, as espécies dos dois lados se misturam. Folhas naturais decaem quando não resta tronco a até seis blocos, e as folhas que você coloca ficam.
- **Água**: um fluido translúcido em que você entra e nada, com flutuabilidade, movimento mais lento e uma atmosfera subaquática própria (névoa azul curta, tonalidade e sem céu).
- **Streaming de chunks**: os chunks são gerados em volta do jogador e descarregados quando ficam para trás.
- **Web Workers**: a geração do terreno e a montagem das malhas rodam fora da thread principal, então o terreno novo aparece sem engasgos.
- **Renderização voxel**: malhas por chunk só com as faces visíveis, oclusão ambiente por vértice, folhas vazadas e texturas pintadas por código (sem imagens).
- **Atmosfera e ciclo de dia e noite**: um dia inteiro dura 24 minutos reais (um minuto por hora do jogo). O sol nasce no leste e cruza uma órbita inclinada, a lua segue do lado oposto, as estrelas aparecem à noite, e céu, névoa, nuvens e luz mudam de cor com a hora. O horário fica salvo com o mundo.
- **Controle em primeira pessoa**: gravidade, pulo e colisão AABB com o mundo.
- **Construção**: raycasting voxel para quebrar e colocar blocos. O nome do bloco sob a mira aparece acima da hotbar.
- **Inventário de sobrevivência**: quebrar um bloco o recolhe e colocar gasta. O inventário tem 5 espaços (10 com uma bolsa), pilhas de 32 e peso por item; carregar mais que Força × 15 lb deixa o personagem a 5 pés, até o limite de Força × 30 lb. O personagem começa com bolsa, fogueira, a arma da classe e um boneco de treino (o Ranger também ganha 20 flechas). `I` abre o inventário, onde os itens são atribuídos aos cinco atalhos da hotbar; arrastar um espaço para fora da janela solta a pilha (um item com `Shift`) como um item pequeno flutuando no chão, que some depois de 5 minutos. Mire num item solto e aperte `F` para pegá-lo. Ao morrer, os itens e a bolsa ficam num saco no local da queda, marcado por um feixe de luz; mire nele e aperte `F` para recuperá-los.
- **Criação de personagem**: antes de entrar no mundo você monta um personagem de nível 1 com as regras da quinta edição: espécie (Human, Elf com as linhagens Drow, High Elf ou Wood Elf, Dwarf, Orc, Halfling, Gnome com as linhagens Forest ou Rock, Dragonborn com dez ancestralidades dracônicas, Tiefling com três legados ínferos), classe e subclasse (Wizard, Druid, Ranger, Fighter), antecedente (Acolyte, Criminal, Sage, Soldier), atributos por standard array, point buy ou rolagem 4d6, além das escolhas de perícia e talento de origem da espécie, os truques das classes conjuradoras e um tom de pele e cor de cabelo da paleta da espécie ou linhagem.
- **Personagem visível**: `F5` alterna entre primeira pessoa, terceira pessoa por trás e terceira pessoa de frente; na terceira pessoa a câmera se aproxima quando há uma parede no caminho. O modelo de blocos é montado em camadas: a espécie define o porte e os traços (orelhas pontudas, presas, barba), a linhagem define a paleta, e a classe e a subclasse definem a roupa e o equipamento (chapéu e cajado do Wizard, coroa de folhas do Druid, capuz com arco e aljava do Ranger, armadura com espada e escudo do Fighter). Braços e pernas balançam ao andar, a arma da classe é um item de verdade do inventário e só fica na mão com o atalho dela selecionado (senão vai para as costas) e, em primeira pessoa, o braço mostra a manga da classe e o item na mão.
- **Combate**: os ataques seguem as regras da quinta edição: d20 + modificador + proficiência contra a classe de armadura, crítico no 20 natural, erro no 1 natural, vantagem e desvantagem, e armas da tabela do SRD (Quarterstaff, Longsword, Longbow). O clique direito usa a arma da mão: a espada golpeia a até 5 pés, e o arco atira uma flecha com gravidade que gasta munição, tem desvantagem além de 150 pés e pode ser recuperada metade das vezes. Uma ação a cada 1,5 segundo. Um bloco de boneco de treino (CA 12, 20 PV, se recupera depois de um minuto) deixa todas as classes treinarem, e cada rolagem aparece abaixo da mira.
- **Magia**: Wizard, Druid e Ranger conjuram com o atributo da classe (ataque mágico = modificador + proficiência, CD = 8 + modificador + proficiência) e têm dois espaços de magia de nível 1, que voltam no descanso longo; o Wizard recupera um com Arcane Recovery no descanso curto, e o Ranger lança Hunter's Mark duas vezes sem gastar espaço. As magias cobrem cada tipo de resolução do SRD: ataques mágicos à distância e corpo a corpo (Fire Bolt, Ray of Frost, Starry Wisp, Poison Spray, Produce Flame, Shocking Grasp), testes de resistência em esfera, cubo ou cone (Acid Splash, Thunderwave, Burning Hands), dardos que sempre acertam (Magic Missile), cura (Cure Wounds) e concentração (Hunter's Mark, Ensnaring Strike), que o dano pode quebrar. As magias saem da ponta do cajado e as flechas do arco, em direção à mira.
- **Personagem em jogo**: um selo mostra nome, espécie e classe, e `C` abre a ficha completa (atributos, salvaguardas, PV, CA, perícias e talentos). O deslocamento da espécie define a velocidade, a Força ajusta a altura do pulo e o Orc pode ativar a Adrenaline Rush para correr em dobro por uma rodada e ganhar PV temporários.
- **Vida e sobrevivência**: uma barra mostra os PV. Quedas causam 1d6 a cada 10 pés (metade na água), e ficar sem fôlego debaixo d'água soma Exaustão, que deixa o personagem mais lento e mata no nível 6. Com 0 PV você cai inconsciente e rola testes contra a morte; ao morrer, renasce no início do mundo, e o local da morte fica guardado. Descansos curto e longo (`Z` e `X`, parado) recarregam habilidades: o curto gasta um Dado de Vida e cura metade do resultado mais Constituição (regra da casa), e o longo recupera todos os PV, mas exige um acampamento: fique a até 4 blocos de uma fogueira.
- **Traços de espécie**: cada espécie joga de um jeito: a Halfling Luck rola de novo os 1 naturais, o Dragonborn sopra um cone ou uma linha com o dano da sua ancestralidade (`R`, `Shift+R` para a linha), os truques da espécie saem de mãos vazias, e o porte define a altura dos olhos e a área de colisão, então personagens Small passam em túneis de um bloco.
- **Povoados**: aldeias geradas pela seed em cada região e construídas no terreno, com casas, um salão para o líder, um santuário, um poço e caminhos. Oito culturas têm arquitetura própria: casas de tábua, chalés de pedra, casas longas, salões anões escavados na montanha, tendas de couro, cabanas cobertas de folhas, pátios de adobe e palafitas. Cinco blocos de construção novos vêm com elas. O `F3` mostra o povoado mais próximo e a direção.
- **Moradores**: cada povoado tem habitantes gerados pela seed, com espécie, aparência, família, personalidade, ofício e uma ficha de NPC do SRD (Commoner, Guard, Noble, Priest Acolyte, Scout). Eles seguem rotinas diárias (dormir, trabalhar, almoço e fim de tarde na praça, rondas dos guardas de dia e de noite), andam entre casa e trabalho com física de verdade e só são simulados em detalhe perto do jogador; longe, a posição de cada um é calculada pela hora.
- **Conversa e comércio**: mire num morador e aperte `E`. Peça notícias, leia as intenções com Insight ou peça um desconto com as regras de Influence do SRD (Persuadir, Entreter, Enganar ou Intimidar). As moedas (CP, SP, GP) são itens, o personagem começa com o ouro do antecedente e cada ofício vende o que produz pelos preços do SRD; equipamento é vendido pela metade. O líder aluga uma hospedagem modesta que permite o descanso longo no povoado, e o sacerdote conjura Healing Word uma vez por dia.
- **Reputação e diplomacia**: o que você faz muda a sua reputação com cada morador, povoado e facção, e isso muda a atitude e os preços. As facções vizinhas negociam, disputam recursos e território dia após dia, e os líderes aceitam a sua mediação ou intriga. O `P` abre o painel de facções com a sua reputação, as relações entre elas e uma crônica do que aconteceu.
- **Salvamento automático**: chunks alterados, seed, posição do jogador, personagem, vida, inventário, horário, reputação e diplomacia ficam no IndexedDB, com **Continuar** e **Novo mundo** no menu.

### Como rodar

Requisitos: um navegador moderno com WebGL 2 e workers de módulo (desenvolvido e testado no Chrome), além de conexão com a internet para carregar o Three.js da CDN.

Sirva a pasta do projeto com qualquer servidor HTTP estático, por exemplo:

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000> e clique em **Play**. Abrir o `index.html` direto do sistema de arquivos não funciona, porque módulos ES e workers exigem HTTP.

Para começar um mundo novo a partir de uma seed específica, abra `http://localhost:8000/?seed=123`. A seed só vale para mundos novos: um save existente sempre tem prioridade.

### Controles

| Entrada | Ação |
| --- | --- |
| `W` `A` `S` `D` | Mover |
| `Espaço` | Pular; na água, subir nadando (encostado num degrau, sair da água) |
| Mouse | Olhar |
| Clique esquerdo | Quebrar bloco |
| Clique direito | Colocar bloco, ou usar a arma da mão: lançar magia com o cajado, atirar com o arco, golpear com a espada |
| `Q` | Próxima magia (Ranger: alterna entre Flecha e magias) |
| `1`–`5` ou roda do mouse | Escolher atalho da hotbar |
| `I` | Abrir o inventário (atribuir atalhos; `I` volta ao jogo, `Esc` ao menu) |
| `F` | Pegar o item mirado ou recuperar seus pertences |
| `C` | Abrir ou fechar a ficha do personagem |
| `R` | Habilidade da espécie: Adrenaline Rush (Orc) ou sopro em cone (Dragonborn); `Shift+R` sopra em linha |
| `E` | Conversar com o morador mirado: notícias, Insight, Influence, comércio, serviços e diplomacia |
| `P` | Abrir o painel de facções (relações, sua reputação e crônica) |
| `Z` / `X` | Descanso curto / longo (parado; o longo perto de uma fogueira ou dentro de um povoado onde você alugou hospedagem) |
| `F2` | Mostrar ou ocultar o painel de FPS e atalhos |
| `F3` | Mostrar ou ocultar o painel de depuração (posição, chunk, bioma e clima) |
| `F5` | Alternar a câmera: primeira pessoa, terceira pessoa por trás e terceira pessoa de frente |
| `Esc` | Pausar e abrir o menu |

### Salvamento

O mundo fica guardado no navegador (IndexedDB) enquanto você joga: a cada 5 segundos, ao pausar, ao esconder ou fechar a aba e sempre que um chunk alterado é descarregado. Só os chunks que você mudou são guardados; o terreno intacto é gerado de novo a partir da seed.

O save pertence ao endereço de onde o jogo é servido, então `localhost:8000` e outra porta ou domínio têm mundos separados. **Novo mundo** apaga o save atual depois de uma confirmação. Se o IndexedDB não estiver disponível, o jogo roda normalmente e o menu avisa que o progresso não será guardado.

### Testes

Os testes usam o test runner nativo do Node e não precisam de pacotes (Node.js 20 ou mais recente; desenvolvido com Node.js 26):

```bash
npm test
```

### Estrutura do projeto

A árvore de pastas está na [seção em inglês](#project-structure). Cada pasta em `src/` tem uma única responsabilidade, e os módulos de domínio nunca importam o Three.js, o que os mantém testáveis no Node e utilizáveis dentro dos workers. O desenho dos povoados, moradores e diplomacia está no [relatório técnico da fase 10](docs/relatorio-fase-10.md).

### Próximos passos

- [ ] Multiplayer (em breve)

### Licença

Copyright (C) 2026 Aleksander Palamar

VOXTERRA é software livre: você pode redistribuí-lo e/ou modificá-lo sob os termos da GNU General Public License, publicada pela Free Software Foundation, na versão 3 da licença ou (a seu critério) em qualquer versão posterior. O texto completo está em [LICENSE](LICENSE).

O Three.js é distribuído pelos seus autores sob a licença MIT.

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

O material do SRD foi adaptado a um jogo voxel em tempo real. Reputação, diplomacia entre facções, geração de povoados, preços conforme a atitude e os preços de itens que não existem no SRD são regras próprias do VOXTERRA e não fazem parte do SRD. O arquivo [docs/srd-attribution.md](docs/srd-attribution.md) lista o que foi usado e o que mudou.
