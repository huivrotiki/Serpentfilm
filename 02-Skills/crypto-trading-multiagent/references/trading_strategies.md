# Trading Strategies Guide

This document provides detailed trading strategies and risk management methodologies for the crypto trading multiagent system.

## Risk Management Framework

### Core Risk Principles

#### 1. Position Sizing Rules
```python
# Maximum risk per trade: 2-5% of trading capital
def calculate_position_size(account_balance, risk_percentage, stop_loss_pct):
    """
    Calculate position size based on risk management rules
    
    Args:
        account_balance: Total account balance
        risk_percentage: Risk per trade (0.02 to 0.05)
        stop_loss_pct: Stop loss percentage (e.g., 0.02 for 2%)
    
    Returns:
        Position size in base currency
    """
    risk_amount = account_balance * risk_percentage
    position_size = risk_amount / stop_loss_pct
    return position_size
```

#### 2. Risk Parameters
- **Maximum Daily Loss**: 5% of total capital
- **Maximum Weekly Loss**: 10% of total capital
- **Maximum Monthly Loss**: 15% of total capital
- **Maximum Correlated Exposure**: 20% in highly correlated assets
- **Maximum Leverage**: 10x (adjustable based on volatility)

#### 3. Stop Loss Strategies

**Fixed Percentage Stop Loss**
- Conservative: 1-2% for major pairs (BTC, ETH)
- Moderate: 2-3% for mid-cap alts
- Aggressive: 3-5% for small-cap alts

**Volatility-Based Stop Loss (ATR)**
```python
def atr_stop_loss(entry_price, atr, multiplier=2.0):
    """Calculate stop loss based on Average True Range"""
    if position_side == 'LONG':
        stop_loss = entry_price - (atr * multiplier)
    else:  # SHORT
        stop_loss = entry_price + (atr * multiplier)
    return stop_loss
```

**Technical Stop Loss**
- Support/Resistance levels
- Moving Average levels
- Fibonacci retracement levels

#### 4. Take Profit Strategies

**Risk:Reward Ratio**
- Minimum 1:2 risk/reward ratio
- Target 1:3 for high-confidence setups
- Scale out at different levels (50% at 1:2, 50% at 1:3)

**Technical Take Profit**
- Next resistance/support levels
- Extension targets (Fibonacci 1.618, 2.618)
- Trend line targets

## Trading Strategies by Timeframe

### 1. Scalping Strategy (1-5 minutes)

**Strategy Overview**
- Duration: 1-15 minutes
- Risk per trade: 0.5-1%
- Target: 1-2% profit
- Indicators: VWAP, Volume Profile, Order Flow

**Entry Criteria**
1. Price deviation from VWAP > 0.5%
2. Volume spike > 2x average
3. Order flow imbalance
4. Tight spreads (< 0.1%)

**Exit Criteria**
1. Target reached (1-2% profit)
2. Volume dries up
3. Price returns to VWAP
4. Stop loss hit (0.5-1%)

**Risk Management**
- Maximum 3 concurrent scalping positions
- Immediate exit if market structure changes
- Use market orders for fast execution

### 2. Intraday Strategy (15 minutes - 1 hour)

**Strategy Overview**
- Duration: 15 minutes - 4 hours
- Risk per trade: 1-2%
- Target: 2-4% profit
- Indicators: EMA crosses, RSI divergence, MACD

**Entry Criteria**
1. EMA crossover confirmed on 15m and 1h
2. RSI oversold/overbought with divergence
3. MACD crossover with histogram confirmation
4. Volume confirmation (above 20-period average)

**Exit Criteria**
1. Target reached (2-4% profit)
2. Opposite signal appears
3. RSI reaches opposite extreme
4. Stop loss hit (1-2%)

**Risk Management**
- Maximum 5 concurrent intraday positions
- Scale out 50% at 1:2 RR
- Move stop to break-even at 1:1 RR

### 3. Swing Trading Strategy (4 hours - 1 day)

**Strategy Overview**
- Duration: 1-7 days
- Risk per trade: 2-3%
- Target: 5-10% profit
- Indicators: Trend lines, Structure, Weekly momentum

**Entry Criteria**
1. Break of key structure level
2. Trend line break with retest
3. Weekly trend alignment
4. Confirmation on multiple timeframes

**Exit Criteria**
1. Target reached (5-10% profit)
2. Break of structure in opposite direction
3. Weekly trend reversal
4. Stop loss hit (2-3%)

**Risk Management**
- Maximum 3 concurrent swing positions
- Use wider stops (3-5%)
- Scale out at 50% and 100% of target

## Market Condition Analysis

### 1. Trend Identification

**Uptrend Characteristics**
- Higher highs and higher lows
- Price above 200 EMA on daily
- RSI > 50 on daily/weekly
- Volume supports upward moves

**Downtrend Characteristics**
- Lower highs and lower lows
- Price below 200 EMA on daily
- RSI < 50 on daily/weekly
- Volume supports downward moves

**Sideways Market Characteristics**
- Price range-bound
- RSI oscillates around 50
- Volume is balanced
- No clear structure

### 2. Volatility Analysis

**High Volatility Regime**
- ATR > 2x average
- Wide price ranges
- High volume spikes
- Fast price movements

**Strategy Adjustment for High Volatility**
- Reduce position size by 50%
- Wider stops (2x normal)
- Shorter holding periods
- Focus on breakouts

**Low Volatility Regime**
- ATR < 0.5x average
- Narrow price ranges
- Low volume
- Slow price movements

**Strategy Adjustment for Low Volatility**
- Increase position size by 25%
- Tighter stops
- Range trading strategies
- Longer holding periods

## Signal Generation Framework

### 1. Signal Strength Scoring

**Scoring System (0-10)**
1. **Technical Analysis (0-3 points)**
   - Trend alignment: 0-1
   - Indicator confirmation: 0-1
   - Pattern quality: 0-1

2. **Risk Management (0-3 points)**
   - Risk/reward ratio: 0-1
   - Stop loss placement: 0-1
   - Position sizing: 0-1

3. **Market Context (0-2 points)**
   - Market regime alignment: 0-1
   - Volume confirmation: 0-1

4. **Timeframe Alignment (0-2 points)**
   - Multiple timeframe confirmation: 0-1
   - Seasonal/cyclical alignment: 0-1

**Signal Classification**
- **Strong Signal (8-10 points)**: Maximum position size
- **Medium Signal (5-7 points)**: Normal position size
- **Weak Signal (3-4 points)**: Reduced position size
- **No Trade (0-2 points)**: Skip trade

### 2. Signal Filtering

**Primary Filters**
- Minimum 1:2 risk/reward ratio
- Volume above 20-period average
- Price within 20% of 52-week range (avoid extremes)

**Secondary Filters**
- No major news events in next 24 hours
- No weekend gaps for swing trades
- No correlation > 0.7 with existing positions

**Blacklist Conditions**
- Trading halts or suspensions
- Major exchange issues
- Regulatory announcements
- Macro events (Fed meetings, etc.)

## Asset Selection Criteria

### Top 10 Altcoins Focus

**Primary Assets (Core Holdings)**
1. **BTC** - Market leader, high liquidity
2. **ETH** - Smart contract platform, DeFi hub
3. **BNB** - Exchange token, ecosystem driver

**Secondary Assets (Growth Potential)**
4. **SOL** - High-performance blockchain
5. **ADA** - Academic approach, proof-of-stake
6. **XRP** - Cross-border payments
7. **DOT** - Interoperability protocol
8. **AVAX** - Subnets platform
9. **MATIC** - Layer 2 scaling
10. **LINK** - Oracle network

### Asset Selection Metrics

**Liquidity Metrics**
- 24h volume > $100M
- Order book depth > $10M
- Spread < 0.1%

**Volatility Metrics**
- 30-day volatility 20-80%
- ATR within historical range
- No extreme price movements

**Technical Metrics**
- Clear price structure
- Adequate trading history (>6 months)
- Reliable chart patterns

**Fundamental Metrics**
- Strong development team
- Active community
- Clear use case
- Good tokenomics

## Performance Monitoring

### 1. Key Performance Indicators

**Trading Metrics**
- Win rate: Target > 50%
- Average win: Average loss ratio > 1.5
- Profit factor: > 1.5
- Maximum drawdown: < 15%
- Sharpe ratio: > 1.0

**Risk Metrics**
- VaR (Value at Risk): Daily 95% VaR < 3%
- Exposure concentration: < 20% per asset
- Correlation exposure: < 30% in correlated assets
- Leverage utilization: < 50% of maximum

### 2. Strategy Evaluation

**Monthly Review**
- Profit/Loss analysis
- Win rate by strategy
- Risk-adjusted returns
- Market condition performance

**Quarterly Review**
- Strategy effectiveness
- Risk parameter adjustments
- Asset allocation rebalancing
- System performance optimization

### 3. Continuous Improvement

**A/B Testing Framework**
- Test parameter variations
- Compare strategy variants
- Statistical significance testing
- Implementation of winners

**Machine Learning Integration**
- Pattern recognition improvement
- Signal optimization
- Risk model refinement
- Adaptive parameter tuning

## Emergency Procedures

### 1. Market Crash Protocol

**Triggers**
- S&P 500 down > 5% in one day
- Crypto market cap down > 15% in one day
- BTC down > 10% in one day
- Exchange issues or hacks

**Actions**
1. Immediate reduction of position sizes by 50%
2. Move all stops to break-even
3. Close high-beta positions first
4. Increase cash position to 50%

### 2. Technical Failure Protocol

**System Downtime**
- Switch to manual override
- Use exchange platform directly
- Contact support immediately
- Document all manual trades

**Data Feed Issues**
- Cross-reference multiple sources
- Use backup data providers
- Suspend automated trading
- Manual verification of prices

### 3. Risk Limit Breach

**Daily Loss Limit**
- Stop all new positions
- Reduce existing positions by 50%
- Review risk parameters
- Report to risk manager

**Maximum Drawdown**
- Immediate position reduction
- Leverage decrease
- Strategy suspension
- Full portfolio review

This trading strategies guide provides a comprehensive framework for implementing disciplined trading with proper risk management in the crypto trading multiagent system.