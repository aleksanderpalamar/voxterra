import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Item } from '../src/inventory/items.js';
import { Profession } from '../src/society/professions.js';
import { Attitude } from '../src/social/attitude.js';
import { Favor } from '../src/trade/haggling.js';
import { describeConversation } from '../src/ui/conversationModel.js';
import { formatCoins } from '../src/hud/coinText.js';
import { checkText, contestText } from '../src/ui/conversationTexts.js';
import { describePersonality } from '../src/ui/personalityText.js';
import { neighbourNews } from '../src/npc/news.js';
import { SocietyAtlas } from '../src/society/societyAtlas.js';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { gold } from '../src/trade/coins.js';

const generator = new ChunkGenerator(12345, 64);
const atlas = new SocietyAtlas(12345, generator);
const settlement = atlas.region(0, 0).settlements[0] ?? atlas.region(-1, 0).settlements[0];
const merchant = { ...atlas.resident(settlement, 0), profession: Profession.MERCHANT };
const NEUTRAL = Object.freeze({ attitude: Attitude.INDIFFERENT, favor: Favor.NONE });

test('moedas aparecem em GP, SP e CP', () => {
  assert.equal(formatCoins(gold(7) + 53), '7 GP 5 SP 3 CP');
  assert.equal(formatCoins(40), '4 SP');
  assert.equal(formatCoins(0), '0 CP');
});

test('a tela mostra o que o morador vende, o que aceita comprar e o que cabe na bolsa', () => {
  const carried = [{ item: Item.LONGSWORD, count: 1 }, { item: Item.GOLD_PIECE, count: 9 }, { item: Item.STONE, count: 4 }];
  const model = describeConversation({ npc: merchant, settlement, terms: NEUTRAL, purse: gold(9), carried, log: ['oi'] });
  assert.match(model.detail, new RegExp(settlement.name));
  assert.equal(model.attitude, 'Indiferente');
  assert.equal(model.purse, '9 GP');
  const sword = model.wares.find((entry) => entry.item === Item.LONGSWORD);
  assert.equal(sword.affordable, false);
  assert.equal(model.wares.find((entry) => entry.item === Item.ARROWS).count, 20);
  assert.deepEqual(model.sellables.map((entry) => entry.item), [Item.LONGSWORD]);
  assert.deepEqual(model.log, ['oi']);
  assert.deepEqual(model.services, []);
});

test('o líder oferece hospedagem e o desconto aparece na bolsa', () => {
  const leader = { ...merchant, profession: Profession.LEADER };
  const model = describeConversation({ npc: leader, settlement, terms: { ...NEUTRAL, favor: Favor.DISCOUNT }, purse: 100, carried: [], log: [] });
  assert.deepEqual(model.wares, []);
  assert.equal(model.services[0].priceText, '4 SP');
  assert.equal(model.discounted, true);
});

test('as notícias apontam o povoado vizinho mais próximo', () => {
  const news = neighbourNews(atlas, settlement);
  assert.notEqual(news, null);
  assert.notEqual(news.settlement.id, settlement.id);
  assert.equal(news.distance, Math.round(Math.hypot(news.dx, news.dz)));
});

test('os textos mostram os dados das rolagens e a personalidade revelada', () => {
  assert.equal(checkText({ d20: 12, total: 15, dc: 15, success: true }), ' (d20 12 + 3 = 15 contra CD 15)');
  assert.equal(checkText(null), '');
  assert.equal(contestText({ first: 14, second: 9 }), ' (Insight 14 contra Deception 9)');
  assert.equal(describePersonality({ temperament: 'gruff', ideal: 'honor' }), 'Parece ranzinza e valoriza a honra.');
});

test('no povoado onde furtou, os moradores tratam o personagem como Ladrão', () => {
  const [npc] = atlas.residents(settlement);
  const marked = describeConversation({ npc, settlement, terms: NEUTRAL, purse: 0, carried: [], log: [], thief: true });
  assert.equal(marked.attitude, 'Indiferente · Ladrão');
  const clean = describeConversation({ npc, settlement, terms: NEUTRAL, purse: 0, carried: [], log: [] });
  assert.equal(clean.attitude, 'Indiferente');
});
