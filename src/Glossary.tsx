// The glossary: a button at the top right of every page, and the panel that it slides in from the right.
import { useRef } from "react";
import { GLOSSARY, openGlossary, TERMS } from "./glossary";

export function Glossary() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="glossary-button" aria-haspopup="dialog" onClick={openGlossary}>Glossary</button>
      {/* The panel fills the dialog, so a click on the dialog itself is a click beside the panel. */}
      <dialog id={GLOSSARY} ref={dialog} aria-labelledby="glossary-title"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div>
          <div className="glossary-head">
            <h2 id="glossary-title">Glossary</h2>
            <button type="button" className="glossary-button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          {/* It scrolls, so the keyboard must reach it. */}
          <div className="glossary-terms" tabIndex={0} role="region" aria-label="Terms">
            {TERMS.map(({ title, terms }) => (
              <section key={title}>
                <h3>{title}</h3>
                <dl>
                  {terms.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
