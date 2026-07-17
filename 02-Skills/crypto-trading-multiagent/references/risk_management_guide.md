# Risk Management Guide

This document provides comprehensive risk management methodologies and best practices for the crypto trading multiagent system.

## Risk Management Framework

### 1. Risk Categories

#### Market Risk
- **Price Volatility**: Rapid price movements in either direction
- **Liquidity Risk**: Inability to exit positions at desired prices
- **Correlation Risk**: Multiple positions moving in the same direction
- **Gap Risk**: Sudden price jumps over stop losses

#### Operational Risk
- **System Failure**: Trading system downtime or errors
- **API Issues**: Exchange connectivity problems
- **Data Quality**: Incorrect or delayed market data
- **Execution Risk**: Slippage and failed orders

#### Counterparty Risk
- **Exchange Risk**: Exchange insolvency or hacking
- **Custody Risk**: Loss of funds held by exchange
- **Settlement Risk**: Failed trade settlements

## Position Sizing Methodology

### 1. Fixed Fractional Position Sizing

```python
def calculate_fixed_fractional_position_size(
    account_balance: float,
    risk_per_trade: float,
    stop_loss_percentage: float,
    current_price: float
) -> float:
    """
    Calculate position size using fixed fractional method
    
    Args:
        account_balance: Total account balance
        risk_per_trade: Risk percentage per trade (0.02 to 0.05)
        stop_loss_percentage: Stop loss percentage (e.g., 0.02 for 2%)
        current_price: Current market price
    
    Returns:
        Position size in base currency
    """
    risk_amount = account_balance * risk_per_trade
    position_value = risk_amount / stop_loss_percentage
    position_size = position_value / current_price
    return position_size
```

### 2. Volatility-Adjusted Position Sizing

```python
def calculate_volatility_adjusted_position_size(
    account_balance: float,
    risk_per_trade: float,
    current_atr: float,
    historical_atr_avg: float,
    current_price: float
) -> float:
    """
    Adjust position size based on current volatility
    
    Args:
        account_balance: Total account balance
        risk_per_trade: Risk percentage per trade
        current_atr: Current Average True Range
        historical_atr_avg: Historical average ATR
        current_price: Current market price
    
    Returns:
        Volatility-adjusted position size
    """
    volatility_ratio = current_atr / historical_atr_avg
    
    # Reduce position size in high volatility
    if volatility_ratio > 1.5:
        risk_multiplier = 0.5
    elif volatility_ratio > 1.2:
        risk_multiplier = 0.75
    elif volatility_ratio < 0.5:
        risk_multiplier = 1.25
    else:
        risk_multiplier = 1.0
    
    adjusted_risk = risk_per_trade * risk_multiplier
    risk_amount = account_balance * adjusted_risk
    
    # Use ATR-based stop loss
    stop_loss_amount = current_atr * 2  # 2x ATR stop
    position_size = risk_amount / stop_loss_amount
    
    return position_size
```

### 3. Kelly Criterion Position Sizing

```python
def calculate_kelly_position_size(
    win_rate: float,
    avg_win: float,
    avg_loss: float,
    account_balance: float,
    kelly_fraction: float = 0.25
) -> float:
    """
    Calculate position size using Kelly Criterion
    
    Args:
        win_rate: Historical win rate (0.0 to 1.0)
        avg_win: Average winning trade amount
        avg_loss: Average losing trade amount
        account_balance: Total account balance
        kelly_fraction: Fraction of Kelly to use (conservative approach)
    
    Returns:
        Kelly-based position size
    """
    win_loss_ratio = avg_win / avg_loss
    kelly_percentage = win_rate - ((1 - win_rate) / win_loss_ratio)
    
    # Apply conservative fraction and cap at 25%
    kelly_percentage = min(kelly_percentage * kelly_fraction, 0.25)
    
    position_size = account_balance * kelly_percentage
    return position_size
```

## Stop Loss Strategies

### 1. Technical Stop Loss Levels

**Support and Resistance**
```python
def calculate_support_resistance_stop(
    entry_price: float,
    support_level: float,
    resistance_level: float,
    position_side: str,
    buffer_percentage: float = 0.01
) -> float:
    """
    Calculate stop loss based on support/resistance levels
    
    Args:
        entry_price: Entry price of the position
        support_level: Support level price
        resistance_level: Resistance level price
        position_side: 'LONG' or 'SHORT'
        buffer_percentage: Buffer distance from S/R level
    
    Returns:
        Stop loss price
    """
    if position_side == 'LONG':
        stop_loss = support_level * (1 - buffer_percentage)
    else:  # SHORT
        stop_loss = resistance_level * (1 + buffer_percentage)
    
    return stop_loss
```

**Moving Average Stops**
```python
def calculate_moving_average_stop(
    price_data: pd.DataFrame,
    ma_period: int = 20,
    position_side: str,
    buffer_percentage: float = 0.02
) -> float:
    """
    Calculate stop loss based on moving average
    
    Args:
        price_data: DataFrame with price data
        ma_period: Moving average period
        position_side: 'LONG' or 'SHORT'
        buffer_percentage: Buffer from MA
    
    Returns:
        Stop loss price
    """
    ma = price_data['close'].rolling(window=ma_period).mean().iloc[-1]
    current_price = price_data['close'].iloc[-1]
    
    if position_side == 'LONG':
        stop_loss = ma * (1 - buffer_percentage)
    else:  # SHORT
        stop_loss = ma * (1 + buffer_percentage)
    
    return stop_loss
```

### 2. Volatility-Based Stop Loss

**ATR Stop Loss**
```python
def calculate_atr_stop_loss(
    entry_price: float,
    atr: float,
    position_side: str,
    atr_multiplier: float = 2.0
) -> float:
    """
    Calculate ATR-based stop loss
    
    Args:
        entry_price: Entry price
        atr: Average True Range
        position_side: 'LONG' or 'SHORT'
        atr_multiplier: Multiplier for ATR
    
    Returns:
        Stop loss price
    """
    atr_amount = atr * atr_multiplier
    
    if position_side == 'LONG':
        stop_loss = entry_price - atr_amount
    else:  # SHORT
        stop_loss = entry_price + atr_amount
    
    return stop_loss
```

### 3. Time-Based Stop Loss

```python
def calculate_time_based_stop(
    entry_time: datetime,
    current_time: datetime,
    max_holding_time: timedelta,
    position_side: str,
    current_price: float
) -> tuple:
    """
    Calculate time-based stop loss
    
    Args:
        entry_time: Position entry time
        current_time: Current time
        max_holding_time: Maximum holding duration
        position_side: 'LONG' or 'SHORT'
        current_price: Current market price
    
    Returns:
        (should_exit, stop_loss_price)
    """
    holding_time = current_time - entry_time
    
    if holding_time >= max_holding_time:
        return True, current_price
    
    return False, None
```

## Portfolio Risk Management

### 1. Correlation Analysis

```python
def calculate_portfolio_correlation(positions: Dict[str, float], price_data: Dict[str, pd.DataFrame]) -> float:
    """
    Calculate portfolio correlation risk
    
    Args:
        positions: Dictionary of positions {symbol: position_size}
        price_data: Historical price data for all assets
    
    Returns:
        Portfolio correlation score
    """
    returns_data = {}
    
    for symbol in positions:
        if symbol in price_data:
            returns = price_data[symbol]['close'].pct_change().dropna()
            returns_data[symbol] = returns
    
    if len(returns_data) < 2:
        return 0.0
    
    returns_df = pd.DataFrame(returns_data)
    correlation_matrix = returns_df.corr()
    
    # Calculate weighted average correlation
    weighted_correlation = 0
    total_weight = 0
    
    symbols = list(positions.keys())
    for i, symbol1 in enumerate(symbols):
        for j, symbol2 in enumerate(symbols):
            if i != j and symbol1 in correlation_matrix.index and symbol2 in correlation_matrix.columns:
                weight = abs(positions[symbol1] * positions[symbol2])
                weighted_correlation += weight * abs(correlation_matrix.loc[symbol1, symbol2])
                total_weight += weight
    
    return weighted_correlation / total_weight if total_weight > 0 else 0.0
```

### 2. Concentration Risk

```python
def calculate_concentration_risk(positions: Dict[str, float], account_balance: float) -> Dict[str, float]:
    """
    Calculate concentration risk metrics
    
    Args:
        positions: Dictionary of positions
        account_balance: Total account balance
    
    Returns:
        Dictionary with concentration metrics
    """
    total_exposure = sum(abs(pos) for pos in positions.values())
    
    # Largest position as percentage of portfolio
    largest_position = max(abs(pos) for pos in positions.values()) if positions else 0
    largest_position_pct = largest_position / account_balance
    
    # Top 3 positions concentration
    sorted_positions = sorted(positions.items(), key=lambda x: abs(x[1]), reverse=True)
    top_3_exposure = sum(abs(pos) for _, pos in sorted_positions[:3])
    top_3_concentration = top_3_exposure / total_exposure if total_exposure > 0 else 0
    
    return {
        'largest_position_pct': largest_position_pct,
        'top_3_concentration': top_3_concentration,
        'total_exposure': total_exposure,
        'exposure_to_balance': total_exposure / account_balance
    }
```

### 3. Value at Risk (VaR) Calculation

```python
def calculate_var(
    returns: pd.Series,
    confidence_level: float = 0.95,
    time_horizon: int = 1
) -> float:
    """
    Calculate Value at Risk
    
    Args:
        returns: Historical returns series
        confidence_level: Confidence level (0.95 for 95% VaR)
        time_horizon: Time horizon in days
    
    Returns:
        VaR amount
    """
    # Historical simulation method
    var = np.percentile(returns, (1 - confidence_level) * 100)
    
    # Scale for time horizon
    var_scaled = var * np.sqrt(time_horizon)
    
    return var_scaled

def calculate_portfolio_var(
    positions: Dict[str, float],
    price_data: Dict[str, pd.DataFrame],
    confidence_level: float = 0.95,
    time_horizon: int = 1
) -> float:
    """
    Calculate portfolio VaR
    
    Args:
        positions: Dictionary of positions
        price_data: Historical price data
        confidence_level: Confidence level
        time_horizon: Time horizon
    
    Returns:
        Portfolio VaR amount
    """
    portfolio_returns = []
    
    # Calculate historical portfolio returns
    dates = None
    for symbol, position_size in positions.items():
        if symbol in price_data:
            returns = price_data[symbol]['close'].pct_change().dropna()
            weighted_returns = returns * position_size
            
            if dates is None:
                dates = weighted_returns.index
                portfolio_returns = weighted_returns
            else:
                portfolio_returns = portfolio_returns.reindex(dates, fill_value=0) + weighted_returns.reindex(dates, fill_value=0)
    
    if portfolio_returns.empty:
        return 0.0
    
    portfolio_value = sum(positions.values())
    portfolio_returns_pct = portfolio_returns / portfolio_value
    
    return calculate_var(portfolio_returns_pct, confidence_level, time_horizon) * portfolio_value
```

## Risk Limits and Controls

### 1. Position Limits

```python
class RiskLimits:
    def __init__(self, account_balance: float):
        self.account_balance = account_balance
        
        # Position limits
        self.max_position_size = account_balance * 0.10  # 10% max per position
        self.max_total_exposure = account_balance * 0.80  # 80% max total exposure
        self.max_correlated_exposure = account_balance * 0.20  # 20% max in correlated assets
        
        # Daily loss limits
        self.max_daily_loss = account_balance * 0.05  # 5% daily loss limit
        self.max_weekly_loss = account_balance * 0.10  # 10% weekly loss limit
        self.max_monthly_loss = account_balance * 0.15  # 15% monthly loss limit
        
        # Leverage limits
        self.max_leverage = 10
        self.max_effective_leverage = 3  # Average leverage across positions
        
    def validate_position_size(self, position_size: float, symbol: str) -> bool:
        """Validate position size against limits"""
        if abs(position_size) > self.max_position_size:
            return False
        
        return True
    
    def validate_total_exposure(self, total_exposure: float) -> bool:
        """Validate total exposure against limits"""
        if abs(total_exposure) > self.max_total_exposure:
            return False
        
        return True
    
    def check_daily_loss_limit(self, daily_pnl: float) -> bool:
        """Check if daily loss limit is breached"""
        if daily_pnl < -self.max_daily_loss:
            return False
        
        return True
```

### 2. Real-Time Risk Monitoring

```python
class RiskMonitor:
    def __init__(self, risk_limits: RiskLimits):
        self.risk_limits = risk_limits
        self.daily_pnl = 0.0
        self.positions = {}
        self.risk_breaches = []
        
    def update_position(self, symbol: str, position_size: float, current_price: float):
        """Update position and check risk limits"""
        self.positions[symbol] = position_size * current_price
        
        # Check position size limit
        if not self.risk_limits.validate_position_size(position_size, symbol):
            self.risk_breaches.append({
                'timestamp': datetime.now(),
                'type': 'POSITION_SIZE_LIMIT',
                'symbol': symbol,
                'size': position_size,
                'limit': self.risk_limits.max_position_size
            })
        
        # Check total exposure
        total_exposure = sum(abs(pos) for pos in self.positions.values())
        if not self.risk_limits.validate_total_exposure(total_exposure):
            self.risk_breaches.append({
                'timestamp': datetime.now(),
                'type': 'TOTAL_EXPOSURE_LIMIT',
                'total_exposure': total_exposure,
                'limit': self.risk_limits.max_total_exposure
            })
    
    def update_daily_pnl(self, pnl_change: float):
        """Update daily P&L and check limits"""
        self.daily_pnl += pnl_change
        
        if not self.risk_limits.check_daily_loss_limit(self.daily_pnl):
            self.risk_breaches.append({
                'timestamp': datetime.now(),
                'type': 'DAILY_LOSS_LIMIT',
                'daily_pnl': self.daily_pnl,
                'limit': self.risk_limits.max_daily_loss
            })
    
    def should_stop_trading(self) -> bool:
        """Determine if trading should be stopped due to risk breaches"""
        critical_breaches = [
            'DAILY_LOSS_LIMIT',
            'TOTAL_EXPOSURE_LIMIT'
        ]
        
        recent_breaches = [
            breach for breach in self.risk_breaches
            if breach['type'] in critical_breaches and
            (datetime.now() - breach['timestamp']).seconds < 300  # Last 5 minutes
        ]
        
        return len(recent_breaches) > 0
```

## Stress Testing

### 1. Scenario Analysis

```python
def stress_test_portfolio(
    positions: Dict[str, float],
    scenarios: Dict[str, Dict[str, float]]
) -> Dict[str, float]:
    """
    Stress test portfolio against different scenarios
    
    Args:
        positions: Current positions
        scenarios: Dictionary of scenarios {name: {symbol: price_change_pct}}
    
    Returns:
        Portfolio P&L under each scenario
    """
    results = {}
    
    for scenario_name, price_changes in scenarios.items():
        scenario_pnl = 0.0
        
        for symbol, position_size in positions.items():
            if symbol in price_changes:
                price_change_pct = price_changes[symbol]
                # Approximate P&L calculation
                position_value = position_size * price_change_pct
                scenario_pnl += position_value
        
        results[scenario_name] = scenario_pnl
    
    return results

# Example stress scenarios
def get_stress_scenarios() -> Dict[str, Dict[str, float]]:
    """Define stress testing scenarios"""
    return {
        'market_crash': {
            'BTC': -0.30,
            'ETH': -0.35,
            'BNB': -0.40,
            'SOL': -0.45,
            'ADA': -0.50
        },
        'crypto_bull_run': {
            'BTC': 0.50,
            'ETH': 0.60,
            'BNB': 0.70,
            'SOL': 0.80,
            'ADA': 0.90
        },
        'alt_season': {
            'BTC': 0.10,
            'ETH': 0.30,
            'BNB': 0.40,
            'SOL': 0.80,
            'ADA': 1.00
        },
        'liquidity_crisis': {
            'BTC': -0.20,
            'ETH': -0.40,
            'BNB': -0.50,
            'SOL': -0.70,
            'ADA': -0.80
        }
    }
```

### 2. Monte Carlo Simulation

```python
def monte_carlo_var(
    returns: pd.Series,
    num_simulations: int = 10000,
    confidence_level: float = 0.95,
    time_horizon: int = 1
) -> float:
    """
    Calculate VaR using Monte Carlo simulation
    
    Args:
        returns: Historical returns
        num_simulations: Number of simulations
        confidence_level: Confidence level
        time_horizon: Time horizon
    
    Returns:
        Monte Carlo VaR
    """
    mean_return = returns.mean()
    std_return = returns.std()
    
    # Generate random scenarios
    simulated_returns = np.random.normal(
        mean_return * time_horizon,
        std_return * np.sqrt(time_horizon),
        num_simulations
    )
    
    # Calculate VaR
    var = np.percentile(simulated_returns, (1 - confidence_level) * 100)
    
    return var
```

## Risk Reporting

### 1. Daily Risk Report

```python
def generate_daily_risk_report(
    positions: Dict[str, float],
    daily_pnl: float,
    risk_monitor: RiskMonitor,
    portfolio_var: float
) -> Dict:
    """
    Generate comprehensive daily risk report
    
    Args:
        positions: Current positions
        daily_pnl: Daily P&L
        risk_monitor: Risk monitoring instance
        portfolio_var: Portfolio VaR
    
    Returns:
        Daily risk report dictionary
    """
    concentration = calculate_concentration_risk(positions, risk_monitor.risk_limits.account_balance)
    
    report = {
        'date': datetime.now().date(),
        'account_balance': risk_monitor.risk_limits.account_balance,
        'daily_pnl': daily_pnl,
        'daily_return': daily_pnl / risk_monitor.risk_limits.account_balance,
        'total_exposure': sum(abs(pos) for pos in positions.values()),
        'number_of_positions': len(positions),
        'largest_position_pct': concentration['largest_position_pct'],
        'top_3_concentration': concentration['top_3_concentration'],
        'portfolio_var_95': portfolio_var,
        'risk_breaches': len(risk_monitor.risk_breaches),
        'leverage_utilization': concentration['exposure_to_balance'],
        'risk_status': 'NORMAL' if len(risk_monitor.risk_breaches) == 0 else 'ALERT'
    }
    
    return report
```

### 2. Risk Metrics Dashboard

```python
def calculate_risk_metrics(
    positions: Dict[str, float],
    price_data: Dict[str, pd.DataFrame],
    account_balance: float,
    lookback_days: int = 30
) -> Dict:
    """
    Calculate comprehensive risk metrics
    
    Args:
        positions: Current positions
        price_data: Historical price data
        account_balance: Account balance
        lookback_days: Lookback period for calculations
    
    Returns:
        Risk metrics dictionary
    """
    metrics = {}
    
    # VaR calculations
    portfolio_var = calculate_portfolio_var(positions, price_data, 0.95, 1)
    portfolio_var_10d = calculate_portfolio_var(positions, price_data, 0.99, 10)
    
    # Expected Shortfall (CVaR)
    returns = pd.Series()
    for symbol, position_size in positions.items():
        if symbol in price_data:
            symbol_returns = price_data[symbol]['close'].pct_change().dropna()
            weighted_returns = symbol_returns * position_size
            returns = returns.add(weighted_returns, fill_value=0)
    
    if not returns.empty:
        var_95 = np.percentile(returns, 5)
        expected_shortfall = returns[returns <= var_95].mean()
    else:
        expected_shortfall = 0
    
    # Maximum Drawdown
    if not returns.empty:
        cumulative_returns = (1 + returns).cumprod()
        running_max = cumulative_returns.expanding().max()
        drawdown = (cumulative_returns - running_max) / running_max
        max_drawdown = drawdown.min()
    else:
        max_drawdown = 0
    
    # Sharpe Ratio (assuming 0% risk-free rate for crypto)
    if not returns.empty and returns.std() != 0:
        sharpe_ratio = returns.mean() / returns.std() * np.sqrt(365)  # Annualized
    else:
        sharpe_ratio = 0
    
    metrics.update({
        'var_1d_95': portfolio_var,
        'var_10d_99': portfolio_var_10d,
        'expected_shortfall_95': expected_shortfall,
        'max_drawdown': max_drawdown,
        'sharpe_ratio': sharpe_ratio,
        'volatility': returns.std() * np.sqrt(365) if not returns.empty else 0
    })
    
    return metrics
```

This risk management guide provides a comprehensive framework for implementing sophisticated risk controls in the crypto trading multiagent system. The methodologies cover position sizing, stop loss strategies, portfolio risk management, real-time monitoring, stress testing, and reporting.