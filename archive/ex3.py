# ΤΡΙΤΟΣ εξαγωγέας (ανεξάρτητος από το tools/istoria-unit.js).
# Χρήση: python3 ex3.py <σελίδα π.χ. index2_3> "<αρχή 1ης παραγράφου>" "<αρχή ΕΠΟΜΕΝΗΣ ενότητας ή ''>" <out.json>
# Κενό τέλος = ως το τέλος του αρχείου (το Matomo φιλτράρεται).
import sys, re, json, os
from html.parser import HTMLParser

SKIPCLS = re.compile(r"\b(title|image_text|box_cyan\w*|italic|centered)\b")
BREAK = {'p', 'div', 'br', 'td', 'tr', 'table'}
VOID = {'br', 'img', 'hr', 'meta', 'link', 'input'}

class X(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.chunks, self.cur, self.bord = [], [], [], []
        self.prevli = self.lastli = self.newli = False
    def flush(self):
        t = re.sub(r'\s+', ' ', ''.join(self.cur).replace('\xa0', ' ')).strip()
        # Κεφ.2 Γ.1: μια λίστα που την κόβει πίνακας υποσημείωσης είναι ΜΙΑ λίστα.
        # Διαδοχικά κομμάτια από <li> (χωρίς άλλο κείμενο ανάμεσα) ενώνονται — μόνο αν
        # άνοιξε ΝΕΟ <li>· το <br> μέσα σε ένα <li> (index2_6) μένει σπάσιμο.
        li = any(g == 'li' for g, _ in self.stack) or self.lastli
        if t:
            if li and self.newli and self.chunks and self.prevli: self.chunks[-1] += ' ' + t
            else: self.chunks.append(t)
            self.prevli = li
        self.lastli = self.newli = False
        self.cur = []
    def handle_starttag(self, tag, attrs):
        if tag in BREAK: self.flush()
        if tag == 'li': self.newli = True
        if tag in VOID: return
        cls = dict(attrs).get('class') or ''
        self.stack.append((tag, tag in ('script', 'style', 'sup', 'noscript') or bool(SKIPCLS.search(cls))))
        self.bord.append(bool(re.search(r'\bbordered\b', cls)))
    def handle_endtag(self, tag):
        if tag == 'li': self.lastli = True
        if tag in BREAK: self.flush()
        if tag in VOID: return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]; del self.bord[i:]; break
    def handle_data(self, d):
        # ⭐ Κεφ.3 εισαγωγή (index3_1, als-v783): ΟΛΟ το κείμενο ζει σε <div class="bordered">
        # ΜΕΣΑ σε <div class="centered"> — εκεί το centered δεν είναι λεζάντα πίνακα. Το
        # bordered είναι πλαίσιο κειμένου βιβλίου: μετράει μόνο ό,τι κρύβεται ΜΕΣΑ του.
        # (Μοναδικό bordered σε όλο το cache· τα υπόλοιπα 27 αρχεία byte-identical.)
        st = self.stack
        b = max((k for k, (g, _) in enumerate(st) if g == 'div' and self.bord[k]), default=-1)
        if not any(s for _, s in st[b + 1:]): self.cur.append(d)

page, start, end, out = sys.argv[1:5]
src = open(os.path.expanduser(f'~/.cache/metron-istoria-book/{page}.html'), encoding='utf-8').read()
x = X(); x.feed(src); x.flush()
ch = [c for c in x.chunks if len(c) > 40 and '_paq' not in c and 'matomo' not in c.lower()]
i = next(k for k, c in enumerate(ch) if c.startswith(start))
j = next((k for k, c in enumerate(ch) if end and k > i and c.startswith(end)), len(ch))
json.dump(ch[i:j], open(out, 'w'), ensure_ascii=False, indent=1)
print(len(ch[i:j]), 'παράγραφοι')
