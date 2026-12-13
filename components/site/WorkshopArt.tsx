type ArtKind = "desk" | "gift" | "work" | "plan" | "season";

function PuzzlePaper() {
  return <g stroke="#6f6354" strokeWidth="1.5" strokeLinejoin="round">
    <rect x="0" y="0" width="78" height="94" rx="3" fill="#fffaf0"/>
    <path d="M12 13h54M22 20h34" stroke="#b17b53" strokeLinecap="round"/>
    <g fill="#fffdf6">{[[1,0],[1,1],[1,2],[1,3],[0,1],[2,1],[3,1],[3,2],[3,3]].map(([x,y])=><rect key={`${x}-${y}`} x={14+x*12} y={30+y*12} width="12" height="12"/>)}</g>
    <path d="M13 84h23M41 84h23" stroke="#b17b53"/>
  </g>;
}
function Envelope() {
  return <g stroke="#785b4b" strokeWidth="1.8" strokeLinejoin="round">
    <rect x="0" y="0" width="92" height="60" rx="5" fill="#e8b8a7"/>
    <path d="M3 56 46 22 89 56M3 4l43 36L89 4" fill="#f1cfbe"/>
    <path d="M46 39c-15-13-15 4 0 11 15-7 15-24 0-11Z" fill="#a64f48" stroke="none"/>
  </g>;
}
function Calculator() {
  return <g stroke="#4c6259" strokeWidth="1.8">
    <rect width="67" height="90" rx="10" fill="#9db9a5"/>
    <rect x="8" y="9" width="51" height="24" rx="3" fill="#e9f0d9"/>
    <path d="M18 21h31" stroke="#526957" strokeWidth="3" strokeLinecap="round"/>
    {Array.from({length:9},(_,i)=><rect key={i} x={9+i%3*17} y={42+Math.floor(i/3)*13} width="13" height="9" rx="2" fill={i===8?"#efcc82":"#f7efdc"}/>)}
  </g>;
}
function Clipboard() {
  return <g stroke="#756450" strokeWidth="1.7" strokeLinejoin="round">
    <rect width="79" height="102" rx="7" fill="#bba27f"/>
    <rect x="7" y="8" width="65" height="87" rx="2" fill="#fff9eb"/>
    <rect x="23" y="-3" width="33" height="15" rx="4" fill="#c9b9a1"/>
    {[25,45,65].map(y=><g key={y}><rect x="15" y={y} width="11" height="11" rx="2" fill="#e5e9d8"/><path d={`M17 ${y+5}l3 3 5-6M34 ${y+5}h27`} stroke="#657b60" fill="none" strokeLinecap="round"/></g>)}
    <path d="M15 85h45" stroke="#beac8f"/>
  </g>;
}
function GiftBox() {
  return <g stroke="#8b654b" strokeWidth="1.7" strokeLinejoin="round">
    <rect x="4" y="21" width="74" height="49" rx="4" fill="#eecb83"/>
    <rect y="13" width="82" height="15" rx="3" fill="#f2d9a2"/>
    <path d="M34 13h14v57H34Z" fill="#b96a63"/>
    <path d="M41 13C19 16 17-2 28 0 34 1 41 13 41 13ZM41 13C63 16 65-2 54 0 48 1 41 13 41 13Z" fill="#d99182"/>
  </g>;
}
function Candy() {
  return <g stroke="#845937" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M21 15 2 5l5 21L2 47l19-10M65 15 84 5l-5 21 5 21-19-10" fill="#e5aa70"/>
    <rect x="17" y="10" width="53" height="32" rx="15" fill="#f0c477"/>
    <path d="m30 12 10 28m8-28 10 28" stroke="#cf7f54" strokeWidth="5"/>
  </g>;
}
function Pencil() {
  return <g stroke="#8e7457" strokeWidth="1.3" strokeLinejoin="round"><path d="M0 0h83v9H0Z" fill="#e9ba65"/><path d="m83 0 15 4.5L83 9Z" fill="#e9d0a3"/><path d="m92 3 6 1.5-6 1.5Z" fill="#5c544b"/><rect x="-8" width="8" height="9" fill="#d7a4a1" rx="2"/></g>;
}
export function WorkshopArt({ kind }: { kind: ArtKind }) {
  if (kind === "desk") return (
    <svg viewBox="0 0 540 310" fill="none" aria-hidden="true">
      <path d="M24 88Q230 34 515 76V287H24Z" fill="#e3c9a3"/>
      <path d="M24 88Q230 34 515 76" stroke="#ad8d66" strokeWidth="2"/>
      {[111,155,200,245,287].map(y=><path key={y} d={`M26 ${y}Q270 ${y-12} 514 ${y}`} stroke="#c8aa83" opacity=".6"/>)}
      <g transform="translate(40 91) rotate(-9 39 47) scale(1.25)"><PuzzlePaper/></g>
      <g transform="translate(171 56) rotate(11 33 45)"><Calculator/></g>
      <g transform="translate(292 75) rotate(-8 40 51)"><Clipboard/></g>
      <g transform="translate(388 113) rotate(12 46 30)"><Envelope/></g>
      <g transform="translate(55 224) rotate(-6 41 35)"><GiftBox/></g>
      <g transform="translate(156 199) rotate(24)"><Pencil/></g>
      <g transform="translate(435 55)"><Candy/></g>
      <path d="M132 44v18m-9-9h18M263 39v14m-7-7h14M486 204v18m-9-9h18" stroke="#b28c5b" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
  return <svg viewBox="0 0 180 126" aria-hidden="true" fill="none">
    <ellipse cx="90" cy="108" rx="77" ry="9" fill="#564a3a" opacity=".09"/>
    {kind==="gift" ? <><g transform="translate(15 9) rotate(-11 39 47)"><PuzzlePaper/></g><g transform="translate(79 47) rotate(8 46 30)"><Envelope/></g><g transform="translate(94 3) scale(.63)"><GiftBox/></g></>
    : kind==="work" ? <><g transform="translate(23 15) rotate(-9 33 45)"><Calculator/></g><g transform="translate(80 43) rotate(10 46 30)"><Envelope/></g><g transform="translate(75 14)"><path d="M0 0h79v24H0Z" fill="#fff9eb" stroke="#62777a"/><path d="M8 8h61M8 16h43" stroke="#62777a" strokeLinecap="round"/></g></>
    : kind==="plan" ? <><g transform="translate(45 8) rotate(-8 39 51)"><Clipboard/></g><g transform="translate(136 20) rotate(82) scale(.82)"><Pencil/></g><g transform="translate(11 77) scale(.55)"><Calculator/></g></>
    : <><g transform="translate(32 37) rotate(-12)"><Candy/></g><g transform="translate(105 10) rotate(13) scale(.68)"><GiftBox/></g><g transform="translate(78 85) rotate(-10) scale(.8)"><Candy/></g></>}
  </svg>;
}
