(function () {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let mode = "nodes";
  let nodes = [];
  let ripples = [];
  const mouse = { x: -1000, y: -1000, active: false };

  function setCanvasSize() {
    width = window.innerWidth || document.documentElement.clientWidth || 1280;
    height = window.innerHeight || document.documentElement.clientHeight || 800;
    canvas.width = width;
    canvas.height = height;
  }

  function createNodes() {
    const total = 70;
    nodes = [];
    for (let i = 0; i < total; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        r: 2 + Math.random() * 2.5
      });
    }
  }

  function addRipple(x, y) {
    ripples.push({ x, y, r: 8, alpha: 0.9 });
  }

  setCanvasSize();
  createNodes();

  window.addEventListener("resize", function () {
    setCanvasSize();
    createNodes();
  });

  window.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });

  window.addEventListener("click", function (e) {
    if (e.target.closest("a, button")) return;
    addRipple(e.clientX, e.clientY);
  });

  const waveBtn = document.getElementById("btn-wave");
  if (waveBtn) {
    waveBtn.addEventListener("click", function () {
      addRipple(width * 0.5, height * 0.45);
    });
  }

  document.querySelectorAll(".mode-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      mode = btn.getAttribute("data-mode");
    });
  });

  function update() {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];

      if (mouse.active) {
        const dx = mouse.x - n.x;
        const dy = mouse.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 1) {
          n.vx += (dx / dist) * 0.05;
          n.vy += (dy / dist) * 0.05;
        }
      }

      for (let j = 0; j < ripples.length; j++) {
        const rp = ripples[j];
        const dx = n.x - rp.x;
        const dy = n.y - rp.y;
        const dist = Math.hypot(dx, dy);
        if (Math.abs(dist - rp.r) < 30 && dist > 1) {
          n.vx += (dx / dist) * 0.5;
          n.vy += (dy / dist) * 0.5;
        }
      }

      n.vx *= 0.985;
      n.vy *= 0.985;
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0) { n.x = 0; n.vx *= -1; }
      if (n.x > width) { n.x = width; n.vx *= -1; }
      if (n.y < 0) { n.y = 0; n.vy *= -1; }
      if (n.y > height) { n.y = height; n.vy *= -1; }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += 6;
      ripples[i].alpha *= 0.955;
      if (ripples[i].alpha < 0.02) {
        ripples.splice(i, 1);
      }
    }
  }

  function drawNodes() {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * 0.35;
          ctx.strokeStyle = "rgba(129, 140, 248, " + alpha.toFixed(2) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.fillStyle = i % 3 === 0 ? "rgba(34, 211, 238, 0.9)" : "rgba(192, 132, 252, 0.85)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGrid() {
    const step = 46;
    ctx.strokeStyle = "rgba(129, 140, 248, 0.18)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= width; x += step) {
      ctx.beginPath();
      for (let y = 0; y <= height; y += 24) {
        const dist = mouse.active ? Math.hypot(x - mouse.x, y - mouse.y) : 9999;
        const shift = dist < 170 ? Math.sin((1 - dist / 170) * Math.PI) * 12 : 0;
        if (y === 0) ctx.moveTo(x + shift, y);
        else ctx.lineTo(x + shift, y);
      }
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += step) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const dist = mouse.active ? Math.hypot(x - mouse.x, y - mouse.y) : 9999;
        const shift = dist < 170 ? Math.cos((1 - dist / 170) * Math.PI) * 12 : 0;
        if (x === 0) ctx.moveTo(x, y + shift);
        else ctx.lineTo(x, y + shift);
      }
      ctx.stroke();
    }
  }

  function drawWaves() {
    const t = Date.now() * 0.002;
    const lines = 7;
    for (let l = 0; l < lines; l++) {
      const baseY = (height / (lines + 1)) * (l + 1);
      ctx.strokeStyle = l % 2 === 0 ? "rgba(34, 211, 238, 0.32)" : "rgba(192, 132, 252, 0.32)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 20) {
        const dist = mouse.active ? Math.hypot(x - mouse.x, baseY - mouse.y) : 9999;
        const boost = dist < 180 ? (1 - dist / 180) * 26 : 0;
        const y = baseY + Math.sin(x * 0.008 + t + l) * (16 + boost);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawRipples() {
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      ctx.strokeStyle = "rgba(34, 211, 238, " + rp.alpha.toFixed(2) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    update();
    if (mode === "nodes") drawNodes();
    else if (mode === "grid") drawGrid();
    else if (mode === "waves") drawWaves();
    drawRipples();
    requestAnimationFrame(render);
  }

  render();
})();
