import sys,re,html
h=open(sys.argv[1]).read()
h=re.sub(r'<script.*?</script>|<style.*?</style>|<helmet>.*?</helmet>','',h,flags=re.S)
h=re.sub(r'<span class="(ch|kl)"[^>]*>(.)</span>',r'\2',h)
h=re.sub(r'<(section|header|footer|nav)\b([^>]*)>',lambda m:'\n\n=== <'+m.group(1)+' '+(re.search(r'id="([^"]*)"',m.group(2)) or [None,''])[1]+'>\n',h)
h=re.sub(r'<(/p|/h\d|/summary|/li|br|/div|/a|/label|/option|/button)[^>]*>','\n',h)
h=re.sub(r'<[^>]+>',' ',h)
h=html.unescape(h)
out=[re.sub(r'[ \t]+',' ',l).strip() for l in h.split('\n')]
print('\n'.join(l for l in out if l))
