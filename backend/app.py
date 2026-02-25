from flask import Flask, jsonify, request
from flask_cors import CORS
from services import consistency, serializability, schema, normalization
import os

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "database-testing-backend"})

@app.route('/connect', methods=['POST'])
def check_connect():
    data = request.json
    db_url = data.get('db_url')
    # Just try to get schema as a connectivity check
    res = schema.get_schema_details(db_url)
    if "error" in res:
        return jsonify({"success": False, "error": res["error"]}), 400
    return jsonify({"success": True, "message": "Connected successfully"})

@app.route('/consistency', methods=['POST'])
def run_consistency():
    data = request.json
    db_url = data.get('db_url')
    res = consistency.check_consistency(db_url)
    return jsonify(res)

@app.route('/serializability', methods=['POST'])
def run_serializability():
    data = request.json
    db_url = data.get('db_url')
    res = serializability.test_serializability(db_url)
    return jsonify(res)

@app.route('/schema', methods=['POST'])
def get_schema():
    data = request.json
    db_url = data.get('db_url')
    res = schema.get_schema_details(db_url)
    return jsonify(res)

@app.route('/normalization', methods=['POST'])
def check_norm():
    data = request.json
    db_url = data.get('db_url')
    table = data.get('table')
    res = normalization.check_normalization(db_url, table)
    return jsonify(res)

if __name__ == '__main__':
    app.run(debug=True, port=5000)

    #cd backend
    #python app.py
    #cd frontend
    #npm run dev
