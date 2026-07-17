"""
Technical Analysis Agent for Crypto Trading Multiagent System

This agent implements real-time technical analysis using multiple indicators
and timeframes for cryptocurrency futures trading on Binance.
"""

import asyncio
import logging
from typing import Dict, List, Optional
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

class TechnicalAnalysisAgent:
    """
    Technical Analysis Agent responsible for:
    - Real-time price analysis across multiple timeframes
    - Technical indicator calculations
    - Pattern recognition
    - Support/resistance level identification
    - Trend analysis
    """
    
    def __init__(self, config: Dict):
        self.config = config
        self.logger = logging.getLogger(__name__)
        self.active_timeframes = config.get('timeframes', ['1m', '5m', '15m', '1h', '4h', '1d'])
        self.target_assets = config.get('target_assets', ['BTC', 'ETH', 'BNB'])
        self.indicators = {}
        self.price_data = {}
        
    async def initialize(self):
        """Initialize the technical analysis agent"""
        self.logger.info("Initializing Technical Analysis Agent")
        await self.setup_indicators()
        await self.initialize_data_feeds()
        
    async def setup_indicators(self):
        """Setup technical indicators for analysis"""
        self.indicators = {
            'trend': ['sma', 'ema', 'bollinger_bands'],
            'momentum': ['rsi', 'macd', 'stochastic'],
            'volume': ['volume_sma', 'volume_profile', 'obv'],
            'volatility': ['atr', 'vwap', 'donchian_channels']
        }
        
    async def analyze_asset(self, symbol: str, timeframe: str) -> Dict:
        """
        Perform comprehensive technical analysis for a given asset
        
        Args:
            symbol: Trading symbol (e.g., 'BTCUSDT')
            timeframe: Analysis timeframe (e.g., '1h', '4h')
            
        Returns:
            Dict containing technical analysis results
        """
        try:
            # Fetch price data
            price_data = await self.fetch_price_data(symbol, timeframe)
            
            # Calculate indicators
            indicators = await self.calculate_all_indicators(price_data)
            
            # Identify patterns
            patterns = await self.identify_patterns(price_data, indicators)
            
            # Determine trend and signals
            trend_analysis = await self.analyze_trend(price_data, indicators)
            
            # Calculate support/resistance levels
            sr_levels = await self.calculate_support_resistance(price_data)
            
            return {
                'symbol': symbol,
                'timeframe': timeframe,
                'timestamp': datetime.utcnow(),
                'price_data': price_data.iloc[-1].to_dict(),
                'indicators': indicators,
                'patterns': patterns,
                'trend': trend_analysis,
                'support_resistance': sr_levels,
                'signals': await self.generate_signals(indicators, patterns, trend_analysis)
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing {symbol} on {timeframe}: {e}")
            return None
    
    async def calculate_sma(self, data: pd.Series, period: int) -> pd.Series:
        """Calculate Simple Moving Average"""
        return data.rolling(window=period).mean()
    
    async def calculate_ema(self, data: pd.Series, period: int) -> pd.Series:
        """Calculate Exponential Moving Average"""
        return data.ewm(span=period).mean()
    
    async def calculate_rsi(self, data: pd.Series, period: int = 14) -> pd.Series:
        """Calculate Relative Strength Index"""
        delta = data.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / loss
        rsi = 100 - (100 / (1 + rs))
        return rsi
    
    async def calculate_macd(self, data: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9) -> Dict:
        """Calculate MACD indicator"""
        ema_fast = await self.calculate_ema(data, fast)
        ema_slow = await self.calculate_ema(data, slow)
        macd_line = ema_fast - ema_slow
        signal_line = await self.calculate_ema(macd_line, signal)
        histogram = macd_line - signal_line
        
        return {
            'macd': macd_line,
            'signal': signal_line,
            'histogram': histogram
        }
    
    async def calculate_bollinger_bands(self, data: pd.Series, period: int = 20, std_dev: int = 2) -> Dict:
        """Calculate Bollinger Bands"""
        sma = await self.calculate_sma(data, period)
        std = data.rolling(window=period).std()
        
        return {
            'upper_band': sma + (std * std_dev),
            'middle_band': sma,
            'lower_band': sma - (std * std_dev)
        }
    
    async def calculate_atr(self, high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series:
        """Calculate Average True Range"""
        high_low = high - low
        high_close = np.abs(high - close.shift())
        low_close = np.abs(low - close.shift())
        
        true_range = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)
        atr = true_range.rolling(window=period).mean()
        
        return atr
    
    async def identify_patterns(self, price_data: pd.DataFrame, indicators: Dict) -> List[Dict]:
        """Identify technical patterns in price data"""
        patterns = []
        
        # Candlestick patterns
        patterns.extend(await self.identify_candlestick_patterns(price_data))
        
        # Chart patterns
        patterns.extend(await self.identify_chart_patterns(price_data))
        
        # Indicator-based patterns
        patterns.extend(await self.identify_indicator_patterns(indicators))
        
        return patterns
    
    async def identify_candlestick_patterns(self, data: pd.DataFrame) -> List[Dict]:
        """Identify candlestick patterns"""
        patterns = []
        
        if len(data) < 3:
            return patterns
        
        latest_candles = data.tail(3)
        
        # Doji pattern
        body_size = abs(latest_candles['close'] - latest_candles['open'])
        range_size = latest_candles['high'] - latest_candles['low']
        
        if (body_size.iloc[-1] / range_size.iloc[-1]) < 0.1:
            patterns.append({
                'type': 'doji',
                'strength': 'medium',
                'description': 'Doji pattern - indecision in market'
            })
        
        # Hammer pattern
        lower_shadow = latest_candles['close'].iloc[-1] - latest_candles['low'].iloc[-1]
        upper_shadow = latest_candles['high'].iloc[-1] - latest_candles['close'].iloc[-1]
        
        if (lower_shadow > 2 * body_size.iloc[-1] and 
            upper_shadow < 0.1 * range_size.iloc[-1]):
            patterns.append({
                'type': 'hammer',
                'strength': 'strong',
                'description': 'Hammer pattern - potential bullish reversal'
            })
        
        return patterns
    
    async def identify_chart_patterns(self, data: pd.DataFrame) -> List[Dict]:
        """Identify chart patterns"""
        patterns = []
        
        # Support/Resident levels
        recent_highs = data['high'].rolling(window=20).max()
        recent_lows = data['low'].rolling(window=20).min()
        
        current_price = data['close'].iloc[-1]
        
        if abs(current_price - recent_highs.iloc[-1]) / current_price < 0.02:
            patterns.append({
                'type': 'resistance_test',
                'strength': 'medium',
                'description': 'Testing recent resistance level'
            })
        
        if abs(current_price - recent_lows.iloc[-1]) / current_price < 0.02:
            patterns.append({
                'type': 'support_test',
                'strength': 'medium',
                'description': 'Testing recent support level'
            })
        
        return patterns
    
    async def identify_indicator_patterns(self, indicators: Dict) -> List[Dict]:
        """Identify patterns based on indicator analysis"""
        patterns = []
        
        # RSI divergence
        if 'rsi' in indicators:
            rsi = indicators['rsi']
            if rsi.iloc[-1] < 30:
                patterns.append({
                    'type': 'oversold',
                    'strength': 'strong',
                    'description': 'RSI indicates oversold conditions'
                })
            elif rsi.iloc[-1] > 70:
                patterns.append({
                    'type': 'overbought',
                    'strength': 'strong',
                    'description': 'RSI indicates overbought conditions'
                })
        
        # MACD crossover
        if 'macd' in indicators:
            macd_data = indicators['macd']
            if (macd_data['macd'].iloc[-1] > macd_data['signal'].iloc[-1] and 
                macd_data['macd'].iloc[-2] <= macd_data['signal'].iloc[-2]):
                patterns.append({
                    'type': 'macd_bullish_crossover',
                    'strength': 'medium',
                    'description': 'MACD bullish crossover detected'
                })
            elif (macd_data['macd'].iloc[-1] < macd_data['signal'].iloc[-1] and 
                  macd_data['macd'].iloc[-2] >= macd_data['signal'].iloc[-2]):
                patterns.append({
                    'type': 'macd_bearish_crossover',
                    'strength': 'medium',
                    'description': 'MACD bearish crossover detected'
                })
        
        return patterns
    
    async def analyze_trend(self, price_data: pd.DataFrame, indicators: Dict) -> Dict:
        """Analyze trend direction and strength"""
        if len(price_data) < 50:
            return {'direction': 'unknown', 'strength': 0}
        
        current_price = price_data['close'].iloc[-1]
        
        # Moving average trend analysis
        if 'sma' in indicators:
            sma_20 = indicators['sma']['sma_20'].iloc[-1] if 'sma_20' in indicators['sma'] else None
            sma_50 = indicators['sma']['sma_50'].iloc[-1] if 'sma_50' in indicators['sma'] else None
            
            trend_signals = []
            if sma_20:
                trend_signals.append(1 if current_price > sma_20 else -1)
            if sma_50:
                trend_signals.append(1 if current_price > sma_50 else -1)
            
            avg_signal = np.mean(trend_signals) if trend_signals else 0
            
            direction = 'bullish' if avg_signal > 0.5 else 'bearish' if avg_signal < -0.5 else 'neutral'
            strength = abs(avg_signal)
            
            return {
                'direction': direction,
                'strength': strength,
                'current_price': current_price,
                'sma_20': sma_20,
                'sma_50': sma_50
            }
        
        return {'direction': 'neutral', 'strength': 0}
    
    async def calculate_support_resistance(self, price_data: pd.DataFrame) -> Dict:
        """Calculate support and resistance levels"""
        if len(price_data) < 20:
            return {'support': [], 'resistance': []}
        
        # Find local maxima and minima
        highs = price_data['high'].rolling(window=5, center=True).max()
        lows = price_data['low'].rolling(window=5, center=True).min()
        
        # Support levels (recent lows)
        support_levels = []
        for i in range(len(lows) - 10, len(lows)):
            if not pd.isna(lows.iloc[i]):
                support_levels.append(lows.iloc[i])
        
        # Resistance levels (recent highs)  
        resistance_levels = []
        for i in range(len(highs) - 10, len(highs)):
            if not pd.isna(highs.iloc[i]):
                resistance_levels.append(highs.iloc[i])
        
        return {
            'support': sorted(list(set(support_levels)))[:5],  # Top 5 support levels
            'resistance': sorted(list(set(resistance_levels)), reverse=True)[:5]  # Top 5 resistance levels
        }
    
    async def generate_signals(self, indicators: Dict, patterns: List[Dict], trend: Dict) -> List[Dict]:
        """Generate trading signals based on analysis"""
        signals = []
        
        # Trend-based signals
        if trend['direction'] == 'bullish' and trend['strength'] > 0.6:
            signals.append({
                'type': 'buy',
                'source': 'trend_analysis',
                'confidence': trend['strength'],
                'reason': f"Strong bullish trend detected (strength: {trend['strength']:.2f})"
            })
        elif trend['direction'] == 'bearish' and trend['strength'] > 0.6:
            signals.append({
                'type': 'sell',
                'source': 'trend_analysis',
                'confidence': trend['strength'],
                'reason': f"Strong bearish trend detected (strength: {trend['strength']:.2f})"
            })
        
        # Pattern-based signals
        for pattern in patterns:
            if pattern['type'] in ['hammer', 'oversold']:
                signals.append({
                    'type': 'buy',
                    'source': 'pattern_recognition',
                    'confidence': 0.7 if pattern['strength'] == 'strong' else 0.5,
                    'reason': f"{pattern['type']}: {pattern['description']}"
                })
            elif pattern['type'] in ['doji', 'overbought']:
                signals.append({
                    'type': 'sell',
                    'source': 'pattern_recognition',
                    'confidence': 0.6 if pattern['strength'] == 'strong' else 0.4,
                    'reason': f"{pattern['type']}: {pattern['description']}"
                })
        
        return signals
    
    async def fetch_price_data(self, symbol: str, timeframe: str) -> pd.DataFrame:
        """Fetch price data from exchange or cache"""
        # This would integrate with Binance API
        # For now, return mock data
        dates = pd.date_range(end=datetime.now(), periods=100, freq='1H')
        np.random.seed(42)
        
        base_price = 50000 if 'BTC' in symbol else 3000 if 'ETH' in symbol else 500
        
        data = pd.DataFrame({
            'timestamp': dates,
            'open': base_price + np.random.randn(100) * base_price * 0.02,
            'high': base_price + np.random.randn(100) * base_price * 0.03,
            'low': base_price + np.random.randn(100) * base_price * 0.03,
            'close': base_price + np.random.randn(100) * base_price * 0.02,
            'volume': np.random.randint(1000000, 10000000, 100)
        })
        
        data.set_index('timestamp', inplace=True)
        
        # Ensure OHLC relationships are valid
        data['high'] = data[['high', 'open', 'close']].max(axis=1)
        data['low'] = data[['low', 'open', 'close']].min(axis=1)
        
        return data
    
    async def calculate_all_indicators(self, price_data: pd.DataFrame) -> Dict:
        """Calculate all technical indicators"""
        indicators = {}
        
        # Trend indicators
        indicators['sma'] = {
            'sma_20': await self.calculate_sma(price_data['close'], 20),
            'sma_50': await self.calculate_sma(price_data['close'], 50)
        }
        indicators['ema'] = {
            'ema_12': await self.calculate_ema(price_data['close'], 12),
            'ema_26': await self.calculate_ema(price_data['close'], 26)
        }
        indicators['bollinger_bands'] = await self.calculate_bollinger_bands(price_data['close'])
        
        # Momentum indicators
        indicators['rsi'] = await self.calculate_rsi(price_data['close'])
        indicators['macd'] = await self.calculate_macd(price_data['close'])
        
        # Volatility indicators
        indicators['atr'] = await self.calculate_atr(
            price_data['high'], price_data['low'], price_data['close']
        )
        
        return indicators
    
    async def initialize_data_feeds(self):
        """Initialize data feed connections"""
        self.logger.info("Initializing data feeds for market data")
        
    async def start_monitoring(self):
        """Start continuous market monitoring"""
        self.logger.info("Starting continuous technical analysis monitoring")
        
        while True:
            try:
                # Analyze all configured assets and timeframes
                tasks = []
                for asset in self.target_assets:
                    for timeframe in self.active_timeframes:
                        symbol = f"{asset}USDT"
                        tasks.append(self.analyze_asset(symbol, timeframe))
                
                # Run analyses concurrently
                results = await asyncio.gather(*tasks, return_exceptions=True)
                
                # Process results and send to coordinator
                for result in results:
                    if isinstance(result, dict):
                        await self.send_analysis_to_coordinator(result)
                
                # Wait before next analysis cycle
                await asyncio.sleep(60)  # Analyze every minute
                
            except Exception as e:
                self.logger.error(f"Error in monitoring loop: {e}")
                await asyncio.sleep(30)
    
    async def send_analysis_to_coordinator(self, analysis: Dict):
        """Send analysis results to trade coordinator"""
        # This would integrate with the message queue system
        self.logger.info(f"Sending analysis for {analysis['symbol']} on {analysis['timeframe']}")
        
    def get_latest_analysis(self, symbol: str, timeframe: str) -> Optional[Dict]:
        """Get the latest analysis for a specific symbol and timeframe"""
        key = f"{symbol}_{timeframe}"
        return self.price_data.get(key)

if __name__ == "__main__":
    # Example usage
    config = {
        'timeframes': ['1m', '5m', '15m', '1h', '4h'],
        'target_assets': ['BTC', 'ETH', 'BNB']
    }
    
    agent = TechnicalAnalysisAgent(config)
    
    # Run a sample analysis
    async def sample_analysis():
        await agent.initialize()
        result = await agent.analyze_asset('BTCUSDT', '1h')
        print("Technical Analysis Result:")
        print(f"Symbol: {result['symbol']}")
        print(f"Trend: {result['trend']['direction']} (strength: {result['trend']['strength']:.2f})")
        print(f"Signals: {len(result['signals'])}")
        for signal in result['signals']:
            print(f"  - {signal['type'].upper()}: {signal['reason']}")
    
    asyncio.run(sample_analysis())