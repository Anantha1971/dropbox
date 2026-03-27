document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const uploadStatus = document.getElementById('uploadStatus');
    const progressBar = document.querySelector('.progress-bar');
    const progress = document.getElementById('progressBar');
    const fileList = document.getElementById('fileList');
    const refreshBtn = document.getElementById('refreshBtn');

    // Load initial files
    fetchFiles();

    // 1. Setup Click-to-Browse
    browseBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            handleUpload(fileInput.files[0]);
        }
    });

    // 2. Setup Drag-and-Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            handleUpload(files[0]); // Upload first dropped file
        }
    });

    // Setup Refresh
    refreshBtn.addEventListener('click', fetchFiles);

    // 3. File Upload Function with XHR for Progress Tracking
    function handleUpload(file) {
        // Reset state
        uploadStatus.textContent = '';
        uploadStatus.className = 'status-msg';
        progress.style.width = '0%';
        progressBar.style.display = 'block';

        const formData = new FormData();
        formData.append('file', file);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/upload', true);

        // Upload progress event
        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progress.style.width = percentComplete + '%';
            }
        };

        // When request finishes
        xhr.onload = () => {
            if (xhr.status === 200) {
                const response = JSON.parse(xhr.responseText);
                uploadStatus.textContent = 'Upload successful!';
                uploadStatus.classList.add('success');
                fetchFiles(); // Refresh file list
            } else {
                let errorMsg = 'Upload failed.';
                try {
                    const response = JSON.parse(xhr.responseText);
                    errorMsg = response.error || errorMsg;
                } catch (e) {}
                uploadStatus.textContent = errorMsg;
                uploadStatus.classList.add('error');
            }
            // Hide progress bar after a short delay
            setTimeout(() => { progressBar.style.display = 'none'; }, 2000);
            fileInput.value = ''; // clear input
        };

        // Network error handling
        xhr.onerror = () => {
            uploadStatus.textContent = 'Network error occurred.';
            uploadStatus.classList.add('error');
            progressBar.style.display = 'none';
        };

        xhr.send(formData);
    }

    // 4. Fetch File List Function
    async function fetchFiles() {
        refreshBtn.style.transform = 'rotate(180deg)';
        refreshBtn.style.transition = 'transform 0.3s';
        
        try {
            const response = await fetch('/files');
            const files = await response.json();
            
            fileList.innerHTML = ''; // Clear list
            
            if (files.length === 0) {
                fileList.innerHTML = '<li class="empty-state">No files uploaded yet.</li>';
                return;
            }

            files.forEach(file => {
                const li = document.createElement('li');
                
                const fileInfo = document.createElement('div');
                fileInfo.className = 'file-info';
                
                const fName = document.createElement('span');
                fName.className = 'file-name';
                fName.textContent = file.name;
                fName.title = file.name;
                
                const fDetails = document.createElement('span');
                fDetails.className = 'file-details';
                // Convert bytes to standard size format
                let sizeStr = formatBytes(file.size);
                const dateStr = new Date(file.date).toLocaleString();
                fDetails.textContent = `${sizeStr} • ${dateStr}`;

                fileInfo.appendChild(fName);
                fileInfo.appendChild(fDetails);

                const downloadLnk = document.createElement('a');
                downloadLnk.href = `/download/${encodeURIComponent(file.name)}`;
                downloadLnk.className = 'download-link';
                downloadLnk.textContent = 'Download';
                downloadLnk.download = true; // prompt download

                li.appendChild(fileInfo);
                li.appendChild(downloadLnk);
                
                fileList.appendChild(li);
            });
        } catch (error) {
            console.error('Error fetching files:', error);
            fileList.innerHTML = '<li class="empty-state">Error loading files.</li>';
        }

        // Reset refresh icon rotation after animation
        setTimeout(() => { refreshBtn.style.transform = 'rotate(0deg)'; }, 300);
    }

    // Helper: format bytes into KB/MB
    function formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
});
