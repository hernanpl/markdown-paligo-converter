#!/usr/bin/env node
/**
 * Markdown to Paligo DocBook 5.0 Converter
 * Converts Google Docs exported Markdown to Paligo-ready DocBook XML
 */

import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Clean text
function cleanText(text) {
  if (!text) return '';
  return text.trim();
}

class MarkdownToDocBookConverter {
  constructor() {
    this.imageRefs = new Map();
    this.currentImageIndex = 1;
    this.firstH1Processed = false;
  }

  // Parse the markdown and convert to DocBook
  convert(markdown) {
    const lines = markdown.split('\n');

    // Extract the first H1 as the document title
    let documentTitle = '';
    let contentStartIndex = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const trimmed = lines[idx].trim();
      if (trimmed.startsWith('# ')) {
        documentTitle = trimmed.substring(2).trim().replace(/\\(.)/g, '$1');
        contentStartIndex = idx + 1;
        break;
      }
    }

    let xml = this.generateHeader(documentTitle);

    let i = contentStartIndex;
    let inTable = false;
    let tableBuffer = [];
    let inCodeBlock = false;
    let codeBuffer = [];
    let codeLang = '';
    let inList = false;
    let listBuffer = [];
    let listLevel = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmedLine = line.trim();

      // Handle code blocks
      if (trimmedLine.startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLang = trimmedLine.substring(3).trim();
          codeBuffer = [];
        } else {
          inCodeBlock = false;
          xml += this.generateCodeBlock(codeBuffer.join('\n'), codeLang);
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
      if (trimmedLine.startsWith('|') && !inTable) {
        inTable = true;
        tableBuffer = [];
      }

      if (inTable) {
        if (trimmedLine.startsWith('|')) {
          tableBuffer.push(line);
        } else {
          // End of table
          xml += this.generateTable(tableBuffer);
          tableBuffer = [];
          inTable = false;
          continue; // Process current line again
        }
        i++;
        continue;
      }

      // Handle lists
      const listMatch = line.match(/^(\s*)([\*\-]|\d+\.)\s+(.+)$/);
      if (listMatch) {
        const [, indent, marker, content] = listMatch;
        const currentLevel = Math.floor(indent.length / 2);

        if (!inList) {
          inList = true;
          listLevel = currentLevel;
          listBuffer = [];
        }

        listBuffer.push({ level: currentLevel, marker, content, indent });
        i++;
        continue;
      } else if (inList && trimmedLine === '') {
        // Empty line might end list, but check next line
        if (i + 1 < lines.length && !lines[i + 1].match(/^(\s*)([\*\-]|\d+\.)\s+/)) {
          xml += this.generateList(listBuffer);
          listBuffer = [];
          inList = false;
        }
        i++;
        continue;
      } else if (inList) {
        // Non-list line, end list
        xml += this.generateList(listBuffer);
        listBuffer = [];
        inList = false;
        continue; // Process current line again
      }

      // Handle horizontal rules
      if (trimmedLine === '---' || trimmedLine === '***') {
        // In DocBook, we can use a bridgehead or just skip
        xml += '\n';
        i++;
        continue;
      }

      // Handle headings
      if (trimmedLine.startsWith('#')) {
        const level = trimmedLine.match(/^#+/)[0].length;
        const title = trimmedLine.substring(level).trim().replace(/\\(.)/g, '$1');
        xml += this.generateHeading(title, level);
        i++;
        continue;
      }

      // Handle admonitions (Note: and Warning:)
      const admonitionMatch = trimmedLine.match(/^\*\*(Note|Warning):\s*(.+?)\*\*$/);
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

        xml += this.generateAdmonition(admonType.toLowerCase(), title, admonitionContent);
        continue;
      }

      // Handle paragraphs and inline formatting
      if (trimmedLine !== '') {
        xml += this.generateParagraph(trimmedLine);
      }

      i++;
    }

    // Handle any remaining buffers
    if (inTable) {
      xml += this.generateTable(tableBuffer);
    }
    if (inList) {
      xml += this.generateList(listBuffer);
    }
    if (inCodeBlock) {
      xml += this.generateCodeBlock(codeBuffer.join('\n'), codeLang);
    }

    xml += this.generateFooter();
    return xml;
  }

  generateHeader(title) {
    const cleanTitle = title ? this.processInlineFormatting(title) : '';
    return `<?xml version="1.0" encoding="UTF-8"?>
<article xmlns="http://docbook.org/ns/docbook"
         xmlns:xlink="http://www.w3.org/1999/xlink"
         version="5.0"
         xml:lang="en">
  <info>
    <title>${cleanTitle}</title>
  </info>

`;
  }

  generateFooter() {
    return `</article>
`;
  }

  generateHeading(title, level) {
    const cleanTitle = this.processInlineFormatting(title);

    // First H1 is handled as document title, subsequent H1s become sections
    if (level === 1) {
      if (this.firstH1Processed) {
        // Subsequent H1s become top-level sections
        return `  <section>
    <title>${cleanTitle}</title>

`;
      } else {
        // First H1 is already used as document title, skip it
        this.firstH1Processed = true;
        return '';
      }
    } else if (level === 2) {
      return `  <section>
    <title>${cleanTitle}</title>

`;
    } else if (level > 2) {
      // Nested sections for h3 and beyond
      const indent = '  '.repeat(Math.min(level, 4));
      return `${indent}<section>
${indent}  <title>${cleanTitle}</title>

`;
    }
    return '';
  }

  generateParagraph(text) {
    // Skip lines that are base64 image data references
    if (text.match(/^\[.+\]:\s*<data:image/) || text.match(/<data:image\/.+base64,/)) {
      return ''; // Skip entire base64 image lines
    }
    const processed = this.processInlineFormatting(text);
    return `  <para>${processed}</para>

`;
  }

  processInlineFormatting(text) {
    let result = text;

    // Skip base64 image data URLs (from Google Docs exports)
    // These are extremely long data: URLs that bloat the output file
    if (text.match(/^\[.+\]:\s*<data:image/) || text.match(/<data:image\/[^>]+base64,[^>]+>/)) {
      return ''; // Ignore base64 image data lines
    }

    // Handle image references like ![][image1] or ![alt text][image1]
    result = result.replace(/!\[([^\]]*)\]\[([^\]]+)\]/g, (_, alt, ref) => {
      const index = this.imageRefs.get(ref) || this.currentImageIndex;
      if (!this.imageRefs.has(ref)) {
        this.imageRefs.set(ref, this.currentImageIndex++);
      }
      return `[Image ${index}]`;
    });

    // Handle links [text](url) - capture before escaping
    // Skip base64 data:image URLs from Google Docs
    result = result.replace(/\[([^\]]+)\]\(([^\)]+)\)/g, (match, text, url) => {
      if (url.startsWith('data:image/')) {
        return ''; // Skip base64 image URLs
      }
      return `§§§LINK§${url}§${text}§§§`;
    });

    // Handle inline code `code` (do this before bold/italic to avoid conflicts)
    result = result.replace(/`([^`]+)`/g, '§§§CODE§$1§§§');

    // Handle bold **text** or __text__ (use more greedy matching)
    result = result.replace(/\*\*(.+?)\*\*/g, '§§§BOLD§$1§§§');
    result = result.replace(/__(.+?)__/g, '§§§BOLD§$1§§§');

    // Handle italic *text* or _text_ (but avoid underscores in middle of words)
    result = result.replace(/\*(.+?)\*/g, '§§§ITALIC§$1§§§');
    result = result.replace(/\b_(.+?)_\b/g, '§§§ITALIC§$1§§§');

    // Now escape XML special characters
    result = escapeXml(result);

    // Convert placeholders to actual XML tags
    result = result.replace(/§§§IMG§([^§]+)§§§/g, '<inlinemediaobject><imageobject><imagedata fileref="$1" /></imageobject></inlinemediaobject>');
    result = result.replace(/§§§LINK§([^§]+)§([^§]+)§§§/g, '<link xlink:href="$1">$2</link>');
    result = result.replace(/§§§BOLD§([^§]+)§§§/g, '<emphasis role="bold">$1</emphasis>');
    result = result.replace(/§§§ITALIC§([^§]+)§§§/g, '<emphasis>$1</emphasis>');
    result = result.replace(/§§§CODE§([^§]+)§§§/g, '<code>$1</code>');

    return result;
  }

  generateCodeBlock(code, language) {
    const escapedCode = escapeXml(code);
    const langAttr = language ? ` language="${escapeXml(language)}"` : '';

    return `  <programlisting${langAttr}>${escapedCode}</programlisting>

`;
  }

  generateList(items) {
    if (items.length === 0) return '';

    // Determine if ordered or unordered
    const isOrdered = /^\d+\./.test(items[0].marker);

    if (isOrdered) {
      // Numbered lists become <procedure> with <step> elements
      let xml = `  <procedure>
`;

      for (const item of items) {
        const content = this.processInlineFormatting(item.content);
        xml += `    <step>
      <para>${content}</para>
    </step>
`;
      }

      xml += `  </procedure>

`;

      return xml;
    } else {
      // Bulleted lists remain <itemizedlist> with <listitem> elements
      let xml = `  <itemizedlist>
`;

      for (const item of items) {
        const content = this.processInlineFormatting(item.content);
        xml += `    <listitem>
      <para>${content}</para>
    </listitem>
`;
      }

      xml += `  </itemizedlist>

`;

      return xml;
    }
  }

  generateAdmonition(admonType, title, content) {
    // Generate unique ID for the admonition
    const admonId = admonType + '-id' + Math.random().toString().slice(2, 17);
    const processedTitle = this.processInlineFormatting(title);

    let xml = `  <${admonType} xml:id="${admonId}">
    <title><emphasis role="strong">${processedTitle}</emphasis>﻿</title>
`;

    // Process content paragraphs
    for (const paragraph of content) {
      if (paragraph.trim() !== '') {
        const processedContent = this.processInlineFormatting(paragraph);
        xml += `    <para>${processedContent}﻿</para>
`;
      }
    }

    xml += `  </${admonType}>

`;

    return xml;
  }

  generateTable(lines) {
    if (lines.length < 2) return '';

    // Parse table rows
    const rows = lines.map(line => {
      return line.split('|')
        .map(cell => cell.trim())
        .filter(cell => cell !== '');
    });

    // First row is header, second row is separator, rest are body
    const headerRow = rows[0];
    const bodyRows = rows.slice(2);

    // Detect alignment from separator row
    const alignments = rows[1].map(cell => {
      if (cell.startsWith(':') && cell.endsWith(':')) return 'center';
      if (cell.endsWith(':')) return 'right';
      return 'left';
    });

    let xml = `  <table>
    <title></title>
    <tgroup cols="${headerRow.length}">
`;

    // Column specifications
    for (let i = 0; i < headerRow.length; i++) {
      const align = alignments[i] || 'left';
      xml += `      <colspec colname="col${i + 1}" align="${align}"/>
`;
    }

    // Table header
    xml += `      <thead>
        <row>
`;
    for (const cell of headerRow) {
      const content = this.processInlineFormatting(cell);
      xml += `          <entry>${content}</entry>
`;
    }
    xml += `        </row>
      </thead>
`;

    // Table body
    if (bodyRows.length > 0) {
      xml += `      <tbody>
`;
      for (const row of bodyRows) {
        xml += `        <row>
`;
        for (const cell of row) {
          const content = this.processInlineFormatting(cell);
          xml += `          <entry>${content}</entry>
`;
        }
        xml += `        </row>
`;
      }
      xml += `      </tbody>
`;
    }

    xml += `    </tgroup>
  </table>

`;

    return xml;
  }
}

// Main function
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('Usage: node converter.js <input.md> [output.xml]');
    console.log('Example: node converter.js document.md output.xml');
    process.exit(1);
  }

  const inputFile = args[0];
  const outputFile = args[1] || inputFile.replace(/\.md$/, '.xml');

  console.log('🚀 Markdown to DocBook Converter\n');
  console.log(`📖 Reading: ${inputFile}`);

  try {
    const markdown = await fs.readFile(inputFile, 'utf-8');

    console.log('🔄 Converting to DocBook XML...\n');

    const converter = new MarkdownToDocBookConverter();
    const xml = converter.convert(markdown);

    await fs.writeFile(outputFile, xml, 'utf-8');

    console.log(`✅ Conversion complete!`);
    console.log(`📄 Output: ${outputFile}\n`);
    console.log('This XML is ready to be imported into Paligo.');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);
