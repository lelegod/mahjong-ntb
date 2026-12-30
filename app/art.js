// Icons, drawn in code so nothing has to be downloaded.
const I = (d, fill) => `<svg class="ic" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon = {
  flower: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g fill="#ff9fb8"><circle cx="12" cy="6" r="4.4"/><circle cx="17.700" cy="10.200" r="4.4"/><circle cx="15.500" cy="17" r="4.4"/><circle cx="8.500" cy="17" r="4.4"/><circle cx="6.300" cy="10.200" r="4.4"/></g><circle cx="12" cy="12" r="3.2" fill="#ffc94d"/></svg>`,
  play: I('<path d="M7 4.500v15l12.5-7.500z"/>', true), chart: I('<path d="M5 20v-7M12 20V4M19 20v-11"/>'), trophy: I('<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 4 2 5 4 5M16 6h4c0 4-2 5-4 5M12 14v4M8 20h8"/>'),
  book: I('<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>'), pause: I('<path d="M8 5v14M16 5v14"/>'), bulb: I('<path d="M9 18h6M10 21h4M8.5 15c-2-1.5-3-3.3-3-5.500a6.5 6.5 0 0 1 13 0c0 2.2-1 4-3 5.500z"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'), sort: I('<path d="M4 7h16M4 12h11M4 17h6"/>'), clock: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'), check: I('<path d="M5 13l4.5 4.500L19 7"/>'), arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
};
