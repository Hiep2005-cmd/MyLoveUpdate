/**
 * Fluid Flow Heart Engine for Lê Ngọc Ánh
 * Features:
 * - Click / Touch Screen generates a burst of Glowing Mini Hearts! (Bắn tim khi click/touch)
 * - Cursor & Touch Trail of Glowing Mini Hearts
 * - Glowing Central Text "Lê Ngọc Ánh" scaling & morphing seamlessly with the heart
 * - Fluid Flow Heart Stream (Dòng chảy ánh sáng hình trái tim)
 * - Moderate 3D Depth Zoom (Nhấp nhô tiến ra lùi vào vừa phải)
 * - Dynamic Moving Nebula Background & Starfield
 */

document.addEventListener('DOMContentLoaded', () => {
    // Load font for canvas text
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    const canvas = document.getElementById('galaxyCanvas');
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initStarfield();
        initFluidStreams();
    });

    const colors = [
        '#ff2a6d', '#ff7597', '#e024a5', 
        '#06b6d4', '#ff85a2', '#ffd166', '#ffffff'
    ];

    // Helper function to draw heart shapes
    function drawHeartShape(ctx, x, y, size) {
        ctx.beginPath();
        const topCurve = size * 0.3;
        ctx.moveTo(x, y + topCurve);
        ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurve);
        ctx.bezierCurveTo(x - size / 2, y + (size + topCurve) / 2, x, y + size, x, y + size);
        ctx.bezierCurveTo(x, y + size, x + size / 2, y + (size + topCurve) / 2, x + size / 2, y + topCurve);
        ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurve);
        ctx.closePath();
        ctx.fill();
    }

    // --- 1. Dynamic Moving Nebula Background ---
    let nebulaTime = 0;

    function drawDynamicNebula() {
        nebulaTime += 0.006;

        const n1X = width * 0.5 + Math.sin(nebulaTime * 0.7) * (width * 0.25);
        const n1Y = height * 0.5 + Math.cos(nebulaTime * 0.5) * (height * 0.25);

        const n2X = width * 0.5 + Math.cos(nebulaTime * 0.6) * (width * 0.3);
        const n2Y = height * 0.5 + Math.sin(nebulaTime * 0.8) * (height * 0.3);

        ctx.fillStyle = '#03010a';
        ctx.fillRect(0, 0, width, height);

        // Nebula Cloud 1
        const grad1 = ctx.createRadialGradient(n1X, n1Y, 10, n1X, n1Y, Math.max(width, height) * 0.6);
        grad1.addColorStop(0, 'rgba(255, 42, 109, 0.22)');
        grad1.addColorStop(0.5, 'rgba(224, 36, 165, 0.1)');
        grad1.addColorStop(1, 'rgba(3, 1, 10, 0)');
        ctx.fillStyle = grad1;
        ctx.fillRect(0, 0, width, height);

        // Nebula Cloud 2
        const grad2 = ctx.createRadialGradient(n2X, n2Y, 10, n2X, n2Y, Math.max(width, height) * 0.5);
        grad2.addColorStop(0, 'rgba(6, 182, 212, 0.18)');
        grad2.addColorStop(0.6, 'rgba(126, 34, 206, 0.08)');
        grad2.addColorStop(1, 'rgba(3, 1, 10, 0)');
        ctx.fillStyle = grad2;
        ctx.fillRect(0, 0, width, height);
    }

    // --- 2. Starfield & Shooting Stars ---
    const stars = [];
    const shootingStars = [];

    function initStarfield() {
        stars.length = 0;
        const count = Math.floor((width * height) / 2600);
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 2 + 0.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: Math.random() * 0.8 + 0.2,
                twinkleSpeed: Math.random() * 0.03 + 0.005
            });
        }
    }

    class ShootingStar {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * width * 1.5 - width * 0.25;
            this.y = -50;
            this.len = Math.random() * 120 + 80;
            this.speed = Math.random() * 12 + 8;
            this.size = Math.random() * 2 + 1;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.2;
            this.active = true;
        }
        update() {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            if (this.x > width + 100 || this.y > height + 100) this.active = false;
        }
        draw() {
            if (!this.active) return;
            ctx.save();
            ctx.lineWidth = this.size;
            const tailX = this.x - Math.cos(this.angle) * this.len;
            const tailY = this.y - Math.sin(this.angle) * this.len;
            const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
            grad.addColorStop(0, this.color);
            grad.addColorStop(1, 'transparent');
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
            ctx.restore();
        }
    }

    // --- 3. Heart Parametric Math ---
    function getHeartPoint(t, scale = 16) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        return { x: x * scale, y: y * scale };
    }

    // --- 4. Fluid Flow Heart Stream Engine ---
    const fluidParticles = [];
    const streamCount = width > 768 ? 600 : 360;

    class FluidStreamParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.t = Math.random() * Math.PI * 2;
            this.flowSpeed = Math.random() * 0.02 + 0.008;
            this.laneOffset = (Math.random() - 0.5) * 22;
            this.layer = Math.random() < 0.2 ? 'inner' : 'contour';
            
            this.baseSize = Math.random() * 2.5 + 1.2;
            this.size = this.baseSize;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.alpha = Math.random() * 0.8 + 0.2;
            this.trailHistory = [];
            this.maxTrail = Math.floor(Math.random() * 5 + 3);
        }

        update(combinedScale) {
            this.t += this.flowSpeed;
            if (this.t > Math.PI * 2) this.t -= Math.PI * 2;

            const baseScale = Math.min(width, height) / 44;
            const pt = getHeartPoint(this.t, baseScale);

            const dt = 0.01;
            const ptNext = getHeartPoint(this.t + dt, baseScale);
            const dx = ptNext.x - pt.x;
            const dy = ptNext.y - pt.y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            
            const nx = -dy / len;
            const ny = dx / len;

            this.size = this.baseSize * combinedScale;

            let targetX, targetY;
            if (this.layer === 'inner') {
                const shrink = Math.sin(this.t * 3) * 0.35 + 0.5;
                targetX = width / 2 + (pt.x * shrink + nx * this.laneOffset) * combinedScale;
                targetY = height / 2 + (pt.y * shrink + ny * this.laneOffset) * combinedScale;
            } else {
                targetX = width / 2 + (pt.x + nx * this.laneOffset) * combinedScale;
                targetY = height / 2 + (pt.y + ny * this.laneOffset) * combinedScale;
            }

            this.trailHistory.push({ x: targetX, y: targetY });
            if (this.trailHistory.length > this.maxTrail) {
                this.trailHistory.shift();
            }

            this.x = targetX;
            this.y = targetY;
        }

        draw() {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            if (this.trailHistory.length > 1) {
                ctx.beginPath();
                ctx.moveTo(this.trailHistory[0].x, this.trailHistory[0].y);
                for (let i = 1; i < this.trailHistory.length; i++) {
                    ctx.lineTo(this.trailHistory[i].x, this.trailHistory[i].y);
                }
                ctx.strokeStyle = this.color;
                ctx.lineWidth = this.size;
                ctx.globalAlpha = this.alpha * 0.5;
                ctx.stroke();
            }

            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();

            if (this.size > 2.2) {
                ctx.shadowBlur = 12;
                ctx.shadowColor = this.color;
                ctx.fill();
            }
            ctx.restore();
        }
    }

    function initFluidStreams() {
        fluidParticles.length = 0;
        for (let i = 0; i < streamCount; i++) {
            fluidParticles.push(new FluidStreamParticle());
        }
    }

    // --- 5. Central Glowing Text "Lê Ngọc Ánh" ---
    function drawCenterHeartText(combinedScale, depthZoomScale) {
        ctx.save();
        const centerFontSize = Math.max(28, Math.min(width, height) / 16) * combinedScale;
        ctx.font = `700 ${centerFontSize}px 'Great Vibes', cursive, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const centerGrad = ctx.createLinearGradient(width / 2 - 120, 0, width / 2 + 120, 0);
        centerGrad.addColorStop(0, '#ffffff');
        centerGrad.addColorStop(0.4, '#ff85a2');
        centerGrad.addColorStop(0.8, '#e024a5');
        centerGrad.addColorStop(1, '#06b6d4');

        ctx.fillStyle = centerGrad;
        ctx.shadowBlur = 24 * combinedScale;
        ctx.shadowColor = '#ff2a6d';
        ctx.globalAlpha = 0.88 + (depthZoomScale - 0.9) * 0.5;

        ctx.fillText("Lê Ngọc Ánh", width / 2, height / 2);
        ctx.restore();
    }

    // --- 6. Interactive Click / Touch Heart Burst Particles (Ra hình trái tim) ---
    const burstParticles = [];
    const trail = [];

    class HeartSplashParticle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 2.5;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 6 + 3.5; // Heart size
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.alpha = 1;
            this.decay = Math.random() * 0.02 + 0.015;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 0.1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.96; // Space fluid resistance
            this.vy *= 0.96;
            this.rotation += this.rotSpeed;
            this.alpha -= this.decay;
        }

        draw() {
            if (this.alpha <= 0) return;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            // Render Glowing Mini Heart Shape
            drawHeartShape(ctx, 0, 0, this.size * 2);

            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.restore();
        }
    }

    function createHeartBurst(x, y) {
        for (let i = 0; i < 35; i++) {
            burstParticles.push(new HeartSplashParticle(x, y));
        }
    }

    // Mouse & Touch Interaction
    window.addEventListener('mousemove', (e) => {
        if (Math.random() < 0.6) {
            trail.push({
                x: e.clientX + (Math.random() - 0.5) * 10,
                y: e.clientY + (Math.random() - 0.5) * 10,
                size: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1
            });
        }
    });

    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            const tx = e.touches[0].clientX;
            const ty = e.touches[0].clientY;
            trail.push({
                x: tx + (Math.random() - 0.5) * 10,
                y: ty + (Math.random() - 0.5) * 10,
                size: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1
            });
        }
    });

    window.addEventListener('click', (e) => {
        createHeartBurst(e.clientX, e.clientY);
    });

    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            createHeartBurst(e.touches[0].clientX, e.touches[0].clientY);
        }
    });

    // --- 7. Main Render Loop ---
    initStarfield();
    initFluidStreams();

    let pulseTime = 0;
    let depthTime = 0;

    function render() {
        drawDynamicNebula();

        // Starfield
        stars.forEach(s => {
            s.alpha += Math.sin(Date.now() * s.twinkleSpeed) * 0.01;
            if (s.alpha > 0.9) s.alpha = 0.9;
            if (s.alpha < 0.2) s.alpha = 0.2;

            ctx.save();
            ctx.globalAlpha = s.alpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Shooting Stars
        if (Math.random() < 0.015 && shootingStars.length < 3) {
            shootingStars.push(new ShootingStar());
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const ss = shootingStars[i];
            ss.update();
            ss.draw();
            if (!ss.active) shootingStars.splice(i, 1);
        }

        // Heartbeat Scale Rhythm
        pulseTime += 0.035;
        const pulseScale = 1 + Math.sin(pulseTime) * 0.035 + Math.sin(pulseTime * 2) * 0.015;

        // Moderate 3D Depth Zoom
        depthTime += 0.012;
        const depthZoomScale = 1 + Math.sin(depthTime) * 0.10;

        const combinedScale = pulseScale * depthZoomScale;

        // Render Fluid Heart Streams
        fluidParticles.forEach(fp => {
            fp.update(combinedScale);
            fp.draw();
        });

        // Render Glowing Central Text "Lê Ngọc Ánh"
        drawCenterHeartText(combinedScale, depthZoomScale);

        // Render Click / Touch Mini Heart Splashes
        for (let i = burstParticles.length - 1; i >= 0; i--) {
            const bp = burstParticles[i];
            bp.update();
            bp.draw();
            if (bp.alpha <= 0) burstParticles.splice(i, 1);
        }

        // Render Cursor / Touch Mini Heart Trail
        for (let i = trail.length - 1; i >= 0; i--) {
            const t = trail[i];
            t.alpha -= 0.03;
            if (t.alpha <= 0) {
                trail.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = t.alpha;
            ctx.fillStyle = t.color;
            ctx.translate(t.x, t.y);
            drawHeartShape(ctx, 0, 0, t.size * 1.8);
            ctx.restore();
        }

        requestAnimationFrame(render);
    }
    render();
});
