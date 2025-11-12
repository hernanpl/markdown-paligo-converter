# 🚀 Quick Start Guide

Get your team's Markdown to Paligo converter up and running in 5 minutes!

## What You've Got

A complete web application that converts Google Docs Markdown to Paligo-ready DocBook XML:

- ✅ Beautiful, modern web interface
- ✅ Drag-and-drop file upload
- ✅ Copy to clipboard & download buttons
- ✅ Image placeholder generation
- ✅ Paligo-compatible XML with proper namespaces
- ✅ Ready to deploy to GitHub Pages

## Test It Locally Right Now

```bash
# Make the script executable (first time only)
chmod +x start-local.sh

# Start the server
./start-local.sh

# Or manually:
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser!

### Try It Out

1. Upload `test-sample.md` (included)
2. Click "Convert to DocBook"
3. See the XML output
4. Try the copy and download buttons

## Deploy to GitHub Pages (5 Minutes)

### Step 1: Create GitHub Repository

```bash
git init
git add .
git commit -m "Initial commit: Markdown to Paligo converter"
```

### Step 2: Push to GitHub

1. Create a new repo at https://github.com/new
2. Name it `markdown-to-paligo`
3. Run:

```bash
git remote add origin https://github.com/YOUR-USERNAME/markdown-to-paligo.git
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to repo Settings → Pages
2. Source: Deploy from branch `main`, folder `/ (root)`
3. Click Save
4. Wait 1-2 minutes

**Done!** Your app is live at:
```
https://YOUR-USERNAME.github.io/markdown-to-paligo/
```

## Share with Your Team

Send them this workflow:

### For Your Team:

**🔗 Markdown to Paligo Converter**
`https://YOUR-USERNAME.github.io/markdown-to-paligo/`

**How to use:**

1. **In Google Docs:**
   - File → Download → Markdown (.md)

2. **In the Converter:**
   - Drag and drop the .md file OR paste the content
   - Click "Convert to DocBook"

3. **In Paligo:**
   - Click "Copy to Clipboard" or "Download XML"
   - Paste into Paligo
   - Manually replace image placeholders [Image 1], [Image 2], etc.

## Files Overview

| File | Purpose |
|------|---------|
| `index.html` | Web application UI |
| `app.js` | Converter logic (runs in browser) |
| `md_to_paligo.py` | CLI converter (uses Pandoc) |
| `converter.js` | CLI converter (Node.js) |
| `test-sample.md` | Test file |
| `start-local.sh` | Quick local server script |
| `README.md` | Full documentation |
| `DEPLOYMENT.md` | Detailed deployment guide |

## Command-Line Tools (Optional)

If you prefer CLI for batch processing:

### Python (requires Pandoc):
```bash
brew install pandoc  # Install Pandoc first
python3 md_to_paligo.py input.md output.xml
```

### Node.js:
```bash
node converter.js input.md output.xml
```

## Troubleshooting

### Web app not working?
- Check browser console (F12) for errors
- Try a different browser
- Clear cache and refresh

### Conversion issues?
- Make sure the Markdown has an H1 title (# Title)
- Check that the Markdown is properly formatted
- Try the test-sample.md file first

### GitHub Pages not deploying?
- Wait 2-3 minutes after enabling
- Check Settings → Pages for green checkmark
- Repository must be public (or GitHub Pro)

## Next Steps

1. **Test locally** - Try the converter with your team's content
2. **Deploy to GitHub** - Follow the 5-minute guide above
3. **Share the URL** - Send to your documentation team
4. **Customize** - Edit `index.html` to add your company branding

## Getting Help

- **Full docs:** See `README.md`
- **Deployment details:** See `DEPLOYMENT.md`
- **Issues:** Open an issue on GitHub

---

**Need more help?** Check the other documentation files or open an issue on GitHub!

Happy documenting! 📝✨
