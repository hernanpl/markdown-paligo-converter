# HTML Iframe Renderer for SAGE Help docs

This Python script is designed to prepare Sonatype Help documentation for use in air-gapped environments. Sonatype Help utilizes iframes to display various content types, such as release notes and compatibility information, which are inaccessible offline to SAGE clients. This script addresses this issue by processing the HTML files of an exported Paligo publication, embedding the content of iframes directly into the HTML to enable offline viewing. It also mirrors the folder structure and copies all non-HTML files to the output folder, ensuring the new folder is ready for use.

## Features

- **Iframe Embedding:** Fetches and embeds the content of iframes found in HTML files, making them viewable offline.  
- **Folder Mirroring:** Preserves the original folder structure in the output folder.  
- **Non-HTML File Copying:** Copies all files that are not HTML files to the output folder without modification.  
- **Air-Gapped Environment Ready:** Specifically designed to make Sonatype Help documentation accessible in secure, offline environments.

## Requirements

- Python 3.7 or later  
- `requests` library  
- `beautifulsoup4` library

## Installation

1. Make sure you have Python installed. You can download it from [python.org](https://www.python.org/).  
2. Install the required libraries using pip:

```
pip install requests beautifulsoup4
```

## Usage

1. **Save the script:** Save the script as a Python file (e.g., `iframe_renderer.py`).  
2. **Create folders:**  
   - Create an input folder (`html_old` in the example) and place your unzipped Paligo publication files there.  
   - Create an output folder (`html_new` in the example) where the modified files will be saved for SAGE use.  
3. **Update paths:**  
   - In the script, update the `input_folder` and `output_folder` variables with the correct paths to your folders.  
4. **Run the script:** Execute the script from your terminal:

```
python iframe_renderer.py
```

## Example

```py
# Example usage:
input_folder = 'html_old' 
output_folder = 'html_new'
embed_iframes_in_folder(input_folder, output_folder)
```

