const GU_WEEKDAYS = [
  'રવિવાર',
  'સોમવાર',
  'મંગળવાર',
  'બુધવાર',
  'ગુરુવાર',
  'શુક્રવાર',
  'શનિવાર',
] as const;

export function parseFlexibleDate(input: string): Date | null {
  const s = input.trim();
  if (!s) {
    return null;
  }
  const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (m) {
    const day = Number(m[1]);
    const month = Number(m[2]) - 1;
    let year = Number(m[3]);
    if (year < 100) {
      year += 2000;
    }
    const d = new Date(year, month, day);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function weekdayGujarati(d: Date): string {
  return GU_WEEKDAYS[d.getDay()] ?? '';
}

export function fillDescriptionTemplate(
  template: string,
  ctx: {name: string; relation: string; date: string; late: string},
): string {
  const name = ctx.name.trim() || '…';
  const relation = ctx.relation.trim() || '…';
  const date = ctx.date.trim() || '…';
  const late = ctx.late.trim() || 'સ્વ.';
  return template
    .replaceAll('[name]', name)
    .replaceAll('[relation]', relation)
    .replaceAll('[date]', date)
    .replaceAll('[late]', late);
}

export type LiSenderLike = {name: string};
export type LiGroupLike = {senders: LiSenderLike[]};

export function collectLiNames(groups: LiGroupLike[]): string[] {
  return groups.flatMap(g =>
    g.senders.map(s => s.name.trim()).filter(n => n.length > 0),
  );
}

export type BesnuFieldsLike = {
  eventName: string;
  deceasedName: string;
  relation: string;
  deathDate: string;
  age: string;
  tithi: string;
  village: string;
  besnuDate: string;
  startTime: string;
  endTime: string;
  address: string;
  photoUri: string | null;
};

export type AntimYatraCardModel = {
  title: string;
  photoUri: string | null;
  deceasedLine: string;
  detailLine: string;
  bodyParagraphs: string[];
  liNames: string[];
  venue: string;
};

export function buildAntimYatraCardModel(
  fields: BesnuFieldsLike,
  descriptionTemplate: string,
  liGroups: LiGroupLike[],
): AntimYatraCardModel {
  const title = fields.eventName.trim() || 'અંતિમયાત્રા';
  const deceasedLine = fields.deceasedName.trim()
    ? `સ્વ. ${fields.deceasedName.trim()}`
    : 'સ્વ. …';

  const deathParsed = parseFlexibleDate(fields.deathDate);
  const deathDay = deathParsed ? weekdayGujarati(deathParsed) : '';

  const detailParts: string[] = [];
  if (fields.deathDate.trim()) {
    detailParts.push(`તા. ${fields.deathDate.trim()}`);
  }
  if (deathDay) {
    detailParts.push(deathDay);
  }
  if (fields.age.trim()) {
    detailParts.push(`(ઉ.વર્ષ. ${fields.age.trim()})`);
  }
  if (fields.village.trim()) {
    detailParts.push(`(ગામ. ${fields.village.trim()})`);
  }
  if (fields.tithi.trim()) {
    detailParts.push(`(તિથિ: ${fields.tithi.trim()})`);
  }

  const detailLine = detailParts.length > 0 ? detailParts.join(', ') : '…';

  const dateForTemplate =
    fields.deathDate.trim() || fields.tithi.trim() || '…';

  const message = fillDescriptionTemplate(descriptionTemplate, {
    name: fields.deceasedName,
    relation: fields.relation,
    date: dateForTemplate,
    late: 'સ્વ.',
  });

  const besnuParsed = parseFlexibleDate(fields.besnuDate);
  const besnuDay = besnuParsed ? weekdayGujarati(besnuParsed) : '';

  const bodyParagraphs: string[] = [message];

  if (fields.besnuDate.trim() || fields.startTime.trim()) {
    const timePart = fields.startTime.trim() || '…';
    const datePart = fields.besnuDate.trim() || '…';
    const dayPart = besnuDay || '…';
    bodyParagraphs.push(
      `${title} તા. ${datePart}, ${dayPart}, ${timePart} કલાકે જશે.`,
    );
  }

  const liNames = collectLiNames(liGroups);
  const venue = fields.address.trim();

  return {
    title,
    photoUri: fields.photoUri,
    deceasedLine,
    detailLine,
    bodyParagraphs,
    liNames,
    venue,
  };
}
