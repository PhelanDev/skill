/**
 * AntigravityAnimation - Google-style weightless, floating geometric particle animation.
 * Reusable Class for Vanilla JS, React, Vue, Next.js.
 * Supports GPU sprite caching, baked shadows, mouse repulsion, and pattern formations.
 */
class AntigravityAnimation {
    constructor(canvas, options = {}) {
        this.canvas = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
        if (!this.canvas) throw new Error("Canvas element not found");
        
        this.ctx = this.canvas.getContext('2d', {
            alpha: true,
            desynchronized: true,
            willReadFrequently: false
        });

        this.options = Object.assign({
            particleCount: 45,
            speedFactor: 0.8,
            bgColor: '#ffffff',
            colors: ['#EA4335', '#FBBC05', '#34A853', '#4285F4', '#E8F0FE', '#DADCE0'],
            shape: 'mixed', // 'circle', 'square', 'triangle', 'mixed'
            gravity: -0.05,  // negative = float upwards (antigravity)
            usePattern: false,
            interactionRadius: 150,
            friction: 0.96,
            autoResize: true
        }, options);

        this.spriteCache = {};
        this.particles = [];
        this.mouseX = -9999;
        this.mouseY = -9999;
        this.animId = null;

        this.init();
    }

    init() {
        this.resize();
        if (this.options.autoResize) {
            window.addEventListener('resize', () => this.resize());
        }

        // Mouse & Touch interaction
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouseX = -9999;
            this.mouseY = -9999;
        });

        this.canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                const rect = this.canvas.getBoundingClientRect();
                this.mouseX = e.touches[0].clientX - rect.left;
                this.mouseY = e.touches[0].clientY - rect.top;
            }
        }, { passive: true });

        this.canvas.addEventListener('touchend', () => {
            this.mouseX = -9999;
            this.mouseY = -9999;
        });

        // Initialize particles
        this.particles = [];
        for (let i = 0; i < this.options.particleCount; i++) {
            this.particles.push(this.createParticle(i));
        }

        this.start();
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        this.width = this.canvas.parentElement ? this.canvas.parentElement.clientWidth : window.innerWidth;
        this.height = this.canvas.parentElement ? this.canvas.parentElement.clientHeight : window.innerHeight;

        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
        this.ctx.scale(dpr, dpr);
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }

    getSprite(color, shapeType) {
        const key = `${color}-${shapeType}`;
        if (this.spriteCache[key]) return this.spriteCache[key];

        const size = 64;
        const center = size / 2;
        const drawSize = 30;

        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const cx = c.getContext('2d');

        cx.shadowColor = "rgba(0,0,0,0.08)";
        cx.shadowBlur = 15;
        cx.shadowOffsetX = 5;
        cx.shadowOffsetY = 5;
        cx.fillStyle = color;
        cx.translate(center, center);

        cx.beginPath();
        if (shapeType === 0) { // Circle
            cx.arc(0, 0, drawSize / 2, 0, Math.PI * 2);
        } else if (shapeType === 1) { // Square
            cx.rect(-drawSize / 2, -drawSize / 2, drawSize, drawSize);
        } else if (shapeType === 2) { // Triangle
            cx.moveTo(0, -drawSize / 2);
            cx.lineTo(drawSize / 2, drawSize / 2);
            cx.lineTo(-drawSize / 2, drawSize / 2);
            cx.closePath();
        }
        cx.fill();

        this.spriteCache[key] = c;
        return c;
    }

    createParticle(index) {
        const p = {
            index: index,
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            visualSize: Math.random() * 15 + 5,
            vx: (Math.random() - 0.5) * 2 * this.options.speedFactor,
            vy: (Math.random() - 0.5) * 2 * this.options.speedFactor,
            color: this.options.colors[Math.floor(Math.random() * this.options.colors.length)],
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.05,
            depth: Math.random() * 1 + 0.5
        };

        if (this.options.shape === 'circle') p.type = 0;
        else if (this.options.shape === 'square') p.type = 1;
        else if (this.options.shape === 'triangle') p.type = 2;
        else p.type = Math.floor(Math.random() * 3);

        p.sprite = this.getSprite(p.color, p.type);
        return p;
    }

    getPatternTarget(p) {
        const cx = this.width / 2;
        const cy = this.height / 2;
        const r = Math.min(this.width, this.height) * 0.35;
        const t = p.index / this.options.particleCount;
        let tx = cx, ty = cy;
        let patternType = this.options.shape === 'mixed' ? 'circle' : this.options.shape;

        if (patternType === 'circle') {
            const angle = t * Math.PI * 2 - Math.PI / 2;
            tx = cx + Math.cos(angle) * r;
            ty = cy + Math.sin(angle) * r;
        } else if (patternType === 'square') {
            const side = Math.floor(t * 4);
            const subT = (t * 4) % 1;
            switch(side) {
                case 0: tx = cx - r + (2 * r * subT); ty = cy - r; break;
                case 1: tx = cx + r; ty = cy - r + (2 * r * subT); break;
                case 2: tx = cx + r - (2 * r * subT); ty = cy + r; break;
                default: tx = cx - r; ty = cy + r - (2 * r * subT); break;
            }
        } else if (patternType === 'triangle') {
            const sides = 3;
            const sideIdx = Math.floor(t * sides);
            const subT = (t * sides) % 1;
            const angles = [-Math.PI/2, -Math.PI/2 + (Math.PI*2/3), -Math.PI/2 + (2*Math.PI*2/3)];
            const a1 = angles[sideIdx];
            const a2 = angles[(sideIdx + 1) % 3];
            const x1 = cx + Math.cos(a1) * r;
            const y1 = cy + Math.sin(a1) * r;
            const x2 = cx + Math.cos(a2) * r;
            const y2 = cy + Math.sin(a2) * r;
            tx = x1 + (x2 - x1) * subT;
            ty = y1 + (y2 - y1) * subT;
        }
        return { x: tx, y: ty };
    }

    update() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];

            if (this.options.usePattern) {
                const target = this.getPatternTarget(p);
                p.vx += (target.x - p.x) * 0.003 + (Math.random() - 0.5) * 0.05;
                p.vy += (target.y - p.y) * 0.003 + (Math.random() - 0.5) * 0.05;
            } else {
                p.vy += this.options.gravity * 0.05 * p.depth;
            }

            p.x += p.vx * p.depth;
            p.y += p.vy * p.depth;
            p.rotation += p.rotationSpeed;

            // Mouse repulsion
            const dx = p.x - this.mouseX;
            const dy = p.y - this.mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < this.options.interactionRadius) {
                const force = (this.options.interactionRadius - dist) / this.options.interactionRadius;
                const angle = Math.atan2(dy, dx);
                const push = force * 4;
                p.vx += Math.cos(angle) * push;
                p.vy += Math.sin(angle) * push;
            }

            p.vx *= this.options.friction;
            p.vy *= this.options.friction;

            if (!this.options.usePattern) {
                if (p.x < -50) p.x = this.width + 50;
                if (p.x > this.width + 50) p.x = -50;
                if (this.options.gravity < 0) {
                    if (p.y < -60) { p.y = this.height + 50; p.x = Math.random() * this.width; }
                } else {
                    if (p.y > this.height + 60) { p.y = -50; p.x = Math.random() * this.width; }
                }
            }

            // Draw GPU texture
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            const scale = (p.visualSize / 30) * p.depth;
            this.ctx.scale(scale, scale);
            this.ctx.drawImage(p.sprite, -32, -32);
            this.ctx.restore();
        }

        this.animId = requestAnimationFrame(() => this.update());
    }

    start() {
        if (!this.animId) {
            this.update();
        }
    }

    stop() {
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
    }

    setOptions(newOptions) {
        Object.assign(this.options, newOptions);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AntigravityAnimation;
}
