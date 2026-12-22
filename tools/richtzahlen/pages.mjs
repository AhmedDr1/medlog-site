// One entry per public Richtzahlen page. Numbers come only from the JSON files.
// title: short name people search for. time: "Weiterbildungszeit" from the same WBO section.
// sample/og: Richtzahl ids shown on the example card and in the share image.
const surgery = (own) => `Die Weiterbildung dauert 72 Monate im Gebiet Chirurgie. Davon müssen 48 Monate in ${own}, 6 Monate in der Notfallaufnahme und 6 Monate in der Intensivmedizin abgeleistet werden. Bis zu 12 Monate können in anderen Gebieten erfolgen.`;
const internal = (own) => `Die Weiterbildung dauert 72 Monate im Gebiet Innere Medizin. Davon müssen 36 Monate in ${own}, 24 Monate in der stationären Patientenversorgung, 24 Monate in mindestens zwei anderen Facharztkompetenzen des Gebiets, 6 Monate in der Notfallaufnahme und 6 Monate in der Intensivmedizin abgeleistet werden.`;

export const PAGES = [
  {
    data: 'allgemeinchirurgie', title: 'Allgemeinchirurgie', short: 'allg', noun: 'Eingriffe',
    time: 'Die Weiterbildung dauert 72 Monate. Davon sind 18 Monate in Orthopädie und Unfallchirurgie, 18 Monate in Viszeralchirurgie, 6 Monate in der Notfallaufnahme und 6 Monate in der Intensivmedizin vorgesehen.',
    sample: [['gs.resections.chole', 24], ['gs.hernia.inguinal', 40], ['gs.resections.appendix', 18]],
    og: ['gs.resections.appendix', 'gs.resections.chole', 'gs.hernia.inguinal', 'gs.resections.colon', 'gs.osteosynthesis', 'gs.abdo_sono'],
  },
  {
    data: 'viszeralchirurgie', title: 'Viszeralchirurgie', short: 'visz', noun: 'Eingriffe',
    time: surgery('Viszeralchirurgie'),
    sample: [['vs.resections.chole', 24], ['vs.hernia.inguinal', 40], ['vs.resections.colon', 19]],
    og: ['vs.resections.chole', 'vs.hernia.inguinal', 'vs.resections.colon', 'vs.thyroid', 'vs.colonoscopy', 'vs.abdo_sono'],
  },
  {
    data: 'orthopaedie-unfallchirurgie', title: 'Orthopädie und Unfallchirurgie', short: 'ou', noun: 'Eingriffe',
    time: surgery('Orthopädie und Unfallchirurgie'),
    sample: [['ot.arthroscopy', 41], ['ot.implant_removal', 50], ['ot.arthroplasty', 26]],
    og: ['ot.arthroplasty', 'ot.arthroscopy', 'ot.osteo_upper', 'ot.osteo_lower', 'ot.implant_removal', 'ot.ultrasound'],
  },
  {
    data: 'herzchirurgie', title: 'Herzchirurgie', short: 'herz', noun: 'Eingriffe',
    time: surgery('Herzchirurgie'),
    sample: [['cs.on_pump.coronary', 27], ['cs.cvc', 20], ['cs.on_pump.valves', 16]],
    og: ['cs.on_pump.coronary', 'cs.on_pump.valves', 'cs.off_pump.thoracotomy', 'cs.off_pump.peripheral', 'cs.off_pump.devices', 'cs.cvc'],
  },
  {
    data: 'anaesthesiologie', title: 'Anästhesiologie', short: 'anae', noun: 'Anästhesien und Eingriffe',
    time: 'Die Weiterbildung dauert 60 Monate. Davon müssen 12 Monate in der Intensivmedizin abgeleistet werden. Bis zu 12 Monate können in anderen Gebieten erfolgen.',
    sample: [['anae.neuraxial', 34], ['anae.obstetric.caesarean', 25], ['anae.paediatric', 31]],
    og: ['anae.procedures', 'anae.neuraxial', 'anae.peripheral', 'anae.obstetric.caesarean', 'anae.paediatric', 'anae.lines.cvc'],
  },
  {
    data: 'innere-medizin', title: 'Innere Medizin', short: 'inn', noun: 'Untersuchungen',
    time: 'Die Weiterbildung dauert 60 Monate im Gebiet Innere Medizin. Davon müssen 48 Monate in Innerer Medizin oder in mindestens zwei verschiedenen Facharztkompetenzen des Gebiets (davon 30 Monate in der stationären Patientenversorgung), 6 Monate in der Notfallaufnahme und 6 Monate in der Intensivmedizin abgeleistet werden.',
    sample: [['im.abdo_sono', 262], ['im.holter', 100], ['im.ogd', 32]],
    og: ['im.abdo_sono', 'im.tte', 'im.thyroid_sono', 'im.holter', 'im.abdo_duplex', 'im.ogd'],
  },
  {
    data: 'gastroenterologie', title: 'Gastroenterologie', short: 'gastro', noun: 'Untersuchungen',
    time: internal('Innere Medizin und Gastroenterologie'),
    sample: [['gi.ogd', 214], ['gi.proctoscopy', 25], ['gi.colonoscopy', 187]],
    og: ['gi.ogd', 'gi.colonoscopy', 'gi.eus', 'gi.therapeutic', 'gi.sigmoidoscopy', 'gi.proctoscopy'],
  },
  {
    data: 'kardiologie', title: 'Kardiologie', short: 'kardio', noun: 'Untersuchungen und Eingriffe',
    time: internal('Innere Medizin und Kardiologie'),
    sample: [['cardio.coronary_angio', 134], ['cardio.holter', 100], ['cardio.echo.tee', 33]],
    og: ['cardio.echo.tte', 'cardio.coronary_angio', 'cardio.echo.tee', 'cardio.holter', 'cardio.pacing_leads', 'cardio.right_heart'],
  },
].map((p) => ({ ...p, slug: `${p.data}-hamburg` }));
