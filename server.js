const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.static('public')); // Serve frontend files

// Configure Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    // Ensure the uploads folder exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Rename file using timestamp to prevent conflicts
    const timestamp = Date.now();
    const cleanFileName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${timestamp}-${cleanFileName}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
}).single('file'); // 'file' matches the input name in frontend

// API Endpoints

// 1. Upload a file
app.post('/upload', (req, res) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading (e.g., file too large)
      return res.status(400).json({ error: 'File size limit exceeded (Max: 10MB)' });
    } else if (err) {
      // An unknown error occurred
      return res.status(500).json({ error: 'Internal server error during upload.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file selected.' });
    }

    res.status(200).json({
      message: 'File uploaded successfully!',
      filename: req.file.filename,
      size: req.file.size
    });
  });
});

// 2. List all files
app.get('/files', (req, res) => {
  const uploadDir = path.join(__dirname, 'uploads');
  
  if (!fs.existsSync(uploadDir)) {
    return res.json([]); // No uploads folder yet
  }

  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve files.' });
    }

    // Map file stats to return size and modification date
    const fileList = files.map(file => {
      const stats = fs.statSync(path.join(uploadDir, file));
      return {
        name: file,
        size: stats.size,
        date: stats.mtime
      };
    });

    // Sort by latest modified
    fileList.sort((a, b) => b.date - a.date);

    res.json(fileList);
  });
});

// 3. Download a file
app.get('/download/:filename', (req, res) => {
  const fileName = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', fileName);

  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ error: 'File not found.' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log(`Use 'npx localtunnel --port ${PORT}' to share it publicly!`);
});
