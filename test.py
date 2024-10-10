import requests
import json
import os

# Get the value of an environment variable
PALIGO_TOKEN = os.environ.get('PALIGO_TOKEN')
PALIGO_USER = os.environ.get('PALIGO_USER')

   
p_session = requests.Session()
p_url = "https://fake-json-api.mock.beeceptor.com/companies"
response = p_session.get(p_url)

with open('output.json', 'w') as f:
   # f.write( json.dumps(response.json()) )
   f.write( PALIGO_USER )
