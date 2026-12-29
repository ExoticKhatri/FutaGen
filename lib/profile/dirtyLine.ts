/** Every sexual word a profile is likely to use. */
export const DIRTY =
  /\b(?:\w*cocks?\w*|dicks?|balls|tits|nipples|spunk|holes?|\w*pussy|ass|asses|clitty|cum\w*|nut|nutting|load|precum|fuck\w*|suck\w*|chok\w*|gag\w*|rail\w*|spank\w*|blowjobs?|deepthroat\w*|sluts?|\w*sluts?|whore|moan\w*|squirt\w*|leak\w*|throat|edg(?:e|ing)|panties|thong|hard-on|boner|horny)\b/gi;

/** Has a sexual word in it. */
export const isDirtyLine = (line: string): boolean => new RegExp(DIRTY.source, "i").test(line);
