/* Isometric drawings, returned as SVG markup and rendered on the server. p() projects x,y (ground) and z (up) to the page. */
import region from "./region-contours.json";

const K = "#10232b",
  H = "#e2501c",
  L = "#c8d3d7",
  C = 0.866;
function p(x, y, z) {
  return [200 + (x - y) * C, 150 + (x + y) * 0.5 - (z || 0)];
}
function poly(a, f, s, e) {
  return (
    '<path d="M' +
    a
      .map(function (q) {
        return p(q[0], q[1], q[2])
          .map(function (v) {
            return v.toFixed(1);
          })
          .join(" ");
      })
      .join("L") +
    'Z" fill="' +
    (f || "#fff") +
    '" stroke="' +
    (s || K) +
    '" stroke-width="1.3" stroke-linejoin="round" ' +
    (e || "") +
    "/>"
  );
}
function line(a, s, c, w) {
  return (
    '<path d="M' +
    a
      .map(function (q) {
        return p(q[0], q[1], q[2])
          .map(function (v) {
            return v.toFixed(1);
          })
          .join(" ");
      })
      .join("L") +
    '" fill="none" stroke="' +
    (s || K) +
    '" stroke-width="' +
    (w || 1.3) +
    '" stroke-linejoin="round" class="' +
    (c || "") +
    '"/>'
  );
}
function box(x, y, z, w, d, h, t, l, r, s) {
  return (
    poly(
      [
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      l || "#e9eff1",
      s,
    ) +
    poly(
      [
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h],
      ],
      r || "#d6e0e4",
      s,
    ) +
    poly(
      [
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      t || "#fff",
      s,
    )
  );
}
/* planes: top (x,y), left face (x,z) at depth y, right face (y,z) */
function top(x, y, z, b) {
  const o = p(x, y, z);
  return '<g transform="matrix(.866 .5 -.866 .5 ' + o + ')">' + b + "</g>";
}
function face(x, y, z, b) {
  const o = p(x, y, z);
  return '<g transform="matrix(.866 .5 0 1 ' + o + ')">' + b + "</g>";
}
function shade(x, y, w, d) {
  return poly(
    [
      [x, y, 0],
      [x + w, y, 0],
      [x + w, y + d, 0],
      [x, y + d, 0],
    ],
    "#dfe7ea",
    "none",
  );
}
function tag(x, y, t, tx, ty) {
  return (
    '<path d="M' +
    x +
    " " +
    y +
    "L" +
    tx +
    " " +
    ty +
    '" stroke="' +
    K +
    '" stroke-width="1"/><circle cx="' +
    tx +
    '" cy="' +
    ty +
    '" r="2.6" fill="' +
    H +
    '"/><g transform="translate(' +
    x +
    " " +
    (y - 10) +
    ')"><rect x="' +
    (-t.length * 3.3 - 8) +
    '" width="' +
    (t.length * 6.6 + 16) +
    '" height="21" rx="6" fill="' +
    K +
    '"/><text y="14.5" text-anchor="middle" font-size="12" font-weight="600" fill="#fff" style="font-family:var(--sans)">' +
    t +
    "</text></g>"
  );
}
function fl(b, d) {
  return '<g class="fa" style="--d:' + (d || 0) + 's">' + b + "</g>";
}
const film =
  '<image href="/site/flu2.jpg" width="150" height="130" preserveAspectRatio="xMidYMid slice"/>';
function rows(x, y, w, n, g) {
  let s = "";
  for (let i = 0; i < n; i++)
    s +=
      '<rect x="' +
      x +
      '" y="' +
      (y + i * g) +
      '" width="' +
      (i === n - 1 ? w * 0.55 : w - (i % 2) * 8) +
      '" height="4" fill="' +
      L +
      '"/>';
  return s;
}
function pulse(x, y, s) {
  return (
    '<path transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    s +
    ')" d="M0 0h14l3-4 3 4h5l3 5 5-24 5 27 3-8h7l5-7 5 7h16" fill="none" stroke="' +
    H +
    '" stroke-width="' +
    2.2 / s +
    '" stroke-linejoin="round"/>'
  );
}
const hc = region.levels,
  heat =
    '<g transform="scale(.15)">' +
    Object.keys(hc)
      .sort()
      .map(function (k, i) {
        return (
          '<path d="' +
          hc[k] +
          '" fill="' +
          ["#ffd9c8", "#ffb394", "#f7834f", "#e2501c"][i] +
          '"/>'
        );
      })
      .join("") +
    "</g>";
const A = {
  layers: function () {
    const o = [-75, -65];
    return (
      shade(-70, -50, 158, 138) +
      box(o[0], o[1], -22, 150, 130, 7, "#04090c") +
      top(o[0], o[1], -15, film) +
      line(
        [
          [-75, 65, -15],
          [-75, 65, 92],
        ],
        L,
        "dash",
      ) +
      line(
        [
          [75, 65, -15],
          [75, 65, 92],
        ],
        L,
        "dash",
      ) +
      line(
        [
          [75, -65, -15],
          [75, -65, 92],
        ],
        L,
        "dash",
      ) +
      fl(
        poly(
          [
            [-75, -65, 38],
            [75, -65, 38],
            [75, 65, 38],
            [-75, 65, 38],
          ],
          "rgba(255,255,255,.72)",
          K,
        ) + top(o[0], o[1], 38, heat),
      ) +
      fl(
        poly(
          [
            [-75, -65, 92],
            [75, -65, 92],
            [75, 65, 92],
            [-75, 65, 92],
          ],
          "rgba(255,255,255,.62)",
          K,
        ) +
          top(
            -75,
            -65,
            92,
            '<text x="14" y="34" font-size="20" font-weight="650" fill="' +
              K +
              '" style="font-family:var(--sans)">Pneumonia</text><rect x="14" y="50" width="122" height="9" rx="4.5" fill="' +
              L +
              '"/><rect x="14" y="50" width="119" height="9" rx="4.5" fill="' +
              H +
              '"/>' +
              rows(14, 78, 120, 3, 14),
          ),
        -1.5,
      ) +
      tag(56, 236, "Film", 118, 184) +
      tag(352, 180, "Region", 286, 137) +
      tag(350, 40, "Score", 290, 81)
    );
  },
  tools: function () {
    function plat(b) {
      return box(-118, -118, -14, 236, 236, 10, "#f5f8f9") + b;
    }
    let s = plat(
      line(
        [
          [-60, -60, -4],
          [0, 0, -4],
        ],
        H,
        "dash",
        2,
      ) +
        line(
          [
            [60, -60, -4],
            [0, 0, -4],
          ],
          H,
          "dash",
          2,
        ) +
        line(
          [
            [-60, 60, -4],
            [0, 0, -4],
          ],
          H,
          "dash",
          2,
        ) +
        line(
          [
            [60, 60, -4],
            [0, 0, -4],
          ],
          H,
          "dash",
          2,
        ),
    );
    s +=
      box(-104, -76, -4, 82, 10, 66, "#fff") +
      face(
        -100,
        -66,
        58,
        '<rect width="74" height="57" fill="#04090c"/><image href="/site/flu2.jpg" width="74" height="57" preserveAspectRatio="xMidYMid slice"/>',
      );
    s +=
      box(34, -86, -4, 78, 34, 42, "#fff", "#10232b") +
      face(
        38,
        -52,
        34,
        '<svg width="70" height="34" viewBox="0 0 70 34">' +
          pulse(2, 22, 0.86) +
          "</svg>",
      );
    s +=
      box(-24, -24, -4, 48, 48, 14, "#10232b", "#1d3a46", "#08161c") +
      fl(
        top(
          -24,
          -24,
          10,
          '<g transform="translate(9 9) scale(.94)"><path d="M1.5 5H7C13 5 13.5 16 20 16M1.5 27H7C13 27 13.5 16 20 16M1.5 16H20" fill="none" stroke="#fff" stroke-width="2.800"/><circle cx="23.5" cy="16" r="7" fill="' +
            H +
            '"/></g>',
        ),
      );
    for (let i = 0; i < 4; i++)
      s += box(
        -96 + i * 3,
        38 - i * 2,
        -4 + i * 11,
        62,
        46,
        9,
        i === 3 ? "#fff" : "#fff",
        i % 2 ? "#f6b89d" : "#e9eff1",
        i % 2 ? "#eb9470" : "#d6e0e4",
      );
    s +=
      box(36, 34, -4, 64, 72, 5, "#fff") +
      top(
        36,
        34,
        1,
        '<rect x="22" y="3" width="20" height="7" rx="3" fill="' +
          K +
          '"/>' +
          rows(10, 20, 44, 4, 11),
      );
    return '<g transform="translate(0 6)">' + s + "</g>";
  },
  flow: function () {
    let s =
      '<g transform="translate(0 14)">' +
      box(-140, -30, -20, 280, 60, 14, "#fff");
    s += line(
      [
        [-134, 0, -6],
        [134, 0, -6],
      ],
      H,
      "dash",
      2,
    );
    s +=
      fl(
        box(-122, -24, -6, 52, 48, 6, "#04090c") +
          top(
            -122,
            -24,
            0,
            '<image href="/site/flu2.jpg" width="52" height="48" preserveAspectRatio="xMidYMid slice"/>',
          ),
      ) +
      fl(
        box(-28, -24, -6, 56, 48, 6, "#fff") +
          top(
            -28,
            -24,
            0,
            rows(8, 10, 40, 3, 11) +
              '<rect x="8" y="40" width="32" height="4" fill="' +
              H +
              '"/>',
          ),
        -2,
      ) +
      box(74, -28, -6, 8, 56, 84, "#fff", "#fff", "#e9eff1") +
      (function () {
        const o = p(82, 28, 74);
        return (
          '<g transform="matrix(.866 -.5 0 1 ' +
          o +
          ')"><rect x="7" y="8" width="26" height="6" fill="' +
          K +
          '"/><image href="/site/flu2.jpg" x="7" y="20" width="24" height="22" preserveAspectRatio="xMidYMid slice"/>' +
          rows(7, 49, 42, 3, 8) +
          "</g>"
        );
      })() +
      box(82, -28, -6, 40, 56, 6, "#fff");
    s += "</g>";
    return (
      s +
      tag(74, 64, "Film", 116, 96) +
      tag(178, 226, "Result", 198, 176) +
      tag(332, 112, "Report", 296, 152)
    );
  },
  stack: function () {
    let s = shade(-66, -50, 140, 120);
    for (let i = 0; i < 6; i++)
      s += box(
        -66 + (i % 2) * 5,
        -52 + (i % 3) * 4,
        -30 + i * 13,
        120,
        96,
        6,
        "#fff",
        i % 2 ? "#f6b89d" : "#e9eff1",
        i % 2 ? "#eb9470" : "#d6e0e4",
      );
    s += fl(
      box(-66, -52, 74, 120, 96, 3, "#fff") +
        top(
          -66,
          -52,
          77,
          '<rect x="12" y="12" width="58" height="8" fill="' +
            K +
            '"/>' +
            rows(12, 32, 96, 4, 13) +
            '<circle cx="100" cy="82" r="9" fill="' +
            H +
            '"/><text x="100" y="86.5" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" style="font-family:var(--sans)">1</text>',
        ),
    );
    return (
      '<g transform="translate(4 32)">' +
      s +
      "</g>" +
      tag(66, 68, "Answer", 118, 96) +
      tag(338, 246, "Sources", 284, 214)
    );
  },
  judge: function () {
    let s =
      shade(-84, -60, 180, 140) + box(-88, -66, -14, 176, 132, 8, "#f5f8f9");
    s +=
      box(-70, -50, -6, 96, 104, 4, "#fff") +
      top(
        -70,
        -50,
        -2,
        '<rect x="10" y="10" width="46" height="7" fill="' +
          K +
          '"/>' +
          rows(10, 28, 76, 3, 12) +
          '<path d="M12 90c8-16 12-16 12-6s8 2 12-4 6 8 14 0 10-6 20-2" fill="none" stroke="' +
          H +
          '" stroke-width="2.400"/><path d="M10 97h76" stroke="' +
          K +
          '" stroke-width="1"/>',
      );
    s +=
      box(46, -48, -6, 30, 30, 8, "#e2501c", "#c9430f", "#a5370c") +
      top(
        46,
        -48,
        2,
        '<path d="M8 15l5 6 10-12" fill="none" stroke="#fff" stroke-width="3.5"/>',
      );
    s +=
      box(46, 6, -6, 30, 30, 4, "#fff") +
      top(
        46,
        6,
        -2,
        '<path d="M9 9l12 12M21 9L9 21" stroke="' + K + '" stroke-width="3"/>',
      );
    const a = p(-1, 40, 0);
    s += fl(
      '<g transform="translate(' +
        a[0] +
        " " +
        a[1] +
        ') rotate(28)"><path d="M0 0l-6-16v-76h12v76z" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.3" stroke-linejoin="round"/><path d="M-6-16h12L0 0z" fill="' +
        K +
        '"/><path d="M-6-80H6v-12H-6z" fill="' +
        H +
        '" stroke="' +
        K +
        '" stroke-width="1.3"/></g>',
    );
    return (
      '<g transform="translate(0 10)">' +
      s +
      "</g>" +
      tag(338, 104, "Agree", 286, 166) +
      tag(300, 256, "Disagree", 240, 206)
    );
  },
};

const VIEW = { layers: "-52 -30 504 378", tools: "-34 -20 468 351" };
/** @param {string} name */
export function drawing(name) {
  return (
    '<svg viewBox="' +
    (VIEW[name] || "0 0 400 300") +
    '" aria-hidden="true">' +
    A[name]() +
    "</svg>"
  );
}
