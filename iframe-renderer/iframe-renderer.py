import os
import requests
import shutil
from bs4 import BeautifulSoup

def embed_iframes_in_folder(input_folder, output_folder):
   
    html_files_with_iframes = []

    print("Scanning Paligo's publication folder for HTML files...")

    for root, _, files in os.walk(input_folder):
        for filename in files:
            filepath = os.path.join(root, filename)

            # Create the corresponding subfolders in the output folder
            relative_path = os.path.relpath(filepath, input_folder)
            output_filepath = os.path.join(output_folder, relative_path)
            os.makedirs(os.path.dirname(output_filepath), exist_ok=True)

            if filename.endswith(".html"):
                print(f"  - Checking: {filepath}")

                with open(filepath, 'r') as f:
                    soup = BeautifulSoup(f, 'html.parser')

                iframes = soup.find_all('iframe')
                if iframes:
                    html_files_with_iframes.append(filepath)
                    print(f"    - Found iframes in: {filepath}")

                    for iframe in iframes:
                        try:
                            src = iframe['src']
                            print(f"      - Fetching iframe content from: {src}")
                            response = requests.get(src)
                            response.raise_for_status()

                            iframe_soup = BeautifulSoup(response.content, 'html.parser')
                            iframe.replace_with(iframe_soup.body)

                        except requests.exceptions.RequestException as e:
                            print(f"      - Error fetching iframe content from {src} in {filepath}: {e}")

                    with open(output_filepath, 'w') as f:
                        f.write(str(soup))
                    print(f"    - Saved modified file to: {output_filepath}")
                else: 
                    # Copy HTML files without iframes
                    shutil.copy2(filepath, output_filepath) 
                    print(f"    - Copied HTML file (no iframes) to: {output_filepath}")
            else:
                # Copy non-HTML files
                shutil.copy2(filepath, output_filepath)
                print(f"  - Copied file to: {output_filepath}")

    if html_files_with_iframes:
        print(f"\n{len(html_files_with_iframes)} HTML files found with iframe content:")
        for filepath in html_files_with_iframes:
            print(f"- {filepath}")
    else:
        print("\nNo HTML files with iframes found in the folder.")

# Example usage:
input_folder = 'html_old' 
output_folder = 'html_new'
embed_iframes_in_folder(input_folder, output_folder)
