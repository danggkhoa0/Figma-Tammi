import test from 'node:test';
import assert from 'node:assert/strict';
import { frameLerp, normalizePointer } from '../src/utils.js';
import { buildShaderSources, CONFIG_UNIFORMS } from '../src/shaders/fluidLight.js';

test('frameLerp khớp hệ số gốc ở 60fps và độc lập frame-rate', () => {
  assert.ok(Math.abs(frameLerp(0.06, 1 / 60) - 0.06) < 1e-9);
  // Hai bước 120fps phải tương đương một bước 60fps.
  const k120 = frameLerp(0.06, 1 / 120);
  const twoSteps = 1 - (1 - k120) * (1 - k120);
  assert.ok(Math.abs(twoSteps - 0.06) < 1e-9);
  assert.equal(frameLerp(1, 1 / 60), 1);
  assert.equal(frameLerp(0, 1 / 60), 0);
});

test('normalizePointer chuẩn hoá về [0,1] và lật trục Y', () => {
  const rect = { left: 0, top: 0, width: 200, height: 100 };
  assert.deepEqual(normalizePointer(0, 0, rect), { x: 0, y: 1, inside: true });
  assert.deepEqual(normalizePointer(100, 100, rect), { x: 0.5, y: 0, inside: true });
  assert.equal(normalizePointer(250, 50, rect).inside, false);
  // Khung bị cuộn lên trên
  const scrolled = { left: 0, top: -50, width: 200, height: 100 };
  assert.equal(normalizePointer(100, 0, scrolled).y, 0.5);
});

test('shader sources có header đúng cho WebGL2 và WebGL1, đủ uniform CONFIG', () => {
  const gl2 = buildShaderSources(true);
  const gl1 = buildShaderSources(false);
  assert.ok(gl2.vertex.startsWith('#version 300 es'));
  assert.ok(gl2.fragment.startsWith('#version 300 es'));
  assert.ok(!gl1.fragment.includes('#version'));
  assert.ok(gl1.fragment.includes('#define FRAG_COLOR gl_FragColor'));
  for (const name of Object.values(CONFIG_UNIFORMS)) {
    assert.ok(gl2.fragment.includes(`uniform float ${name};`), `thiếu ${name}`);
  }
});
