/** Text whose hyphenated words, such as 2021-22, never split over two lines on a phone. */
export function NoBreak({ text }: { text: string }) {
  // Splitting on a group keeps the matches, so every second piece is a hyphenated word.
  return text.split(/(\S+-\S+)/).map((piece, i) =>
    i % 2 === 1 ? <span key={i} className="no-break">{piece}</span> : piece);
}
