"use client";

import * as React from "react";

type ShapeType = "cube" | "pyramid";

type Shape = {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  z: number; // 0..1 for depth
  size: number;
  vx: number;
  vy: number;
  phase: number;
  rot: number;
  rotV: number;
  bokeh: boolean;
};

function rnd(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function colorFor(theme: "dark" | "light") {
  return theme === "dark"
    ? {
        line: "rgba(31, 255, 224, 0.22)",
        glow: "rgba(255, 46, 147, 0.10)",
        fill: "rgba(255, 255, 255, 0.02)",
      }
    : {
        line: "rgba(11, 18, 34, 0.12)",
        glow: "rgba(31, 255, 224, 0.08)",
        fill: "rgba(255, 255, 255, 0.55)",
      };
}

function project(x: number, y: number, z: number, w: number, h: number) {
  const depth = 0.55 + z * 0.65;
  return {
    x: x + (w * 0.5 - x) * (1 - depth),
    y: y + (h * 0.5 - y) * (1 - depth),
    s: depth,
  };
}

export function GeoParticles({
  density = 16,
  className,
}: {
  density?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);
  const raf = React.useRef<number | null>(null);
  const shapesRef = React.useRef<Shape[]>([]);
  const mouseRef = React.useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const root = document.documentElement;
    const getTheme = () => (root.classList.contains("light") ? "light" : "dark") as "light" | "dark";

    const resize = () => {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (shapesRef.current.length === 0) {
        shapesRef.current = Array.from({ length: density }).map((_, i) => {
          const z = Math.random();
          return {
            id: `s-${i}-${Math.round(Math.random() * 1e9)}`,
            type: pick<ShapeType>(["cube", "pyramid"]),
            x: rnd(0, w),
            y: rnd(0, h),
            z,
            // A few larger, softer elements for depth-of-field.
            bokeh: Math.random() < 0.22,
            size: rnd(34, 96) * (0.75 + z * 0.95),
            // Slow drift — "deep water / outer space" feeling.
            vx: rnd(-0.02, 0.02),
            vy: rnd(-0.015, 0.015),
            phase: rnd(0, Math.PI * 2),
            rot: rnd(0, Math.PI * 2),
            rotV: rnd(-0.0012, 0.0012),
          };
        });
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onLeave = () => {
      mouseRef.current.tx = 0;
      mouseRef.current.ty = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });

    let last = performance.now();
    const draw = (t: number) => {
      const dt = Math.min(40, t - last);
      last = t;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;

      ctx.clearRect(0, 0, w, h);

      const theme = getTheme();
      const pal = colorFor(theme);

      // Soft glow wash
      const grd = ctx.createRadialGradient(w * 0.7, h * 0.25, 40, w * 0.7, h * 0.25, Math.max(w, h));
      grd.addColorStop(0, pal.glow);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);

      const shapes = shapesRef.current;
      for (const s of shapes) {
        // breathing float
        const breathe = Math.sin(t * 0.001 + s.phase) * 0.7;
        s.x += s.vx * dt + breathe * 0.012;
        s.y += s.vy * dt + Math.cos(t * 0.001 + s.phase) * 0.009;
        s.rot += s.rotV * dt;

        // wrap
        if (s.x < -120) s.x = w + 120;
        if (s.x > w + 120) s.x = -120;
        if (s.y < -120) s.y = h + 120;
        if (s.y > h + 120) s.y = -120;

        const par = 14 * (0.35 + s.z);
        const px = s.x + m.x * par;
        const py = s.y + m.y * par;

        const p = project(px, py, s.z, w, h);
        const size = s.size * p.s;

        // Atmospheric opacity: barely visible.
        const alpha = clamp(0.05 + s.z * 0.10, 0.05, 0.15);
        ctx.strokeStyle = pal.line.replace(/0\.\d+\)/, `${alpha})`);
        ctx.fillStyle = pal.fill;
        ctx.lineWidth = 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(s.rot);

        if (s.bokeh) {
          // Soft bokeh blob for depth-of-field (subtle).
          ctx.globalAlpha = alpha * 0.75;
          ctx.fillStyle = theme === "dark" ? "rgba(31,255,224,0.08)" : "rgba(11,18,34,0.06)";
          ctx.shadowBlur = 24 + s.z * 22;
          ctx.shadowColor = theme === "dark" ? "rgba(31,255,224,0.12)" : "rgba(11,18,34,0.10)";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }

        if (s.type === "cube") {
          // isometric-ish cube: front square + offset square + connecting edges
          const o = size * 0.32;
          const a = size * 0.5;
          const pts1 = [
            { x: -a, y: -a },
            { x: a, y: -a },
            { x: a, y: a },
            { x: -a, y: a },
          ];
          const pts2 = pts1.map((p2) => ({ x: p2.x + o, y: p2.y - o }));

          ctx.beginPath();
          ctx.moveTo(pts1[0].x, pts1[0].y);
          for (let i = 1; i < pts1.length; i++) ctx.lineTo(pts1[i].x, pts1[i].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(pts2[0].x, pts2[0].y);
          for (let i = 1; i < pts2.length; i++) ctx.lineTo(pts2[i].x, pts2[i].y);
          ctx.closePath();
          ctx.stroke();

          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(pts1[i].x, pts1[i].y);
            ctx.lineTo(pts2[i].x, pts2[i].y);
            ctx.stroke();
          }
        } else {
          // pyramid: base triangle + apex
          const a = size * 0.55;
          const base = [
            { x: -a, y: a * 0.6 },
            { x: a, y: a * 0.6 },
            { x: 0, y: -a },
          ];
          const apex = { x: 0, y: -a * 1.25 };

          ctx.beginPath();
          ctx.moveTo(base[0].x, base[0].y);
          ctx.lineTo(base[1].x, base[1].y);
          ctx.lineTo(base[2].x, base[2].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (const b of base) {
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(apex.x, apex.y);
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      raf.current = requestAnimationFrame(draw);
    };

    raf.current = requestAnimationFrame(draw);

    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [density]);

  return <canvas ref={ref} className={className} />;
}

