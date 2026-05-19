from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

products_data = [
    {"id": 1, "name": "Laptop Pro", "category": "electronics", "price": 75000, "tags": "laptop computer portable powerful"},
    {"id": 2, "name": "Wireless Mouse", "category": "electronics", "price": 1500, "tags": "mouse wireless peripheral computer"},
    {"id": 3, "name": "Mechanical Keyboard", "category": "electronics", "price": 5000, "tags": "keyboard mechanical typing computer"},
    {"id": 4, "name": "USB-C Hub", "category": "electronics", "price": 2500, "tags": "hub usb-c ports connectivity"},
    {"id": 5, "name": "Monitor 27inch", "category": "electronics", "price": 25000, "tags": "monitor display screen computer"},
    {"id": 6, "name": "Running Shoes", "category": "sports", "price": 4500, "tags": "shoes running sports fitness"},
    {"id": 7, "name": "Yoga Mat", "category": "sports", "price": 1200, "tags": "yoga mat fitness exercise"},
    {"id": 8, "name": "Protein Powder", "category": "sports", "price": 2800, "tags": "protein fitness supplement gym"},
    {"id": 9, "name": "Resistance Bands", "category": "sports", "price": 800, "tags": "bands resistance exercise fitness"},
    {"id": 10, "name": "Water Bottle", "category": "sports", "price": 600, "tags": "bottle water sports hydration"},
    {"id": 11, "name": "Fiction Novel", "category": "books", "price": 350, "tags": "book fiction novel reading"},
    {"id": 12, "name": "Python Programming", "category": "books", "price": 500, "tags": "book python programming coding"},
    {"id": 13, "name": "Coffee Maker", "category": "home", "price": 3500, "tags": "coffee maker kitchen appliance"},
    {"id": 14, "name": "Air Purifier", "category": "home", "price": 12000, "tags": "air purifier home appliance clean"},
    {"id": 15, "name": "LED Desk Lamp", "category": "home", "price": 1800, "tags": "lamp desk light home office"},
]

df = pd.DataFrame(products_data)
tfidf = TfidfVectorizer(stop_words='english')
tfidf_matrix = tfidf.fit_transform(df['tags'] + ' ' + df['category'])
cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

def get_recommendations_by_category(category, top_n=5):
    filtered = df[df['category'] == category.lower()]
    if filtered.empty:
        return df.head(top_n).to_dict(orient='records')
    return filtered.head(top_n).to_dict(orient='records')

def get_similar_products(product_id, top_n=5):
    idx = df[df['id'] == product_id].index
    if idx.empty:
        return []
    idx = idx[0]
    sim_scores = list(enumerate(cosine_sim[idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    sim_scores = [s for s in sim_scores if s[0] != idx][:top_n]
    product_indices = [i[0] for i in sim_scores]
    result = df.iloc[product_indices].to_dict(orient='records')
    for i, item in enumerate(result):
        item['similarity_score'] = round(float(sim_scores[i][1]), 3)
    return result

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "OrderBridge Recommendation Engine"})

@app.route('/recommendations/<category>', methods=['GET'])
def recommendations_by_category(category):
    top_n = request.args.get('top_n', 5, type=int)
    recommendations = get_recommendations_by_category(category, top_n)
    return jsonify({"category": category, "count": len(recommendations), "recommendations": recommendations})

@app.route('/similar', methods=['POST'])
def similar_products():
    data = request.get_json()
    product_id = data.get('product_id')
    top_n = data.get('top_n', 5)
    if not product_id:
        return jsonify({"error": "product_id is required"}), 400
    similar = get_similar_products(int(product_id), top_n)
    return jsonify({"product_id": product_id, "count": len(similar), "similar_products": similar})

@app.route('/trending', methods=['GET'])
def trending():
    trending_items = df.sample(min(6, len(df))).to_dict(orient='records')
    return jsonify({"trending": trending_items})

@app.route('/categories', methods=['GET'])
def categories():
    cats = df['category'].unique().tolist()
    return jsonify({"categories": cats})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
