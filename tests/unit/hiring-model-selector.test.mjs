import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recommendHiringModel } from '../../src/lib/hiring-model-selector.ts';

describe('recommendHiringModel', () => {
  it('recommends Contract Hiring for clear temporary project needs', () => {
    const result = recommendHiringModel({
      need: 'temporary-project',
      duration: 'defined-period',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'contract-hiring');
    assert.equal(result.serviceHref, '/services/contract-hiring');
    assert.equal(result.reasonTag, 'clear-match');
  });

  it('recommends Contract to Direct Hiring for potential long-term with evaluation', () => {
    const result = recommendHiringModel({
      need: 'potential-long-term',
      duration: 'temporary-with-extension',
      evaluateFirst: 'yes',
    });
    assert.equal(result.key, 'contract-to-direct-hiring');
    assert.equal(result.serviceHref, '/services/contract-to-direct-hiring');
  });

  it('recommends Contract to Direct when permanent intent explicitly requests contract evaluation', () => {
    const result = recommendHiringModel({
      need: 'permanent-position',
      duration: 'long-term',
      evaluateFirst: 'yes',
    });
    assert.equal(result.key, 'contract-to-direct-hiring');
    assert.equal(result.reasonTag, 'clear-match');
  });

  it('recommends Direct Hiring for permanent position without contract trial', () => {
    const result = recommendHiringModel({
      need: 'permanent-position',
      duration: 'long-term',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'direct-hiring');
    assert.equal(result.serviceHref, '/services/direct-hiring');
  });

  it('recommends Direct Hiring when potential long-term is long-term with no trial', () => {
    const result = recommendHiringModel({
      need: 'potential-long-term',
      duration: 'long-term',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'direct-hiring');
  });

  it('handles explicit contradiction: temporary project + long-term duration', () => {
    const result = recommendHiringModel({
      need: 'temporary-project',
      duration: 'long-term',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'discuss');
    assert.equal(result.serviceHref, null);
    assert.equal(result.reasonTag, 'mixed-signals');
  });

  it('handles explicit contradiction: permanent position + defined period', () => {
    const result = recommendHiringModel({
      need: 'permanent-position',
      duration: 'defined-period',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'discuss');
    assert.equal(result.reasonTag, 'mixed-signals');
  });

  it('handles explicit contradiction: temporary project + defined period + evaluate yes', () => {
    const result = recommendHiringModel({
      need: 'temporary-project',
      duration: 'defined-period',
      evaluateFirst: 'yes',
    });
    assert.equal(result.key, 'discuss');
    assert.equal(result.reasonTag, 'mixed-signals');
  });

  it('handles mixed signals: potential long-term + defined period + no evaluation', () => {
    const result = recommendHiringModel({
      need: 'potential-long-term',
      duration: 'defined-period',
      evaluateFirst: 'no',
    });
    assert.equal(result.key, 'discuss');
    assert.equal(result.reasonTag, 'mixed-signals');
  });

  it('returns Discuss your requirements when all answers are uncertain', () => {
    const result = recommendHiringModel({
      need: 'not-sure',
      duration: 'not-sure',
      evaluateFirst: 'not-sure',
    });
    assert.equal(result.key, 'discuss');
    assert.equal(result.serviceHref, null);
    assert.equal(result.reasonTag, 'ambiguous');
  });

  it('infers clear models when need is uncertain but duration and evaluation agree', () => {
    assert.equal(
      recommendHiringModel({
        need: 'not-sure',
        duration: 'defined-period',
        evaluateFirst: 'no',
      }).key,
      'contract-hiring'
    );
    assert.equal(
      recommendHiringModel({
        need: 'not-sure',
        duration: 'long-term',
        evaluateFirst: 'yes',
      }).key,
      'contract-to-direct-hiring'
    );
    assert.equal(
      recommendHiringModel({
        need: 'not-sure',
        duration: 'long-term',
        evaluateFirst: 'no',
      }).key,
      'direct-hiring'
    );
  });

  it('produces valid structured results across all 48 possible input combinations', () => {
    const needs = [
      'temporary-project',
      'potential-long-term',
      'permanent-position',
      'not-sure',
    ];
    const durations = [
      'defined-period',
      'temporary-with-extension',
      'long-term',
      'not-sure',
    ];
    const evaluations = ['yes', 'no', 'not-sure'];

    const validKeys = new Set([
      'contract-hiring',
      'contract-to-direct-hiring',
      'direct-hiring',
      'discuss',
    ]);

    let count = 0;
    for (const need of needs) {
      for (const duration of durations) {
        for (const evaluateFirst of evaluations) {
          const res = recommendHiringModel({ need, duration, evaluateFirst });
          count += 1;
          assert.ok(validKeys.has(res.key));
          assert.ok(res.title.length > 0);
          assert.ok(res.explanation.length > 15);
          if (res.key === 'discuss') {
            assert.equal(res.serviceHref, null);
          } else {
            assert.equal(res.serviceHref, `/services/${res.key}`);
          }
        }
      }
    }
    assert.equal(count, 48);
  });
});
