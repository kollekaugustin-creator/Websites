// =====================================================================
// Le VIVANT – Effekt 2: 3D-Haarsträhne „Glatt · Welle · Locke“
//
// Eine Strähne aus vielen einzelnen Haaren. Jedes Haar ist ein schmales
// Band, das die Grafikkarte selbst biegt – deshalb kann die Strähne
// weich zwischen glatt (Magic Straightening), Welle (Korean Perm) und
// Locke (Setting Perm) verwandelt werden, ohne neue Daten zu laden.
//
// Licht: „anisotrop“ nach Kajiya-Kay – das typische Glanzband, das auf
// echtem Haar quer zur Wuchsrichtung entsteht (zwei Glanz-Schichten:
// ein helles, scharfes Licht und ein warmes, breiteres in Champagner).
//
// Wird von js/seite.js erst geladen, wenn der Abschnitt in die Nähe des
// Bildschirms kommt. Ohne WebGL / bei „Bewegung reduzieren“: Standbilder.
// =====================================================================

const EINSTELLUNGEN = {
  haareDesktop: 1100,
  haareHandy: 420,
  abschnitteDesktop: 72,     // Glieder pro Haar (mehr = rundere Locken)
  abschnitteHandy: 52,
  haarBreite: 0.0042,        // Breite eines Haares (in Szenen-Einheiten)
  verwandlungSekunden: 1.4,  // Dauer der Verwandlung glatt → Welle → Locke
  drehTempo: 0.12,           // langsames Eigendrehen (Bogenmaß pro Sekunde)
};

const VERTEX = `
precision highp float;
attribute vec4 aHaar;    // Ansatz x/z (Einheitskreis), zwei Zufallswerte
attribute vec2 aTS;      // Position entlang des Haares (0..1), Seite (-1/1)
uniform mat4 uProj;
uniform mat3 uRot;
uniform float uKamZ;
uniform float uForm;     // 0 = glatt, 1 = Welle, 2 = Locke
uniform float uZeit;
uniform float uBreite;
varying vec3 vT;
varying vec3 vN;
varying vec3 vPos;
varying float vEntlang;
varying vec2 vZufall;
varying float vSchatten;

const float OBEN = 2.35;
const float LAENGE = 3.45;
const float PI2 = 6.2831853;

vec3 form(float t, vec4 h){
  vec2 o = h.xy * 1.6;
  // glatt: flaches Bündel, leicht nach vorn gewölbt (wie über die Schulter fallend)
  float spreiz = 1.0 + 0.35 * t - 0.25 * smoothstep(0.85, 1.0, t);
  vec3 g = vec3(o.x * 0.16 * spreiz, OBEN - t * LAENGE, o.y * 0.07 * spreiz + 0.55 * sin(t * 3.1416) - 0.15 * t);
  g.x += sin(t * 5.0 + h.z * PI2) * 0.006 * t;
  g.z += cos(t * 4.0 + h.w * PI2) * 0.006 * t;
  // Welle: weiche S-Welle, zum Ende hin größer
  float ph = t * PI2 * 1.45 + h.z * 0.3;
  float A = 0.05 + 0.2 * smoothstep(0.05, 1.0, t);
  vec3 w = vec3(o.x * 0.17 * (1.0 + 0.6 * t) + A * sin(ph), OBEN - t * LAENGE * 0.92, o.y * 0.09 * (1.0 + 0.6 * t) + A * 0.55 * sin(ph + 1.1) + 0.18 * sin(t * 3.1416));
  // Locke: definierte Spirale; die Haare bilden einen runden Schlauch
  float ansatz = smoothstep(0.0, 0.16, t);
  float th = t * PI2 * 3.2 + 0.4 + h.z * 0.22;
  float R = (0.15 + 0.11 * t) * ansatz;
  vec3 rad = vec3(cos(th), 0.0, sin(th));
  vec3 c = vec3(0.0, OBEN - t * LAENGE * 0.66, 0.0) + rad * R;
  c += (rad * o.x + vec3(0.0, o.y, 0.0)) * (0.085 + 0.02 * t) * ansatz;
  c += vec3(o.x * 0.16, 0.0, o.y * 0.07) * (1.0 - ansatz);
  float m1 = smoothstep(0.0, 1.0, clamp(uForm, 0.0, 1.0));
  float m2 = smoothstep(0.0, 1.0, clamp(uForm - 1.0, 0.0, 1.0));
  vec3 p = mix(mix(g, w, m1), c, m2);
  // ruhiges Pendeln
  p.x += sin(uZeit * 0.6 + t * 1.4) * 0.025 * t * t;
  p.z += cos(uZeit * 0.45 + t * 1.1) * 0.015 * t * t;
  return p;
}

void main(){
  float t = aTS.x;
  vec3 p0 = form(t, aHaar);
  vec3 p1 = form(min(t + 0.004, 1.0), aHaar);
  vec3 pm = form(max(t - 0.004, 0.0), aHaar);
  vec3 P = uRot * p0;
  vec3 T = normalize(uRot * (p1 - pm));
  vec3 kam = vec3(0.0, 0.15, uKamZ);
  vec3 V = normalize(kam - P);
  vec3 seite = normalize(cross(T, V));
  float b = uBreite * (1.0 - 0.65 * t);
  P += seite * b * aTS.y;
  vT = T;
  vN = normalize(cross(seite, T));
  vPos = P;
  vEntlang = t;
  vZufall = aHaar.zw;
  // Eigenschatten: Haare auf der lichtabgewandten Seite des Bündels sind dunkler
  vec3 aussen = uRot * vec3(aHaar.x, 0.0, aHaar.y);
  vSchatten = 0.5 + 0.5 * smoothstep(-1.0, 1.0, dot(aussen.xz, normalize(vec2(0.6, 0.8))) + 0.3);
  gl_Position = uProj * vec4(P - kam, 1.0);
}
`;

const FRAGMENT = `
precision highp float;
uniform float uKamZ;
varying vec3 vT;
varying vec3 vN;
varying vec3 vPos;
varying float vEntlang;
varying vec2 vZufall;
varying float vSchatten;

float kk(vec3 T, vec3 H, float n){
  float th = dot(T, H);
  return pow(sqrt(max(0.0, 1.0 - th * th)), n);
}

void main(){
  vec3 T = normalize(vT);
  vec3 N = normalize(vN);
  vec3 V = normalize(vec3(0.0, 0.15, uKamZ) - vPos);
  vec3 L = normalize(vec3(0.45, 0.35, 1.0));
  vec3 H = normalize(L + V);
  float r = vZufall.x;
  // zwei verschobene Glanz-Schichten (wie auf echtem Haar)
  vec3 T1 = normalize(T + N * (0.10 + (r - 0.5) * 0.12));
  vec3 T2 = normalize(T - N * 0.14);
  float s1 = kk(T1, H, 420.0);
  float s2 = kk(T2, H, 70.0);
  float diffus = mix(0.35, 1.0, sqrt(max(0.0, 1.0 - pow(dot(T, L), 2.0))));
  float funkeln = 0.75 + 0.25 * sin(vEntlang * 50.0 + r * 40.0);
  vec3 basis = vec3(0.105, 0.088, 0.078) * (0.7 + 0.6 * vZufall.y);
  vec3 farbe = basis * diffus * vSchatten;
  farbe += vec3(1.0, 0.9, 0.72) * s1 * 0.8 * funkeln * vSchatten;
  farbe += vec3(0.72, 0.6, 0.42) * s2 * 0.13 * (0.5 + vZufall.y) * vSchatten;
  gl_FragColor = vec4(farbe, 1.0);
}
`;

function perspektive(fovGrad, seitenverh, nah, fern) {
  const f = 1 / Math.tan((fovGrad * Math.PI) / 360), nf = 1 / (nah - fern);
  return new Float32Array([f / seitenverh, 0, 0, 0, 0, f, 0, 0, 0, 0, (fern + nah) * nf, -1, 0, 0, 2 * fern * nah * nf, 0]);
}

export function start(canvas, optionen = {}) {
  const handy = optionen.handy ?? window.matchMedia("(max-width: 760px)").matches;
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "default" });
  if (!gl) return null;
  const grossIndex = gl.getExtension("OES_element_index_uint");

  function shader(typ, quelle) {
    const s = gl.createShader(typ);
    gl.shaderSource(s, quelle); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  const vs = shader(gl.VERTEX_SHADER, VERTEX), fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  // --- Haare erzeugen -------------------------------------------------
  let haare = handy ? EINSTELLUNGEN.haareHandy : EINSTELLUNGEN.haareDesktop;
  const S = handy ? EINSTELLUNGEN.abschnitteHandy : EINSTELLUNGEN.abschnitteDesktop;
  const proHaar = (S + 1) * 2;
  if (!grossIndex) haare = Math.min(haare, Math.floor(65535 / proHaar));
  const haarDaten = new Float32Array(haare * proHaar * 4);
  const tsDaten = new Float32Array(haare * proHaar * 2);
  const IndexTyp = grossIndex ? Uint32Array : Uint16Array;
  const index = new IndexTyp(haare * S * 6);
  let zufall = 7;
  const rnd = () => ((zufall = (zufall * 16807) % 2147483647) / 2147483647);
  let v = 0, ii = 0;
  for (let h = 0; h < haare; h++) {
    const winkel = rnd() * Math.PI * 2, abstand = Math.sqrt(rnd());
    const x = Math.cos(winkel) * abstand, z = Math.sin(winkel) * abstand, r1 = rnd(), r2 = rnd();
    // Haare unterschiedlich lang (natürliche Spitzen)
    const laenge = 0.86 + 0.14 * rnd();
    const start = v;
    for (let s = 0; s <= S; s++) {
      const t = (s / S) * laenge;
      for (const seite of [-1, 1]) {
        haarDaten.set([x, z, r1, r2], v * 4);
        tsDaten.set([t, seite], v * 2);
        v++;
      }
    }
    for (let s = 0; s < S; s++) {
      const a = start + s * 2;
      index.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], ii);
      ii += 6;
    }
  }
  function puffer(daten, name, groesse) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, daten, gl.STATIC_DRAW);
    const ort = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(ort);
    gl.vertexAttribPointer(ort, groesse, gl.FLOAT, false, 0, 0);
  }
  puffer(haarDaten, "aHaar", 4);
  puffer(tsDaten, "aTS", 2);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  const u = {};
  for (const n of ["uProj", "uRot", "uKamZ", "uForm", "uZeit", "uBreite"]) u[n] = gl.getUniformLocation(prog, n);
  const KAM_Z = 8.4;
  gl.uniform1f(u.uKamZ, KAM_Z);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  // --- Größe ----------------------------------------------------------
  let breite = 0, hoehe = 0;
  const maxDpr = handy ? 1.5 : 2;
  function groesse() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const b = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (b === breite && h === hoehe) return;
    breite = b; hoehe = h;
    canvas.width = b; canvas.height = h;
    gl.viewport(0, 0, b, h);
    const verh = b / h;
    // Im Hochformat etwas weiter weg, damit die Strähne ganz hineinpasst
    const fov = verh < 0.8 ? 30 : 26;
    gl.uniformMatrix4fv(u.uProj, false, perspektive(fov, verh, 0.1, 50));
    // Haarbreite an die Pixel anpassen: mind. ca. 1 Bildpunkt
    const pxProEinheit = h / (2 * KAM_Z * Math.tan((fov * Math.PI) / 360));
    gl.uniform1f(u.uBreite, Math.max(EINSTELLUNGEN.haarBreite, 0.55 / pxProEinheit));
  }

  // --- Drehen mit Maus/Finger ------------------------------------------
  let gier = -0.35, nick = 0.08, gierTempo = 0, nickZiel = 0.08, ziehen = null;
  canvas.addEventListener("pointerdown", (e) => {
    ziehen = { x: e.clientX, y: e.clientY, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
    wecken();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!ziehen) return;
    const dx = e.clientX - ziehen.x, dy = e.clientY - ziehen.y;
    gier += dx * 0.008;
    gierTempo = dx * 0.4;
    nickZiel = Math.max(-0.3, Math.min(0.35, nickZiel + dy * 0.003));
    ziehen.x = e.clientX; ziehen.y = e.clientY;
  });
  const loslassen = () => { ziehen = null; };
  canvas.addEventListener("pointerup", loslassen);
  canvas.addEventListener("pointercancel", loslassen);

  function drehung() {
    const cy = Math.cos(gier), sy = Math.sin(gier), cx = Math.cos(nick), sx = Math.sin(nick);
    // Ry * Rx (spaltenweise)
    return new Float32Array([cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx]);
  }

  // --- Verwandlung -----------------------------------------------------
  let form = 0, formVon = 0, formZiel = 0, formStart = 0;
  const weich = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  let zeit = 0, vorher = 0, laeuft = false, sichtbar = false, raf = 0;
  function zeichnen() {
    groesse();
    gl.uniformMatrix3fv(u.uRot, false, drehung());
    gl.uniform1f(u.uForm, form);
    gl.uniform1f(u.uZeit, zeit);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, index.length, grossIndex ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  }
  function bild(jetzt) {
    raf = 0;
    if (!laeuft) return;
    const dt = vorher ? Math.min(0.05, (jetzt - vorher) / 1000) : 0.016;
    vorher = jetzt;
    zeit += dt;
    if (form !== formZiel) {
      const k = Math.min(1, (jetzt - formStart) / (EINSTELLUNGEN.verwandlungSekunden * 1000));
      form = formVon + (formZiel - formVon) * weich(k);
      if (k >= 1) form = formZiel;
    }
    if (!ziehen) {
      gier += (EINSTELLUNGEN.drehTempo + gierTempo) * dt;
      gierTempo *= Math.exp(-dt * 2.5);
    }
    nick += (nickZiel - nick) * Math.min(1, dt * 6);
    if (!ziehen) nickZiel += (0.08 - nickZiel) * Math.min(1, dt * 0.8);
    zeichnen();
    raf = requestAnimationFrame(bild);
  }
  function wecken() { if (laeuft && !raf) raf = requestAnimationFrame(bild); }
  function weiter() {
    const soll = sichtbar && !document.hidden;
    if (soll && !laeuft) { laeuft = true; vorher = 0; wecken(); }
    if (!soll && laeuft) { laeuft = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }
  new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; weiter(); }).observe(canvas);
  document.addEventListener("visibilitychange", weiter);
  zeichnen();

  return {
    // Stufe 0 = glatt, 1 = Welle, 2 = Locke
    stufe(n) {
      if (n === formZiel) return;
      formVon = form; formZiel = n; formStart = performance.now();
      wecken();
    },
    // Für die Standbilder: eine Form ohne Bewegung zeichnen
    einzelbild(f, g = -0.35) { laeuft = false; form = formZiel = f; gier = g; zeit = 0; breite = 0; zeichnen(); },
  };
}
