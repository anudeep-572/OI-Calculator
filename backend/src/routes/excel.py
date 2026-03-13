from flask import Blueprint, request, jsonify
import openpyxl
import io
import os
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

excel_bp = Blueprint('excel', __name__)

def process_excel_file(file_content, filename="unknown"):
    """Process a single Excel file and extract Money data (OI Chg * VWAP) for CE and PE"""
    try:
        logger.info(f"Processing file: {filename}")
        
        # Read the Excel file using openpyxl
        workbook = openpyxl.load_workbook(io.BytesIO(file_content))
        sheet = workbook.active
        
        # Initialize results
        ce_data = {}
        pe_data = {}
        
        # Find header row (usually row 2 or 3)
        header_row = None
        strike_col = None
        ce_oi_chg_col = None
        pe_oi_chg_col = None
        ce_vwap_col = None
        pe_vwap_col = None
        
        # Look for headers in first few rows
        for row_num in range(1, 5):
            row_values = [cell.value for cell in sheet[row_num]]
            
            # Check if this row contains headers
            if any('Strike' in str(val) for val in row_values if val):
                header_row = row_num
                logger.info(f"Found header row at: {header_row}")
                break
        
        if header_row is None:
            logger.warning(f"No header row found in {filename}")
            return ce_data, pe_data
        
        # Get header values
        headers = [cell.value for cell in sheet[header_row]]
        logger.info(f"Headers found: {headers}")
        
        # Find relevant columns
        oi_chg_columns = []
        vwap_columns = []
        
        for i, header in enumerate(headers):
            if header and 'Strike' in str(header):
                strike_col = i
                logger.info(f"Strike column found at index: {i}")
            elif header and 'OI Chg' in str(header):
                oi_chg_columns.append(i)
                logger.info(f"OI Chg column found at index: {i} - {header}")
            elif header and ('VWAP' in str(header)):
                # Prioritize actual VWAP columns
                vwap_columns.append(i)
                logger.info(f"VWAP column found at index: {i} - {header}")
            elif header and ('ATP' in str(header) or 'LTP' in str(header)) and 'Chg' not in str(header):
                # Only include ATP/LTP if they don't contain "Chg" (change columns)
                vwap_columns.append(i)
                logger.info(f"ATP/LTP column found at index: {i} - {header}")
        
        # Sort VWAP columns to prioritize actual VWAP columns over ATP/LTP
        vwap_columns.sort(key=lambda x: (
            0 if 'VWAP' in str(headers[x]) else 
            1 if 'ATP' in str(headers[x]) else 
            2 if 'LTP' in str(headers[x]) else 3
        ))
        
        logger.info(f"OI Chg columns: {oi_chg_columns}")
        logger.info(f"VWAP columns: {vwap_columns}")
        
        if strike_col is None or len(oi_chg_columns) < 2 or len(vwap_columns) < 2:
            logger.warning(f"Insufficient columns found in {filename}")
            logger.warning(f"Strike: {strike_col}, OI Chg: {len(oi_chg_columns)}, VWAP: {len(vwap_columns)}")
            return ce_data, pe_data
        
        # Assume first OI Chg column is CE, second is PE
        ce_oi_chg_col = oi_chg_columns[0]
        pe_oi_chg_col = oi_chg_columns[1]
        
        # Assume first VWAP column is CE, second is PE
        ce_vwap_col = vwap_columns[0]
        pe_vwap_col = vwap_columns[1]
        
        logger.info(f"Column mapping - CE: OI Chg={ce_oi_chg_col}, VWAP={ce_vwap_col}")
        logger.info(f"Column mapping - PE: OI Chg={pe_oi_chg_col}, VWAP={pe_vwap_col}")
        
        # Process data rows
        processed_rows = 0
        for row_num in range(header_row + 1, sheet.max_row + 1):
            row = sheet[row_num]
            
            try:
                strike_price = row[strike_col].value
                if strike_price is None or strike_price == '-':
                    continue
                    
                strike_price = float(strike_price)
                
                # Process CE data (Money = OI Chg * VWAP)
                ce_oi_chg = row[ce_oi_chg_col].value
                ce_vwap = row[ce_vwap_col].value
                
                if (ce_oi_chg is not None and ce_oi_chg != '-' and 
                    ce_vwap is not None and ce_vwap != '-'):
                    ce_oi_chg = float(ce_oi_chg)
                    ce_vwap = float(ce_vwap)
                    ce_money = ce_oi_chg * ce_vwap
                    
                    logger.info(f"CE - Strike: {strike_price}, OI Chg: {ce_oi_chg}, VWAP: {ce_vwap}, Money: {ce_money}")
                    
                    if strike_price in ce_data:
                        ce_data[strike_price] += ce_money
                    else:
                        ce_data[strike_price] = ce_money
                
                # Process PE data (Money = OI Chg * VWAP)
                pe_oi_chg = row[pe_oi_chg_col].value
                pe_vwap = row[pe_vwap_col].value
                
                if (pe_oi_chg is not None and pe_oi_chg != '-' and 
                    pe_vwap is not None and pe_vwap != '-'):
                    pe_oi_chg = float(pe_oi_chg)
                    pe_vwap = float(pe_vwap)
                    pe_money = pe_oi_chg * pe_vwap
                    
                    logger.info(f"PE - Strike: {strike_price}, OI Chg: {pe_oi_chg}, VWAP: {pe_vwap}, Money: {pe_money}")
                    
                    if strike_price in pe_data:
                        pe_data[strike_price] += pe_money
                    else:
                        pe_data[strike_price] = pe_money
                
                processed_rows += 1
                        
            except (ValueError, TypeError) as e:
                logger.warning(f"Error processing row {row_num}: {e}")
                continue
        
        logger.info(f"Processed {processed_rows} rows from {filename}")
        logger.info(f"CE data points: {len(ce_data)}")
        logger.info(f"PE data points: {len(pe_data)}")
        
        return ce_data, pe_data
        
    except Exception as e:
        logger.error(f"Error processing Excel file {filename}: {e}")
        return {}, {}

@excel_bp.route('/upload', methods=['POST'])
def upload_files():
    """Handle multiple Excel file uploads and process Money data"""
    try:
        logger.info("Starting file upload processing")
        
        if 'files' not in request.files:
            return jsonify({'error': 'No files uploaded'}), 400
        
        files = request.files.getlist('files')
        
        if len(files) == 0:
            return jsonify({'error': 'No files selected'}), 400
        
        logger.info(f"Processing {len(files)} files")
        
        # Initialize aggregated data
        aggregated_ce_data = {}
        aggregated_pe_data = {}
        
        # Process each file
        for file in files:
            if file.filename == '':
                continue
                
            if file and file.filename.endswith(('.xlsx', '.xls')):
                logger.info(f"Processing file: {file.filename}")
                file_content = file.read()
                ce_data, pe_data = process_excel_file(file_content, file.filename)
                
                # Aggregate CE data
                for strike, money in ce_data.items():
                    if strike in aggregated_ce_data:
                        old_value = aggregated_ce_data[strike]
                        aggregated_ce_data[strike] += money
                        logger.info(f"CE Aggregation - Strike {strike}: {old_value} + {money} = {aggregated_ce_data[strike]}")
                    else:
                        aggregated_ce_data[strike] = money
                        logger.info(f"CE New - Strike {strike}: {money}")
                
                # Aggregate PE data
                for strike, money in pe_data.items():
                    if strike in aggregated_pe_data:
                        old_value = aggregated_pe_data[strike]
                        aggregated_pe_data[strike] += money
                        logger.info(f"PE Aggregation - Strike {strike}: {old_value} + {money} = {aggregated_pe_data[strike]}")
                    else:
                        aggregated_pe_data[strike] = money
                        logger.info(f"PE New - Strike {strike}: {money}")
        
        logger.info(f"Final aggregated CE data: {aggregated_ce_data}")
        logger.info(f"Final aggregated PE data: {aggregated_pe_data}")
        
        # Sort and get top 10 for CE based on Money
        ce_sorted = sorted(aggregated_ce_data.items(), key=lambda x: x[1], reverse=True)[:10]
        ce_results = [{'strike_price': strike, 'money': money, 'vwap_aa': 0, 'bep': strike} 
                     for strike, money in ce_sorted]
        
        # Sort and get top 10 for PE based on Money
        pe_sorted = sorted(aggregated_pe_data.items(), key=lambda x: x[1], reverse=True)[:10]
        pe_results = [{'strike_price': strike, 'money': money, 'vwap_aa': 0, 'bep': strike} 
                     for strike, money in pe_sorted]
        
        logger.info(f"Final CE results: {ce_results}")
        logger.info(f"Final PE results: {pe_results}")
        
        return jsonify({
            'success': True,
            'ce_data': ce_results,
            'pe_data': pe_results
        })
        
    except Exception as e:
        logger.error(f"Error processing files: {str(e)}")
        return jsonify({'error': f'Error processing files: {str(e)}'}), 500
