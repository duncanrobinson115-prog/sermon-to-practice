/** Canonical Bible book names used by the reference scanner (spelled-out forms). */
export const BOOK_NAMES: string[] = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth",
  "Samuel", "Kings", "Chronicles",
  "Ezra", "Nehemiah", "Esther",
  "Job", "Psalms", "Psalm", "Proverbs", "Ecclesiastes",
  "Song of Solomon", "Song of Songs", "Isaiah", "Jeremiah",
  "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah",
  "Haggai", "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts", "Romans",
  "Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
  "Thessalonians", "Timothy", "Titus", "Philemon", "Hebrews", "James",
  "Peter", "Jude", "Revelation",
];

export const ORDINAL_PREFIXES = ["First", "Second", "Third", "1st", "2nd", "3rd", "1", "2", "3", "I", "II", "III"];

export function canonicalizeReference(raw: string): string {
  let ref = raw.replace(/\s+/g, " ").trim();
  ref = ref.replace(/[–—]/g, "-");
  const ordinals: Record<string, string> = {
    First: "1", Second: "2", Third: "3",
    "1st": "1", "2nd": "2", "3rd": "3",
    I: "1", II: "2", III: "3",
  };
  const m = ref.match(/^(First|Second|Third|1st|2nd|3rd|I|II|III)\s+([A-Za-z])/);
  if (m) {
    // Only convert the ordinal when followed by a numbered book we know.
    const book = ref.slice(m[0].length - m[2].length).split(" ")[0];
    if (/^(Samuel|Kings|Chronicles|Corinthians|Thessalonians|Timothy|Peter|John)/i.test(book)) {
      ref = `${ordinals[m[1]]} ${ref.slice(m[1].length + 1)}`;
    }
  }
  return ref;
}
