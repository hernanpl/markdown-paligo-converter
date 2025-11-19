/**
 * Markdown to Paligo DocBook Converter - Web Application
 * Client-side conversion with nested sections for headings
 */

// Generate UUID for Paligo resources
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Generate unique section ID
function generateSectionId() {
    return 'section-id' + Math.random().toString().slice(2, 17);
}

// Generate unique table ID
function generateTableId() {
    return 'table-' + Math.random().toString(16).slice(2, 14);
}

// Generate unique admonition ID
function generateAdmonitionId(type) {
    return type + '-id' + Math.random().toString().slice(2, 17);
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

// Generate XML ID from title
function generateXmlId(title) {
    return title
        .toLowerCase()
        .replace(/[().']/g, '')
        .replace(/\s+/g, '-');
}

// Generate Paligo-compatible section header
function generatePaligoHeader(title) {
    const sectionId = `UUID-${generateUUID()}`;
    const xmlId = generateXmlId(title);

    return `<?xml version="1.0"?>
<section xmlns="http://docbook.org/ns/docbook" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:xinfo="http://ns.expertinfo.se/cms/xmlns/1.0" version="5.0" xml:lang="en" xml:id="${xmlId}" xinfo:resource="${sectionId}" xinfo:resource-type="component">
  <title>${escapeXml(title)}</title>`;
}

// Process inline formatting (bold, italic, links, code)
function processInlineFormatting(text) {
    let result = text;

    // Skip base64 image data URLs (from Google Docs exports)
    if (text.match(/^\[.+\]:\s*<data:image/) || text.match(/<data:image\/[^>]+base64,[^>]+>/)) {
        return ''; // Ignore base64 image data lines
    }

    // Handle links [text](url) - before XML escaping
    // Skip base64 data URLs
    const links = [];
    result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
        if (url.startsWith('data:image/')) {
            return ''; // Skip base64 image URLs
        }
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

// Parse markdown into structured content blocks
function parseMarkdownStructure(markdown) {
    const lines = markdown.split('\n');
    const blocks = [];
    let i = 0;

    // Extract H1 as document title
    let documentTitle = 'Untitled Document';
    for (let idx = 0; idx < lines.length; idx++) {
        const trimmed = lines[idx].trim();
        if (trimmed.startsWith('# ')) {
            documentTitle = trimmed.substring(2).trim();
            i = idx + 1;
            break;
        }
    }

    blocks.push({ type: 'h1', level: 1, title: documentTitle });

    // Parse remaining content
    let imageCounter = 1;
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
                blocks.push({ type: 'code', content: codeBuffer.join('\n'), language: codeLang });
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
                blocks.push({ type: 'table', lines: tableBuffer });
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
            if (i + 1 < lines.length && lines[i + 1].match(/^(\s*)([*\-]|\d+\.)\s+/)) {
                i++;
                continue;
            } else {
                blocks.push({ type: 'list', items: listBuffer });
                listBuffer = [];
                inList = false;
                i++;
                continue;
            }
        } else if (inList) {
            blocks.push({ type: 'list', items: listBuffer });
            listBuffer = [];
            inList = false;
            continue;
        }

        // Handle images
        if (trimmed.match(/^!\[.*?\]\(.*?\)$/) || trimmed.match(/^!\[\]\[.*?\]$/)) {
            blocks.push({ type: 'image', placeholder: `[Image ${imageCounter++}]` });
            i++;
            continue;
        }

        // Handle headings (H1, H2, H3, H4, etc.)
        if (trimmed.startsWith('#')) {
            const level = trimmed.match(/^#+/)[0].length;
            const title = trimmed.substring(level).trim();
            blocks.push({ type: 'heading', level: level, title: title });
            i++;
            continue;
        }

        // Handle horizontal rules
        if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
            i++;
            continue;
        }

        // Handle admonitions (Note: and Warning:)
        const admonitionMatch = trimmed.match(/^\*\*(Note|Warning):\s*(.+?)\*\*$/);
        if (admonitionMatch) {
            const [, admonType, title] = admonitionMatch;
            const admonitionContent = [];
            i++; // Move past the title line

            // Collect following paragraphs as part of the admonition
            while (i < lines.length) {
                const nextLine = lines[i].trim();

                // Stop if we hit an empty line followed by non-content
                if (nextLine === '') {
                    if (i + 1 < lines.length) {
                        const followingLine = lines[i + 1].trim();
                        // Check if next content is a new block element
                        if (followingLine.startsWith('#') ||
                            followingLine.startsWith('**Note:') ||
                            followingLine.startsWith('**Warning:') ||
                            followingLine.startsWith('|') ||
                            followingLine.startsWith('```') ||
                            followingLine.match(/^(\s*)([*\-]|\d+\.)\s+/)) {
                            break;
                        }
                    }
                    i++;
                    continue;
                }

                // Stop if we hit a new block element
                if (nextLine.startsWith('#') ||
                    nextLine.startsWith('**Note:') ||
                    nextLine.startsWith('**Warning:') ||
                    nextLine.startsWith('|') ||
                    nextLine.startsWith('```') ||
                    nextLine.match(/^(\s*)([*\-]|\d+\.)\s+/)) {
                    break;
                }

                admonitionContent.push(nextLine);
                i++;
            }

            blocks.push({
                type: 'admonition',
                admonType: admonType.toLowerCase(),
                title: title,
                content: admonitionContent
            });
            continue;
        }

        // Handle paragraphs
        if (trimmed !== '') {
            blocks.push({ type: 'para', content: trimmed });
        }

        i++;
    }

    // Flush remaining buffers
    if (inCodeBlock) {
        blocks.push({ type: 'code', content: codeBuffer.join('\n'), language: codeLang });
    }
    if (inTable) {
        blocks.push({ type: 'table', lines: tableBuffer });
    }
    if (inList) {
        blocks.push({ type: 'list', items: listBuffer });
    }

    return blocks;
}

// Convert blocks to nested sections
function blocksToXml(blocks) {
    let xml = '';
    let currentLevel = 1;
    const sectionStack = [];

    for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];

        if (block.type === 'h1') {
            // First H1 is the main document title (already in header), skip it
            if (i === 0) {
                continue;
            }
            // Subsequent H1s should be treated as top-level sections
            block.level = 1;
            block.type = 'heading';
            // Fall through to heading handling below
        }

        if (block.type === 'heading') {
            // Close sections that are at same or deeper level
            while (sectionStack.length > 0 && sectionStack[sectionStack.length - 1] >= block.level) {
                xml += '  '.repeat(sectionStack.length) + '</section>\n';
                sectionStack.pop();
            }

            // Open new section
            const indent = '  '.repeat(sectionStack.length + 1);
            const xmlId = generateSectionId();
            const title = escapeXml(block.title);
            xml += `${indent}<section xml:id="${xmlId}">\n`;
            xml += `${indent}  <title>${title}</title>\n`;
            sectionStack.push(block.level);
        } else if (block.type === 'para') {
            const indent = '  '.repeat(sectionStack.length + 1);
            const content = processInlineFormatting(block.content);
            xml += `${indent}<para>${content}</para>\n\n`;
        } else if (block.type === 'code') {
            const indent = '  '.repeat(sectionStack.length + 1);
            const langAttr = block.language ? ` language="${escapeXml(block.language)}"` : '';
            xml += `${indent}<programlisting${langAttr}>${escapeXml(block.content)}</programlisting>\n\n`;
        } else if (block.type === 'list') {
            const indent = '  '.repeat(sectionStack.length + 1);
            xml += convertList(block.items, indent);
        } else if (block.type === 'table') {
            const indent = '  '.repeat(sectionStack.length + 1);
            xml += convertTable(block.lines, indent);
        } else if (block.type === 'image') {
            const indent = '  '.repeat(sectionStack.length + 1);
            xml += `${indent}<para>${block.placeholder}</para>\n\n`;
        } else if (block.type === 'admonition') {
            const indent = '  '.repeat(sectionStack.length + 1);
            xml += convertAdmonition(block, indent);
        }
    }

    // Close remaining sections
    while (sectionStack.length > 0) {
        xml += '  '.repeat(sectionStack.length) + '</section>\n';
        sectionStack.pop();
    }

    return xml;
}

// Convert Markdown to Paligo DocBook
function convertMarkdownToDocBook(markdown) {
    const blocks = parseMarkdownStructure(markdown);
    const documentTitle = blocks[0].title;

    let xml = generatePaligoHeader(documentTitle);
    xml += '\n';
    xml += blocksToXml(blocks);
    xml += '</section>\n';

    return xml;
}

// Convert list to DocBook
function convertList(items, indent = '  ') {
    if (items.length === 0) return '';

    const isOrdered = /^\d+\./.test(items[0].marker);

    if (isOrdered) {
        // Numbered lists become <procedure> with <step> elements
        let xml = `${indent}<procedure>\n`;

        for (const item of items) {
            const content = processInlineFormatting(item.content);
            xml += `${indent}  <step>\n${indent}    <para>${content}</para>\n${indent}  </step>\n`;
        }

        xml += `${indent}</procedure>\n\n`;
        return xml;
    } else {
        // Bulleted lists remain <itemizedlist> with <listitem> elements
        let xml = `${indent}<itemizedlist spacing="compact">\n`;

        for (const item of items) {
            const content = processInlineFormatting(item.content);
            xml += `${indent}  <listitem>\n${indent}    <para>${content}</para>\n${indent}  </listitem>\n`;
        }

        xml += `${indent}</itemizedlist>\n\n`;
        return xml;
    }
}

// Convert admonition to DocBook format
function convertAdmonition(admonition, indent = '  ') {
    const admonId = generateAdmonitionId(admonition.admonType);
    const title = processInlineFormatting(admonition.title);

    let xml = `${indent}<${admonition.admonType} xml:id="${admonId}">\n`;
    xml += `${indent}  <title><emphasis role="strong">${title}</emphasis>﻿</title>\n`;

    // Process content paragraphs
    for (const paragraph of admonition.content) {
        if (paragraph.trim() !== '') {
            const content = processInlineFormatting(paragraph);
            xml += `${indent}  <para>${content}﻿</para>\n`;
        }
    }

    xml += `${indent}</${admonition.admonType}>\n\n`;
    return xml;
}

// Convert table to Paligo format
function convertTable(lines, indent = '  ') {
    if (lines.length < 2) return '';

    const rows = lines.map(line => {
        return line.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell !== '');
    });

    if (rows.length < 2) return '';

    const headerRow = rows[0];
    const bodyRows = rows.slice(2);
    const tableId = generateTableId();

    let xml = `${indent}<informaltable xml:id="${tableId}">\n`;

    // Table header
    xml += `${indent}  <thead>\n${indent}    <tr>\n`;
    for (const cell of headerRow) {
        const content = processInlineFormatting(cell);
        xml += `${indent}      <th>\n${indent}        <para>${content}</para>\n${indent}      </th>\n`;
    }
    xml += `${indent}    </tr>\n${indent}  </thead>\n`;

    // Table body
    if (bodyRows.length > 0) {
        xml += `${indent}  <tbody>\n`;
        for (const row of bodyRows) {
            xml += `${indent}    <tr>\n`;
            for (const cell of row) {
                const content = processInlineFormatting(cell);
                xml += `${indent}      <td>\n${indent}        <para>${content}</para>\n${indent}      </td>\n`;
            }
            xml += `${indent}    </tr>\n`;
        }
        xml += `${indent}  </tbody>\n`;
    }

    xml += `${indent}</informaltable>\n\n`;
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

        // Automatically convert to XML
        try {
            const xml = convertMarkdownToDocBook(e.target.result);
            outputXml.value = xml;
            copyBtn.disabled = false;
            downloadBtn.disabled = false;
            showStatus(`Converted: ${file.name} → DocBook XML`, 'success');
        } catch (error) {
            showStatus('Conversion error: ' + error.message, 'error');
        }
    };
    reader.onerror = () => {
        showStatus('Error reading file', 'error');
    };
    reader.readAsText(file);
}

// Auto-convert on paste
inputMarkdown.addEventListener('paste', (e) => {
    // Use setTimeout to allow the paste to complete before converting
    setTimeout(() => {
        const markdown = inputMarkdown.value.trim();
        if (markdown) {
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
        }
    }, 10);
});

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
        // Fallback for browsers without clipboard API or when not in secure context
        try {
            outputXml.select();
            const successful = document.execCommand('copy');
            if (successful) {
                copyIndicator.classList.add('show');
                setTimeout(() => {
                    copyIndicator.classList.remove('show');
                }, 2000);
            } else {
                showStatus('Please manually select and copy the text', 'error');
            }
        } catch (fallbackError) {
            showStatus('Copy failed. Please manually select and copy the text', 'error');
        }
    }
});

// Download button
downloadBtn.addEventListener('click', () => {
    const xml = outputXml.value;
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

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
