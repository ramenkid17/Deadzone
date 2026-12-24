export function drawMinimap(canvas, player, yaw, loot, extractionOpen, time) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  const scale = 1.05;
  const range = 48;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 9);
  ctx.clip();
  ctx.fillStyle = "#0b1412";
  ctx.fillRect(0, 0, w, h);

  // Subtle map grid and the main road.
  ctx.strokeStyle = "#304139";
  ctx.lineWidth = 1;
  for (let n = 0; n <= w; n += 18) {
    ctx.beginPath(); ctx.moveTo(n, 0); ctx.lineTo(n, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, n); ctx.lineTo(w, n); ctx.stroke();
  }
  const cx = w / 2, cy = h / 2;
  ctx.fillStyle = "#343d39";
  ctx.fillRect(cx - 7, 0, 14, h);
  ctx.strokeStyle = "#89968a";
  ctx.setLineDash([5, 7]);
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
  ctx.setLineDash([]);

  const project = (x, z) => ({
    x: cx + (x - player.x) * scale,
    y: cy + (z - player.z) * scale
  });

  // Nearby searchable caches.
  for (const item of loot) {
    if (item.used) continue;
    const p = project(item.g.position.x, item.g.position.z);
    if (p.x < 3 || p.x > w - 3 || p.y < 3 || p.y > h - 3) continue;
    ctx.fillStyle = item.type === "med" ? "#9acb8b" : item.type === "ammo" ? "#9bb9c8" : "#d5b477";
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill();
  }

  // Extraction marker becomes brighter when the objective is complete.
  const exit = project(0, -198);
  if (exit.x > 0 && exit.x < w && exit.y > 0 && exit.y < h) {
    ctx.fillStyle = extractionOpen ? "#b9e5a2" : "#617c65";
    ctx.beginPath(); ctx.arc(exit.x, exit.y, extractionOpen ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = extractionOpen ? "#b9e5a2" : "#617c65";
    ctx.stroke();
  }

  // Player marker and facing direction.
  ctx.translate(cx, cy);
  ctx.rotate(-yaw);
  ctx.fillStyle = "#edf4e9";
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(5.5, 6); ctx.lineTo(0, 3); ctx.lineTo(-5.5, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#c3d0c5";
  ctx.font = "9px Arial";
  ctx.fillText("LOCAL MAP", 8, 13);
  ctx.fillStyle = "#9eaea3";
  ctx.fillText("SUPPLIES", 8, h - 8);
  ctx.fillStyle = "#d5b477";
  ctx.fillRect(57, h - 14, 5, 5);
  ctx.fillStyle = "#9eaea3";
  ctx.fillText("EXIT", 69, h - 8);
  ctx.fillStyle = extractionOpen ? "#b9e5a2" : "#617c65";
  ctx.fillRect(90, h - 14, 5, 5);
}
