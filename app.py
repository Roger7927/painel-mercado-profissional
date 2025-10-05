from flask import Flask, jsonify, render_template
import yfinance as yf
from flask_cors import CORS
from pycoingecko import CoinGeckoAPI

app = Flask(__name__)
CORS(app)

cg = CoinGeckoAPI()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/data/<ticker>')
def get_stock_data(ticker):
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1y")
        data = hist.reset_index().to_json(orient='records', date_format='iso')
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/cripto/<coin_id>')
def get_crypto_data(coin_id):
    try:
        hist = cg.get_coin_market_chart_by_id(id=coin_id, vs_currency='usd', days=30)
        data = [{'date': item[0], 'price': item[1]} for item in hist['prices']]
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ouro')
def get_ouro_data():
    try:
        stock = yf.Ticker('GC=F')
        hist = stock.history(period="1d", interval="1m")
        data = hist.reset_index().to_json(orient='records', date_format='iso')
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dolar')
def get_dolar_data():
    try:
        stock = yf.Ticker('BRL=X')
        hist = stock.history(period="1d", interval="1m")
        data = hist.reset_index().to_json(orient='records', date_format='iso')
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/euro')
def get_euro_data():
    try:
        stock = yf.Ticker('EURBRL=X')
        hist = stock.history(period="1d", interval="1m")
        data = hist.reset_index().to_json(orient='records', date_format='iso')
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)
