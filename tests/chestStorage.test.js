import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';
import { CHEST_SLOTS, ChestAccess, ChestStorage, chestAccess } from '../src/storage/chestStorage.js';

const AT = Object.freeze({ x: 4, y: 30, z: -7 });
const STRONG = 15;

function carrying(...stacks) {
  const inventory = new Inventory({ hasBag: true });
  stacks.forEach(([item, count]) => inventory.add(item, count));
  return inventory;
}

test('um baú novo começa vazio, com dez espaços', () => {
  const storage = new ChestStorage();
  const chest = storage.contentsAt(AT);
  assert.equal(chest.capacity, CHEST_SLOTS);
  assert.ok(chest.slots.every((slot) => slot === null));
});

test('guardar leva a pilha inteira do jogador para o baú, e retirar a traz de volta', () => {
  const storage = new ChestStorage();
  const player = carrying([Item.PLANKS, 12], [Item.STONE, 3]);
  assert.equal(storage.store(player, 0, AT), 12);
  assert.equal(player.count(Item.PLANKS), 0);
  assert.equal(storage.contentsAt(AT).count(Item.PLANKS), 12);
  assert.equal(storage.retrieve(player, 0, AT, STRONG), 12);
  assert.equal(player.count(Item.PLANKS), 12);
  assert.equal(storage.contentsAt(AT).count(Item.PLANKS), 0);
});

test('retirar respeita o espaço e a força de quem carrega', () => {
  const storage = new ChestStorage();
  storage.contentsAt(AT).add(Item.STONE, 30);
  const weak = new Inventory();
  assert.equal(storage.retrieve(weak, 0, AT, 1), 5);
  assert.equal(storage.contentsAt(AT).count(Item.STONE), 25);
});

test('cada baú guarda o seu conteúdo e sobrevive a salvar e carregar', () => {
  const storage = new ChestStorage();
  storage.contentsAt(AT).add(Item.GOLD_PIECE, 40);
  storage.contentsAt({ x: 0, y: 0, z: 0 });
  const restored = ChestStorage.fromJSON(JSON.parse(JSON.stringify(storage.toJSON())));
  assert.equal(restored.contentsAt(AT).count(Item.GOLD_PIECE), 40);
  assert.deepEqual(Object.keys(storage.toJSON()), ['4,30,-7'], 'baús vazios não são salvos');
  assert.equal(ChestStorage.fromJSON(null).contentsAt(AT).count(Item.GOLD_PIECE), 0);
  assert.equal(ChestStorage.fromJSON({ '1,2,3': 'lixo' }).contentsAt({ x: 1, y: 2, z: 3 }).count(Item.GOLD_PIECE), 0);
});

test('quebrar o baú devolve tudo o que havia dentro e o esquece', () => {
  const storage = new ChestStorage();
  storage.contentsAt(AT).add(Item.ARROWS, 20);
  assert.deepEqual(storage.empty(AT), [{ item: Item.ARROWS, count: 20 }]);
  assert.deepEqual(storage.empty(AT), []);
});

test('os baús dos povoados pertencem aos moradores', () => {
  assert.equal(chestAccess(false), ChestAccess.OPEN);
  assert.equal(chestAccess(true), ChestAccess.OWNED_BY_RESIDENTS);
});
