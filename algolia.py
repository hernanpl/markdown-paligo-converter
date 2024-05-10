import json
from algoliasearch.search_client import SearchClient
# pip install --upgrade algoliasearch

search_data = "./help_site.json"

with open(search_data, 'r') as f:
    site = json.loads(f.read())

client = SearchClient.create('92C8QC4EC7','bb92f98667e346b10040555dda5f9d0f')
index = client.init_index('help-site')
index.clear_objects()
index.save_objects(site, {'autoGenerateObjectIDIfNotExist': True})
