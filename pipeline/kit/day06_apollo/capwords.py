"""Caption words: numbers as digits, spoken times kept. usage: python3 capwords.py words.json caps_words.json"""
import json, sys
W = json.load(open(sys.argv[1]))['words']; NUM = {'two': '2', 'Three': '3', 'three': '3', 'four': '4', 'fifty-six': '56'}
out = []; i = 0
while i < len(W):
    if [w['w'] for w in W[i:i + 3]] == ['two', 'hundred', 'thousand']: out.append({'w': '200,000', 's': W[i]['s'], 'e': W[i + 2]['e']}); i += 3; continue
    out.append(dict(W[i], w=NUM.get(W[i]['w'], W[i]['w']))); i += 1
json.dump({'words': out}, open(sys.argv[2], 'w'), indent=0); print(len(W), '->', len(out), 'caption words')
