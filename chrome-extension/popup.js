// FaviCraft Chrome Extension - Popup Script
class FaviCraftExtension {
    constructor() {
        this.uploadedImage = null;
        this.croppedImageData = null;
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.controls = document.getElementById('controls');
        this.preview = document.getElementById('preview');
        this.actions = document.getElementById('actions');
        this.previewCanvas = document.getElementById('previewCanvas');
        this.cropSlider = document.getElementById('cropSlider');
        this.cropValue = document.getElementById('cropValue');
        this.paddingSlider = document.getElementById('paddingSlider');
        this.paddingValue = document.getElementById('paddingValue');
        this.transparentBgCheckbox = document.getElementById('transparentBg');
        this.removeBgBtn = document.getElementById('removeBgBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.openFullBtn = document.getElementById('openFullBtn');
        this.openFull = document.getElementById('openFull');
    }
    
    bindEvents() {
        // Upload area events
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });
        
        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('dragover');
        });
        
        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                this.handleFile(file);
            }
        });
        
        this.fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) this.handleFile(file);
        });
        
        // Control events
        this.cropSlider.addEventListener('input', () => {
            this.updateDisplayValues();
            if (this.uploadedImage) this.generatePreview();
        });
        
        this.paddingSlider.addEventListener('input', () => {
            this.updateDisplayValues();
            if (this.uploadedImage) this.generatePreview();
        });
        
        this.transparentBgCheckbox.addEventListener('change', () => {
            if (this.uploadedImage) this.generatePreview();
        });
        
        // Action buttons
        this.downloadBtn.addEventListener('click', () => this.downloadFavicons());
        this.openFullBtn.addEventListener('click', () => this.openFullTool());
        this.openFull.addEventListener('click', () => this.openFullTool());
        
        // Remove BG button
        this.removeBgBtn.addEventListener('click', () => {
            alert('AI Background removal requires the full FaviCraft tool. Click "Open Full Tool" to access this feature.');
        });
    }
    
    updateDisplayValues() {
        const val = this.cropSlider.value;
        this.cropValue.textContent = val == 0 ? 'None' : val == 5 ? 'Auto' : val < 5 ? 'Light' : 'Aggressive';
        this.paddingValue.textContent = this.paddingSlider.value + '%';
    }
    
    async handleFile(file) {
        try {
            const img = await this.loadImage(file);
            this.uploadedImage = img;
            this.controls.style.display = 'block';
            this.preview.style.display = 'block';
            this.actions.style.display = 'block';
            this.generatePreview();
        } catch (error) {
            alert('Error loading image: ' + error.message);
        }
    }
    
    loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    resolve(img);
                };
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = event.target.result;
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }
    
    cropImage(img, threshold) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let top = 0, bottom = canvas.height, left = 0, right = canvas.width;

        // Find boundaries (simplified version)
        for (let y = 0; y < canvas.height; y++) {
            let hasContent = false;
            for (let x = 0; x < canvas.width; x++) {
                const i = (y * canvas.width + x) * 4;
                if (data[i + 3] > threshold) {
                    hasContent = true;
                    break;
                }
            }
            if (hasContent) {
                top = y;
                break;
            }
        }

        for (let y = canvas.height - 1; y >= 0; y--) {
            let hasContent = false;
            for (let x = 0; x < canvas.width; x++) {
                const i = (y * canvas.width + x) * 4;
                if (data[i + 3] > threshold) {
                    hasContent = true;
                    break;
                }
            }
            if (hasContent) {
                bottom = y + 1;
                break;
            }
        }

        for (let x = 0; x < canvas.width; x++) {
            let hasContent = false;
            for (let y = 0; y < canvas.height; y++) {
                const i = (y * canvas.width + x) * 4;
                if (data[i + 3] > threshold) {
                    hasContent = true;
                    break;
                }
            }
            if (hasContent) {
                left = x;
                break;
            }
        }

        for (let x = canvas.width - 1; x >= 0; x--) {
            let hasContent = false;
            for (let y = 0; y < canvas.height; y++) {
                const i = (y * canvas.width + x) * 4;
                if (data[i + 3] > threshold) {
                    hasContent = true;
                    break;
                }
            }
            if (hasContent) {
                right = x + 1;
                break;
            }
        }

        const width = right - left;
        const height = bottom - top;

        const croppedCanvas = document.createElement('canvas');
        croppedCanvas.width = width;
        croppedCanvas.height = height;
        const croppedCtx = croppedCanvas.getContext('2d');
        croppedCtx.drawImage(canvas, left, top, width, height, 0, 0, width, height);

        return croppedCanvas;
    }
    
    generatePreview() {
        if (!this.uploadedImage) return;
        
        const threshold = parseInt(this.cropSlider.value) * 12;
        const cropped = this.cropImage(this.uploadedImage, threshold);
        this.croppedImageData = cropped;
        
        const ctx = this.previewCanvas.getContext('2d');
        const isTransparent = this.transparentBgCheckbox.checked;
        const padding = (parseInt(this.paddingSlider.value) / 100) * 64;
        const drawSize = 64 - (padding * 2);
        
        ctx.clearRect(0, 0, 64, 64);
        if (!isTransparent) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 64, 64);
        }
        ctx.drawImage(cropped, padding, padding, drawSize, drawSize);
    }
    
    async downloadFavicons() {
        if (!this.croppedImageData) return;
        
        // For the extension, we'll just download a single 32x32 favicon
        // Full functionality is available in the main tool
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        
        const isTransparent = this.transparentBgCheckbox.checked;
        const padding = (parseInt(this.paddingSlider.value) / 100) * 32;
        const drawSize = 32 - (padding * 2);
        
        ctx.clearRect(0, 0, 32, 32);
        if (!isTransparent) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 32, 32);
        }
        ctx.drawImage(this.croppedImageData, padding, padding, drawSize, drawSize);
        
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'favicon-32x32.png';
            a.click();
            URL.revokeObjectURL(url);
        });
    }
    
    openFullTool() {
        chrome.tabs.create({
            url: 'https://your-domain.com/main.html' // Update with your actual domain
        });
    }
}

// Initialize the extension
document.addEventListener('DOMContentLoaded', () => {
    new FaviCraftExtension();
});
