import type { Settings } from '../domain/Settings';

/** Connects the "Imposter knows" checkbox to the saved setting. */
export function imposterKnowsToggle(checkbox: HTMLInputElement, settings: Settings): void {
  checkbox.checked = settings.imposterKnows;
  checkbox.addEventListener('change', () => {
    settings.imposterKnows = checkbox.checked;
  });
}
