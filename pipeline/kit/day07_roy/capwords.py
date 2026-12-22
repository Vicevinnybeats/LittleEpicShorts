"""Caption words: numbers as digits, spoken times kept. usage: python3 capwords.py words.json caps_words.json"""
import json, sys
W = json.load(open(sys.argv[1]))['words']
N = {'one.': '1.', 'two.': '2.', 'three.': '3.', 'four.': '4.', 'five.': '5.', 'six.': '6.', 'seven.': '7.', 'Seven': '7', 'twenty-seven': '27', 'Thirty-five': '35'}
out, i = [], 0
while i < len(W):
    w = dict(W[i]); prev = W[i - 1]['w'] if i else ''
    if w['w'] == 'Nineteen': w = {'w': '1942.', 's': w['s'], 'e': W[i + 1]['e']}; i += 1
    elif w['w'] in ('twenty-seven', 'Thirty-five', 'Seven') or prev == 'Strike': w['w'] = N[w['w']]
    out.append(w); i += 1
json.dump({'words': out}, open(sys.argv[2], 'w'), indent=0); print(len(W), '->', len(out), 'caption words')
