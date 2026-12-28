# Run before every upload: marks each script in index.html with a code made from its contents,
# so a plain refresh always loads the newest files instead of the browser's saved copies.
import hashlib,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");p=os.path.join(R,"index.html");s=open(p,encoding="utf-8",newline="").read()
def mark(m):
    b=open(os.path.join(R,m[1]),"rb").read().replace(b"\r\n",b"\n");return f'<script src="{m[1]}?v={hashlib.sha256(b).hexdigest()[:8]}">'
n=re.sub(r'<script src="([\w.]+\.js)(?:\?v=\w+)?">',mark,s)
if n!=s:open(p,"w",encoding="utf-8",newline="").write(n)
print("marked" if n!=s else "already up to date")
