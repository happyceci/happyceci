import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

type AnimalKind = "cat" | "dog" | "bunny" | "bear" | "fox" | "penguin" | "cow" | "pig" | "chicken" | "horse" | "lion" | "elephant" | "giraffe" | "tiger" | "dragon";

const animals: { kind: AnimalKind; position: string }[] = [
  { kind: "cat", position: "animal-1" },
  { kind: "dog", position: "animal-2" },
  { kind: "bunny", position: "animal-3" },
  { kind: "bear", position: "animal-4" },
  { kind: "fox", position: "animal-5" },
  { kind: "penguin", position: "animal-6" },
  { kind: "cow", position: "animal-7" },
  { kind: "pig", position: "animal-8" },
  { kind: "chicken", position: "animal-9" },
  { kind: "horse", position: "animal-10" },
  { kind: "lion", position: "animal-11" },
  { kind: "elephant", position: "animal-12" },
  { kind: "giraffe", position: "animal-13" },
  { kind: "tiger", position: "animal-14" },
  { kind: "dragon", position: "animal-15" },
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
      {kind === "cow" && <>
        <path d="M73 68 57 39 91 52M147 68l16-29-34 13" fill="#f4d6c8" {...common}/>
        <ellipse cx="110" cy="111" rx="59" ry="55" fill="#fffaf3" {...common}/>
        <path d="M67 86q-10-23 16-24 17 4 11 25M141 128q27-23 37 1-8 23-31 16" fill="#514b4b"/>
        <ellipse cx="91" cy="106" rx="6" ry="8" fill="#493f3b"/><ellipse cx="129" cy="106" rx="6" ry="8" fill="#493f3b"/>
        <ellipse cx="110" cy="132" rx="27" ry="18" fill="#f3b9b3" {...common}/>
        <circle cx="100" cy="131" r="3" fill="#493f3b"/><circle cx="120" cy="131" r="3" fill="#493f3b"/>
      </>}
      {kind === "pig" && <>
        <path d="M69 75 57 42 91 59M151 75l12-33-34 17" fill="#f3b0b5" {...common}/>
        <ellipse cx="110" cy="111" rx="59" ry="55" fill="#f5bfc2" {...common}/>
        <ellipse cx="90" cy="104" rx="6" ry="8" fill="#493f3b"/><ellipse cx="130" cy="104" rx="6" ry="8" fill="#493f3b"/>
        <ellipse cx="110" cy="130" rx="27" ry="19" fill="#e994a0" {...common}/>
        <ellipse cx="100" cy="130" rx="4" ry="7" fill="#a85e68"/><ellipse cx="120" cy="130" rx="4" ry="7" fill="#a85e68"/>
        <path d="M72 151q-13 12-5 20" fill="none" stroke="#e994a0" strokeWidth="8" strokeLinecap="round"/>
      </>}
      {kind === "chicken" && <>
        <path d="M92 54q-10-26 5-27 11 0 13 23 6-26 18-17 10 8-5 27" fill="#e97869" {...common}/>
        <ellipse cx="110" cy="111" rx="57" ry="58" fill="#fff1c9" {...common}/>
        <path d="M95 139q15 18 30 0" fill="none" stroke="#e8a54b" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="91" cy="104" r="6" fill="#493f3b"/><circle cx="129" cy="104" r="6" fill="#493f3b"/>
        <path d="m99 119 11 13 11-13z" fill="#eea63d" {...common}/>
        <path d="M68 159 51 170M152 159l17 11" fill="none" stroke="#e8a54b" strokeWidth="8" strokeLinecap="round"/>
      </>}
      {kind === "horse" && <>
        <path d="M72 79Q49 40 83 39q17 1 27 22 15-27 36-14l-8 37" fill="#8b5b43" {...common}/>
        <path d="M72 78q-5-34 38-36 42 2 40 49l-10 49q-30 39-66 0z" fill="#b77c55" {...common}/>
        <path d="M83 75q-18-20-23-4l18 30M137 75q18-20 23-4l-18 30" fill="#b77c55" {...common}/>
        <ellipse cx="91" cy="105" rx="6" ry="8" fill="#493f3b"/><ellipse cx="129" cy="105" rx="6" ry="8" fill="#493f3b"/>
        <ellipse cx="110" cy="132" rx="24" ry="17" fill="#e9c19c" {...common}/>
        <path d="M110 132v8" stroke="#493f3b" strokeWidth="4" strokeLinecap="round"/>
      </>}
      {kind === "lion" && <>
        <path d="M110 22q72-2 83 72 5 76-83 83-88-7-83-83Q38 20 110 22" fill="#d99448" {...common}/>
        <ellipse cx="110" cy="108" rx="49" ry="48" fill="#f3d09a" {...common}/>
        <circle cx="91" cy="99" r="6" fill="#493f3b"/><circle cx="129" cy="99" r="6" fill="#493f3b"/>
        <ellipse cx="110" cy="119" rx="17" ry="13" fill="#fff0d5" {...common}/>
        <path d="m103 116 7-5 7 5-7 6z" fill="#493f3b"/>
        <path d="M110 123q-9 11-17 2M110 123q9 11 17 2" fill="none" {...common}/>
      </>}
      {kind === "elephant" && <>
        <path d="M64 86Q34 42 53 37q28-8 36 38M156 86q30-44 11-49-28-8-36 38" fill="#aab9c7" {...common}/>
        <ellipse cx="110" cy="105" rx="60" ry="56" fill="#b9c8d4" {...common}/>
        <path d="M96 128q-5 43 17 43 19 0 13-34" fill="#aab9c7" {...common}/>
        <circle cx="88" cy="100" r="6" fill="#493f3b"/><circle cx="132" cy="100" r="6" fill="#493f3b"/>
        <path d="M73 128q-15-17-19 0M147 128q15-17 19 0" fill="none" stroke="#fff1dc" strokeWidth="8" strokeLinecap="round"/>
      </>}
      {kind === "giraffe" && <>
        <path d="M75 152 79 73q-2-34 31-37 33 3 31 37l4 79" fill="#efc56d" {...common}/>
        <path d="M80 65 64 38M140 65l16-27" fill="none" stroke="#a86d45" strokeWidth="9" strokeLinecap="round"/>
        <path d="M82 76q-12-20-20-7M138 76q12-20 20-7" fill="none" stroke="#efc56d" strokeWidth="13" strokeLinecap="round"/>
        <circle cx="92" cy="91" r="6" fill="#493f3b"/><circle cx="128" cy="91" r="6" fill="#493f3b"/>
        <ellipse cx="110" cy="119" rx="29" ry="22" fill="#f7d994" {...common}/>
        <circle cx="96" cy="122" r="4" fill="#a86d45"/><circle cx="124" cy="122" r="4" fill="#a86d45"/>
        <path d="M85 57q12-12 19 0M118 57q12-12 19 0" fill="none" stroke="#a86d45" strokeWidth="9" strokeLinecap="round"/>
      </>}
      {kind === "tiger" && <>
        <path d="M66 78 58 35 96 56Q110 50 124 56l38-21-8 43" fill="#e99545" {...common}/>
        <ellipse cx="110" cy="111" rx="58" ry="55" fill="#efa34e" {...common}/>
        <path d="m75 79 18 19M145 79l-18 19M65 119l22 1M155 119l-22 1M97 57l-3 24M123 57l3 24" stroke="#493f3b" strokeWidth="7" strokeLinecap="round"/>
        <circle cx="91" cy="108" r="6" fill="#493f3b"/><circle cx="129" cy="108" r="6" fill="#493f3b"/>
        <ellipse cx="110" cy="132" rx="20" ry="14" fill="#fff0d8" {...common}/>
        <path d="m104 128 6-5 6 5-6 5z" fill="#493f3b"/>
      </>}
      {kind === "dragon" && <>
        <path d="M74 83Q25 22 19 65q-3 32 53 45M146 83q49-61 55-18 3 32-53 45" fill="#a9c98e" {...common}/>
        <path d="M72 80q-5-35 38-42 43 7 38 42l-9 63q-29 28-58 0z" fill="#9fc783" {...common}/>
        <path d="M83 55 75 28l25 18M137 55l8-27-25 18" fill="#7eaa70" {...common}/>
        <path d="M87 71l-5-17 19 13M133 71l5-17-19 13" fill="#e6a66f" {...common}/>
        <circle cx="92" cy="98" r="6" fill="#493f3b"/><circle cx="128" cy="98" r="6" fill="#493f3b"/>
        <path d="M99 119q11 10 22 0" fill="none" {...common}/>
        <path d="m94 137 16 12 16-12" fill="#e6a66f" {...common}/>
        <path d="M110 36v-13M99 29l-8-10M121 29l8-10" stroke="#7eaa70" strokeWidth="8" strokeLinecap="round"/>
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
          <div className={`floating-animal ${animal.position}`} key={animal.kind}>
            <AnimalArt kind={animal.kind} />
          </div>
        ))}
        <div className="hero-copy">
          <p className="eyebrow">A little corner of joy</p>
          <h1>Animal<br />games</h1>
          <p className="intro">Meet farm friends, wild animals and a friendly little dragon.</p>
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
            <div className="gallery-picture" key={animal.kind}>
              <AnimalArt kind={animal.kind} />
            </div>
          ))}
        </section>
      )}

      <footer className="site-footer">Made with a little extra happy <span>♥</span></footer>
    </main>
  );
}
