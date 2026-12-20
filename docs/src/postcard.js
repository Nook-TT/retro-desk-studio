// A small, self-contained illustration for the graduation example.
(() => {
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cloud = (x, y, size) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    size +
    ')" fill="#fffef2" opacity=".88"><path d="M0 10Q6 1 20 2Q28-14 41-10Q48-44 80-39Q102-41 115-13Q132-16 137 0Q161-3 175 10Z"/></g>';
  const pane = (x, y) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ')"><path fill="#c5b193" d="M0 0h57v37H0z"/><path fill="#528096" d="M1 2h55v35H1Z"/><path fill="#80afc1" d="M3 3h52v9H3zm0 11h52v21H3z"/><path fill="#204a61" opacity=".52" d="M3 14h52L3 34Z"/><path stroke="#fff3d5" stroke-width="2" d="M0 13h57M18 0v37M37 0v37"/></g>';
  const trees = (n, step, offset, base, scale) =>
    repeat(n, (i) => {
      const x = offset + step * i,
        y = base + Math.sin(i * 47) * 13;
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        scale +
        ')"><path d="M-4 63L0 -25L6 63" fill="#5a5143"/>' +
        repeat(
          15,
          (j) =>
            '<circle cx="' +
            Math.round(32 * Math.sin(j * 87 + i)) +
            '" cy="' +
            Math.round(-34 + 28 * Math.cos(j * 14 + i) - j * 2) +
            '" r="' +
            Math.round(20 + (j % 5)) +
            '" fill="' +
            ['#315f52', '#478064', '#5f945e', '#81a94e', '#a5bf56'][Math.floor(j / 3)] +
            '"/>',
        ) +
        '</g>'
      );
    });
  const art =
    '<svg xmlns="http://www.w3.org/2000/svg" width="920" height="640" viewBox="0 0 920 640">' +
    '<defs><linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#51a4dc"/><stop offset=".65" stop-color="#ceeced"/></linearGradient><clipPath id="flat"><path d="M18 18h884v518H18z"/></clipPath></defs><path fill="#fffae9" d="M0 0h920v640H0z"/><g clip-path="url(#flat)"><path d="M0 0h920v550H0z" fill="url(#sky)"/>' +
    cloud(22, 154, 1.1) +
    cloud(535, 198, 1.4) +
    cloud(661, 136, 1.8) +
    cloud(95, 200, 1.4) +
    cloud(368, 159, 0.55) +
    '<path fill="#a4c9be" d="M0 321L136 257L260 306L364 284L598 329L732 240L920 304V479H0Z"/>' +
    '<path fill="#fff0c8" d="M79 234H805V459H79z"/><path fill="#bd6652" d="M72 236V219H812V236ZM80 298H805V310H80ZM80 365H805V377H80Z"/>' +
    repeat(10, (i) => repeat(3, (j) => pane(94 + i * 71, 249 + j * 67))) +
    '<path fill="#dd8263" d="M361 211L440 160L519 211V447H361Z"/><path fill="none" stroke="#743e36" stroke-width="9" d="M347 218L440 158L533 218"/><path fill="#fff4d2" d="M380 222H500V440H380Z"/><path fill="#6f6966" d="M391 352H489V443H391z"/><path fill="#396175" d="M397 359H483V438H397Z"/><path stroke="#fff4d2" stroke-width="4" d="M440 357V438M394 378H490"/><circle cx="440" cy="246" r="32" fill="#fffdf1" stroke="#987150" stroke-width="5"/><path stroke="#17364c" stroke-width="3" d="M440 222V246L460 252"/><g font-size="20" fill="#9e3d2d" font-family="SimSun" font-weight="bold"><text x="399" y="319">笃 学 楼</text></g>' +
    '<path fill="#80b35f" d="M0 437H920V550H0z"/><path fill="#db9777" d="M0 468H920V550H0z"/><path fill="#e6d3af" d="M395 435H487L534 469H350Z"/><path d="M0 486H920M0 509H920M668 467L748 543" stroke="#f9e9c7" stroke-width="3"/>' +
    trees(6, 55, 57, 405, 0.83) +
    trees(6, 62, 558, 403, 0.86) +
    trees(2, 65, 7, 345, 2.1) +
    trees(2, 72, 861, 351, 2.2) +
    '<g stroke="#2d4859" stroke-width="3" fill="none"><path d="M585 111q10-2 17 5q5-11 15-13m-80-30q12 0 16 7q3-8 13-9m81 16q6 0 10 4q4-8 10-7"/></g>' +
    '<g fill="#fff" font-family="Tahoma" font-size="15" letter-spacing="4"><text x="63" y="65">OUR LAST SUMMER</text></g></g>' +
    '<text x="54" y="605" font-size="42" font-family="KaiTi,SimSun" fill="#24516c">毕业快乐，三班的同学们！</text><text x="698" y="598" font-size="22" letter-spacing="2" font-family="Tahoma" fill="#b9553e">2008.06.18</text></svg>';
  XP.card = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(art);
})();
