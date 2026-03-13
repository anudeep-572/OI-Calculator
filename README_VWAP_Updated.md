# OI Data Analyzer Website - Updated Documentation

## Overview

The OI Data Analyzer is a modern, professional web application designed for analyzing options data from Excel files. The application calculates money flow by multiplying OI Change (OI Chg) with VWAP values and displays the top 10 highest money flow positions for both Call Options (CE) and Put Options (PE).

## Key Features

### Modern UI Design
- **Clean, Professional Interface**: Modern card-based design with subtle shadows and smooth animations
- **Responsive Layout**: Optimized for both desktop and mobile devices
- **Professional Typography**: Uses Inter font family for excellent readability
- **Intuitive Navigation**: Sticky header with smooth hover effects

### File Upload System
- **Drag & Drop Support**: Intuitive file upload with visual feedback
- **Multiple File Processing**: Upload up to 10 Excel files simultaneously
- **File Validation**: Automatic validation for .xlsx and .xls formats
- **Progress Indicators**: Real-time feedback during file processing

### Data Processing
- **Money Calculation**: **Money = OI Chg × VWAP** for each strike price
- **Multi-file Aggregation**: Sums money values across all uploaded files for each strike price
- **Top 10 Analysis**: Displays highest money flow positions sorted by value
- **Separate CE/PE Analysis**: Independent analysis for Call and Put options

### VWAP AA Configuration
- **Individual Strike Inputs**: Each strike price has its own VWAP AA input field
- **Real-time BEP Calculation**: Break Even Point updates automatically as you type
- **Formula Implementation**:
  - **CE (Call Options)**: BEP = Strike Price + VWAP AA
  - **PE (Put Options)**: BEP = Strike Price - VWAP AA

## Technical Implementation

### Backend (Flask)
- **Framework**: Python Flask with CORS enabled
- **Excel Processing**: Uses openpyxl library for robust Excel file handling
- **Column Detection**: Automatically identifies Strike, OI Chg, and VWAP columns
- **Data Aggregation**: Sums money values across multiple files for same strike prices
- **API Endpoint**: `/api/excel/upload` for file processing

### Frontend (HTML/CSS/JavaScript)
- **Modern CSS**: Uses CSS custom properties and modern layout techniques
- **Interactive JavaScript**: ES6+ syntax with smooth animations
- **Responsive Design**: Grid and Flexbox layouts for optimal viewing
- **User Feedback**: Toast notifications and loading overlays

### Money Calculation Logic

The core calculation has been updated to use VWAP instead of ATP:

```python
# For each row in the Excel file:
money = oi_chg * vwap

# Aggregated across all files for each strike price:
total_money_per_strike = sum(money_values_for_strike)
```

### Column Detection

The system automatically detects columns containing:
- **Strike Price**: Columns with "Strike" in the header
- **OI Change**: Columns with "OI Chg" in the header  
- **VWAP**: Columns with "VWAP", "ATP", or "LTP" in the header

## Usage Instructions

### Step 1: Upload Files
1. Navigate to the website
2. Drag and drop Excel files into the upload area, or click "Browse Files"
3. Select up to 10 Excel files containing your options data
4. Verify files appear in the file list

### Step 2: Process Data
1. Click the "Process Files" button
2. Wait for the processing to complete (loading overlay will appear)
3. Results will automatically display below

### Step 3: Configure VWAP AA
1. In the results tables, enter individual VWAP AA values for each strike price
2. Break Even Point (BEP) will calculate automatically
3. Use different VWAP AA values for different strikes based on your analysis

### Step 4: Analyze Results
- **CE Table**: Shows top 10 Call Options by money flow
- **PE Table**: Shows top 10 Put Options by money flow
- **Money Values**: Displayed in Indian Rupees (₹) format
- **Strike Prices**: Formatted with thousand separators

## Data Format Requirements

### Excel File Structure
Your Excel files should contain the following columns:
- **Strike Price**: Strike prices for the options
- **OI Chg (CE)**: Open Interest Change for Call Options
- **OI Chg (PE)**: Open Interest Change for Put Options
- **VWAP (CE)**: Volume Weighted Average Price for Call Options
- **VWAP (PE)**: Volume Weighted Average Price for Put Options

### Supported Formats
- **.xlsx**: Excel 2007+ format (recommended)
- **.xls**: Legacy Excel format

## Deployment Information

### Current Deployment
- **Website URL**: https://lnh8imcd5mke.manus.space
- **Deployment Type**: Permanent URL (no expiration)
- **Backend**: Flask application with CORS enabled
- **Frontend**: Modern HTML/CSS/JavaScript

### Performance Features
- **Fast Processing**: Optimized Excel parsing with openpyxl
- **Responsive UI**: Smooth animations and transitions
- **Error Handling**: Comprehensive error messages and validation
- **Cross-browser Support**: Compatible with all modern browsers

## Recent Updates

### Version 2.0 - VWAP Integration
- **Updated Calculation**: Changed from Money = OI Chg × ATP to **Money = OI Chg × VWAP**
- **Enhanced Column Detection**: Now prioritizes VWAP columns over ATP/LTP
- **Improved Documentation**: Updated all references to reflect VWAP usage
- **Backward Compatibility**: Still supports files with ATP/LTP columns as fallback

### Version 1.5 - Modern UI Redesign
- **Complete UI Overhaul**: Modern, clean, professional design
- **Enhanced UX**: Improved user interactions and feedback
- **Responsive Design**: Optimized for all device sizes
- **Performance Improvements**: Faster loading and smoother animations

## Support and Troubleshooting

### Common Issues
1. **Files not processing**: Ensure files are in .xlsx or .xls format
2. **No data displayed**: Check that Excel files contain the required columns
3. **Incorrect calculations**: Verify VWAP values are numeric in your Excel files

### File Requirements
- Maximum 10 files per upload
- Files must contain Strike, OI Chg, and VWAP columns
- Data should be in numeric format (not text)
- Headers should be in the first few rows of the spreadsheet

## Technical Specifications

### System Requirements
- **Browser**: Any modern web browser (Chrome, Firefox, Safari, Edge)
- **File Size**: No specific limit, but larger files may take longer to process
- **Internet**: Required for accessing the web application

### API Documentation
- **Endpoint**: POST `/api/excel/upload`
- **Content-Type**: multipart/form-data
- **Parameters**: files (array of Excel files)
- **Response**: JSON with ce_data and pe_data arrays

This documentation reflects the current implementation using VWAP for money flow calculations, providing accurate and up-to-date information for users of the OI Data Analyzer platform.

