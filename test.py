import requests
import json
import time

p_session = requests.Session()
p_url = "https://google.com"
response = p_session.get(p_url)
print( json.dumps(response, indent=4) )
