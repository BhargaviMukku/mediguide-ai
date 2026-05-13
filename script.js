// File upload handling
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const fileList = document.getElementById('fileList');
const resultsSection = document.getElementById('resultsSection');
const resultsContainer = document.getElementById('resultsContainer');

let selectedFiles = [];

// Click to browse
browseBtn.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('click', () => fileInput.click());

// File input change
fileInput.addEventListener('change', (e) => {
    handleFiles(Array.from(e.target.files));
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    handleFiles(Array.from(e.dataTransfer.files));
});

// Handle file selection
function handleFiles(files) {
    const validFiles = files.filter(file => {
        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
                           'text/plain', 'image/jpeg', 'image/jpg', 'image/png'];
        return validTypes.includes(file.type) || file.name.match(/\.(pdf|docx|txt|jpg|jpeg|png)$/i);
    });

    validFiles.forEach(file => {
        if (!selectedFiles.find(f => f.name === file.name && f.size === file.size)) {
            selectedFiles.push(file);
        }
    });

    updateFileList();
    updateButtons();
}

// Update file list display
function updateFileList() {
    if (selectedFiles.length === 0) {
        fileList.classList.remove('active');
        return;
    }

    fileList.classList.add('active');
    fileList.innerHTML = selectedFiles.map((file, index) => {
        const fileIcon = getFileIcon(file.name);
        const fileSize = formatFileSize(file.size);
        return `
            <div class="file-item">
                <div class="file-info">
                    <div class="file-icon">${fileIcon}</div>
                    <div class="file-details">
                        <h3>${file.name}</h3>
                        <p>${fileSize}</p>
                    </div>
                </div>
                <button class="file-remove" onclick="removeFile(${index})">Remove</button>
            </div>
        `;
    }).join('');
}

// Get file icon based on extension
function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        'pdf': '📄',
        'docx': '📝',
        'txt': '📋',
        'jpg': '🖼️',
        'jpeg': '🖼️',
        'png': '🖼️'
    };
    return icons[ext] || '📎';
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Remove file
function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateFileList();
    updateButtons();
}

// Clear all files
clearBtn.addEventListener('click', () => {
    selectedFiles = [];
    fileInput.value = '';
    updateFileList();
    updateButtons();
    resultsSection.style.display = 'none';
});

// Update button states
function updateButtons() {
    analyzeBtn.disabled = selectedFiles.length === 0;
    clearBtn.style.display = selectedFiles.length > 0 ? 'block' : 'none';
}

// Analyze files
analyzeBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) return;

    // Show loading state
    analyzeBtn.disabled = true;
    analyzeBtn.querySelector('.btn-text').style.display = 'none';
    analyzeBtn.querySelector('.btn-loader').style.display = 'inline-block';

    resultsSection.style.display = 'block';
    resultsContainer.innerHTML = '<div class="loading-state">Analyzing your medical reports... This may take a moment.</div>';

    try {
        const formData = new FormData();
        selectedFiles.forEach(file => {
            formData.append('files', file);
        });

        const response = await fetch('/analyze', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Analysis failed. Please try again.');
        }

        const data = await response.json();
        displayResults(data);

    } catch (error) {
        console.error('Error:', error);
        resultsContainer.innerHTML = `
            <div class="error-message">
                <strong>Error:</strong> ${error.message || 'Failed to analyze files. Please make sure the server is running and try again.'}
            </div>
        `;
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.querySelector('.btn-text').style.display = 'inline';
        analyzeBtn.querySelector('.btn-loader').style.display = 'none';
    }
});

// Display results
function displayResults(data) {
    if (!data.results || data.results.length === 0) {
        resultsContainer.innerHTML = '<div class="error-message">No results found. Please try uploading different files.</div>';
        return;
    }

    resultsContainer.innerHTML = data.results.map((result, index) => {
        return `
            <div class="result-card">
                <div class="result-header">
                    <h3>${result.filename || `Report ${index + 1}`}</h3>
                </div>
                <div class="result-content">
                    ${formatExplanation(result.explanation)}
                </div>
            </div>
        `;
    }).join('');
}

// Format explanation text
function formatExplanation(text) {
    if (!text) return '<p>No explanation available.</p>';
    
    // Convert markdown-like formatting to HTML
    let formatted = text
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    return `<p>${formatted}</p>`;
}

