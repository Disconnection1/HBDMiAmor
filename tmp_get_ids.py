import urllib.parse, urllib.request, json
key = 'AIzaSyBgzC_-qujz5IvP8VRe5VXcUfR6jJL8_QE'
queries = [
    'So Easy (To Fall In Love) Olivia Dean',
    'Manchild Sabrina Carpenter',
    'Love Me Not Ravyn Lenae',
    "That's So True Gracie Abrams",
    'The Fate of Ophelia Taylor Swift',
]
for q in queries:
    url = 'https://www.googleapis.com/youtube/v3/search?' + urllib.parse.urlencode({
        'part': 'snippet',
        'q': q,
        'type': 'video',
        'maxResults': '1',
        'key': key,
    })
    try:
        with urllib.request.urlopen(url, timeout=15) as r:
            data = json.load(r)
            item = data['items'][0]
            print(q)
            print(item['id']['videoId'])
            print(item['snippet']['title'])
            print('---')
    except Exception as e:
        print('ERROR', q, e)
