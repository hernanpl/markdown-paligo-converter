import requests
import json
import os

def post_url(url, inputBody):
	response = p_session.post(url, json=inputBody)
	while response.status_code == 429:
		print('waiting 60 seconds for rating limiting ...')
		time.sleep(60)
		response = p_session.post(url, json=inputBody)

	if response.status_code == 201 and response.headers.get('content-type') == 'application/json':
		response = response.json()
	else:
		print(response)
		exit(0)
	return response

def get_url(url):
	response = p_session.get(url)
	while response.status_code == 429:
		print('waiting 60 seconds for rating limiting ...')
		time.sleep(60)
		response = p_session.get(url)

	if response.status_code != requests.codes.ok:
		return response
	
	try:
		response  = response.json()

	finally:
		return response

def get_taxonomies():
	taxo = {}
	url = f'{p_url}/search'
	inputBody = {"resource": "taxonomies", "per_page": 100, "page": 1}
	pages = post_url(url, inputBody)
	for page in pages['items']:
		taxo[ page['id'] ] = page['parent'] if not page['parent'] == '' else page['title']
	for tt in taxo.items():
		if isinstance(tt[1], int):
			taxo[tt[0]] = taxo[tt[1]]
	return taxo

# Get the value of an environment variable
PALIGO_TOKEN = os.environ.get('PALIGO_TOKEN')
PALIGO_USER = os.environ.get('PALIGO_USER')

p_session = requests.Session()
p_session.auth = requests.auth.HTTPBasicAuth(PALIGO_USER, PALIGO_TOKEN)
p_url = "https://sonatype.paligoapp.com/api/v2"


taxo = get_taxonomies()
with open('taxonomies.json', 'w') as f:
	f.write( json.dumps(taxo) )


pages = []
current_page = 1
publication_ID = 135971 # help site
url = f'{p_url}/search'

while True:
	inputBody = {
		"resource": "forks",
		"per_page": 50, 
		"page": current_page,
		"where": [{
			"operator": "equals",
			"property": "root_document",
			"value": publication_ID
		}]
	}
	page = post_url(url, inputBody)
	total_pages = page["total_pages"]
	pages.extend( page["items"])

	print("current_page: ", current_page, 
		" total: ", total_pages, 
		" items: ", len(page["items"]))
	if current_page >= total_pages:
		break
	current_page += 1

with open('output.json', 'w') as f:
	f.write( json.dumps(pages) )
