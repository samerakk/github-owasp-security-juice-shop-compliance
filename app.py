#!/usr/bin/env python3
"""
Vulnerable Flask application for GitLab SAST, Dependency, and Secrets detection demo.
This app intentionally contains multiple security vulnerabilities.
"""

import os
import pickle
import subprocess
from flask import Flask, request, render_template_string
import sqlite3
import requests
from cryptography.fernet import Fernet

app = Flask(__name__)

# VULNERABILITY: Hardcoded secrets
DATABASE_PASSWORD = "admin123"
API_KEY = "sk-1234567890abcdefghijklmnop"
SECRET_KEY = "super-secret-key-12345"
DB_CONNECTION_STRING = "postgresql://user:password123@localhost/mydb"

# VULNERABILITY: Weak encryption key
ENCRYPTION_KEY = "weak-key-1234567890"


@app.route('/')
def index():
    return "Welcome to Vulnerable App"


@app.route('/search', methods=['GET'])
def search():
    """VULNERABILITY: SQL Injection"""
    query = request.args.get('q', '')
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    # SQL Injection vulnerability
    sql = f"SELECT * FROM users WHERE name = '{query}'"
    cursor.execute(sql)
    results = cursor.fetchall()
    conn.close()
    return str(results)


@app.route('/execute', methods=['POST'])
def execute():
    """VULNERABILITY: Command Injection"""
    command = request.form.get('cmd', '')
    # Command injection vulnerability
    result = subprocess.run(command, shell=True, capture_output=True, text=True)
    return result.stdout


@app.route('/upload', methods=['POST'])
def upload():
    """VULNERABILITY: Insecure Deserialization"""
    data = request.files['file'].read()
    # Insecure pickle deserialization
    obj = pickle.loads(data)
    return str(obj)


@app.route('/template', methods=['GET'])
def template():
    """VULNERABILITY: Server-Side Template Injection (SSTI)"""
    user_input = request.args.get('name', 'Guest')
    # SSTI vulnerability
    template = f"<h1>Hello {user_input}</h1>"
    return render_template_string(template)


@app.route('/redirect', methods=['GET'])
def redirect_page():
    """VULNERABILITY: Open Redirect"""
    url = request.args.get('url', '/')
    # Open redirect vulnerability
    return f'<a href="{url}">Click here</a>'


@app.route('/api/data', methods=['GET'])
def get_data():
    """VULNERABILITY: Insecure Direct Object Reference (IDOR)"""
    user_id = request.args.get('id')
    # No authorization check
    return f'{{"user_id": {user_id}, "data": "sensitive_data"}}'


@app.route('/fetch', methods=['GET'])
def fetch_external():
    """VULNERABILITY: Server-Side Request Forgery (SSRF)"""
    url = request.args.get('url')
    # SSRF vulnerability
    response = requests.get(url, timeout=5)
    return response.text


@app.route('/eval', methods=['POST'])
def eval_code():
    """VULNERABILITY: Code Injection via eval()"""
    code = request.form.get('code', '')
    # Code injection vulnerability
    result = eval(code)
    return str(result)


if __name__ == '__main__':
    # VULNERABILITY: Debug mode enabled in production
    app.run(debug=True, host='0.0.0.0', port=5000)
