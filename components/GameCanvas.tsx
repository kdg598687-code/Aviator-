
import React, { useRef, useEffect } from 'react';
import { GameState } from '../types';

interface GameCanvasProps {
  gameState: GameState;
  multiplier: number;
  countdown: number;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, multiplier, countdown }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const width = canvas.width;
    const height = canvas.height;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // --- Draw Grid ---
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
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

      if (gameState === 'STARTING') {
        // Draw Countdown Visual
        ctx.save();
        ctx.translate(width / 2, height / 2);
        
        // Background Circle for countdown
        ctx.beginPath();
        ctx.arc(0, 0, 80, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NEXT ROUND IN', 0, -50);
        
        ctx.font = 'black 64px Inter';
        ctx.fillStyle = '#ef4444';
        ctx.fillText(Math.ceil(countdown).toString(), 0, 0);
        
        // Progress ring
        const progress = 1 - (countdown / 5);
        ctx.beginPath();
        ctx.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 6;
        ctx.stroke();
        
        ctx.restore();
      }

      if (gameState === 'FLYING' || gameState === 'CRASHED') {
        // --- Airplane Logic ---
        const padding = 80;
        const startX = padding;
        const startY = height - padding;
        
        // Map multiplier to progress (logarithmic scale)
        // Adjust these factors to control how fast it hits the edge
        const progress = Math.min(1, Math.log10(multiplier) / 1.6);
        const endX = startX + (width - padding * 2) * progress;
        const endY = startY - (height - padding * 2) * progress;

        // Draw Multiplier Path (Line)
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        // Quadratic curve for "Aviator" feel
        const cpX = startX + (endX - startX) * 0.75;
        const cpY = startY;
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw Glowing Fill under curve
        const fillPath = new Path2D();
        fillPath.moveTo(startX, startY);
        fillPath.quadraticCurveTo(cpX, cpY, endX, endY);
        fillPath.lineTo(endX, startY);
        fillPath.closePath();
        
        const gradient = ctx.createLinearGradient(startX, endY, startX, startY);
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.25)');
        gradient.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = gradient;
        ctx.fill(fillPath);

        // --- Airplane Rendering ---
        if (gameState === 'FLYING') {
          ctx.save();
          ctx.translate(endX, endY);
          // Angle of flight
          ctx.rotate(-Math.PI / 12);
          
          // Realistic Aviator Plane Body
          ctx.fillStyle = '#ef4444';
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'rgba(239, 68, 68, 0.5)';
          
          // Main hull
          ctx.beginPath();
          ctx.roundRect(-45, -8, 50, 16, 8);
          ctx.fill();
          
          // Cockpit
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-10, -2, 6, 0, Math.PI, true);
          ctx.fill();
          
          // Tail fin
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(-45, 0);
          ctx.lineTo(-60, -15);
          ctx.lineTo(-45, -15);
          ctx.closePath();
          ctx.fill();
          
          // Propeller Hub
          ctx.fillStyle = '#333';
          ctx.beginPath();
          ctx.arc(8, 0, 4, 0, Math.PI * 2);
          ctx.fill();

          // Exhaust Particles (Flame)
          const particleCount = 4;
          for (let i = 0; i < particleCount; i++) {
            const size = 5 + Math.random() * 15;
            const xOffset = -50 - Math.random() * 20;
            const yOffset = -5 + Math.random() * 10;
            const fireGradient = ctx.createRadialGradient(xOffset, yOffset, 0, xOffset, yOffset, size);
            fireGradient.addColorStop(0, 'rgba(249, 115, 22, 0.8)'); // Orange
            fireGradient.addColorStop(1, 'transparent');
            ctx.fillStyle = fireGradient;
            ctx.beginPath();
            ctx.arc(xOffset, yOffset, size, 0, Math.PI * 2);
            ctx.fill();
          }
          
          ctx.restore();
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animationId);
  }, [gameState, multiplier, countdown]);

  return (
    <canvas 
      ref={canvasRef} 
      width={1200} 
      height={600} 
      className="w-full h-full object-cover"
    />
  );
};

export default GameCanvas;
