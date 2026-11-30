import React, { useEffect, useRef } from 'react';

/**
 * AnimatedVideoFrame Component
 * Creates a subtle animated canvas in the background with moving transit routes.
 */
export const AnimatedVideoFrame = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Route checkpoints for animated buses
    const stops = [
      { name: 'Katraj Stand', x: 0.15, y: 0.75 },
      { name: 'Bharti Vidyapeeth', x: 0.32, y: 0.62 },
      { name: 'Padmavati', x: 0.48, y: 0.48 },
      { name: 'Swargate Chowk', x: 0.65, y: 0.35 },
      { name: 'Pune Station', x: 0.85, y: 0.22 }
    ];

    // Vehicles moving along the route
    const buses = [
      { id: 'BUS-01', t: 0.2, speed: 0.00045, color: '#4f46e5', label: 'BUS-01' },
      { id: 'BUS-02', t: 0.65, speed: 0.00038, color: '#059669', label: 'BUS-02' },
      { id: 'BUS-03', t: 0.9, speed: 0.00032, color: '#d97706', label: 'BUS-03' }
    ];

    // Floating telemetry particles
    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      alpha: Math.random() * 0.4 + 0.1
    }));

    let pulseTime = 0;

    // Catmull-Rom or Bezier interpolation for the route
    const getRoutePoint = (t) => {
      const p0 = { x: stops[0].x * width, y: stops[0].y * height };
      const p1 = { x: stops[1].x * width, y: stops[1].y * height };
      const p2 = { x: stops[2].x * width, y: stops[2].y * height };
      const p3 = { x: stops[3].x * width, y: stops[3].y * height };
      const p4 = { x: stops[4].x * width, y: stops[4].y * height };

      // Multi-segment quadratic curve
      if (t < 0.25) {
        const u = t / 0.25;
        return {
          x: (1 - u) * p0.x + u * p1.x,
          y: (1 - u) * p0.y + u * p1.y
        };
      } else if (t < 0.5) {
        const u = (t - 0.25) / 0.25;
        return {
          x: (1 - u) * p1.x + u * p2.x,
          y: (1 - u) * p1.y + u * p2.y
        };
      } else if (t < 0.75) {
        const u = (t - 0.5) / 0.25;
        return {
          x: (1 - u) * p2.x + u * p3.x,
          y: (1 - u) * p2.y + u * p3.y
        };
      } else {
        const u = (t - 0.75) / 0.25;
        return {
          x: (1 - u) * p3.x + u * p4.x,
          y: (1 - u) * p3.y + u * p4.y
        };
      }
    };

    const render = () => {
      pulseTime += 0.025;

      // Clear with rich luminous light gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#f8fafc');
      bgGrad.addColorStop(0.5, '#f1f5f9');
      bgGrad.addColorStop(1, '#eef2f6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 1. Ambient soft color orbs (Rich light aura)
      const orb1 = ctx.createRadialGradient(width * 0.2, height * 0.25, 0, width * 0.2, height * 0.25, 450);
      orb1.addColorStop(0, 'rgba(99, 102, 241, 0.08)');
      orb1.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, width, height);

      const orb2 = ctx.createRadialGradient(width * 0.8, height * 0.7, 0, width * 0.8, height * 0.7, 500);
      orb2.addColorStop(0, 'rgba(6, 182, 212, 0.07)');
      orb2.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, width, height);

      const orb3 = ctx.createRadialGradient(width * 0.5, height * 0.9, 0, width * 0.5, height * 0.9, 380);
      orb3.addColorStop(0, 'rgba(16, 185, 129, 0.06)');
      orb3.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = orb3;
      ctx.fillRect(0, 0, width, height);

      // 2. Perspective grid lines (Dev 21 HUD style)
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3. Render animated particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha * 0.6})`;
        ctx.fill();
      });

      // 4. Draw Glowing Transit Highway Path
      ctx.save();
      ctx.shadowColor = 'rgba(99, 102, 241, 0.25)';
      ctx.shadowBlur = 12;

      // Highway shadow bed
      ctx.beginPath();
      stops.forEach((s, i) => {
        const sx = s.x * width;
        const sy = s.y * height;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Highway active neon center line
      ctx.beginPath();
      stops.forEach((s, i) => {
        const sx = s.x * width;
        const sy = s.y * height;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -pulseTime * 20;
      ctx.stroke();
      ctx.restore();

      // 5. Draw Stop Nodes with Ripple Glow
      stops.forEach((s, idx) => {
        const sx = s.x * width;
        const sy = s.y * height;

        // Outer ripple ring
        const rippleR = 12 + Math.sin(pulseTime * 2 + idx) * 4;
        ctx.beginPath();
        ctx.arc(sx, sy, rippleR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Inner solid node
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? '#10b981' : idx === stops.length - 1 ? '#ef4444' : '#ffffff';
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();

        // Station label text
        ctx.font = '600 10px Plus Jakarta Sans, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText(s.name, sx, sy + 20);
      });

      // 6. Draw Animated Moving Buses
      buses.forEach((b) => {
        b.t = (b.t + b.speed) % 1;
        const pos = getRoutePoint(b.t);

        // Vehicle glow
        ctx.save();
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 15;

        // Vehicle chassis
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 9, 0, Math.PI * 2);
        ctx.fill();

        // White vehicle roof
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Vehicle badge pill
        ctx.font = '700 9px Plus Jakarta Sans, sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, pos.x, pos.y - 14);

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* 60FPS High-Performance Procedural Animation Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

    </>
  );
};
