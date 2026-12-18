// Run: node --test src/lib/metaMatching.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { metaMatchData, setMetaAdvancedMatching } from './metaMatching.js';

test('normalizes the form into the keys Meta expects', () => {
  assert.deepEqual(
    metaMatchData({ nombre: ' José ', apellido: 'Peña Núñez', telefono: '8112345678', correo: ' Jose@Mail.COM ', estado: 'Nuevo León', ciudad: 'San Pedro Garza García' }),
    { em: 'jose@mail.com', ph: '528112345678', fn: 'jose', ln: 'pena nunez', ct: 'sanpedrogarzagarcia', st: 'nuevoleon', country: 'mx' },
  );
});

test('sends nothing for an empty form, and never "Otro estado" as a state', () => {
  assert.deepEqual(metaMatchData({}), {});
  assert.deepEqual(metaMatchData({ correo: 'sin-arroba', telefono: '811', estado: 'Otro estado' }), {});
});

test('starts the pixel again with the data, and survives a pixel that throws', () => {
  const calls = [];
  globalThis.window = { fbq: (...a) => calls.push(a) };
  setMetaAdvancedMatching({ correo: 'a@b.mx' });
  assert.deepEqual(calls, [['init', '1061597322015178', { em: 'a@b.mx', country: 'mx' }]]);
  setMetaAdvancedMatching({}); // nothing to send
  assert.equal(calls.length, 1);
  globalThis.window = { fbq: () => { throw new Error('blocked'); } };
  assert.doesNotThrow(() => setMetaAdvancedMatching({ correo: 'a@b.mx' }));
  globalThis.window = {};
  assert.doesNotThrow(() => setMetaAdvancedMatching({ correo: 'a@b.mx' }));
});
