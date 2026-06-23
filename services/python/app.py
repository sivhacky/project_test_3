# services/python/app.py — Flask backend. DELIBERATELY VULNERABLE TEST FIXTURE.
import os, sqlite3, subprocess, pickle, hashlib, yaml, base64
from flask import Flask, request, render_template_string
from lxml import etree
import ldap

app = Flask(__name__)
SECRET_KEY = "hardcoded_flask_secret_key_2024"          # VULN(hardcoded-secret)
AWS_SECRET = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" # VULN(hardcoded-secret)

# VULN(sql-injection): user input concatenated into the query
@app.route("/user")
def user():
    uid = request.args.get("id")
    con = sqlite3.connect("app.db")
    return str(con.execute("SELECT * FROM users WHERE id = " + uid).fetchall())  # VULN(sqli)

# VULN(command-injection): shell=True with user input
@app.route("/ping")
def ping():
    host = request.args.get("host")
    return subprocess.check_output("ping -c1 " + host, shell=True)               # VULN(command-injection)

# VULN(insecure-deserialization): pickle.loads on request data
@app.route("/load", methods=["POST"])
def load():
    return str(pickle.loads(base64.b64decode(request.data)))                     # VULN(pickle-rce)

# VULN(ssti): renders a user-controlled template string (Jinja2 SSTI -> RCE)
@app.route("/render")
def render():
    return render_template_string("Hello " + request.args.get("name"))           # VULN(ssti)

# VULN(xxe): lxml parser resolves external entities
@app.route("/xml", methods=["POST"])
def xml():
    p = etree.XMLParser(resolve_entities=True, no_network=False)                  # VULN(xxe)
    return etree.tostring(etree.fromstring(request.data, p))

# VULN(yaml-deserialization): yaml.load full loader -> object construction RCE
@app.route("/cfg", methods=["POST"])
def cfg():
    return str(yaml.load(request.data, Loader=yaml.Loader))                       # VULN(unsafe-yaml-load)

# VULN(code-injection): eval of user expression
@app.route("/calc")
def calc():
    return str(eval(request.args.get("expr")))                                    # VULN(eval)

# VULN(weak-hash): md5 for password, no salt
def hash_pw(pw): return hashlib.md5(pw.encode()).hexdigest()                       # VULN(md5)

# VULN(path-traversal): user filename joined into a path
@app.route("/file")
def read_file():
    return open("/var/data/" + request.args.get("name")).read()                   # VULN(path-traversal)

# VULN(ldap-injection): filter built from user input
@app.route("/ldap")
def ldap_search():
    u = request.args.get("u")
    con = ldap.initialize("ldap://dir.local")
    return str(con.search_s("dc=x", ldap.SCOPE_SUBTREE, "(uid=" + u + ")"))        # VULN(ldap-injection)

# VULN(redos): catastrophic backtracking regex on user input
import re
@app.route("/validate")
def validate():
    return str(bool(re.match(r"(a+)+$", request.args.get("v", ""))))               # VULN(redos)
