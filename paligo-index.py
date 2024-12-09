from bs4 import BeautifulSoup
import json
import datetime

def pp(doc):
	print( json.dumps(doc, indent=4) )

def cln(name):
	return "".join([ c.lower() if c.isalnum() else "-" for c in name ])

def Breadcrumbs(my_id, my_list):
	for dd in output:
		if dd['id'] == my_id:
			name = dd['document']['name']
			my_list.insert(0, name)
			if dd["parent"] != dd["root_document"]:
				Breadcrumbs(dd['parent'], my_list)

def process_taxonomies(taxonomies):
	# We need to add any top-level categories here manually.
	kk = {'Products':[],'Keywords':[],'Nexus':[]}
	for tt in taxonomies:
		kk[ taxo[ str(tt['id'])] ].append(tt['title'])
	return kk

with open("taxonomies.json", "r+") as f:
	taxo = json.load(f) # this is all the pages from the site.

# This output was generated using the paligo-search.py script/
with open("output.json", "r+") as f:
	output = json.load(f) # this is all the pages from the site.

index = []

for doc in output:
	content = doc['document']['content']
	soup = BeautifulSoup(content, 'xml')
	depth = doc["depth"]
	position = doc["position"]
	crumbs = []
	Breadcrumbs(doc['id'], crumbs)

	tmp = process_taxonomies(doc['document']['taxonomies'])
	products = tmp['Products']
	keywords = tmp['Keywords']

	pos_page = 1
	pos_section = 1

	sections = soup.find_all('section')
	for data in sections:

		# need to check the section role for 'notinsearch' and skip it
		if 'notinsearch' in data.get("role",""):
			break

		section_id = data.get('xml:id','')
		if pos_section == 1:
			page_uuid = data['xml:id']
			page_id = data.get('xinfo:resource-id', '')
			resource_title = data.get('xinfo:resource-title','')

		title = data.find("title")
		title_id = (title.get("xinfo:text",'') if not title is None else '')
		section_title = (title.text.strip() if not title is None else '')

		paras = data.find_all("para")
		pos_element = 1

		for para in paras:
			for parent in para.parents:
			    if parent is not None and parent.name == 'section':
			    	tmp = parent.find("title")
			    	para_title = (tmp.text.strip() if not tmp is None else '')
			    	break

			if para_title == section_title: 
				# using this to only output para from the section they are found.
				# Otherwise the find all return the paras for nested elements.

				body = para.get_text()
				body = body.replace('\n', '')
				body_char = len(body)
				body_words = len(body.split(' '))
				body_quality = (body_words > 7)

				element_id = para.get("xinfo:text", 0)
				if element_id == 0:
					continue

				url = cln(resource_title) + '.html'
				if para_title != resource_title:
					url = url + '#' + cln(para_title)

				mod_date = datetime.datetime.fromtimestamp(doc['document']['modified_at'])
				is_recent = (mod_date >= (datetime.datetime.now() - datetime.timedelta(days=30)))
				edit_date = str(mod_date).split(' ')[0]

				index.append({
					"depth": depth, 
					"position": position,
					"pos_page": pos_page,
					"pos_section": pos_section,
					"pos_element": pos_element,
					"element_id": element_id,
					"products": products,
					"keywords": keywords,
					"body": body,
					"body_char": body_char,
					"body_words": body_words,
					"body_quality": body_quality,
					"title_id": title_id,
					"section_id": section_id, 
					"title": para_title,
					"breadcrumbs": ' / '.join(crumbs),
					"page": resource_title,
					"page_id":page_id,
					# "page_uuid":page_uuid,
					"modified": edit_date, 
					"recent": is_recent,
					"url": url
				})
				pos_element += 1
				pos_page += 1
		pos_section += 1

with open('help_site.json', 'w') as f:
	f.write( json.dumps(index, indent=4) )

