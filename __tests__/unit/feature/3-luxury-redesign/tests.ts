import { createElement } from 'react';
import { expect } from 'vitest';
import { render } from '@testing-library/react';
import Door, { FINISHES } from '@/components/Door';
import mk from '@/i18n/locales/mk.json';
import sq from '@/i18n/locales/sq.json';
import { useStore } from '@/store';
import type { FinishKey } from '@/store';

const keys = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

export const testLocaleParity = () => {
  expect(keys(sq).sort()).toEqual(keys(mk).sort());
};

export const testFinishNames = () => {
  const finishes = Object.keys(FINISHES).sort();
  expect(Object.keys(mk.home.materials.finishes).sort()).toEqual(finishes);
  expect(Object.keys(sq.home.materials.finishes).sort()).toEqual(finishes);
};

export const testFinishRepaintsDoor = () => {
  (Object.keys(FINISHES) as FinishKey[]).forEach((finish) => {
    useStore.getState().setFinish(finish);
    const { container, unmount } = render(
      createElement(Door, { finish: useStore.getState().finish }),
    );
    const door = container.firstElementChild as HTMLElement;
    expect(door.style.getPropertyValue('--finish')).toBe(FINISHES[finish].color);
    unmount();
  });
};

export const testUiStateNotPersisted = () => {
  useStore.getState().setMenuOpen(true);
  const saved = JSON.parse(localStorage.getItem('variador-store') || '{}');
  expect(Object.keys(saved.state).sort()).toEqual(['isAuthenticated', 'language', 'token']);
  useStore.getState().setMenuOpen(false);
};
