import sys,re
h=open(sys.argv[1]).read()
h=re.sub(r'<style>/\* vietnamese.*?</style>','<style>FONTS</style>',h,flags=re.S)
h=re.sub(r'<span class="ch"[^>]*>(.)</span>',r'\1',h)
h=re.sub(r'<span style="display:inline-block">([^<]*)</span>',r'\1',h)
h=re.sub(r"(?<=>)(?=<)|(?<=[;}])(?=[.#@a-z\[][^;{}]{0,80}\{)","\n",h)
print(h)
