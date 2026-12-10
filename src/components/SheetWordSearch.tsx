import { SheetHeader } from "@/components/SheetHeader";
import type { WordSearchPuzzle, WordSearchSize } from "@/lib/word-search";

export function SheetWordSearch({
  puzzle,
  showWords,
}: {
  puzzle: WordSearchPuzzle & { area: string; size: WordSearchSize };
  showWords: boolean;
}) {
  return (
    <div className="a4-page word-search-page">
      <SheetHeader title="Ordgömma" subtitle={puzzle.area} score="" />
      <div className={`word-search-content${showWords ? "" : " word-search-content--no-list"}`}>
        {showWords && (
          <section className="word-search-list" aria-label="Ord att hitta" lang={puzzle.language}>
            <h3>Hitta orden</h3>
            <ul>
              {puzzle.words.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          </section>
        )}
        <div
          className="word-search-grid"
          role="grid"
          aria-label={`${puzzle.size} gånger ${puzzle.size} bokstäver`}
          lang={puzzle.language}
          style={{
            width: `${puzzle.size * 9.1}mm`,
            gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          }}
        >
          {puzzle.grid.flatMap((row, rowIndex) =>
            row.map((letter, columnIndex) => (
              <div role="gridcell" key={`${rowIndex}-${columnIndex}`}>
                {letter}
              </div>
            )),
          )}
        </div>
      </div>
    </div>
  );
}
