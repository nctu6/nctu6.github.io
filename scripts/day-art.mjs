// Original foreground layers. Coordinates are relative to a 420 × 320 stage.
const repeat = (n, make) => Array.from({length:n}, (_,i) => make(i)).join("");
const windows = (n,x,y) => repeat(n, i=>`<rect x="${x+i*20}" y="${y}" width="13" height="15" rx="2" fill="#ffe6af"/>`);
const pin = (x,y,k,color) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="pin"><path d="M0 0Q-34-39-34-60A34 34 0 0 1 34-60Q34-39 0 0" fill="${color}" stroke="#fff8e6" stroke-width="4"/><circle cy="-60" r="12" fill="#fff8e6"/></g></g>`;
const art = {
  morning: () => `<g class="plane">
    <path d="M19 119 388 33 211 262 154 220 119 254 118 177Z" fill="#eceeff"/>
    <path d="M19 119 388 33 118 177Z" fill="#fffdf5"/>
    <path d="M118 177 388 33 154 204 119 254Z" fill="#908ed4"/>
    <path d="M119 254 154 204 178 220Z" fill="#46427e"/>
    <path d="M154 204 388 33 211 262Z" fill="#d2d3fe"/>
    <path d="M154 204 388 33 211 262" fill="none" stroke="#fffaf6" stroke-width="3"/>
  </g>`,
  streets: () => `<g transform="translate(12 119) matrix(1 -.19 .37 .65 -38 54)">
    <rect width="350" height="230" rx="14" fill="#183957" stroke="#86dbfb" stroke-width="3"/>
    <path d="M0 76H350M0 152H350M90 0V230M185 0V230M268 0V230M0 202 350 10" stroke="#447093" fill="none" stroke-width="13"/>
    <path class="route" d="M29 152H90V76H268V19" stroke="#70f8de" fill="none" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="29" cy="152" r="10" fill="#fff"/>
    <path d="M132 152H244" stroke="#ffb064" stroke-width="15" stroke-dasharray="10 4"/>
  </g>${pin(250,212,1.2,"#fe7644")}<g transform="translate(150 174)">
    <path d="M-21 66-5 0H5L21 66" fill="#f67931"/><path d="M-12 26H12L16 43H-16Z" fill="white"/>
    <rect x="-30" y="63" width="60" height="9" rx="3" fill="#ff9150"/></g>`,
  lunch: (lang) => `<g transform="rotate(7 220 140)">
    <path d="M95 17H323V291${repeat(12,()=> "l-9.5 -8 -9.5 8")}Z" fill="#fffbec"/>
    <g font-family="monospace" fill="#21443f" font-size="19"><text x="209" y="55" text-anchor="middle" font-weight="700">0x6 MARKET</text>
    <path d="M120 75H298M120 169H298" stroke="#66837c" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="120" y="112">${lang==="en"?"Bento":lang==="ja"?"弁当":"便當"}</text><text x="120" y="146">${lang==="en"?"Detergent":lang==="ja"?"洗剤":"洗衣精"}</text>
    <text x="120" y="204">${lang==="en"?"Total":"合計"}</text>
    <g text-anchor="end"><text x="298" y="112">¥430</text><text x="298" y="146">¥550</text><text x="298" y="204" font-size="25" font-weight="700">¥980</text></g>
    ${repeat(42,i=>`<rect x="${128+i*4}" y="226" width="${1+i*i%3}" height="30"/>`)}</g>
    <path class="scan" d="M84 34H334" stroke="#3be398" stroke-width="4"/>
    </g><g class="sprout" transform-origin="333px 258px"><path d="M332 271Q323 204 367 170M335 217 301 189" stroke="#85d579" fill="none" stroke-width="7"/>
    <path d="M332 217Q324 165 399 156Q396 222 332 217" fill="#cbf49a"/><path d="M325 208Q271 215 267 167Q320 165 325 208" fill="#70d990"/></g>`,
  coffee: () => `<ellipse cx="205" cy="237" rx="164" ry="51" fill="#eec6a3"/><ellipse cx="205" cy="229" rx="163" ry="46" fill="#fff0d7"/>
    <path d="M288 130C394 84 376 215 270 207" stroke="#ffe3bc" stroke-width="19" fill="none"/>
    <path d="M79 116Q80 245 196 245T313 116" fill="#ffddac"/>
    <ellipse cx="196" cy="116" rx="117" ry="37" fill="#fff5e6"/>
    <ellipse cx="196" cy="118" rx="104" ry="28" fill="#9d4f32"/>
    <path d="M196 136C70 103 176 94 196 116C220 87 317 103 196 136" fill="#ffe2ae"/>
    <path class="steam" d="M166 93Q138 65 164 45T165 0M213 87Q246 58 221 40T235 2" stroke-width="6" stroke-linecap="round" stroke="#fff9e6" fill="none"/>
    ${pin(316,119,1.1,"#86559f")}${pin(85,90,.65,"#f27a48")}`,
  reading: () => `<g class="float"><path d="M211 120Q132 65 11 92L28 254Q125 229 211 280Q296 227 402 254L412 91Q300 59 211 120" fill="#5c4379"/>
    <path d="M211 119Q130 53 21 78L35 241Q127 213 211 266Q298 212 389 241L401 78Q293 56 211 119" fill="#f2d9cf"/>
    <path d="M211 109Q132 41 28 62L42 225Q126 200 211 255Q293 199 383 225L394 62Q288 37 211 109" fill="#fff2dc"/>
    <path d="M211 109V255" stroke="#ddb8b7" stroke-width="4"/>
    ${repeat(7,i=>`<path d="M60 ${90+i*17}q74 -4 119 26M242 ${116+i*17}q48 -32 116 -26" stroke="#c5958b" stroke-width="4" fill="none"/>`)}
    <path class="highlight" d="M242 150q48 -32 116 -26" stroke="#ffb426" stroke-width="14" opacity=".7" fill="none"/>
    <path d="M330 59v75l14-15 14 11V56" fill="#cf5062"/></g>`,
  train: () => `<g transform="rotate(-6 210 180)">
    <path d="M-1400 228H890" stroke="#0d112c" stroke-width="23"/>
    ${repeat(13,i=>`<path d="M${i*148-1100} 237v160" stroke="#151931" stroke-width="20"/>`)}
    <path d="M-1400 214H890M-1400 97H890M-1400 82H890" stroke="#262545" stroke-width="4"/>
    ${repeat(8,i=>`<path d="M${i*240-1040} 213V70m-13 12h40" stroke="#171b37" stroke-width="4" fill="none"/>`)}
    <g class="carriages">
    ${repeat(7,i=>`<g transform="translate(${131-i*200} 0)"><rect y="141" width="196" height="69" fill="#d1d7ec" rx="10"/>
    <path d="M0 187H196" stroke="#ed6948" stroke-width="12"/>${windows(8,10,155)}
    <rect x="74" y="149" width="28" height="59" rx="2" fill="#9199b6"/><rect x="79" y="155" width="18" height="19" fill="#fff2c6"/>
    <rect y="204" x="18" width="162" height="10" rx="5" fill="#181a2c"/></g>`)}
    <path d="M308 141Q372 144 389 190Q394 207 357 210H302Z" fill="#e2e8ff"/>
    <path d="M318 146Q357 150 375 176H341Z" fill="#232748"/><path d="M302 181H383L389 193H302" fill="#ed6948"/>
    <circle cx="379" cy="187" r="6" fill="#fffddc"/><path d="M377 187 598 144 598 220Z" fill="#ffec99" opacity=".19"/></g>
    </g>`,
  books: () => `<g class="float">
    <ellipse cx="212" cy="198" rx="186" ry="62" fill="#40336f" stroke="#e0b1f4" stroke-width="2"/>
    <path d="M28 209Q211 324 396 209L298 273 208 315 132 279Z" fill="#211a4d"/>
    ${repeat(13,i=>{
      const x=62+i*24, y=208+12*Math.cos(i*.9),h=40+106*Math.sin(i/12*Math.PI)**3+i*31%37;
      return `<g transform="translate(${x} ${y-h})"><rect width="21" height="${h}" fill="${i%2?'#a079d6':'#6655af'}"/><rect x="12" width="9" height="${h}" fill="#46387c"/><path d="M-4 0 10 -23 25 0Z" fill="#49347a"/>${repeat(Math.floor(h/14),j=>`<rect x="4" y="${7+j*13}" width="4" height="7" fill="#ffe3a1"/>`)}</g>`;
    })}
    <ellipse cx="210" cy="159" rx="213" ry="38" transform="rotate(-16 210 159)" stroke="#f6c6fb" stroke-width="2" fill="none"/>
    <circle cx="375" cy="86" r="9" fill="#ffe4a7"/></g>`
};
export function foreground(key,lang) {
  return `<svg class="day-object" viewBox="0 0 420 320" aria-hidden="true" focusable="false">${art[key](lang)}</svg>`;
}
