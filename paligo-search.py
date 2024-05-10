import requests
import json
import time

# tracking how long the script takes to run
start = time.time()

# for debugging output
def pp(doc):
	print( json.dumps(doc, indent=4) )

def post_url(url, inputBody):
	response = p_session.post(url, json=inputBody)
  # returned code 429 is rate limiting from Paligo
  # we can make 50 calls a minute so we wait a minute when the limit is hit
	while response.status_code == 429:
		print('waiting 60 seconds for rating limiting ...')
		time.sleep(60)
		response = p_session.post(url, json=inputBody)
    
  # we need the json object from the results 
	if response.status_code == 201 and response.headers.get('content-type') == 'application/json':
		response = response.json()

  # to catch weird errors when the data isn't what we are expecting 
	if not 'total_pages' in response.keys():
		print(response)
		exit(0)

	return response

p_session = requests.Session()
p_session.auth = requests.auth.HTTPBasicAuth("ctolo@sonatype.com", 'DBF9DFC3ABB8B804463E2D1D9512C77119B077DC')
p_url = "https://sonatype.paligoapp.com/api/v2"

pages = [] # to hold results in memory before dumping them into a file
current_page = 1
publication_ID = 135971 # help site topic ID
url = f'{p_url}/search' # Paligo search endpoint

# we will keep requesting pages until we hit the total_pages
while True:
	inputBody = {
		"resource": "forks",
		"per_page": 100, 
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

  # Just outputting to show that something is happening, search takes awhile for each request.
	print("current_page: ", current_page, " total: ", total_pages, " items: ", len(page["items"]))
	if current_page >= total_pages:
		break
	current_page += 1

# dump the results to a file.
with open('output.json', 'w') as f:
	f.write( json.dumps(pages) )

# so how long did this take?
end = time.time()
total_time = end - start
print("\n"+ str(total_time))
