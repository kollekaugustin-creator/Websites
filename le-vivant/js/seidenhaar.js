// =====================================================================
// Le VIVANT – Effekt 1: „Seidenhaar“ im Hero (WebGL-Shader)
//
// Vollflächig fließende, feine Haarsträhnen in Anthrazit mit
// champagnerfarbenem Glanzlicht. Maus oder Finger „kämmen“ hindurch:
// Die Strähnen werden mitgezogen und legen sich danach wieder.
//
// Alles wird in einem einzigen Bildpunkt-Programm (Fragment-Shader)
// berechnet – keine Bilder, keine Bibliothek. Text liegt als normales
// HTML darüber.
//
// Wird von js/seite.js nachgeladen. Ohne WebGL oder bei „Bewegung
// reduzieren“ wird diese Datei gar nicht geladen (dann Standbild).
// =====================================================================

const EINSTELLUNGEN = {
  tempo: 1.0,            // Grundtempo der Bewegung (1 = ruhig wie Seide)
  straehnenDichte: 1.0,  // 1 = normal, kleiner = gröbere Strähnen
  kaemmStaerke: 1.0,     // wie stark Maus/Finger die Strähnen mitziehen
  erholung: 1.5,         // wie schnell sich die Strähnen wieder legen (pro Sekunde)
  maxPixeldichte: 1.5,   // Pixeldichte begrenzen (Handy: 1.25)
};

const VERTEX = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDichte;
uniform vec3 uLage;      // x: Drehung (Hochformat), y: Maßstab
uniform vec4 uP[8];      // xy: Position, zw: Zugrichtung * Stärke

float h1(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x),
             mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Verlauf der Strähnen: jede Höhenlinie dieser Funktion ist ein Haar
float feld(vec2 p, float t){
  float s = p.y + p.x * 0.30;
  s += 0.16 * sin(p.x * 1.15 + 0.7 * sin(p.y * 0.9 + t * 0.06) + t * 0.045);
  s += 0.07 * sin(p.x * 2.6 - p.y * 1.2 - t * 0.035);
  s += 0.12 * (noise(p * vec2(0.55, 1.1) + vec2(t * 0.02, -t * 0.01)) - 0.5);
  return s;
}

void main(){
  float t = uTime;
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = gl_FragCoord.xy / uRes.y;
  // Im Hochformat das Feld drehen, damit die Strähnen steil von oben fallen
  float ca = cos(uLage.x), sa = sin(uLage.x);
  p = mat2(ca, sa, -sa, ca) * (p - vec2(0.5 * uRes.x / uRes.y, 0.5)) * uLage.y + 0.5;

  // Kämmen: Inhalt wird entlang der Zugrichtung mitgenommen
  vec2 q = p;
  vec2 pb = gl_FragCoord.xy / uRes.y;
  for (int i = 0; i < 8; i++){
    vec2 d = pb - uP[i].xy;
    float g = exp(-dot(d, d) * 38.0);
    q -= (mat2(ca, sa, -sa, ca) * uP[i].zw) * uLage.y * g;
  }

  // Richtung der Strähnen (Tangente) aus dem Feld
  float e = 0.002;
  float s0 = feld(q, t);
  vec2 gr = vec2(feld(q + vec2(e, 0.0), t) - s0, feld(q + vec2(0.0, e), t) - s0) / e;
  vec2 T = normalize(vec2(gr.y, -gr.x));
  float laengs = dot(q, T);

  // Grundton: tiefes Anthrazit mit leichter Tiefe
  vec3 col = vec3(0.085, 0.082, 0.078);
  col += 0.03 * noise(q * 2.0 + t * 0.02);

  // Drei Lagen feiner Haare (hinten grob und dunkel, vorne fein und hell)
  float glanzMaske = 0.0;
  // Büschel: benachbarte Haare bilden Strähnen mit eigener Helligkeit
  float bu = s0 * 9.0 * uDichte + 0.6 * noise(vec2(laengs * 0.8, s0 * 4.0));
  float buR = h1(floor(bu) + 3.0);
  float buRand = smoothstep(0.0, 0.18, fract(bu)) * smoothstep(1.0, 0.82, fract(bu));
  for (int k = 0; k < 3; k++){
    float fk = float(k);
    float F = (70.0 + fk * 85.0) * uDichte;
    float u = s0 * F + fk * 17.3 + 0.35 * sin(laengs * (2.0 + fk) + fk);
    float id = floor(u);
    float r1 = h1(id + fk * 31.0);
    float r2 = h1(id * 1.7 + 5.0 + fk);
    float x = fract(u);
    float c = 0.5 + (r2 - 0.5) * 0.4;
    float w = 0.18 + 0.32 * r1;
    float aa = fwidth(u) * 0.8 + 0.001;
    float linie = 1.0 - smoothstep(w * 0.5 - aa, w * 0.5 + aa, abs(x - c));
    // Haar wird entlang seiner Länge leicht heller/dunkler
    float faser = 0.65 + 0.7 * noise(vec2(laengs * (1.2 + r2), id * 0.37 + fk * 9.0));
    vec3 haar = vec3(0.20, 0.19, 0.175) * (0.45 + 0.9 * r1) * faser * (0.55 + 0.25 * fk) * (0.7 + 0.5 * buR) * (0.75 + 0.25 * buRand);
    float deckung = linie * (0.55 + 0.15 * fk);
    col = mix(col, haar, deckung);
    glanzMaske += deckung * (0.4 + 0.6 * r1) * (0.5 + 0.25 * fk);
  }

  // Anisotropes Glanzlicht (wie auf echtem Haar): Band quer zu den Strähnen
  float wellig = 0.95 * sin(laengs * 1.7 - t * 0.06 + 1.1 * noise(q * 0.7)) + 0.22 * sin(laengs * 3.9 + 1.3) + 0.25 * (buR - 0.5);
  vec3 T3 = normalize(vec3(T, wellig));
  vec3 L = normalize(vec3(-0.35 + 0.15 * sin(t * 0.03), 0.55, 0.75));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float th = dot(T3, H);
  float sinTH = sqrt(max(0.0, 1.0 - th * th));
  float spec1 = pow(sinTH, 220.0);
  float spec2 = pow(sinTH, 36.0);
  // Glanz vor allem oben rechts, unter dem Text unten links ruhig
  float ort = smoothstep(0.05, 0.95, uv.x * 0.55 + uv.y * 0.75);
  vec3 champagner = vec3(0.72, 0.60, 0.42);
  vec3 hell = vec3(0.96, 0.89, 0.76);
  col += champagner * spec2 * 0.42 * glanzMaske * ort * (0.6 + 0.6 * buR);
  col += hell * spec1 * 0.9 * glanzMaske * ort * (0.5 + 0.8 * buR);

  // Ruhige Fläche unter dem Text (unten links) – sorgt für Lesbarkeit
  float textRuhe = smoothstep(0.85, 0.0, uv.y) * smoothstep(1.2, 0.2, uv.x);
  col *= 1.0 - 0.55 * textRuhe;
  // Weicher Rand
  vec2 v = uv - 0.5;
  col *= 1.0 - 0.35 * dot(v, v);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function start(canvas, optionen = {}) {
  const handy = optionen.handy ?? window.matchMedia("(max-width: 760px)").matches;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;

  function shader(typ, quelle) {
    const s = gl.createShader(typ);
    gl.shaderSource(s, quelle);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  const vs = shader(gl.VERTEX_SHADER, VERTEX), fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uDichte = gl.getUniformLocation(prog, "uDichte");
  const uP = gl.getUniformLocation(prog, "uP");
  const uLage = gl.getUniformLocation(prog, "uLage");

  // --- Größe & Auflösung -------------------------------------------
  let aufloesung = handy ? 0.75 : 1;          // wird bei Ruckeln automatisch reduziert
  const maxDpr = handy ? 1.25 : EINSTELLUNGEN.maxPixeldichte;
  let breite = 0, hoehe = 0;
  function groesse() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * aufloesung;
    const b = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (b !== breite || h !== hoehe) {
      breite = b; hoehe = h;
      canvas.width = b; canvas.height = h;
      gl.viewport(0, 0, b, h);
    }
    // Dichte an die tatsächliche Pixelhöhe anpassen, damit Strähnen fein bleiben, aber nicht flimmern
    const dichte = Math.min(1, h / 900) * 0.55 + 0.45;
    gl.uniform1f(uDichte, dichte * EINSTELLUNGEN.straehnenDichte * (handy ? 0.8 : 1));
    gl.uniform2f(uRes, b, h);
    // Hochformat: Feld um ca. 60° drehen und etwas vergrößern
    const hoch = h > b * 1.1;
    gl.uniform3f(uLage, hoch ? 1.05 : 0, hoch ? 1.6 : 1, 0);
  }

  // --- Kämmen mit Maus / Finger -------------------------------------
  const punkte = [];                 // {x, y, vx, vy, s}
  let letzter = null;
  function bewegung(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    if (clientY < r.top || clientY > r.bottom) { letzter = null; return; }
    const x = (clientX - r.left) / r.height, y = 1 - (clientY - r.top) / r.height;
    const jetzt = performance.now();
    if (letzter) {
      const dt = Math.max(8, jetzt - letzter.t) / 1000;
      let vx = (x - letzter.x), vy = (y - letzter.y);
      const len = Math.hypot(vx, vy);
      if (len > 0.0005) {
        const max = 0.06;
        if (len > max) { vx *= max / len; vy *= max / len; }
        punkte.unshift({ x, y, vx: vx * 0.9, vy: vy * 0.9, s: Math.min(1, 0.02 / dt + 0.4) });
        if (punkte.length > 8) punkte.length = 8;
        wecken();
      }
    }
    letzter = { x, y, t: jetzt };
  }
  const beiMaus = (e) => { if (e.pointerType === "mouse") bewegung(e.clientX, e.clientY); };
  const beiFinger = (e) => { const t = e.touches[0]; if (t) bewegung(t.clientX, t.clientY); };
  const fingerEnde = () => { letzter = null; };
  canvas.parentElement.addEventListener("pointermove", beiMaus, { passive: true });
  canvas.parentElement.addEventListener("pointerleave", fingerEnde, { passive: true });
  canvas.parentElement.addEventListener("touchmove", beiFinger, { passive: true });
  canvas.parentElement.addEventListener("touchend", fingerEnde, { passive: true });

  const pDaten = new Float32Array(32);
  function punkteSetzen(dt) {
    for (let i = 0; i < 8; i++) {
      const p = punkte[i];
      if (p) {
        p.s *= Math.exp(-dt * EINSTELLUNGEN.erholung);
        const k = p.s * EINSTELLUNGEN.kaemmStaerke * 1.6;
        pDaten.set([p.x, p.y, p.vx * k, p.vy * k], i * 4);
      } else pDaten.set([-9, -9, 0, 0], i * 4);
    }
    while (punkte.length && punkte[punkte.length - 1].s < 0.01) punkte.pop();
    gl.uniform4fv(uP, pDaten);
  }

  // --- Ablauf -------------------------------------------------------
  let zeit = 12 + Math.random() * 40;   // Startpunkt der Bewegung
  let vorher = 0, laeuft = false, sichtbar = true, raf = 0;
  const messung = [];

  function bild(jetzt) {
    raf = 0;
    if (!laeuft) return;
    const dt = vorher ? Math.min(0.05, (jetzt - vorher) / 1000) : 0.016;
    vorher = jetzt;
    zeit += dt * EINSTELLUNGEN.tempo;
    groesse();
    punkteSetzen(dt);
    gl.uniform1f(uTime, zeit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Ruckelt es? Dann Auflösung senken (höchstens zweimal)
    messung.push(dt);
    if (messung.length === 45) {
      const mittel = messung.reduce((a, b) => a + b, 0) / messung.length;
      messung.length = 0;
      if (mittel > 0.026 && aufloesung > 0.5) aufloesung = Math.max(0.5, aufloesung * 0.75);
    }
    raf = requestAnimationFrame(bild);
  }
  function wecken() { if (laeuft && !raf) raf = requestAnimationFrame(bild); }
  function weiter() {
    const soll = sichtbar && !document.hidden;
    if (soll && !laeuft) { laeuft = true; vorher = 0; wecken(); }
    if (!soll && laeuft) { laeuft = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }

  // Pausieren außerhalb des Bildschirms und im Hintergrund-Tab
  new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; weiter(); }).observe(canvas);
  document.addEventListener("visibilitychange", weiter);

  groesse();
  gl.uniform4fv(uP, pDaten.fill(0).map((_, i) => (i % 4 < 2 ? -9 : 0)));
  gl.uniform1f(uTime, zeit);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  weiter();

  return {
    // Für das Standbild: ein einzelnes Bild zu einer bestimmten Zeit zeichnen
    einzelbild(t) { laeuft = false; zeit = t; groesse(); punkteSetzen(0); gl.uniform1f(uTime, t); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}
