class PaintApp {
    constructor() {
        this.canvas = document.getElementById('paint-canvas');
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        this.currentTool = 'brush';
        this.currentColor = '#000000';
        this.brushSize = 3;
        this.isDrawing = false;
        this.undoStack = [];
        this.redoStack = [];
        this.descriptions = {
            brush: 'Brush: Drag to draw.', pencil: 'Pencil: Draw a fine line.',
            eraser: 'Eraser: Drag to erase.', fill: 'Fill: Click a region to color it.',
            picker: 'Pick color: Click the image.', line: 'Line: Drag between two points.',
            rectangle: 'Rectangle: Drag to draw a box.', ellipse: 'Ellipse: Drag to draw an oval.'
        };
        this.paintWhite();
        this.setupEventListeners();
        this.updateStatusBar();
        this.resizeObserver = new ResizeObserver(() => this.fitCanvas());
        this.resizeObserver.observe(this.canvas.parentElement);
        this.fitCanvas();
    }

    paintWhite() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    fitCanvas() {
        const area = this.canvas.parentElement;
        const scale = Math.max(0.01, Math.min(1, (area.clientWidth - 12) / this.canvas.width, (area.clientHeight - 12) / this.canvas.height));
        this.canvas.style.width = `${this.canvas.width * scale}px`;
        this.canvas.style.height = `${this.canvas.height * scale}px`;
    }

    setupEventListeners() {
        document.querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', () => this.selectTool(button.dataset.tool)));
        document.querySelectorAll('[data-color]').forEach(button => button.addEventListener('click', () => this.selectColor(button.dataset.color)));
        document.getElementById('custom-color').addEventListener('input', event => this.selectColor(event.target.value));
        document.getElementById('brush-size').addEventListener('input', event => {
            this.brushSize = Number(event.target.value);
            document.getElementById('size-value').textContent = `${this.brushSize} px`;
        });
        this.canvas.addEventListener('pointerdown', event => this.startDrawing(event));
        this.canvas.addEventListener('pointermove', event => this.draw(event));
        this.canvas.addEventListener('pointerup', event => this.stopDrawing(event));
        this.canvas.addEventListener('pointercancel', event => this.stopDrawing(event, true));
        this.canvas.addEventListener('lostpointercapture', event => this.stopDrawing(event));
        this.canvas.addEventListener('contextmenu', event => event.preventDefault());
        document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
            this.performAction(button.dataset.action);
            this.closeMenus();
        }));
        document.querySelectorAll('.menu').forEach(menu => menu.addEventListener('toggle', () => {
            if (menu.open) document.querySelectorAll('.menu').forEach(other => { if (other !== menu) other.open = false; });
        }));
        document.addEventListener('pointerdown', event => { if (!event.target.closest('.menu')) this.closeMenus(); });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                this.closeMenus();
                if (this.isDrawing) this.stopDrawing({ pointerId: this.pointerId }, true);
            }
            if (!(event.ctrlKey || event.metaKey) || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
            const key = event.key.toLowerCase();
            const action = { z: event.shiftKey ? 'redo' : 'undo', y: 'redo', s: 'save', n: 'new' }[key];
            if (action) { event.preventDefault(); this.performAction(action); }
        });
    }

    closeMenus() { document.querySelectorAll('.menu').forEach(menu => { menu.open = false; }); }

    performAction(action) {
        if (this.isDrawing) this.stopDrawing({ pointerId: this.pointerId });
        const actions = {
            new: () => this.clearCanvas(), clear: () => this.clearCanvas(),
            save: () => this.saveCanvas(), undo: () => this.undo(), redo: () => this.redo(),
            color: () => document.getElementById('custom-color').click(),
            help: () => document.getElementById('paint-help').showModal()
        };
        if (actions[action]) actions[action]();
        const sections = { toolbox: '.toolbar', palette: '.color-palette', status: '.status-bar' };
        if (sections[action]) {
            const section = document.querySelector(sections[action]);
            section.hidden = !section.hidden;
            const button = document.querySelector(`[data-action="${action}"]`);
            button.setAttribute('aria-pressed', String(!section.hidden));
            button.textContent = `${section.hidden ? '　' : '✓'} ${{ toolbox: 'Tool Box', palette: 'Color Box', status: 'Status Bar' }[action]}`;
        }
    }

    selectTool(tool) {
        this.currentTool = tool;
        document.querySelectorAll('[data-tool]').forEach(button => {
            const active = button.dataset.tool === tool;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        this.updateStatusBar();
    }

    selectColor(color) {
        this.currentColor = color.toLowerCase();
        document.getElementById('current-color').style.backgroundColor = color;
        document.getElementById('custom-color').value = this.currentColor;
        document.querySelectorAll('[data-color]').forEach(button => {
            const active = button.dataset.color === this.currentColor;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

    point(event) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: Math.max(0, Math.min(this.canvas.width - 1, (event.clientX - rect.left) * this.canvas.width / rect.width)),
            y: Math.max(0, Math.min(this.canvas.height - 1, (event.clientY - rect.top) * this.canvas.height / rect.height))
        };
    }

    snapshot() { return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height); }

    remember(image = this.snapshot()) {
        this.undoStack.push(image);
        if (this.undoStack.length > 12) this.undoStack.shift();
        this.redoStack.length = 0;
        this.updateStatusBar();
    }

    startDrawing(event) {
        if (this.isDrawing || (event.pointerType === 'mouse' && event.button !== 0)) return;
        event.preventDefault();
        const point = this.point(event);
        if (this.currentTool === 'picker') {
            const pixel = this.ctx.getImageData(Math.floor(point.x), Math.floor(point.y), 1, 1).data;
            this.selectColor(`#${[...pixel].slice(0, 3).map(value => value.toString(16).padStart(2, '0')).join('')}`);
            return;
        }
        this.beforeStroke = this.snapshot();
        if (this.currentTool === 'fill') {
            if (this.fill(point)) this.remember(this.beforeStroke);
            this.beforeStroke = null;
            return;
        }
        this.isDrawing = true;
        this.pointerId = event.pointerId;
        this.canvas.setPointerCapture(event.pointerId);
        this.startPoint = this.lastPoint = point;
        if (['brush', 'pencil', 'eraser'].includes(this.currentTool)) this.stroke(point, point);
    }

    draw(event) {
        const point = this.point(event);
        document.getElementById('coordinates').textContent = `${Math.round(point.x)}, ${Math.round(point.y)}`;
        if (!this.isDrawing || event.pointerId !== this.pointerId) return;
        if (['brush', 'pencil', 'eraser'].includes(this.currentTool)) this.stroke(this.lastPoint, point);
        else {
            this.ctx.putImageData(this.beforeStroke, 0, 0);
            this.shape(this.startPoint, point);
        }
        this.lastPoint = point;
    }

    stopDrawing(event, cancel = false) {
        if (!this.isDrawing || event.pointerId !== this.pointerId) return;
        if (!cancel && Number.isFinite(event.clientX)) this.draw(event);
        this.isDrawing = false;
        if (cancel) this.ctx.putImageData(this.beforeStroke, 0, 0);
        else this.remember(this.beforeStroke);
        this.beforeStroke = null;
        if (this.canvas.hasPointerCapture(this.pointerId)) this.canvas.releasePointerCapture(this.pointerId);
    }

    configureStroke() {
        this.ctx.strokeStyle = this.currentTool === 'eraser' ? '#ffffff' : this.currentColor;
        this.ctx.fillStyle = this.ctx.strokeStyle;
        this.ctx.lineWidth = this.currentTool === 'pencil' ? 1 : this.brushSize * (this.currentTool === 'eraser' ? 2 : 1);
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    }

    stroke(from, to) {
        this.configureStroke();
        this.ctx.beginPath();
        if (from.x === to.x && from.y === to.y) {
            this.ctx.arc(to.x, to.y, this.ctx.lineWidth / 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            this.ctx.moveTo(from.x, from.y);
            this.ctx.lineTo(to.x, to.y);
            this.ctx.stroke();
        }
    }

    shape(from, to) {
        this.configureStroke();
        this.ctx.beginPath();
        if (this.currentTool === 'line') { this.ctx.moveTo(from.x, from.y); this.ctx.lineTo(to.x, to.y); }
        if (this.currentTool === 'rectangle') this.ctx.rect(from.x, from.y, to.x - from.x, to.y - from.y);
        if (this.currentTool === 'ellipse') this.ctx.ellipse((from.x + to.x) / 2, (from.y + to.y) / 2, Math.abs(to.x - from.x) / 2, Math.abs(to.y - from.y) / 2, 0, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    fill(point) {
        const image = this.snapshot();
        const { data, width, height } = image;
        const start = Math.floor(point.y) * width + Math.floor(point.x);
        const target = Array.from(data.slice(start * 4, start * 4 + 4));
        const replacement = [1, 3, 5].map(offset => parseInt(this.currentColor.slice(offset, offset + 2), 16)).concat(255);
        if (target.every((value, index) => value === replacement[index])) return false;
        const stack = [start];
        const visited = new Uint8Array(width * height);
        visited[start] = 1;
        while (stack.length) {
            const pixel = stack.pop();
            const offset = pixel * 4;
            if (!target.every((value, index) => data[offset + index] === value)) continue;
            data.set(replacement, offset);
            const x = pixel % width;
            const neighbors = [];
            if (x > 0) neighbors.push(pixel - 1);
            if (x < width - 1) neighbors.push(pixel + 1);
            if (pixel >= width) neighbors.push(pixel - width);
            if (pixel < width * (height - 1)) neighbors.push(pixel + width);
            for (const neighbor of neighbors) {
                if (!visited[neighbor]) { visited[neighbor] = 1; stack.push(neighbor); }
            }
        }
        this.ctx.putImageData(image, 0, 0);
        return true;
    }

    undo() {
        if (!this.undoStack.length) return;
        this.redoStack.push(this.snapshot());
        this.ctx.putImageData(this.undoStack.pop(), 0, 0);
        this.updateStatusBar();
    }

    redo() {
        if (!this.redoStack.length) return;
        this.undoStack.push(this.snapshot());
        this.ctx.putImageData(this.redoStack.pop(), 0, 0);
        this.updateStatusBar();
    }

    clearCanvas() { this.remember(); this.paintWhite(); }

    updateStatusBar() {
        document.getElementById('current-tool').textContent = this.descriptions[this.currentTool];
        document.querySelector('[data-action="undo"]').disabled = !this.undoStack.length;
        document.querySelector('[data-action="redo"]').disabled = !this.redoStack.length;
    }

    saveCanvas() {
        const link = document.createElement('a');
        link.download = 'Untitled.png';
        link.href = this.canvas.toDataURL('image/png');
        link.click();
    }
}

document.addEventListener('DOMContentLoaded', () => { window.paintApp = new PaintApp(); });
