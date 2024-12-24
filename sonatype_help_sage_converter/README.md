# Sonatype Help SAGE Converter

This Python script automates the process of preparing Sonatype Help documentation for use in air-gapped environments such as SAGE/NDE.

Sonatype Help frequently uses external links and iframes to display content like release notes and compatibility information. This content is inaccessible in offline environments. Manually modifying the HTML files to make them SAGE-ready would be time-consuming and prone to errors.

This script solves this problem by automatically scanning the HTML export from Paligo, embedding iframe content directly into the HTML files, and modifying external links to ensure offline accessibility.

## Features

* **Iframe Embedding:** Fetches and embeds the content of iframes found in HTML files, making them viewable offline.
* **External Link Conversion:** Converts external links (`target="_blank"`) to plain text, including the URL in parentheses for reference. This ensures that users in a SAGE environment can still see and copy the URLs even though they cannot click on them.
* **Image Link Handling:**  Handles links within images correctly, preserving the image and adding the URL as text.
* **Folder Mirroring:** Preserves the original Paligo folder structure in the output folder.
* **Non-HTML File Copying:** Copies all files that are not HTML files to the output folder without modification.
* **Air-Gapped Environment Ready:** Specifically designed to make Sonatype Help documentation accessible in secure, offline environments.

## Requirements

* Python 3.7 or later
* `requests` library
* `beautifulsoup4` library

## Installation

It is recommended to run this script in a virtual environment to avoid dependency conflicts. Here's how:

1. **Create a virtual environment:**
	```console
	python3 -m venv .venv 
	```
2.  **Activate the virtual environment:**
	```console
	source .venv/bin/activate
	```
3.  **Install the required libraries using pip:**
	```console
	pip install requests beautifulsoup4 requests
	```
## Usage

1.  **Save the script:** Save the script as a Python file named `sonatype_help_sage_converter.py`.
2. **Make script executable:**
	```console
	chmod u+x sonatype_help_sage_converter.py
	```
3.  **Create folders:**
    -   Create an input folder (e.g., `html_old`) and place your unzipped Paligo publication files there.
    -   Create an output folder (e.g., `html_new`) where the modified files will be saved for SAGE use.
4.  **Update paths:** In the script, update the `input_folder` and `output_folder` variables with the correct paths to your folders:
    ```
    # Example usage:
    input_folder = 'html_old' 
    output_folder = 'html_new'
    
    ```
5.  **Run the script:** Execute the script from your terminal:
    ```
    python sonatype_help_sage_converter.py
    ```
