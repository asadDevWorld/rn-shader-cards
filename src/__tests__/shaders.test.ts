import { describe, expect, it } from '@jest/globals';
import {
  SHADER_HEADER,
  createShaderEffect,
  defaultParams,
  shaderList,
  shaders,
} from '../index';

describe('built-in effects', () => {
  it('lists the five effects in carousel order', () => {
    expect(shaderList.map((s) => s.name)).toEqual([
      'Aurora',
      'Plasma',
      'Fractal glass',
      'Fibonacci',
      'Metaballs',
    ]);
    expect(Object.values(shaders)).toEqual(shaderList);
    expect(new Set(shaderList.map((s) => s.id)).size).toBe(5);
  });

  it('declares four params in uniform order with defaults inside their range', () => {
    for (const effect of shaderList) {
      expect(effect.params.map((p) => p.key)).toEqual(['u0', 'u1', 'u2', 'u3']);
      for (const p of effect.params) {
        expect(p.min).toBeLessThan(p.max);
        expect(p.default).toBeGreaterThanOrEqual(p.min);
        expect(p.default).toBeLessThanOrEqual(p.max);
      }
    }
  });

  it('prefixes every source with the shared header', () => {
    for (const effect of shaderList) {
      expect(effect.source.startsWith(SHADER_HEADER)).toBe(true);
      expect(effect.source).toContain('half4 main(float2 pos)');
    }
  });

  it('returns the defaults in uniform order', () => {
    expect(defaultParams(shaders.aurora)).toEqual([0.6, 1.1, 0.3, 0.6]);
  });
});

describe('createShaderEffect', () => {
  const config = {
    id: 'flat',
    name: 'Flat',
    tagline: 'One colour',
    sksl: 'half4 main(float2 pos) { return half4(u0, u1, u2, 1.0); }',
    params: [{ key: 'u0' as const, label: 'Red', min: 0, max: 1, default: 1 }],
  };

  it('compiles once, on first access', () => {
    const effect = createShaderEffect(config);
    const first = effect.runtimeEffect;
    expect(first).toBeTruthy();
    expect(effect.runtimeEffect).toBe(first);
  });

  it('throws a named error when the source does not compile', () => {
    const effect = createShaderEffect({ ...config, sksl: 'FAIL' });
    expect(() => effect.runtimeEffect).toThrow(
      'Shader "flat" failed to compile'
    );
  });
});
