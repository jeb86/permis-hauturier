import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Permis Hauturier — Site en construction" },
  description: "Bientôt sur Permis-Hauturier.net, des cours en ligne, des exercices corrigés et des examens blancs pour préparer le permis hauturier.",
  alternates: { canonical: "https://permis-hauturier.net/" },
};

function Horizon() {
  return <svg viewBox="0 0 480 480" aria-hidden="true">
    <defs>
      <clipPath id="sea"><circle cx="240" cy="240" r="189"/></clipPath>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#92d7d4"/><stop offset=".65" stopColor="#ffe7bc"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke="#90c2c6">
      <circle cx="240" cy="240" r="209" opacity=".45"/>
      {Array.from({ length: 120 }, (_, i) =>
        <path key={i} transform={`rotate(${i*3} 240 240)`} d={i%5 ? "M240 31v5" : "M240 31v13"} />)}
    </g>
    <g fill="#e1ede8" fontFamily="monospace" fontSize="16" textAnchor="middle">
      <text x="240" y="21">N</text><text x="464" y="245">E</text>
      <text x="240" y="471">S</text><text x="16" y="245">O</text>
    </g>
    <g clipPath="url(#sea)">
      <path fill="url(#sky)" d="M0 0H480V480H0z"/>
      <circle fill="#ff855b" cx="156" cy="241" r="60"/>
      <path fill="#66989c" d="M0 233L77 263 121 266 167 281H0M314 281L390 247 411 245 480 212V284"/>
      <path fill="#217980" d="M0 279H480V480H0z"/>
      <path stroke="#ffda99" strokeWidth="4" strokeLinecap="round" d="M105 284h101m-79 9h52m-77 9h40m11 1h35m-65 10h47m-39 12h26"/>
      <path fill="#092b43" d="M190 299l150-5-14 17-107 4zM278 116h3v182h-3z"/>
      <path fill="#fffdf1" d="M274 124Q244 216 185 288L274 277ZM285 159L289 284 338 288Q311 250 285 159"/>
      <path fill="#ff724f" d="M274 124L238 139 274 143z"/>
      <path fill="none" stroke="#12394b" strokeWidth="3" d="M158 150q10-2 15 6 3-10 13-12m-64 23q8-2 12 4 3-7 11-9"/>
      <path fill="#12536a" d="M0 308Q83 349 225 315T480 330V480H0"/>
      <path fill="#0b394f" d="M0 333Q126 309 236 352T480 329V480H0"/>
      <path fill="none" stroke="#7abfbc" strokeWidth="2" d="M67 327q70-11 149 13m28-20q72-16 130-8M174 384q68-33 195-14m-194-65h-15"/>
    </g>
  </svg>;
}

export default function Home() {
  return <div id="launch">
    <style>{`
      body:has(#launch){margin:0;background:#08263b}
      body:has(#launch) :is(header,footer,nav,.skip){display:none}
      main:has(#launch){margin:0;padding:0;max-width:none;width:100%}
      #launch{box-sizing:border-box;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;gap:36px;padding:5vh 7vw;color:#fffaf0;font:16px/1.5 Arial,sans-serif;background:#08263b}
      #launch>div{width:100%;margin:auto;max-width:1220px}
      #launch .launchBrand{margin-block:0;font-size:23px;font-weight:bold;letter-spacing:-1px}
      #launch b{color:#ff906c}
      #launch .scene{display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:4vw}
      #launch svg{width:100%;height:auto}
      #launch h1{color:inherit;font:normal clamp(54px,6.6vw,102px)/1.01 Georgia,serif;letter-spacing:-.05em;margin:24px 0}
      #launch em{color:#9ee1d8}
      #launch p{color:#d0e0e5;font-size:clamp(17px,1.45vw,22px);max-width:44ch;line-height:1.6;margin:0}
      #launch small,#launch .bearing{font:600 12px/1.5 monospace;letter-spacing:.13em;text-transform:uppercase}
      #launch small{color:#ffab89}
      #launch .bearing{margin-block:0;color:#a8c9ce;border-top:1px solid #335366;padding-top:20px;display:flex;justify-content:space-between}
      @media(max-width:760px){
        #launch{padding:28px 6vw;gap:24px;text-align:center}
        #launch .scene{grid-template-columns:1fr;gap:22px}
        #launch svg{grid-row:1;width:min(64vw,33svh);margin:auto}
        #launch h1{font-size:clamp(41px,10.8vw,64px);margin:14px 0}
        #launch p{margin:auto;font-size:16px}
        #launch .bearing{font-size:10px;letter-spacing:.06em}
      }
    `}</style>
    <div className="launchBrand">Permis Hauturier<b>.net</b></div>
    <div className="scene">
      <div>
        <small>Site en construction</small>
        <h1>Cap au 270°<br/><em>Plein ouest.</em></h1>
        <p>Préparez bientôt votre permis hauturier en ligne. Au programme, des cours sur carte marine, des exercices corrigés et des examens blancs.</p>
      </div>
      <Horizon/>
    </div>
    <div className="bearing"><span>Permis-Hauturier.net</span><span>Ouverture prochaine</span></div>
  </div>;
}
