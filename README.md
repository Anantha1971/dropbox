# DropBox Lite - File Sharing Website

A beginner-friendly, high-performance file sharing website supporting up to 100 users. Built with Node.js, Express, and Multer.

## Features

- **Modern UI**: Clean, responsive dark-mode interface.
- **Drag & Drop Upload**: Upload files up to 10MB seamlessly.
- **Dynamic File Listing**: Automatically lists uploaded files.
- **Public Hosting**: Support sharing files over the internet instantly using `localtunnel`.
- **Conflict Prevention**: Renames files using timestamps.

## Prerequisites

- Ensure you have [Node.js](https://nodejs.org/en/download/) installed.

## Setup Instructions

1. **Install Dependencies**
   Navigate to this project folder in your terminal and run:
   ```bash
   npm install
   ```

2. **Run Locally**
   Start the local Express server:
   ```bash
   npm start
   ```
   Open your browser and navigate to `http://localhost:3000`.

3. **Run Publicly (Public Host)**
   To expose your local server to the public internet so anyone can upload or download:
   ```bash
   npm run public
   ```
   *Note: This will start the server and run `localtunnel`. It will output a public URL (e.g., `https://some-random-words.loca.lt`) that you can share with your friends or colleagues!*

## Folder Structure

```
file-sharing-website/
|-- package.json       # Project dependencies and details
|-- server.js          # REST API & backend logic
|-- README.md          # Documentation
|-- uploads/           # Automatically generated folder for storing user files
|-- public/            # Frontend static files
|   |-- index.html     # Structural UI
|   |-- style.css      # Appearance & dark mode styling
|   |-- script.js      # Interactive logic and API calls
```

## Deployment (Render or Railway)

To deploy this website on platforms like [Render](https://render.com) or [Railway](https://railway.app):

1. **GitHub Repository**: Push this code to a new GitHub repository.
2. **Platform Setup**: Register on Render or Railway, choose "New Web Service" from GitHub.
3. **Build Command**: `npm install`
4. **Start Command**: `node server.js`
5. **Environment Variable**: Optional, configure `PORT` (usually they do this automatically).

*Notice for Free Tiers*: Free platforms use ephemeral storage. This means user-uploaded files inside `/uploads` will disappear if the server restarts. For a production-ready application, swap `multer.diskStorage` to AWS S3 or Firebase Storage.
