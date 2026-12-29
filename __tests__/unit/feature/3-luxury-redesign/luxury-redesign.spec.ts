import { describe, it } from 'vitest';
import * as tests from './tests';

describe('Luxury redesign', () => {
  describe('1. Languages', () => {
    it('1.1 -> Macedonian and Albanian have exactly the same texts', tests.testLocaleParity);
    it('1.2 -> Every door finish has a name in both languages', tests.testFinishNames);
  });

  describe('2. Door finishes', () => {
    it('2.1 -> Choosing a finish repaints the door', tests.testFinishRepaintsDoor);
  });

  describe('3. Saved visitor data', () => {
    it('3.1 -> Menu and finish choices are not saved between visits', tests.testUiStateNotPersisted);
  });
});
