import os
import requests
import shutil
from bs4 import BeautifulSoup

def embed_iframes_in_folder(input_folder, output_folder):
    html_files_with_iframes = []
    html_files_with_links = []  # Keep track of files with modified links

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
                #First, find all the iframes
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

                # Then, find all external links in <a> tags
                external_links = soup.find_all('a', href=True, target='_blank')
                for link in external_links:
                    original_url = link['href']
                    if link.string:
                        link.replace_with(f"{link.string} ({original_url})")
                    else:  # If the link has no text 
                        if link.img:  # Check if there's an <img> tag inside
                            img_tag = link.img
                            link.replace_with(img_tag)
                            img_tag.insert_after(f" ({original_url})")
                        else:  # If it's not an image link
                            link.replace_with(f"({original_url})")  # Just replace with the URL
                    html_files_with_links.append(filepath)  # Add to the list if links are modified

                with open(output_filepath, 'w') as f:
                    f.write(str(soup))
                print(f"    - Saved modified file to: {output_filepath}")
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

    # Inform the user about modified links
    if html_files_with_links:
        print(f"\n{len(html_files_with_links)} HTML files with external links modified:")
        for filepath in html_files_with_links:
            print(f"- {filepath}")
    else:
        print("\nNo HTML files with external links found in the folder.")

# Example usage:
input_folder = 'html_old'
output_folder = 'html_new'
embed_iframes_in_folder(input_folder, output_folder)
