import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RELATABLE_INDONESIA_CHALLENGES,
  calculateFriendlyEcoImpact,
  evaluateRelatableChallenge,
} from './esgRelatable';
import { indonesianMenuCatalog } from './foodCatalog';

const rendang = indonesianMenuCatalog.find((m) => m.id === 'rendang')!;
const gadoGado = indonesianMenuCatalog.find((m) => m.id === 'gado-gado')!;

test('Friendly eco swap increases Earth score and computes relatable Indonesian savings', () => {
  const base = calculateFriendlyEcoImpact(rendang, {
    servings: 1,
    bringTumblerBox: false,
    finishNoWaste: false,
    addLocalGreens: false,
    grilledOrSteamed: false,
    unsweetenedDrink: false,
  });

  const swapped = calculateFriendlyEcoImpact(rendang, {
    servings: 1,
    bringTumblerBox: true,
    finishNoWaste: true,
    addLocalGreens: true,
    grilledOrSteamed: true,
    unsweetenedDrink: true,
  });

  assert.ok(swapped.earthScore > base.earthScore);
  assert.ok(swapped.co2SavedKg > 0);
  assert.ok(swapped.motorbikeKmSaved > 0);
  assert.equal(swapped.plasticItemsAvoided, 3);
  assert.equal(swapped.rupiahSaved, 10500);
});

test('Gado-Gado naturally earns the friendly Ramah Bumi badge', () => {
  const res = calculateFriendlyEcoImpact(gadoGado, {}, 'id');
  assert.equal(res.friendlyBadge.tier, 'earth-friend');
  assert.equal(res.friendlyBadge.label, 'Ramah Bumi & Tubuh');
});

test('Relatable challenges auto-track meal diary & step checkboxes accurately', () => {
  const localProteinCh = RELATABLE_INDONESIA_CHALLENGES.find((c) => c.id === 'ch-jagoan-lokal')!;

  const before = evaluateRelatableChallenge(localProteinCh, {
    journal: [],
    dailyTotals: {},
    habits: [],
    stepChecks: {},
  });
  assert.equal(before.autoMet, false);
  assert.equal(before.progressPct, 0);

  const after = evaluateRelatableChallenge(localProteinCh, {
    journal: [{ foodId: 'tempe-bowl', name: 'Tempe Bowl Nusantara' }],
    dailyTotals: { sugarG: 10 },
    habits: [],
    stepChecks: { 'jl-1': true, 'jl-2': true },
  });
  assert.equal(after.autoMet, true);
  assert.equal(after.isCompleted, true);
  assert.equal(after.progressPct, 75);
});
