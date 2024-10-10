import json
import os
from algoliasearch.search_client import SearchClient
# pip install --upgrade algoliasearch

search_data = "./help_site.json"

with open(search_data, 'r') as f:
    site = json.loads(f.read())

ALGOLIA_TOKEN = os.environ.get('ALGOLIA_TOKEN')
ALGOLIA_USER = os.environ.get('ALGOLIA_USER')

client = SearchClient.create(ALGOLIA_USER, ALGOLIA_TOKEN)
index = client.init_index('help-site')
index.clear_objects()
index.save_objects(site, {'autoGenerateObjectIDIfNotExist': True})
