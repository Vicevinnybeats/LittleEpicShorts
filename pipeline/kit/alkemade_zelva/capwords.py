"""Caption words for the Zelva captions.py: numbers as digits (Zelva style), spoken times kept.
usage: python3 capwords.py words.json caps_words.json"""
import json, sys
W = json.load(open(sys.argv[1])); W = W['words'] if isinstance(W, dict) else W
MERGE = [(['Twenty-one'], '21'), (['Eighteen', 'thousand'], '18,000'), (['a', 'hundred'], '100')]
out, i = [], 0
while i < len(W):
    for src, dst in MERGE:
        if [w['w'] for w in W[i:i + len(src)]] == src:
            out.append({'w': dst, 's': W[i]['s'], 'e': W[i + len(src) - 1]['e']}); i += len(src); break
    else:
        out.append(dict(W[i])); i += 1
json.dump({'words': out}, open(sys.argv[2], 'w'), indent=0)
print(len(W), '->', len(out), 'caption words')
