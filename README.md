# OI Data Analyzer Website

## Overview
The OI Data Analyzer is a web application that allows users to upload up to 10 Excel sheets containing Open Interest (OI) data for options trading. The application automatically processes the data, aggregates OI values for Call Options (CE) and Put Options (PE), and displays the top 10 highest OI entries in separate tables with individual VWAP AA input fields for each strike price.

## Features

### 1. File Upload
- Support for multiple Excel file uploads (up to 10 files)
- Drag and drop functionality
- File validation for .xlsx and .xls formats
- Visual file list with remove functionality

### 2. Data Processing
- Automatic detection of Strike Price and OI columns
- Aggregation of OI data across multiple files
- Separate processing for CE and PE options
- Top 10 highest OI selection for each option type

### 3. Individual VWAP AA Configuration
- **NEW**: Individual VWAP AA input for each strike price
- Real-time BEP (Break Even Point) calculation as you type
- CE BEP Formula: Strike Price + VWAP AA
- PE BEP Formula: Strike Price - VWAP AA
- No need for global apply button - calculations happen instantly

### 4. Results Display
- Two separate tables for CE and PE data
- Columns: Strike Price, OI, VWAP AA (editable input), BEP (auto-calculated)
- Responsive design for desktop and mobile
- Professional styling with hover effects

## Technical Architecture

### Frontend
- **Technology**: HTML5, CSS3, JavaScript (ES6+)
- **Features**: 
  - Responsive design
  - Modern UI with gradient backgrounds
  - Interactive file upload with drag & drop
  - Real-time form validation
  - Individual VWAP AA input fields in tables
  - Instant BEP calculation on input change

### Backend
- **Technology**: Python Flask
- **Dependencies**: 
  - Flask (web framework)
  - Flask-CORS (cross-origin requests)
  - openpyxl (Excel file processing)
- **API Endpoints**:
  - `POST /api/excel/upload` - File upload and processing

### Data Processing Logic
1. **File Reading**: Uses openpyxl to read Excel files
2. **Header Detection**: Automatically finds header row containing column names
3. **Column Identification**: Locates Strike Price and OI columns
4. **Data Aggregation**: Sums OI values for each strike price across all files
5. **Sorting**: Orders data by OI value in descending order
6. **Top 10 Selection**: Returns the highest 10 OI entries for each option type
7. **Frontend Calculation**: BEP calculated in real-time using JavaScript

## Usage Instructions

### Step 1: Upload Files
1. Click "Browse Files" or drag and drop Excel files into the upload area
2. Select up to 10 Excel files containing OI data
3. Files will appear in the file list with remove options
4. Click "Process Files" to upload and analyze the data

### Step 2: Configure Individual VWAP AA Values
1. After processing, tables will display with editable VWAP AA input fields
2. Enter different VWAP AA values for each strike price as needed
3. BEP values will update automatically as you type
4. No apply button needed - calculations happen in real-time

### Step 3: View Results
- CE (Call Options) table shows the top 10 highest OI call options
- PE (Put Options) table shows the top 10 highest OI put options
- Each table displays Strike Price, OI, individual VWAP AA input, and calculated BEP

## Excel File Format Requirements

The application expects Excel files with the following structure:
- Headers should be in one of the first 4 rows
- Must contain a "Strike Price" or "Strike" column
- Must contain at least two "OI" columns (excluding "OI Chg")
- First OI column is treated as CE data
- Second OI column is treated as PE data

## Deployment

The website is deployed and accessible at: **https://0vhlizcpzwpq.manus.space**

### Local Development
To run locally:
1. Navigate to the backend directory
2. Activate the virtual environment: `source venv/bin/activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Run the application: `python src/main.py`
5. Access at `http://localhost:5002`

## Key Improvements in Latest Version

### Individual VWAP AA Input
- **Before**: Single global VWAP AA input applied to all strike prices
- **After**: Individual VWAP AA input field for each strike price in the tables
- **Benefit**: Users can now set different VWAP AA values for different strike prices, providing more accurate and flexible BEP calculations

### Real-time Calculation
- **Before**: Required clicking an "Apply" button to calculate BEP
- **After**: BEP updates automatically as you type in VWAP AA fields
- **Benefit**: Instant feedback and smoother user experience

### Simplified Interface
- **Before**: Separate VWAP AA configuration section
- **After**: VWAP AA inputs integrated directly into the results tables
- **Benefit**: More intuitive workflow and cleaner interface

## Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (responsive design)

## Security Features
- File type validation
- File size limits (100MB max)
- CORS protection
- Input validation and sanitization

## Performance Considerations
- Efficient Excel processing using openpyxl
- Client-side file validation
- Responsive design for various screen sizes
- Optimized CSS and JavaScript
- Real-time calculations without server requests

## Future Enhancements
- Support for additional file formats (CSV, etc.)
- Advanced filtering and sorting options
- Data export functionality
- Historical data comparison
- Real-time data updates
- User authentication and data persistence
- Bulk VWAP AA operations (copy/paste, fill down, etc.)

