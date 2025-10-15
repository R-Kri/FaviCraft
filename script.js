
// Get all DOM elements first
const fileInput = document.getElementById('fileInput');
const uploadSection = document.getElementById('uploadSection');
const fileName = document.getElementById('fileName');
const controls = document.getElementById('controls');
const previewSection = document.getElementById('previewSection');
const cropSlider = document.getElementById('cropSlider');
const cropValue = document.getElementById('cropValue');
const paddingSlider = document.getElementById('paddingSlider');
const paddingValue = document.getElementById('paddingValue');
const bgColorInput = document.getElementById('bgColor');
const transparentBgCheckbox = document.getElementById('transparentBg');
const outputGrid = document.getElementById('outputGrid');
const downloadAllBtn = document.getElementById('downloadAllBtn');

// State variables
let uploadedImage = null;
let croppedImageData = null;

const sizes = [
    { name: 'favicon-16x16.png', size: 16, label: '16×16 (Browser Tab)' },
    { name: 'favicon-32x32.png', size: 32, label: '32×32 (Retina Display)' },
    { name: 'apple-touch-icon.png', size: 180, label: '180×180 (iOS)' },
    { name: 'android-chrome-192x192.png', size: 192, label: '192×192 (Android)' },
    { name: 'android-chrome-512x512.png', size: 512, label: '512×512 (Android HD)' }
];

// Event listeners
uploadSection.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadSection.classList.add('dragover');
});

uploadSection.addEventListener('dragleave', () => {
    uploadSection.classList.remove('dragover');
});

uploadSection.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadSection.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    }
});

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
});

cropSlider.addEventListener('input', updateCropValue);
paddingSlider.addEventListener('input', updatePaddingValue);

bgColorInput.addEventListener('input', () => {
    if (uploadedImage) generateAll();
});

transparentBgCheckbox.addEventListener('change', () => {
    bgColorInput.disabled = transparentBgCheckbox.checked;
    if (uploadedImage) generateAll();
});

downloadAllBtn.addEventListener('click', downloadAllFavicons);

// Functions
function updateCropValue() {
    const val = cropSlider.value;
    cropValue.textContent = val == 0 ? 'None' : val == 5 ? 'Auto' : val < 5 ? 'Light' : 'Aggressive';
    if (uploadedImage) generateAll();
}

function updatePaddingValue() {
    paddingValue.textContent = paddingSlider.value + '%';
    if (uploadedImage) generateAll();
}

function handleFile(file) {
    fileName.textContent = `Selected: ${file.name}`;

    const reader = new FileReader();
    reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
            uploadedImage = img;
            controls.style.display = 'block';
            previewSection.style.display = 'block';
            generateAll();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function cropImage(img, threshold) {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let top = 0, bottom = canvas.height, left = 0, right = canvas.width;

    // Find top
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

    // Find bottom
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

    // Find left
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

    // Find right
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

    return { canvas: croppedCanvas, stats: { left, top, right, bottom, width, height } };
}

function generateAll() {
    if (!uploadedImage) return;

    const threshold = parseInt(cropSlider.value) * 12;
    const cropped = cropImage(uploadedImage, threshold);
    croppedImageData = cropped;

    const isTransparent = transparentBgCheckbox.checked;
    const bgColor = isTransparent ? 'transparent' : bgColorInput.value;

    // Show original
    const originalCanvas = document.getElementById('originalCanvas');
    const originalCtx = originalCanvas.getContext('2d');
    originalCtx.clearRect(0, 0, 32, 32);
    if (!isTransparent) {
        originalCtx.fillStyle = bgColor;
        originalCtx.fillRect(0, 0, 32, 32);
    }
    originalCtx.drawImage(uploadedImage, 0, 0, 32, 32);
    originalCanvas.style.width = '128px';
    originalCanvas.style.height = '128px';

    // Show optimized
    const optimizedCanvas = document.getElementById('optimizedCanvas');
    const optimizedCtx = optimizedCanvas.getContext('2d');
    const padding = (parseInt(paddingSlider.value) / 100) * 32;
    const drawSize = 32 - (padding * 2);
    optimizedCtx.clearRect(0, 0, 32, 32);
    if (!isTransparent) {
        optimizedCtx.fillStyle = bgColor;
        optimizedCtx.fillRect(0, 0, 32, 32);
    }
    optimizedCtx.drawImage(cropped.canvas, padding, padding, drawSize, drawSize);
    optimizedCanvas.style.width = '128px';
    optimizedCanvas.style.height = '128px';

    // Stats
    const originalSize = Math.min(uploadedImage.width, uploadedImage.height);
    const croppedSize = Math.min(cropped.stats.width, cropped.stats.height);
    const increase = ((croppedSize / originalSize) * 100 - 100).toFixed(0);

    document.getElementById('originalIssue').textContent = `${(100 - (croppedSize / originalSize) * 100).toFixed(0)}% wasted space`;
    document.getElementById('improvement').textContent = `${increase}% larger appearance`;

    // Generate all sizes
    outputGrid.innerHTML = '';
    sizes.forEach(sizeInfo => {
        const item = document.createElement('div');
        item.className = 'output-item';

        const title = document.createElement('h4');
        title.textContent = sizeInfo.label;
        item.appendChild(title);

        const canvas = document.createElement('canvas');
        canvas.width = sizeInfo.size;
        canvas.height = sizeInfo.size;
        const ctx = canvas.getContext('2d');

        const padding = (parseInt(paddingSlider.value) / 100) * sizeInfo.size;
        const drawSize = sizeInfo.size - (padding * 2);

        ctx.clearRect(0, 0, sizeInfo.size, sizeInfo.size);
        if (!isTransparent) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, sizeInfo.size, sizeInfo.size);
        }
        ctx.drawImage(cropped.canvas, padding, padding, drawSize, drawSize);

        canvas.style.width = Math.min(sizeInfo.size * 2, 120) + 'px';
        canvas.style.height = Math.min(sizeInfo.size * 2, 120) + 'px';
        canvas.style.imageRendering = 'pixelated';

        // Add checkered background for transparent preview
        if (isTransparent) {
            canvas.style.background = 'repeating-conic-gradient(#ddd 0% 25%, white 0% 50%) 50% / 20px 20px';
        }

        item.appendChild(canvas);

        const sizeLabel = document.createElement('p');
        sizeLabel.className = 'size-label';
        sizeLabel.textContent = sizeInfo.name;
        item.appendChild(sizeLabel);

        const btn = document.createElement('button');
        btn.className = 'download-btn';
        btn.textContent = '⬇️ Download';
        btn.onclick = () => downloadCanvas(canvas, sizeInfo.name);
        item.appendChild(btn);

        outputGrid.appendChild(item);
    });
}

function downloadCanvas(canvas, filename) {
    canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    });
}

async function downloadAllFavicons() {
    const zip = new JSZip();
    const folder = zip.folder('favicons');
    const isTransparent = transparentBgCheckbox.checked;
    const bgColor = isTransparent ? 'transparent' : bgColorInput.value;

    for (const sizeInfo of sizes) {
        const canvas = document.createElement('canvas');
        canvas.width = sizeInfo.size;
        canvas.height = sizeInfo.size;
        const ctx = canvas.getContext('2d');

        const padding = (parseInt(paddingSlider.value) / 100) * sizeInfo.size;
        const drawSize = sizeInfo.size - (padding * 2);

        ctx.clearRect(0, 0, sizeInfo.size, sizeInfo.size);
        if (!isTransparent) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, sizeInfo.size, sizeInfo.size);
        }
        ctx.drawImage(croppedImageData.canvas, padding, padding, drawSize, drawSize);

        const blob = await new Promise(resolve => canvas.toBlob(resolve));
        folder.file(sizeInfo.name, blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exaquick-favicons.zip';
    a.click();
    URL.revokeObjectURL(url);
}
