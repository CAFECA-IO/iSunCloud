// Small line illustrations for the seven guide topics.
const artPaths = {
  vps: `<path d="m9 20 29-14 29 14-29 15z" fill="currentColor" fill-opacity=".25"/>
    <path d="M9 20v12l29 15 29-15V20M38 35v12M9 40l29 15 29-15v12L38 67 9 52zM38 55v12M9 40l8-4m50 4-8-4"/>
    <path d="m45 37 5-2m4-2 5-2m-14 26 5-2m4-2 5-2" stroke-width="3"/>
    <path d="m28 20 10-5 10 5-10 5z" fill="currentColor" />`,
  storage: `<path d="M12 17v35a26 11 0 0 0 52 0V17" fill="currentColor" fill-opacity=".12"/>
    <ellipse cx="38" cy="17" rx="26" ry="11" fill="currentColor" fill-opacity=".25"/>
    <path d="M12 34a26 11 0 0 0 52 0M23 17c6-4 23-4 30 0"/>
    <path d="M21 32l5 1.5m-5 16 5 1.5" stroke-width="3"/>`,
  deploy: `<path d="M12 12h52v36H12z" fill="currentColor" fill-opacity=".12"/>
    <path d="M12 22h52M18 17h1m5 0h1m5 0h1M27 29l-7 6 7 6m22-12 7 6-7 6m-7-13-7 14M38 49v12M17 61h42"/>
    <g fill="#081527"><circle cx="16" cy="61" r="5"/><circle cx="60" cy="61" r="5"/><circle cx="38" cy="61" r="5" fill="currentColor"/></g>`,
  aihub: `<path d="M38 7 64 22v31L38 68 12 53V22zM12 22l26 15 26-15M38 68V37M38 7v30L12 53m52 0L38 37" fill="currentColor" fill-opacity=".09"/>
    <g fill="#0b1430"><circle cx="38" cy="7" r="5"/><circle cx="64" cy="22" r="5"/><circle cx="64" cy="53" r="5"/><circle cx="38" cy="68" r="5"/><circle cx="12" cy="53" r="5"/><circle cx="12" cy="22" r="5"/></g>
    <circle cx="38" cy="37" r="7" fill="currentColor"/>`,
  join: `<rect x="8" y="10" width="60" height="43" rx="6" fill="currentColor" fill-opacity=".1"/><path d="M24 65h28M38 54v11M38 20v23m-11-11h22"/>`,
  coin: `<circle cx="38" cy="38" r="31" fill="currentColor" fill-opacity=".14"/><circle cx="38" cy="38" r="25"/><path d="M38 22 54 31 38 40 22 31zM22 39l16 9 16-9M22 47l16 9 16-9" fill="currentColor" fill-opacity=".25"/>`,
  network: `<circle cx="38" cy="38" r="30"/><ellipse cx="38" cy="38" rx="14" ry="30"/><path d="M8 38h60M14 21q24 12 48 0M14 55q24-12 48 0"/>`
};
function art(id){
  return `<svg aria-hidden="true" class="art" viewBox="0 0 76 76" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${artPaths[id]}</svg>`;
}
const symbols={
 arrow:'M4 12h16m-7-7 7 7-7 7', right:'m9 5 7 7-7 7', left:'m15 5-7 7 7 7',
 check:'M4 12l5 5L20 6', plus:'M12 4v16M4 12h16',
 server:'M4 4h16v6H4zM4 14h16v6H4zM8 7h1m-1 10h1',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 disk:'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
 ram:'M3 6h18v11H3zM7 9v5m5-5v5m5-5v5M6 17v3m4-3v3m4-3v3m4-3v3',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 6-6 12 0 18 6-6 6-12 0-18',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 spark:'m10 3 2.3 7 6.7 2-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2L10 3m9-1v6m-3-3h6',
 refresh:'M20 5v6h-6M4 19v-6h6m10-2A8 8 0 0 0 5 8m-1 5a8 8 0 0 0 15 3',
 info:'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M12 11v6m0-11v1',
 search:'M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0m-2 6 6 6',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 branch:'M6 3v12c0-6 12-1 12-8M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
function icon(id){
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${symbols[id]}"/></svg>`;
}
