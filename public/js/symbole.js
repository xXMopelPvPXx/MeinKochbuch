function svg(inner, size, strich) {
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="' + (strich || 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
}
export var ICON = {
  suche: svg('<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16 16"/>', 18),
  pfeil: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  zurueck: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 18),
  uhr: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M10 2.5h4M12 2.5V6"/>', 16),
  personen: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.7-3.4 3.2-5.2 6.5-5.2s5.8 1.8 6.5 5.2M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 15c1.9.7 3.1 2.3 3.5 5"/>', 16),
  pfanne: svg('<path d="M3 11h13v1.5A5.5 5.5 0 0 1 10.5 18h-2A5.5 5.5 0 0 1 3 12.5z"/><path d="M16 12h5"/>', 16),
  haken: svg('<path d="M5 12.5 9.5 17 19 7.5"/>', 20, 2.2),
  hakenKlein: svg('<path d="M5 12.5 9.5 17 19 7.5"/>', 12, 3),
  kopieren: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>', 16),
  bildschirm: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18h3"/>', 16),
  zuruecksetzen: svg('<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4v5h5"/>', 16),
  minus: svg('<path d="M6 12h12"/>', 16, 2),
  plus: svg('<path d="M6 12h12M12 6v12"/>', 16, 2),
  herz: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 16),
  herzKlein: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 14, 2.2),
  korb: svg('<path d="M3 4h2l2.2 10.5h10.3L19.5 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>', 16),
  stift: svg('<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>', 16),
  muell: svg('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>', 16),
  sichern: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', 16),
  laden: svg('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>', 16),
  schliessen: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', 16, 2.2),
  pause: svg('<path d="M9 6v12M15 6v12"/>', 16, 2.4),
  abspielen: svg('<path d="M8 5.5l10.5 6.5L8 18.5z"/>', 16),
  mehr: svg('<path d="M5 12h.01M12 12h.01M19 12h.01"/>', 16, 3.4),
  kamera: svg('<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 16),
  teilen: svg('<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.2 10.8l7-4M8.2 13.2l7 4"/>', 16)
};
ICON.stern = svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>', 22, 1.6);
ICON.sternKlein = svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>', 14, 2.2);
ICON.wuerfel = svg('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>', 16, 2.2);
ICON.drucker = svg('<path d="M7 8V4h10v4M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 5 8h14a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 19 17h-2"/><path d="M7 14h10v6H7z"/>', 16);
ICON.person = svg('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.9 3.8-6 7.5-6s6.6 2.1 7.5 6"/>', 22);
