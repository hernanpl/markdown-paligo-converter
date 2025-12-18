# Markdown to Paligo DocBook Converter

A web-based tool that converts Google Docs exported Markdown to Paligo-ready DocBook 5.0 XML format. Perfect for technical documentation teams working with Paligo CMS.

## 🌐 Web Application (Recommended)

**For Sonatype teams:** `https://sonatype.github.io/paligo-files/markdown-converter/`

**Or deploy your own:** `https://[your-username].github.io/[repository-name]/`

No installation required - runs entirely in your browser!

### Features

- 🚀 **Browser-Based**: No server or installation required
- ⚡ **Auto-Convert**: Automatically converts on file upload - no button click needed!
- ✅ **Paligo-Compatible**: Generates DocBook 5.0 XML with Paligo-specific namespaces
- 🖼️ **Image Placeholders**: Automatically replaces images with `[Image 1]`, `[Image 2]`
- 🧹 **Base64 Filtering**: Removes bloated base64 image data from Google Docs exports
- 📝 **Admonitions**: Converts `**Note:**` and `**Warning:**` to proper DocBook elements
- 📋 **One-Click Copy**: Copy to clipboard or download the XML
- 📤 **Drag & Drop**: Upload files or paste content directly

### Quick Usage

1. **Export from Google Docs** → File → Download → Markdown (.md)
2. **Visit the web app** → Drag and drop or paste your Markdown
3. **Click Convert** → Copy or download the DocBook XML
4. **Paste into Paligo** → Manually replace image placeholders

## 🖥️ Command-Line Tools (Optional)

For batch processing or automation, use the CLI converters:

### Python CLI (Requires Pandoc)

```bash
# Install Pandoc first
brew install pandoc  # macOS
# or visit https://pandoc.org/installing.html

# Convert
python3 md_to_paligo.py input.md output.xml
```

### Node.js CLI

```bash
node converter.js input.md output.xml
```

## What Gets Converted

| Markdown Element | DocBook Output |
|-----------------|----------------|
| First H1 (# Title) | Document `<title>` in `<info>` |
| Subsequent H1s | Top-level `<section>` elements |
| H2 | `<section>` (nested under H1) |
| H3-H6 | `<section>` (nested appropriately) |
| **Bold** | `<emphasis role="strong">` |
| *Italic* | `<emphasis>` |
| `code` | `<code>` |
| [Links](url) | `<link xlink:href="...">` |
| Lists (- or *) | `<itemizedlist>` with `<listitem>` |
| Lists (1. 2. 3.) | `<procedure>` with `<step>` |
| Tables | `<table>` with `<tgroup>`, `<thead>`, `<tbody>` |
| Code blocks (```) | `<programlisting>` |
| **Note: Title** | `<note>` with `<title>` and `<para>` |
| **Warning: Title** | `<warning>` with `<title>` and `<para>` |
| Images | `[Image N]` text placeholders |
| Base64 image data | Automatically filtered out |

### Heading Logic

The converter intelligently handles H1 headings:
- **First H1**: Becomes the document title in the `<info>` section
- **Subsequent H1s**: Create top-level `<section>` elements (e.g., "Tables", "Code Blocks")
- **H2-H6**: Create nested sections based on hierarchy

This ensures proper DocBook structure while maintaining your document organization.

### Lists and Procedures

The converter handles lists differently based on their type:

**Bulleted Lists (- or *):**
```markdown
- First item
- Second item
- Third item
```
Converts to `<itemizedlist>` with `<listitem>` elements.

**Numbered Lists (1. 2. 3.):**
```markdown
1. First step of the procedure
2. Second step
3. Final step
```
Converts to `<procedure>` with `<step>` elements:
```xml
<procedure>
  <step>
    <para>First step of the procedure</para>
  </step>
  <step>
    <para>Second step</para>
  </step>
  <step>
    <para>Final step</para>
  </step>
</procedure>
```

This makes numbered lists automatically formatted as procedures in Paligo, which is the standard for step-by-step instructions.

### Admonitions (Notes and Warnings)

The converter recognizes special admonition patterns from Google Docs:

**Format:**
```markdown
**Note: Your Title Here**
Content paragraph for the note goes here. You can have multiple sentences.

**Warning: Important Warning Title**
Warning content goes here. Always back up your files!
```

**Output:**
```xml
<note xml:id="note-id123456">
  <title><emphasis role="strong">Your Title Here</emphasis></title>
  <para>Content paragraph for the note goes here...</para>
</note>

<warning xml:id="warning-id789012">
  <title><emphasis role="strong">Important Warning Title</emphasis></title>
  <para>Warning content goes here. Always back up your files!</para>
</warning>
```

**Requirements:**
- Title must be on its own line in the format `**Note: Title**` or `**Warning: Title**`
- Content paragraphs follow immediately after the title
- Admonition ends when a blank line is followed by another block element (heading, list, table, etc.)

## 🚀 Deploying to GitHub Pages

### For Sonatype Teams

To deploy to the existing `sonatype/paligo-files` repository:

**Quick Method:**
```bash
# Clone the repo
git clone https://github.com/sonatype/paligo-files.git

# Run the automated copy script
./copy-to-sonatype-repo.sh ~/path/to/paligo-files

# Commit and push
cd ~/path/to/paligo-files
git add markdown-converter/
git commit -m "Add Markdown to Paligo converter"
git push origin main
```

**See detailed instructions:** `SONATYPE-DEPLOYMENT.md`

The app will be live at: `https://sonatype.github.io/paligo-files/markdown-converter/`

---

### Deploy Your Own Instance (5 minutes)

1. **Initialize Git repository** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Markdown to Paligo converter"
   ```

2. **Create GitHub repository**:
   - Go to https://github.com/new
   - Create a new repository (e.g., `markdown-to-paligo`)
   - Don't initialize with README

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   git branch -M main
   git push -u origin main
   ```

4. **Enable GitHub Pages**:
   - Go to your repository on GitHub
   - Click "Settings" → "Pages"
   - Under "Source", select "Deploy from a branch"
   - Select branch: `main` and folder: `/ (root)`
   - Click "Save"

5. **Access your app** (wait 1-2 minutes):
   - Visit: `https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`

### Alternative: Automated Deployment

The repository includes a GitHub Actions workflow for automatic deployment:

1. Go to Settings → Actions → General
2. Under "Workflow permissions", select "Read and write permissions"
3. Go to Settings → Pages → Source → Select "GitHub Actions"
4. Push to trigger deployment: `git push`

## 🧪 Local Testing

Test the web app locally before deploying:

```bash
# Using Python
python3 -m http.server 8000

# Using Node.js
npx http-server

# Using VS Code
# Install "Live Server" extension and click "Go Live"
```

Then open `http://localhost:8000` in your browser.

## 📁 File Structure

```
.
├── index.html          # Web application UI
├── app.js              # Converter logic and UI interactions
├── md_to_paligo.py     # Python CLI converter (uses Pandoc)
├── converter.js        # Node.js CLI converter
├── .github/
│   └── workflows/
│       └── deploy.yml  # GitHub Actions deployment workflow
└── README.md           # This file
```

## Technical Details

### Paligo XML Structure

The converter generates XML with:
- `<section>` as root element (not `<article>`)
- Proper namespaces: `docbook`, `xlink`, `xinfo`
- UUID-based resource identifiers
- `xml:id` attributes generated from titles
- `xinfo:resource-type="component"`

### Image Handling

Since the web app runs client-side, all image references are replaced with numbered placeholders like `[Image 1]`, `[Image 2]`. Technical writers can manually insert actual images in Paligo.

### Table Format

Tables use Paligo's preferred HTML-style format:
- `<tr>` instead of `<row>`
- `<td>` and `<th>` instead of `<entry>`
- Each cell contains a `<para>` element

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

All modern browsers with JavaScript enabled.

## Support

For issues or questions, please open an issue on GitHub.

## License

MIT License - free to use and modify for your team's needs.

---

Built for technical documentation teams ❤️
