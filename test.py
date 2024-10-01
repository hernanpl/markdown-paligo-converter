import requests
import json
import time

p_session = requests.Session()
p_url = "https://fake-json-api.mock.beeceptor.com/companies"
response = p_session.get(p_url).json()
print( json.dumps(response, indent=4) )
