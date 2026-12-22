import { $ } from './shared';
const root = $('[data-again]');
root?.querySelector('[data-lift]')?.addEventListener('click', () => root.classList.toggle('open'));
