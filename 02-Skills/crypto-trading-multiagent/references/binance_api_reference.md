# Binance Futures API Reference

This document provides comprehensive API reference for integrating with Binance Futures API for the crypto trading multiagent system.

## API Endpoints

### Base URLs
- **Mainnet**: `https://fapi.binance.com`
- **Testnet**: `https://testnet.binancefuture.com`

### Authentication
- **API Key**: Required for private endpoints
- **Secret Key**: Required for request signing
- **Rate Limits**: 2400 requests per minute

## Key Endpoints for Trading System

### Market Data Endpoints

#### Get Exchange Information
```
GET /fapi/v1/exchangeInfo
```
Returns trading rules and symbol information.

#### Get Mark Price
```
GET /fapi/v1/premiumIndex
```
Returns mark price and funding rate for all symbols.

#### Get Kline/Candlestick Data
```
GET /fapi/v1/klines
```
Parameters:
- `symbol`: Trading symbol (e.g., BTCUSDT)
- `interval`: Kline interval (1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d, 3d, 1w, 1M)
- `startTime`: Start time in milliseconds
- `endTime`: End time in milliseconds
- `limit`: Default 500, max 1500

#### Get 24hr Ticker Statistics
```
GET /fapi/v1/ticker/24hr
```
Returns 24-hour price change statistics.

#### Get Order Book Depth
```
GET /fapi/v1/depth
```
Parameters:
- `symbol`: Trading symbol
- `limit`: Default 500, max 5000

### Account Endpoints

#### Account Information
```
GET /fapi/v2/account
```
Returns current account information and positions.

#### Position Information
```
GET /fapi/v2/positionRisk
```
Returns all current positions.

#### Account Balance
```
GET /fapi/v2/balance
```
Returns current account balances.

### Trading Endpoints

#### New Order
```
POST /fapi/v1/order
```
Parameters:
- `symbol`: Trading symbol
- `side`: BUY or SELL
- `type`: Order type (MARKET, LIMIT, STOP, STOP_MARKET, etc.)
- `quantity`: Order quantity
- `price`: Order price (required for limit orders)
- `timeInForce`: GTC, IOC, FOK, GTX
- `reduceOnly`: true or false
- `newClientOrderId`: Client order ID

#### Cancel Order
```
DELETE /fapi/v1/order
```
Parameters:
- `symbol`: Trading symbol
- `orderId`: Order ID or `origClientOrderId`

#### Cancel All Open Orders
```
DELETE /fapi/v1/allOpenOrders
```
Parameters:
- `symbol`: Trading symbol

#### Get Open Orders
```
GET /fapi/v1/openOrders
```
Parameters:
- `symbol`: Trading symbol (optional)

#### Get Order Status
```
GET /fapi/v1/order
```
Parameters:
- `symbol`: Trading symbol
- `orderId`: Order ID or `origClientOrderId`

### Leverage Endpoints

#### Change Initial Leverage
```
POST /fapi/v1/leverage
```
Parameters:
- `symbol`: Trading symbol
- `leverage`: Leverage value (1-125)

#### Change Margin Type
```
POST /fapi/v1/marginType
```
Parameters:
- `symbol`: Trading symbol
- `marginType`: ISOLATED or CROSSED

## WebSocket Streams

### Market Streams
- `<symbol>@kline_<interval>`: Kline/Candlestick updates
- `<symbol>@depth<level>`: Order book updates
- `<symbol>@aggTrade`: Aggregate trade updates
- `<symbol>@markPrice`: Mark price updates

### User Streams
- Receive account updates, position updates, and order updates

## Integration Examples

### Python Client Setup
```python
import requests
import hmac
import hashlib
import time

class BinanceFuturesClient:
    def __init__(self, api_key, secret_key, testnet=False):
        self.base_url = "https://testnet.binancefuture.com" if testnet else "https://fapi.binance.com"
        self.api_key = api_key
        self.secret_key = secret_key
        
    def _sign(self, params):
        """Sign request parameters"""
        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        signature = hmac.new(
            self.secret_key.encode('utf-8'),
            query_string.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        return signature
    
    def _request(self, method, endpoint, params=None, signed=False):
        """Make HTTP request to Binance API"""
        if params is None:
            params = {}
            
        if signed:
            params['timestamp'] = int(time.time() * 1000)
            params['signature'] = self._sign(params)
            
        url = f"{self.base_url}{endpoint}"
        headers = {'X-MBX-APIKEY': self.api_key} if signed else {}
        
        response = requests.request(method, url, params=params, headers=headers)
        response.raise_for_status()
        return response.json()
    
    def get_account_info(self):
        """Get account information"""
        return self._request('GET', '/fapi/v2/account', signed=True)
    
    def get_positions(self):
        """Get position information"""
        return self._request('GET', '/fapi/v2/positionRisk', signed=True)
    
    def place_order(self, symbol, side, order_type, quantity, **kwargs):
        """Place new order"""
        params = {
            'symbol': symbol,
            'side': side,
            'type': order_type,
            'quantity': quantity,
            **kwargs
        }
        return self._request('POST', '/fapi/v1/order', params, signed=True)
    
    def get_klines(self, symbol, interval, limit=500):
        """Get kline data"""
        params = {
            'symbol': symbol,
            'interval': interval,
            'limit': limit
        }
        return self._request('GET', '/fapi/v1/klines', params)
    
    def get_ticker_24hr(self, symbol):
        """Get 24hr ticker statistics"""
        params = {'symbol': symbol}
        return self._request('GET', '/fapi/v1/ticker/24hr', params)
```

### Error Handling

Common error codes:
- `1000`: Unknown error
- `1001`: Disconnected
- `1002`: Unauthorized
- `1003`: Too many requests
- `1006`: Unexpected disconnect
- `1013`: Invalid message
- `1014`: Duplicate message
- `1015`: Unsupported message
- `1020`: Too many subscriptions
- `1021`: Too many requests
- `2010`: New order rejected
- `2011`: Cancel order rejected
- `2013`: No such order
- `2014`: Bad API key format
- `2015`: Rejected MEXC key

### Rate Limits

- **Weight Limits**: Each endpoint consumes different weight
- **Order Limits**: 100 orders per 10 seconds per IP
- **Request Limits**: 2400 requests per minute per IP

## Data Models

### Kline Data Format
```
[
    1499040000000,      # Open time
    "0.01634790",       # Open price
    "0.80000000",       # High price
    "0.01575800",       # Low price
    "0.01577100",       # Close price
    "148976.11427815",  # Volume
    1499644799999,      # Close time
    "2434.19055334",    # Quote asset volume
    308,                # Number of trades
    "1756.87402397",    # Taker buy base asset volume
    "28.46694368",      # Taker buy quote asset volume
    "17928899.62484339" # Ignore
]
```

### Order Response
```json
{
    "orderId": 123456,
    "symbol": "BTCUSDT",
    "status": "NEW",
    "clientOrderId": "myOrder1",
    "price": "0.1",
    "avgPrice": "0.0",
    "origQty": "1",
    "executedQty": "0",
    "cumQuote": "0",
    "timeInForce": "GTC",
    "type": "LIMIT",
    "reduceOnly": false,
    "closePosition": false,
    "side": "BUY",
    "positionSide": "BOTH",
    "stopPrice": "0",
    "workingType": "CONTRACT_PRICE",
    "priceProtect": false,
    "origType": "LIMIT",
    "time": 1654915020000,
    "updateTime": 1654915020000
}
```

### Position Information
```json
{
    "symbol": "BTCUSDT",
    "positionAmt": "0.001",
    "entryPrice": "40000.00",
    "markPrice": "41000.00",
    "unRealizedProfit": "10.00",
    "liquidationPrice": "35000.00",
    "leverage": "10",
    "maxNotionalValue": "2000000",
    "marginType": "isolated",
    "isolatedMargin": "100.00",
    "isAutoAddMargin": "false",
    "positionSide": "BOTH",
    "notional": "41.00",
    "isolatedWallet": "100.00",
    "updateTime": 1654915020000
}
```

## Security Best Practices

1. **API Key Management**
   - Use different API keys for different environments
   - Restrict API key permissions to minimum required
   - Regularly rotate API keys

2. **Request Signing**
   - Always sign requests for private endpoints
   - Use UTC timestamps
   - Include all parameters in signature calculation

3. **Rate Limiting**
   - Implement client-side rate limiting
   - Use weights to calculate request limits
   - Handle rate limit errors gracefully

4. **Error Handling**
   - Implement retry logic with exponential backoff
   - Handle network timeouts and connection errors
   - Log all errors for debugging

## Testing

### Testnet Usage
- Use testnet API endpoint for development and testing
- Get testnet API keys from Binance testnet website
- Test all functionality before deploying to mainnet

### Mock Data
- Use mock data for unit testing
- Simulate different market conditions
- Test edge cases and error scenarios

## Monitoring

### Health Checks
- Monitor API response times
- Track success/failure rates
- Set up alerts for API issues

### Logging
- Log all API requests and responses
- Monitor rate limit usage
- Track trading activity and errors

This API reference should be used in conjunction with the official Binance API documentation for the most up-to-date information.