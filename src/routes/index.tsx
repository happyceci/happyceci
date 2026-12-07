import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

type AnimalKind = "cat" | "dog" | "bunny" | "bear" | "fox" | "penguin";

const animals: { kind: AnimalKind; color: string; position: string }[] = [
  { kind: "cat", color: "peach", position: "animal-top-left" },
  { kind: "dog", color: "blue", position: "animal-top-right" },
  { kind: "bunny", color: "green", position: "animal-middle-left" },
  { kind: "bear", color: "yellow", position: "animal-middle-right" },
  { kind: "fox", color: "pink", position: "animal-bottom-left" },
  { kind: "penguin", color: "lavender", position: "animal-bottom-right" },
];

function AnimalArt({ kind }: { kind: AnimalKind }) {
  const common = { stroke: "#493f3b", strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className={`animal-art animal-${kind}`} viewBox="0 0 220 190" role="img" aria-label={`Cute illustrated ${kind}`}>
      {kind === "cat" && <>
        <path d="M65 78 59 34 94 57 Q110 51 126 57 L161 34 155 80" fill="#f3b47e" {...common}/>
        <ellipse cx="110" cy="111" rx="58" ry="55" fill="#f7c99e" {...common}/>
        <path d="M82 111q8 9 16 0M122 111q8 9 16 0" fill="none" {...common}/>
        <path d="m103 128 7 6 7-6" fill="#d77e79" {...common}/>
        <path d="M110 134q-13 17-25 5M110 134q13 17 25 5" fill="none" {...common}/>
        <path d="M66 125 35 119M67 137 38 143M154 125l31-6M153 137l29 6" fill="none" {...common}/>
      </>}
      {kind === "dog" && <>
        <path d="M67 79Q29 54 39 111q5 35 35 20M153 79q38-25 28 32-5 35-35 20" fill="#b97c54" {...common}/>
        <ellipse cx="110" cy="111" rx="59" ry="54" fill="#f1c18f" {...common}/>
        <ellipse cx="89" cy="105" rx="6" ry="8" fill="#493f3b"/><ellipse cx="131" cy="105" rx="6" ry="8" fill="#493f3b"/>
        <ellipse cx="110" cy="126" rx="17" ry="12" fill="#fff0dc" {...common}/>
        <path d="m103 121 7-5 7 5-7 6z" fill="#493f3b"/>
        <path d="M110 132q-9 11-17 2M110 132q9 11 17 2" fill="none" {...common}/>
      </>}
      {kind === "bunny" && <>
        <path d="M83 78Q49 12 73 13q24-1 29 65M137 78q34-66 10-65-24-1-29 65" fill="#f5d8d4" {...common}/>
        <path d="M88 44q-2-19-10-20M132 44q2-19 10-20" fill="none" stroke="#e8a9a9" strokeWidth="8" strokeLinecap="round"/>
        <ellipse cx="110" cy="119" rx="56" ry="50" fill="#fff0eb" {...common}/>
        <ellipse cx="91" cy="112" rx="5" ry="7" fill="#493f3b"/><ellipse cx="129" cy="112" rx="5" ry="7" fill="#493f3b"/>
        <circle cx="110" cy="129" r="6" fill="#df9699"/>
        <path d="M110 135q-9 10-17 2M110 135q9 10 17 2" fill="none" {...common}/>
      </>}
      {kind === "bear" && <>
        <circle cx="72" cy="66" r="24" fill="#b77d55" {...common}/><circle cx="148" cy="66" r="24" fill="#b77d55" {...common}/>
        <circle cx="72" cy="66" r="11" fill="#e8b995"/><circle cx="148" cy="66" r="11" fill="#e8b995"/>
        <ellipse cx="110" cy="111" rx="60" ry="56" fill="#c9946d" {...common}/>
        <ellipse cx="89" cy="104" rx="6" ry="8" fill="#493f3b"/><ellipse cx="131" cy="104" rx="6" ry="8" fill="#493f3b"/>
        <ellipse cx="110" cy="126" rx="21" ry="16" fill="#f2d4b6" {...common}/>
        <ellipse cx="110" cy="121" rx="7" ry="5" fill="#493f3b"/>
        <path d="M110 127q-9 11-16 2M110 127q9 11 16 2" fill="none" {...common}/>
      </>}
      {kind === "fox" && <>
        <path d="M64 85 49 27 103 56Q110 53 117 56l54-29-15 58" fill="#d9784c" {...common}/>
        <ellipse cx="110" cy="112" rx="57" ry="52" fill="#e98d5d" {...common}/>
        <path d="M73 124q37 54 74 0-14-28-37-18-23-10-37 18" fill="#fff0df" {...common}/>
        <path d="M88 106q8 8 15 0M117 106q8 8 15 0" fill="none" {...common}/>
        <path d="m103 124 7 6 7-6-7-5z" fill="#493f3b"/>
      </>}
      {kind === "penguin" && <>
        <ellipse cx="110" cy="105" rx="58" ry="68" fill="#586b83" {...common}/>
        <ellipse cx="110" cy="121" rx="39" ry="45" fill="#fff8e9" {...common}/>
        <path d="M55 100q-35 0-26 42 20 8 37-13M165 100q35 0 26 42-20 8-37-13" fill="#586b83" {...common}/>
        <circle cx="91" cy="91" r="6" fill="#493f3b"/><circle cx="129" cy="91" r="6" fill="#493f3b"/>
        <path d="m99 105 11 12 11-12q-11-7-22 0" fill="#efb64f" {...common}/>
        <path d="M81 165q-20 15-31 4M139 165q20 15 31 4" fill="none" stroke="#efb64f" strokeWidth="9" strokeLinecap="round"/>
      </>}
    </svg>
  );
}

function Home() {
  const [started, setStarted] = useState(false);

  return (
    <main className="home-page">
      <section className="hero-stage">
        <a className="wordmark" href="/" aria-label="Happy home">Happy<span>✳</span></a>
        {animals.map((animal) => (
          <div className={`floating-animal ${animal.position} picture-${animal.color}`} key={animal.kind}>
            <AnimalArt kind={animal.kind} />
          </div>
        ))}
        <div className="hero-copy">
          <p className="eyebrow">A little corner of joy</p>
          <h1>Happy</h1>
          <p className="intro">A little world filled with lovely animal friends.</p>
          <button className="start-button" type="button" onClick={() => setStarted(true)}>
            Start <span aria-hidden="true">→</span>
          </button>
        </div>
        <span className="hero-sparkle sparkle-a" aria-hidden="true">✦</span>
        <span className="hero-sparkle sparkle-b" aria-hidden="true">✧</span>
      </section>

      {started && (
        <section className="animal-gallery" aria-label="Cute animal friends">
          {animals.map((animal) => (
            <div className={`gallery-picture picture-${animal.color}`} key={animal.kind}>
              <AnimalArt kind={animal.kind} />
            </div>
          ))}
        </section>
      )}

      <footer className="site-footer">Made with a little extra happy <span>♥</span></footer>
    </main>
  );
}
