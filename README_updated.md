# OI Data Analyzer Website

## Overview
A web application that analyzes Open Interest (OI) data from Excel files and calculates Money values (OI Chg * ATP) for options trading analysis. The application displays the top 10 highest Money values for both Call Options (CE) and Put Options (PE) with individual VWAP AA configuration and Break Even Point (BEP) calculations.

## Key Features

### 🔢 **Money Calculation**
- **Formula**: Money = OI Chg × ATP (Average Traded Price)
- **Aggregation**: Sums Money values across all uploaded files for each strike price
- **Sorting**: Displays top 10 highest Money values for both CE and PE options

### 📊 **Data Processing**
- **File Support**: Upload up to 10 Excel files (.xlsx, .xls)
- **Automatic Detection**: Identifies OI Chg and ATP columns automatically
- **Data Aggregation**: Combines data from multiple files for comprehensive analysis

### 💰 **Individual VWAP AA Configuration**
- **Strike-Specific**: Each strike price has its own VWAP AA input field
- **Real-time Calculation**: BEP updates automatically as you type
- **Flexible Analysis**: Different VWAP AA values for different market conditions

### 📈 **Break Even Point (BEP) Calculation**
- **CE Options**: BEP = Strike Price + VWAP AA
- **PE Options**: BEP = Strike Price - VWAP AA
- **Live Updates**: Instant recalculation when VWAP AA values change

### 🎨 **Professional Interface**
- **Responsive Design**: Works on desktop and mobile devices
- **Currency Formatting**: Money values displayed in Indian Rupees (₹)
- **Color-coded Tables**: Easy distinction between CE and PE data
- **Drag & Drop**: Intuitive file upload with drag and drop support

## How to Use

1. **Upload Files**: Select or drag & drop up to 10 Excel files containing OI data
2. **Process Data**: Click "Process Files" to analyze the uploaded data
3. **View Results**: See top 10 highest Money values for CE and PE options
4. **Configure VWAP AA**: Enter individual VWAP AA values for each strike price
5. **Analyze BEP**: Review automatically calculated Break Even Points

## Technical Details

### Data Structure Expected
The Excel files should contain columns for:
- **Strike Price**: Option strike prices
- **OI Chg**: Open Interest Change values
- **ATP/LTP**: Average Traded Price or Last Traded Price

### Money Calculation Logic
```
For each strike price:
Money = Σ(OI Chg × ATP) across all files

Top 10 selection:
Sort by Money value (descending) and take first 10 entries
```

### BEP Formulas
```
Call Options (CE): BEP = Strike Price + VWAP AA
Put Options (PE): BEP = Strike Price - VWAP AA
```

## Deployment
- **Live URL**: https://nghki1c8w1nv.manus.space
- **Technology**: Flask backend with HTML/CSS/JavaScript frontend
- **Hosting**: Manus deployment platform

## File Structure
```
oi-analyzer-website/
├── backend/
│   ├── src/
│   │   ├── main.py              # Flask application
│   │   ├── routes/
│   │   │   └── excel.py         # Excel processing logic
│   │   └── static/
│   │       ├── index.html       # Frontend interface
│   │       ├── styles.css       # Styling
│   │       └── script.js        # JavaScript functionality
│   └── requirements.txt         # Python dependencies
├── index.html                   # Frontend source
├── styles.css                   # CSS source
├── script.js                    # JavaScript source
└── README.md                    # This documentation
```

## Recent Updates
- ✅ Replaced OI column with Money column
- ✅ Implemented Money = OI Chg × ATP calculation
- ✅ Added currency formatting for Money values
- ✅ Updated sorting to use Money values instead of OI
- ✅ Maintained individual VWAP AA input functionality
- ✅ Preserved real-time BEP calculations

The website now provides more meaningful financial analysis by focusing on Money values rather than just Open Interest quantities, giving traders better insights into the actual monetary impact of options positions.

