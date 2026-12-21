(() => {
  "use strict";

  // ---------- Setup ----------
  const LOGICAL_W = 800;
  const LOGICAL_H = 600;
  const BG = "#ffffff";

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");

  // Sharp lines on high-DPI screens: bigger internal bitmap, same logical coordinates
  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_W * dpr;
  canvas.height = LOGICAL_H * dpr;
  ctx.scale(dpr, dpr);

  const strokes = [];       // finished strokes
  let currentStroke = null; // stroke being drawn right now

  // Current tool settings
  let tool = "pen";
  let color = "#000000";
  let width = 6;

  // ---------- Screen -> logical coordinates ----------
  function getPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return [
      (e.clientX - rect.left) * (LOGICAL_W / rect.width),
      (e.clientY - rect.top) * (LOGICAL_H / rect.height),
    ];
  }

  // ---------- Drawing functions ----------
  function applyStyle(stroke) {
    ctx.strokeStyle = stroke.tool === "eraser" ? BG : stroke.color;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  // A single click: draw a filled circle
  function drawDot(stroke) {
    applyStyle(stroke);
    const [x, y] = stroke.points[0];
    ctx.beginPath();
    ctx.arc(x, y, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // One small piece of a stroke, used live while drawing
  function drawSegment(stroke, from, to) {
    applyStyle(stroke);
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
    ctx.stroke();
  }

  // A whole stroke, smoothed with quadratic curves through midpoints
  function drawStroke(stroke) {
    const pts = stroke.points;
    if (pts.length === 0) return;
    if (pts.length === 1) return drawDot(stroke);

    applyStyle(stroke);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i][0] + pts[i + 1][0]) / 2;
      const midY = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  }

  // Clear the canvas and replay every stroke
  function redraw() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    strokes.forEach(drawStroke);
  }

  // ---------- Pointer events ----------
  function endStroke() {
    if (!currentStroke) return;
    strokes.push(currentStroke);
    currentStroke = null;
    redraw(); // replace the live straight segments with the smoothed version
  }

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = getPoint(e);
    currentStroke = { tool, color, width, points: [p] };
    drawDot(currentStroke);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!currentStroke) return;
    const p = getPoint(e);
    const last = currentStroke.points[currentStroke.points.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.5) return; // skip tiny moves
    currentStroke.points.push(p);
    drawSegment(currentStroke, last, p);
  });

  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);

  // ---------- Toolbar ----------
  const penBtn = document.getElementById("penBtn");
  const eraserBtn = document.getElementById("eraserBtn");

  function setTool(t) {
    tool = t;
    penBtn.classList.toggle("active", t === "pen");
    eraserBtn.classList.toggle("active", t === "eraser");
  }

  penBtn.addEventListener("click", () => setTool("pen"));
  eraserBtn.addEventListener("click", () => setTool("eraser"));

  document.getElementById("colorInput").addEventListener("input", (e) => {
    color = e.target.value;
    setTool("pen");
  });

  document.getElementById("sizeInput").addEventListener("input", (e) => {
    width = Number(e.target.value);
  });

  document.getElementById("undoBtn").addEventListener("click", () => {
    strokes.pop();
    redraw();
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    strokes.length = 0;
    redraw();
  });

  // Initial white background
  redraw();
})();
