---
name: crypto-trading-multiagent
description: Comprehensive multiagent AI system for disciplined cryptocurrency futures trading on Binance with 24/7 market monitoring, technical analysis, risk management, and automated trading capabilities. Use when building or implementing AI-powered trading systems that require multiple specialized agents working in coordination for cryptocurrency futures trading with advanced risk management and market analysis.
---

# Crypto Trading Multiagent System

## Overview

This skill enables the design and implementation of a sophisticated multiagent AI system for cryptocurrency futures trading on Binance, featuring specialized agents for technical analysis, market scanning, whale monitoring, news sentiment analysis, risk management, and trade coordination. The system provides end-to-end trading capabilities from signal generation to automated execution with comprehensive risk controls.

## System Architecture

The multiagent system consists of six specialized agents working in coordination:

### Core Components

#### 1. Technical Analysis Agent
- **Purpose**: Real-time technical analysis using multiple indicators and timeframes
- **Capabilities**: Price action analysis, indicator calculation, pattern recognition
- **Data Sources**: OHLCV data, volume profiles, market depth
- **Outputs**: Technical signals, support/resistance levels, trend analysis

#### 2. Market Screener Agent  
- **Purpose**: Continuous market scanning for trading opportunities
- **Capabilities**: Multi-timeframe analysis, volatility screening, liquidity analysis
- **Data Sources**: CoinMarketCap, CoinGecko, Binance market data
- **Outputs**: Opportunity alerts, market rankings, screening results

#### 3. Whale Agent (Smart Money)
- **Purpose**: Monitor large transactions and institutional activity
- **Capabilities**: Whale alert processing, smart money tracking, order flow analysis
- **Data Sources**: Whale Alert, blockchain data, COT reports
- **Outputs**: Large transaction alerts, institutional positioning data

#### 4. News & Sentiment Agent
- **Purpose**: Analyze market sentiment and news impact
- **Capabilities**: News aggregation, sentiment analysis, social media monitoring
- **Data Sources**: Twitter, Reddit, news APIs, Telegram channels
- **Outputs**: Sentiment scores, news impact analysis, social signals

#### 5. Risk Management Agent
- **Purpose**: Implement and enforce trading risk parameters
- **Capabilities**: Position sizing, stop-loss calculation, portfolio risk analysis
- **Risk Parameters**: 2-5% per trade, maximum drawdown, correlation limits
- **Outputs**: Risk assessments, position size recommendations, exposure limits

#### 6. Trade Coordinator Agent
- **Purpose**: Orchestrate all agents and make final trading decisions
- **Capabilities**: Signal aggregation, decision logic, execution coordination
- **Decision Framework**: Probabilistic approach with confidence scoring
- **Outputs**: Trade signals, execution instructions, status updates

## Core Capabilities

### 1. Multi-Timeframe Analysis
- Scalping (1-5 minutes): Quick entries/exits with tight risk management
- Intraday (15min-1hr): Medium-term opportunities with technical confirmation
- Swing (4hr-1day): Position trades based on broader market structure

### 2. Comprehensive Risk Management
- Per-trade risk: 2-5% of trading capital
- Maximum daily loss limits
- Position correlation monitoring
- Dynamic stop-loss adjustment
- Portfolio-level risk metrics

### 3. 24/7 Market Monitoring
- Continuous scanning of top-10 altcoins
- Real-time alert system
- Market condition classification
- Opportunity scoring and ranking

### 4. Automated Execution Modes
- **Signal Mode**: Generate alerts for manual execution
- **Semi-Automatic**: Pre-configured trades with manual confirmation
- **Fully Automatic**: Complete end-to-end trading execution

## Data Integration Pipeline

### Primary Data Sources
- **Binance API**: Real-time pricing, order book, open interest, funding rates
- **Market Scanners**: CoinMarketCap, CoinGecko for market rankings
- **Technical Analysis**: TradingView API for chart analysis
- **Whale Monitoring**: Whale Alert, blockchain analytics
- **News Sources**: News APIs, social media platforms
- **On-chain Data**: DeFi protocols, DEX activity

### Data Processing Flow
1. **Data Ingestion**: Real-time data collection from all sources
2. **Normalization**: Standardize data formats and timestamps
3. **Quality Control**: Validate and clean incoming data
4. **Distribution**: Route processed data to relevant agents
5. **Storage**: Maintain historical data for backtesting

## Trading Strategy Framework

### Signal Generation
1. **Technical Signals**: Indicator-based triggers with multiple timeframe confirmation
2. **Fundamental Signals**: Market structure and volume analysis
3. **Sentiment Signals**: News and social media impact assessment
4. **Flow Signals**: Whale activity and smart money positioning

### Decision Logic
1. **Signal Aggregation**: Combine signals from all agents with weighting
2. **Confidence Scoring**: Calculate probability of success for each setup
3. **Risk Assessment**: Evaluate risk/reward ratio and portfolio impact
4. **Execution Decision**: Determine optimal entry/exit parameters

### Position Management
1. **Entry Logic**: Optimize entry price and timing
2. **Sizing Algorithm**: Calculate position size based on risk parameters
3. **Stop Management**: Dynamic stop-loss adjustment
4. **Exit Strategy**: Multiple exit conditions (profit targets, trailing stops)

## Implementation Architecture

### Technology Stack
- **Backend**: Python with async/await for real-time processing
- **Message Queue**: Redis/RabbitMQ for inter-agent communication
- **Database**: TimescaleDB for time-series data, PostgreSQL for configurations
- **API Integration**: REST/WebSocket connections to external services
- **Machine Learning**: scikit-learn/PyTorch for prediction models

### Scalability Design
- **Microservices Architecture**: Each agent as independent service
- **Load Balancing**: Horizontal scaling for high-frequency operations
- **Caching Layer**: Redis for frequently accessed data
- **Monitoring**: Comprehensive logging and performance metrics

## Security & Compliance

### API Security
- Secure API key management with rotation
- Rate limiting and request throttling
- IP whitelisting and access controls
- Encrypted data transmission

### Trading Security
- Pre-trade risk validation
- Position size limits and circuit breakers
- Emergency shutdown mechanisms
- Audit logging for all trading activities

## Deployment & Operations

### Infrastructure Requirements
- **Minimum**: 4 CPU cores, 8GB RAM, 100GB storage
- **Recommended**: 8+ CPU cores, 16GB+ RAM, SSD storage
- **Network**: Low-latency connection to exchange APIs

### Monitoring & Alerting
- System health monitoring
- Trading performance metrics
- Error detection and alerting
- Real-time dashboard visualization

### Backup & Recovery
- Automated data backups
- Disaster recovery procedures
- System failover mechanisms
- Configuration version control

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-4)
1. **Core Infrastructure Setup**
   - Database architecture and data models
   - API integration framework
   - Inter-agent communication system
   - Basic monitoring and logging

2. **Essential Agents**
   - Technical Analysis Agent implementation
   - Market Screener Agent development
   - Risk Management Agent core functionality

### Phase 2: Advanced Features (Weeks 5-8)
1. **Specialized Agents**
   - Whale Agent development
   - News & Sentiment Agent implementation
   - Trade Coordinator Agent integration

2. **Signal Processing**
   - Signal aggregation algorithms
   - Confidence scoring system
   - Decision logic framework

### Phase 3: Automation & Optimization (Weeks 9-12)
1. **Trading Automation**
   - Automated execution modes
   - Position management system
   - Risk enforcement mechanisms

2. **Performance Optimization**
   - Backtesting framework
   - Strategy optimization
   - Performance analytics

### Phase 4: Production Deployment (Weeks 13-16)
1. **Production Readiness**
   - Security hardening
   - Scalability testing
   - Documentation completion

2. **Go-Live**
   - Pilot deployment
   - Performance monitoring
   - Issue resolution

## Configuration & Customization

### Trading Parameters
```python
# Example configuration structure
trading_config = {
    "risk_management": {
        "max_risk_per_trade": 0.03,  # 3%
        "max_daily_loss": 0.05,      # 5%
        "max_portfolio_risk": 0.15    # 15%
    },
    "target_assets": [
        "BTC", "ETH", "BNB", "SOL", "ADA", 
        "XRP", "DOT", "AVAX", "MATIC", "LINK"
    ],
    "timeframes": {
        "scalping": ["1m", "5m"],
        "intraday": ["15m", "1h"],
        "swing": ["4h", "1d"]
    }
}
```

### Agent Configuration
Each agent can be configured independently:
- Data sources and update frequency
- Signal generation parameters
- Alert thresholds and preferences
- Performance optimization settings

## Resources

This skill includes comprehensive resources for implementation:

### scripts/
Executable Python scripts for core system components:

- `technical_analysis_agent.py` - Technical analysis implementation
- `market_screener.py` - Market scanning and opportunity detection
- `whale_monitor.py` - Whale activity and smart money tracking
- `sentiment_analyzer.py` - News and social media sentiment analysis
- `risk_manager.py` - Risk management and position sizing
- `trade_coordinator.py` - Main coordinator and decision engine
- `data_pipeline.py` - Data ingestion and processing
- `backtesting_engine.py` - Strategy backtesting and optimization

### references/
Technical documentation and specifications:

- `binance_api_reference.md` - Complete Binance API documentation
- `trading_strategies.md` - Detailed strategy descriptions and parameters
- `risk_management_guide.md` - Risk management best practices and methodologies
- `data_models.md` - Database schemas and data structures
- `deployment_guide.md` - Production deployment instructions
- `monitoring_setup.md` - System monitoring and alerting configuration
- `security_guidelines.md` - Security best practices and compliance requirements

### assets/
Templates and configuration files:

- `config_templates/` - Configuration file templates for different environments
- `docker_configs/` - Docker and Kubernetes deployment configurations
- `monitoring_dashboards/` - Grafana dashboards for system monitoring
- `backtesting_templates/` - Templates for strategy backtesting and analysis
- `deployment_scripts/` - Automated deployment and maintenance scripts

## Usage Examples

### Basic System Setup
```bash
# Initialize the trading system
python scripts/system_initializer.py --config production

# Start all agents
python scripts/launch_agents.py --mode full_automation

# Monitor system performance
python scripts/system_monitor.py --dashboard
```

### Custom Configuration
```python
# Load custom trading parameters
from scripts.trade_coordinator import TradingSystem

system = TradingSystem(config_path="custom_config.json")
system.initialize_agents()
system.start_monitoring()
```

### Strategy Backtesting
```python
# Test new trading strategies
from scripts.backtesting_engine import BacktestEngine

backtest = BacktestEngine(
    start_date="2024-01-01",
    end_date="2024-12-31",
    initial_capital=100000
)

results = backtest.run_strategy(strategy_config)
print(f"Total Return: {results.total_return:.2%}")
```

---

**This skill provides everything needed to implement a production-ready multiagent cryptocurrency trading system with advanced risk management, real-time market analysis, and automated execution capabilities.**

## Resources

This skill includes example resource directories that demonstrate how to organize different types of bundled resources:

### scripts/
Executable code (Python/Bash/etc.) that can be run directly to perform specific operations.

**Examples from other skills:**
- PDF skill: `fill_fillable_fields.py`, `extract_form_field_info.py` - utilities for PDF manipulation
- DOCX skill: `document.py`, `utilities.py` - Python modules for document processing

**Appropriate for:** Python scripts, shell scripts, or any executable code that performs automation, data processing, or specific operations.

**Note:** Scripts may be executed without loading into context, but can still be read by Claude for patching or environment adjustments.

### references/
Documentation and reference material intended to be loaded into context to inform Claude's process and thinking.

**Examples from other skills:**
- Product management: `communication.md`, `context_building.md` - detailed workflow guides
- BigQuery: API reference documentation and query examples
- Finance: Schema documentation, company policies

**Appropriate for:** In-depth documentation, API references, database schemas, comprehensive guides, or any detailed information that Claude should reference while working.

### assets/
Files not intended to be loaded into context, but rather used within the output Claude produces.

**Examples from other skills:**
- Brand styling: PowerPoint template files (.pptx), logo files
- Frontend builder: HTML/React boilerplate project directories
- Typography: Font files (.ttf, .woff2)

**Appropriate for:** Templates, boilerplate code, document templates, images, icons, fonts, or any files meant to be copied or used in the final output.

---

**Any unneeded directories can be deleted.** Not every skill requires all three types of resources.
