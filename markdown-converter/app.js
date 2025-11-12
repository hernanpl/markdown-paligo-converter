/**
 * Markdown to Paligo DocBook Converter - Web Application
 * Client-side conversion with no server required
 */

// Generate UUID for Paligo resources
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Generate unique table ID
function generateTableId() {
    return 'table-' + Math.random().toString(16).slice(2, 14);
}

// Escape XML special characters
function escapeXml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// Generate Paligo-compatible section header
function generatePaligoHeader(title) {
    const sectionId = `UUID-${generateUUID()}`;
    const xmlId = title
        .toLowerCase()
        .replace(/[().']/g, '')
        .replace(/\s+/g, '-');

    return `<?xml version="1.0"?>
<section xmlns="http://docbook.org/ns/docbook" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:xinfo="http://ns.expertinfo.se/cms/xmlns/1.0" version="5.0" xml:lang="en" xml:id="${xmlId}" xinfo:resource="${sectionId}" xinfo:resource-type="component">
  <title>${escapeXml(title)}</title>`;
}

// Process inline formatting (bold, italic, links, code)
function processInlineFormatting(text) {
    let result = text;

    // Handle links [text](url) - before XML escaping
    const links = [];
    result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
        const placeholder = `§§§LINK${links.length}§§§`;
        links.push({ text: linkText, url: url });
        return placeholder;
    });

    // Handle inline code `code` - before XML escaping
    const codes = [];
    result = result.replace(/`([^`]+)`/g, (match, code) => {
        const placeholder = `§§§CODE${codes.length}§§§`;
        codes.push(code);
        return placeholder;
    });

    // Handle bold **text** or __text__
    const bolds = [];
    result = result.replace(/\*\*(.+?)\*\*/g, (match, text) => {
        const placeholder = `§§§BOLD${bolds.length}§§§`;
        bolds.push(text);
        return placeholder;
    });
    result = result.replace(/__(.+?)__/g, (match, text) => {
        const placeholder = `§§§BOLD${bolds.length}§§§`;
        bolds.push(text);
        return placeholder;
    });

    // Handle italic *text* or _text_
    const italics = [];
    result = result.replace(/\*(.+?)\*/g, (match, text) => {
        const placeholder = `§§§ITALIC${italics.length}§§§`;
        italics.push(text);
        return placeholder;
    });
    result = result.replace(/\b_(.+?)_\b/g, (match, text) => {
        const placeholder = `§§§ITALIC${italics.length}§§§`;
        italics.push(text);
        return placeholder;
    });

    // Escape XML
    result = escapeXml(result);

    // Restore links
    links.forEach((link, i) => {
        result = result.replace(
            `§§§LINK${i}§§§`,
            `<link xlink:href="${escapeXml(link.url)}">${escapeXml(link.text)}</link>`
        );
    });

    // Restore code
    codes.forEach((code, i) => {
        result = result.replace(`§§§CODE${i}§§§`, `<code>${escapeXml(code)}</code>`);
    });

    // Restore bolds
    bolds.forEach((text, i) => {
        result = result.replace(`§§§BOLD${i}§§§`, `<emphasis role="strong">${escapeXml(text)}</emphasis>`);
    });

    // Restore italics
    italics.forEach((text, i) => {
        result = result.replace(`§§§ITALIC${i}§§§`, `<emphasis>${escapeXml(text)}</emphasis>`);
    });

    return result;
}

// Convert Markdown to Paligo DocBook
function convertMarkdownToDocBook(markdown) {
    const lines = markdown.split('\n');

    // Extract document title from first H1
    let documentTitle = 'Untitled Document';
    let contentStartIndex = 0;

    for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith('# ')) {
            documentTitle = trimmed.substring(2).trim();
            contentStartIndex = i + 1;
            break;
        }
    }

    let xml = generatePaligoHeader(documentTitle);
    let imageCounter = 1;
    let i = contentStartIndex;

    // State tracking
    let inCodeBlock = false;
    let codeBuffer = [];
    let codeLang = '';
    let inList = false;
    let listBuffer = [];
    let inTable = false;
    let tableBuffer = [];

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        // Handle code blocks
        if (trimmed.startsWith('```')) {
            if (!inCodeBlock) {
                inCodeBlock = true;
                codeLang = trimmed.substring(3).trim();
                codeBuffer = [];
            } else {
                inCodeBlock = false;
                const langAttr = codeLang ? ` language="${escapeXml(codeLang)}"` : '';
                xml += `  <programlisting${langAttr}>${escapeXml(codeBuffer.join('\n'))}</programlisting>\n\n`;
                codeBuffer = [];
                codeLang = '';
            }
            i++;
            continue;
        }

        if (inCodeBlock) {
            codeBuffer.push(line);
            i++;
            continue;
        }

        // Handle tables
        if (trimmed.startsWith('|') && !inTable) {
            inTable = true;
            tableBuffer = [];
        }

        if (inTable) {
            if (trimmed.startsWith('|')) {
                tableBuffer.push(line);
                i++;
                continue;
            } else {
                xml += convertTable(tableBuffer);
                tableBuffer = [];
                inTable = false;
                continue;
            }
        }

        // Handle lists
        const listMatch = line.match(/^(\s*)([*\-]|\d+\.)\s+(.+)$/);
        if (listMatch) {
            if (!inList) {
                inList = true;
                listBuffer = [];
            }
            const [, indent, marker, content] = listMatch;
            listBuffer.push({ marker, content });
            i++;
            continue;
        } else if (inList && trimmed === '') {
            // Check if list continues
            if (i + 1 < lines.length && lines[i + 1].match(/^(\s*)([*\-]|\d+\.)\s+/)) {
                i++;
                continue;
            } else {
                xml += convertList(listBuffer);
                listBuffer = [];
                inList = false;
                i++;
                continue;
            }
        } else if (inList) {
            xml += convertList(listBuffer);
            listBuffer = [];
            inList = false;
            continue;
        }

        // Handle images
        if (trimmed.match(/^!\[.*?\]\(.*?\)$/) || trimmed.match(/^!\[\]\[.*?\]$/)) {
            xml += `  <para>[Image ${imageCounter++}]</para>\n\n`;
            i++;
            continue;
        }

        // Handle headings (H2 and below, since H1 is document title)
        if (trimmed.startsWith('##')) {
            const level = trimmed.match(/^#+/)[0].length;
            const title = trimmed.substring(level).trim();
            xml += generateHeading(title, level);
            i++;
            continue;
        }

        // Handle horizontal rules
        if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
            i++;
            continue;
        }

        // Handle paragraphs
        if (trimmed !== '') {
            const processed = processInlineFormatting(trimmed);
            xml += `  <para>${processed}</para>\n\n`;
        }

        i++;
    }

    // Flush remaining buffers
    if (inCodeBlock) {
        const langAttr = codeLang ? ` language="${escapeXml(codeLang)}"` : '';
        xml += `  <programlisting${langAttr}>${escapeXml(codeBuffer.join('\n'))}</programlisting>\n\n`;
    }
    if (inTable) {
        xml += convertTable(tableBuffer);
    }
    if (inList) {
        xml += convertList(listBuffer);
    }

    xml += '</section>\n';
    return xml;
}

// Generate section headings
function generateHeading(title, level) {
    const processed = processInlineFormatting(title);
    // For now, just treat all subheadings as bridgeheads (simplified)
    return `  <bridgehead renderas="sect${level}">${processed}</bridgehead>\n\n`;
}

// Convert list to DocBook
function convertList(items) {
    if (items.length === 0) return '';

    const isOrdered = /^\d+\./.test(items[0].marker);
    const listType = isOrdered ? 'orderedlist' : 'itemizedlist';
    const numAttr = isOrdered ? ' numeration="arabic"' : '';

    let xml = `  <${listType}${numAttr} spacing="compact">\n`;

    for (const item of items) {
        const content = processInlineFormatting(item.content);
        xml += `    <listitem>\n<para>${content}\n</para>\n    </listitem>\n`;
    }

    xml += `  </${listType}>\n\n`;
    return xml;
}

// Convert table to Paligo format
function convertTable(lines) {
    if (lines.length < 2) return '';

    // Parse table rows
    const rows = lines.map(line => {
        return line.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell !== '');
    });

    if (rows.length < 2) return '';

    const headerRow = rows[0];
    const bodyRows = rows.slice(2); // Skip separator row

    const tableId = generateTableId();

    let xml = `  <informaltable xml:id="${tableId}">\n`;

    // Table header
    xml += '    <thead>\n      <tr>\n';
    for (const cell of headerRow) {
        const content = processInlineFormatting(cell);
        xml += `        <th>\n          <para>${content}</para>\n        </th>\n`;
    }
    xml += '      </tr>\n    </thead>\n';

    // Table body
    if (bodyRows.length > 0) {
        xml += '    <tbody>\n';
        for (const row of bodyRows) {
            xml += '      <tr>\n';
            for (const cell of row) {
                const content = processInlineFormatting(cell);
                xml += `        <td>\n          <para>${content}</para>\n        </td>\n`;
            }
            xml += '      </tr>\n';
        }
        xml += '    </tbody>\n';
    }

    xml += '  </informaltable>\n\n';
    return xml;
}

// UI Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const inputMarkdown = document.getElementById('inputMarkdown');
const outputXml = document.getElementById('outputXml');
const convertBtn = document.getElementById('convertBtn');
const clearBtn = document.getElementById('clearBtn');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusMessage = document.getElementById('statusMessage');
const copyIndicator = document.getElementById('copyIndicator');

// File upload handling
uploadArea.addEventListener('click', () => fileInput.click());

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

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    if (!file.name.match(/\.(md|markdown|txt)$/i)) {
        showStatus('Please upload a Markdown file (.md, .markdown, or .txt)', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        inputMarkdown.value = e.target.result;
        showStatus(`Loaded: ${file.name}`, 'success');
    };
    reader.onerror = () => {
        showStatus('Error reading file', 'error');
    };
    reader.readAsText(file);
}

// Convert button
convertBtn.addEventListener('click', () => {
    const markdown = inputMarkdown.value.trim();

    if (!markdown) {
        showStatus('Please provide Markdown content to convert', 'error');
        return;
    }

    try {
        const xml = convertMarkdownToDocBook(markdown);
        outputXml.value = xml;
        copyBtn.disabled = false;
        downloadBtn.disabled = false;
        showStatus('✓ Conversion successful! Ready to copy or download.', 'success');
    } catch (error) {
        showStatus(`Conversion error: ${error.message}`, 'error');
        console.error(error);
    }
});

// Clear button
clearBtn.addEventListener('click', () => {
    inputMarkdown.value = '';
    outputXml.value = '';
    fileInput.value = '';
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
    statusMessage.style.display = 'none';
});

// Copy button
copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(outputXml.value);
        copyIndicator.classList.add('show');
        setTimeout(() => {
            copyIndicator.classList.remove('show');
        }, 2000);
    } catch (error) {
        // Fallback for older browsers
        outputXml.select();
        document.execCommand('copy');
        showStatus('Copied to clipboard!', 'success');
    }
});

// Download button
downloadBtn.addEventListener('click', () => {
    const xml = outputXml.value;
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    // Extract title for filename
    const titleMatch = xml.match(/<title>([^<]+)<\/title>/);
    const filename = titleMatch
        ? titleMatch[1].toLowerCase().replace(/\s+/g, '-').replace(/[().']/g, '') + '.xml'
        : 'paligo-output.xml';

    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showStatus(`Downloaded: ${filename}`, 'success');
});

// Status message helper
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;

    if (type === 'success') {
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
}

// Initialize
statusMessage.style.display = 'none';
