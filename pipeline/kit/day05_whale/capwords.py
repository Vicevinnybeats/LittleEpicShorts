"""Caption words: numbers as digits, spoken times kept. usage: python3 capwords.py words.json caps_words.json"""
import json, sys
W = json.load(open(sys.argv[1]))['words']
NUM = {'Forty-five': '45', 'Twenty': '20', 'Twenty.': '20.', 'Ten': '10', 'Thirty.': '30.', 'Zero.': '0.'}
out = [dict(w, w=NUM.get(w['w'], w['w'])) for w in W]
json.dump({'words': out}, open(sys.argv[2], 'w'), indent=0); print(len(W), '->', len(out), 'caption words')
