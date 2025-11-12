#!/usr/bin/env python3
"""
Markdown to Paligo-ready DocBook 5.0 Converter

Usage:
    python md_to_paligo.py input.md output.xml

Features:
- Converts Markdown to clean DocBook 5.0 XML
- No DOCTYPE declaration (Paligo compatible)
- Preserves headings, lists, links, emphasis, code blocks
- Handles tables and images
- Converts to Paligo-specific table format (tr/td instead of row/entry)
- Ready for copy-paste into Paligo
"""

import sys
import subprocess
import os
import re
import uuid
from pathlib import Path


def convert_tables_to_paligo_format(content):
    """
    Convert standard DocBook tables to Paligo's preferred format.

    Paligo uses HTML-style table elements (tr, td, th) instead of
    standard DocBook elements (row, entry).
    """

    # Pattern to match informaltable blocks
    table_pattern = re.compile(
        r'<informaltable>(.*?)</informaltable>',
        re.DOTALL
    )

    def convert_single_table(match):
        table_content = match.group(1)

        # Generate unique ID for the table
        table_id = f"table-{uuid.uuid4().hex[:12]}"

        # Extract tgroup attributes
        tgroup_match = re.search(r'<tgroup cols="(\d+)">', table_content)
        if not tgroup_match:
            return match.group(0)  # Return original if no tgroup found

        # Remove tgroup, colspec elements (not needed in Paligo format)
        table_content = re.sub(r'<tgroup[^>]*>.*?</tgroup>', '', table_content, flags=re.DOTALL)
        table_content = re.sub(r'<colspec[^>]*/?>', '', table_content)

        # Convert thead section
        thead_pattern = re.compile(r'<thead>(.*?)</thead>', re.DOTALL)
        thead_match = thead_pattern.search(match.group(1))

        thead_html = ""
        if thead_match:
            thead_content = thead_match.group(1)
            # Convert row to tr and entry to th
            thead_content = re.sub(r'<row>', '<tr>', thead_content)
            thead_content = re.sub(r'</row>', '</tr>', thead_content)

            # Convert entry elements to th with para wrapper
            def entry_to_th(entry_match):
                entry_content = entry_match.group(1).strip()
                # Remove existing para tags if present
                entry_content = re.sub(r'<para>(.*?)</para>', r'\1', entry_content, flags=re.DOTALL)
                return f'<th>\n              <para>{entry_content}</para>\n            </th>'

            thead_content = re.sub(r'<entry>(.*?)</entry>', entry_to_th, thead_content, flags=re.DOTALL)
            thead_html = f'<thead>\n          {thead_content.strip()}\n        </thead>'

        # Convert tbody section
        tbody_pattern = re.compile(r'<tbody>(.*?)</tbody>', re.DOTALL)
        tbody_match = tbody_pattern.search(match.group(1))

        tbody_html = ""
        if tbody_match:
            tbody_content = tbody_match.group(1)
            # Convert row to tr and entry to td
            tbody_content = re.sub(r'<row>', '<tr>', tbody_content)
            tbody_content = re.sub(r'</row>', '</tr>', tbody_content)

            # Convert entry elements to td with para wrapper
            def entry_to_td(entry_match):
                entry_content = entry_match.group(1).strip()
                # Remove existing para tags if present
                entry_content = re.sub(r'<para>(.*?)</para>', r'\1', entry_content, flags=re.DOTALL)
                return f'<td>\n              <para>{entry_content}</para>\n            </td>'

            tbody_content = re.sub(r'<entry>(.*?)</entry>', entry_to_td, tbody_content, flags=re.DOTALL)
            tbody_html = f'<tbody>\n          {tbody_content.strip()}\n        </tbody>'

        # Build the new table
        new_table = f'<informaltable xml:id="{table_id}">\n        {thead_html}\n        {tbody_html}\n      </informaltable>'

        return new_table

    # Replace all tables
    content = table_pattern.sub(convert_single_table, content)

    return content


def generate_paligo_section_header(title):
    """Generate a Paligo-compatible section header with proper attributes"""
    # Generate a UUID for the section
    section_id = f"UUID-{uuid.uuid4()}"

    # Create a slug from the title for xml:id
    xml_id = title.lower().replace(' ', '-').replace('(', '').replace(')', '').replace('.', '')

    return f'''<?xml version="1.0"?>
<section xmlns="http://docbook.org/ns/docbook" xmlns:xinfo="http://ns.expertinfo.se/cms/xmlns/1.0" version="5.0" xml:lang="en" xml:id="{xml_id}" xinfo:resource="{section_id}" xinfo:resource-type="component">
  <title>{title}</title>'''


def convert_markdown_to_docbook(input_file, output_file):
    """
    Convert Markdown file to Paligo-ready DocBook 5.0 XML

    Args:
        input_file: Path to input .md file
        output_file: Path to output .xml file
    """

    # Check if input file exists
    if not os.path.exists(input_file):
        print(f"Error: Input file '{input_file}' not found")
        sys.exit(1)

    # Check if pandoc is installed
    try:
        subprocess.run(['pandoc', '--version'], capture_output=True, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("Error: Pandoc is not installed")
        print("Install with: brew install pandoc (macOS) or visit https://pandoc.org/installing.html")
        sys.exit(1)

    # Convert with pandoc
    print(f"Converting {input_file} to DocBook 5.0...")

    try:
        # Run pandoc conversion
        result = subprocess.run([
            'pandoc',
            '--from', 'markdown',
            '--to', 'docbook5',
            '--standalone',
            '--wrap=preserve',  # Preserve line wrapping
            input_file,
            '-o', output_file
        ], capture_output=True, text=True, check=True)

        print(f"✓ Initial conversion complete")

    except subprocess.CalledProcessError as e:
        print(f"Error during conversion: {e.stderr}")
        sys.exit(1)

    # Post-process for Paligo compatibility
    print("✓ Removing DOCTYPE declaration...")
    print("✓ Converting to Paligo section structure...")
    print("✓ Converting to Paligo table format...")
    print("✓ Replacing images with placeholders...")

    with open(output_file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove DOCTYPE line
    lines = content.split('\n')
    filtered_lines = [line for line in lines if not line.strip().startswith('<!DOCTYPE')]
    content = '\n'.join(filtered_lines)

    # Extract the document title from the first section
    section_title_pattern = re.compile(
        r'<section[^>]*>\s*<title>([^<]+)</title>',
        re.DOTALL
    )
    section_match = section_title_pattern.search(content)

    if section_match:
        doc_title = section_match.group(1)

        # Replace the entire article/section structure with Paligo-compatible section
        # First, remove everything up to and including the first section opening and title
        content = section_title_pattern.sub('', content, count=1)

        # Remove the article wrapper if present
        content = re.sub(r'<\?xml[^>]*\?>\s*', '', content)
        content = re.sub(r'<article[^>]*>', '', content)
        content = re.sub(r'<info>.*?</info>', '', content, flags=re.DOTALL)
        content = re.sub(r'</article>', '', content)

        # Remove the closing </section> tag that corresponds to the first section wrapper
        # Find the last </section> and remove it
        content = re.sub(r'</section>\s*$', '', content.rstrip())

        # Generate proper Paligo header
        paligo_header = generate_paligo_section_header(doc_title)

        # Combine header with content
        content = paligo_header + '\n' + content.strip() + '\n</section>'

    # Replace image references with placeholders
    # Match both figure/mediaobject and inline mediaobject patterns
    image_counter = [1]  # Use list to maintain counter in nested function

    def replace_image(match):
        placeholder = f'[Image {image_counter[0]}]'
        image_counter[0] += 1
        return f'<para>{placeholder}</para>'

    # Replace figures with images
    content = re.sub(
        r'<figure>.*?</figure>',
        replace_image,
        content,
        flags=re.DOTALL
    )

    # Replace standalone mediaobjects
    content = re.sub(
        r'<mediaobject>.*?</mediaobject>',
        replace_image,
        content,
        flags=re.DOTALL
    )

    # Replace inline images
    content = re.sub(
        r'<inlinemediaobject>.*?</inlinemediaobject>',
        '[Image]',
        content,
        flags=re.DOTALL
    )

    # Fix literallayout in list items - convert to para
    # Match <literallayout>content</literallayout> and replace with <para>content</para>
    def fix_literallayout(match):
        list_content = match.group(0)
        # Replace literallayout with para inside the listitem
        list_content = re.sub(
            r'<literallayout[^>]*>(.*?)</literallayout>',
            r'<para>\1</para>',
            list_content,
            flags=re.DOTALL
        )
        return list_content

    content = re.sub(
        r'<listitem>.*?</listitem>',
        fix_literallayout,
        content,
        flags=re.DOTALL
    )

    # Convert tables to Paligo format
    content = convert_tables_to_paligo_format(content)

    # Write back
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"✓ Conversion complete: {output_file}")
    print("\nFile is ready to copy and paste into Paligo!")

    # Print file info
    file_size = os.path.getsize(output_file)
    with open(output_file, 'r', encoding='utf-8') as f:
        line_count = sum(1 for _ in f)

    print(f"\nOutput file stats:")
    print(f"  - Size: {file_size:,} bytes")
    print(f"  - Lines: {line_count:,}")

    return True


def main():
    """Main entry point"""

    if len(sys.argv) != 3:
        print("Markdown to Paligo-ready DocBook 5.0 Converter")
        print("\nUsage:")
        print("  python md_to_paligo.py input.md output.xml")
        print("\nExample:")
        print("  python md_to_paligo.py briefing.md briefing-paligo.xml")
        sys.exit(1)

    input_file = sys.argv[1]
    output_file = sys.argv[2]

    # Validate file extensions
    if not input_file.endswith('.md'):
        print("Warning: Input file should have .md extension")

    if not output_file.endswith('.xml'):
        print("Warning: Output file should have .xml extension")

    # Run conversion
    convert_markdown_to_docbook(input_file, output_file)


if __name__ == '__main__':
    main()
