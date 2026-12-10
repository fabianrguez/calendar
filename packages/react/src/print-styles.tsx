const CSS = `
@media print {
  [data-cal-root] {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
    border-radius: 0 !important;
    box-shadow: none !important;
  }
  [data-cal-root] [data-cal-scroll] { max-height: none !important; overflow: visible !important; }
  [data-cal-root] .cal-view, [data-cal-root] .cal-event { animation: none !important; transition: none !important; }
  [data-cal-root] .cal-event { break-inside: avoid; }
  body[data-cal-printing] * { visibility: hidden !important; }
  [data-cal-root][data-cal-printing], [data-cal-root][data-cal-printing] * { visibility: visible !important; }
  [data-cal-root][data-cal-printing] { position: absolute !important; left: 0; top: 0; width: 100% !important; }
}`;

/** Print rules: colors are kept, scroll areas expand and `apiRef.print()` prints only the calendar. */
export function PrintStyles() {
  return <style>{CSS}</style>;
}
