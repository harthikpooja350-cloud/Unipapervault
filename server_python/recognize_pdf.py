
import os
import re
import json
import sys
from pypdf import PdfReader
from pymongo import MongoClient
from datetime import datetime
from add_watermark import add_watermark


# Database Connection
client = MongoClient('mongodb://localhost:27017/')
db = client['unipaper_vault']
papers_collection = db['papers']

def extract_info(file_path):
    try:
        reader = PdfReader(file_path)
        text = ""
        # Read first 5 pages max
        for i in range(min(len(reader.pages), 5)):
            try:
                text += reader.pages[i].extract_text(extraction_mode="layout")
            except:
                try:
                    text += reader.pages[i].extract_text()
                except:
                    pass
        
        # Normalize text
        text_lower = text.lower()
        
        # 1. Filename abbreviation mapping
        fn = os.path.basename(file_path).lower()
        fn = re.sub(r'^\d+-', '', fn) # strip timestamp if already renamed
        fn = fn.replace('.pdf', '')
        parts = fn.split('_')
        
        # Map key
        key = parts[0]
        if len(parts) > 1 and parts[0] == 'ca':
            if 'bca' in parts[1:]:
                key = 'ca_bca'
            elif 'bcom' in parts[1:]:
                key = 'ca_bcom'
                
        subject_map = {
            'ae': 'Additional English',
            'ade': 'Analog and Digital Electronics',
            'afa': 'Advanced Financial Accounting',
            'ba': 'Statistics for Business Decisions-I',
            'be': 'Business Environment',
            'bm': 'Soft Skill For Service Industry',
            'br': 'Business Regulations',
            'ca_bca': 'Computer Architecture',
            'ca_bcom': 'Corporate Administration',
        }
        
        code_map = {
            'ae': 'AECAE11',
            'ade': 'DSCE113',
            'afa': 'DCBC211',
            'ba': 'DCBA113',
            'be': 'DCBC113',
            'bm': 'DCAM113',
            'br': 'DCBC213',
            'ca_bca': 'DCCA113',
            'ca_bcom': 'DCBC214',
        }
        
        # 2. Extract Course
        course = "Unknown"
        if 'bca' in parts:
            course = 'BCA'
        elif 'bsc' in parts:
            course = 'B.Sc'
        elif 'bcom' in parts:
            course = 'B.Com'
        elif 'bba' in parts:
            course = 'BBA'
        elif 'ba' in parts:
            course = 'B.A'
            
        if course == "Unknown":
            if "bca" in text_lower or "b.c.a" in text_lower:
                course = "BCA"
            elif "b.com" in text_lower or "bcom" in text_lower:
                course = "B.Com"
            elif "b.sc" in text_lower or "bsc" in text_lower:
                course = "B.Sc"
            elif "b.a" in text_lower or "ba " in text_lower:
                course = "B.A"
            elif "b.e" in text_lower or "engineering" in text_lower:
                course = "B.E"

        # 3. Extract Semester
        sem = "Unknown"
        sem_map = {
            "first": "1st Sem", "1st": "1st Sem", "i semester": "1st Sem", "i sem": "1st Sem",
            "second": "2nd Sem", "2nd": "2nd Sem", "ii semester": "2nd Sem", "ii sem": "2nd Sem",
            "third": "3rd Sem", "3rd": "3rd Sem", "iii semester": "3rd Sem", "iii sem": "3rd Sem",
            "fourth": "4th Sem", "4th": "4th Sem", "iv semester": "4th Sem", "iv sem": "4th Sem",
            "fifth": "5th Sem", "5th": "5th Sem", "v semester": "5th Sem", "v sem": "5th Sem",
            "sixth": "6th Sem", "6th": "6th Sem", "vi semester": "6th Sem", "vi sem": "6th Sem",
            "seventh": "7th Sem", "7th": "7th Sem", "vii semester": "7th Sem", "vii sem": "7th Sem",
            "eighth": "8th Sem", "8th": "8th Sem", "viii semester": "8th Sem", "viii sem": "8th Sem"
        }
        
        for k, v in sem_map.items():
            if re.search(r'\b' + re.escape(k) + r'\b', text_lower):
                sem = v
                break
                
        # Semester fallback based on subject keys
        if sem == "Unknown":
            if key in ['ae', 'be', 'ba', 'ca_bca', 'bm']:
                sem = '1st Sem'
            elif key in ['afa', 'br', 'ca_bcom']:
                sem = '2nd Sem'
            elif key == 'ade':
                sem = '3rd Sem'

        # 4. Extract Year
        year = "Unknown"
        years = re.findall(r'20\d{2}', text)
        if years:
            valid_years = [y for y in years if 2010 <= int(y) <= 2030]
            if valid_years:
                year = max(valid_years)
        if year == "Unknown":
            year = "2025" # standard fallback for current collection

        # 5. Extract Subject
        subject = subject_map.get(key, "Unknown")
        if subject == "Unknown":
            # Try dynamic extraction from text first
            # Look for headers followed by subject title
            headers = [
                r'commerce\s+([a-zA-Z\s&-]{4,50})',
                r'computer science\s+([a-zA-Z\s&-]{4,50})',
                r'business administration\s+([a-zA-Z\s&-]{4,50})',
                r'business management\s+([a-zA-Z\s&-]{4,50})',
                r'corporate administration\s+([a-zA-Z\s&-]{4,50})',
                r'examination, [a-zA-Z]+/[a-zA-Z]+-\d{4}\s+([a-zA-Z\s&-]{4,50})'
            ]
            
            for pattern in headers:
                m = re.search(pattern, text_lower)
                if m:
                    candidate = m.group(1).strip()
                    candidate = re.sub(r'\s*(?:sep|nep|cbcs|scheme|freshers|\().*', '', candidate, flags=re.IGNORECASE).strip()
                    if len(candidate) > 3 and not re.search(r'(semester|examination|degree|instructions|reg\.? no)', candidate, re.IGNORECASE):
                        subject = candidate.title()
                        break
                        
            if subject == "Unknown":
                # Look for title right before the scheme parens, e.g., "Additional English (Sceptre -I) ... (SEP Scheme)"
                # Let's match text followed by (SEP Scheme) or similar
                m = re.search(r'([A-Za-z\s&-]{4,50})\s*\((?:SEP|NEP|CBCS|Scheme)', text)
                if m:
                    candidate = m.group(1).strip()
                    if not re.search(r'(semester|examination|degree|instructions|reg\.? no)', candidate, re.IGNORECASE):
                        subject = candidate.strip().title()
            
        # 6. Extract Code
        code = code_map.get(key, "Unknown")
        if code == "Unknown":
            # Match letters + digits: 1 to 4 digits (e.g. AECAE11 or DCCA113)
            strong_code_match = re.search(r'\b([A-Z]{2,6}\s?\d{1,4})\b', text)
            if strong_code_match:
                candidate = strong_code_match.group(1)
                if not re.search(r'(SEMESTER|MARKS|TIME|YEAR|JAN|FEB)', candidate.upper()):
                    code = candidate.replace(" ", "")
                    
            if code == "Unknown":
                qp_code_match = re.search(r'(?:qp|code|paper code)[\s.:-]*([a-zA-Z0-9-]{3,})', text_lower)
                if qp_code_match:
                    candidate = qp_code_match.group(1).upper()
                    if len(candidate) < 15:
                        code = candidate

        # 7. Extract Scheme
        scheme = "Unknown"
        if "sep" in text_lower or "state education policy" in text_lower:
            scheme = "SEP"
        elif "nep" in text_lower or "national education policy" in text_lower:
            scheme = "NEP"
        elif "cbcs" in text_lower:
            scheme = "CBCS"
            
        # Fallback to SEP since most are SEP scheme in this batch
        if scheme == "Unknown":
            scheme = "SEP"

        return {
            "subject": subject,
            "code": code,
            "course": course,
            "year": year,
            "sem": sem,
            "type": "Question Paper", 
            "university": "Bengaluru City University",
            "scheme": scheme
        }
    except Exception as e:
        return {"error": str(e)}

def save_to_db(file_path):
    info = extract_info(file_path)
    if "error" in info:
        print(json.dumps({"success": False, "error": info["error"]}))
        return

    # User provided university overrides whatever we might have guessed
    
    # Rename to timestamp format
    timestamp = str(int(datetime.now().timestamp() * 1000))
    clean_filename = os.path.basename(file_path) # Pst_Bcu.pdf
    # If the file already starts with timestamp (digits-), skip?
    if not re.match(r'^\d{13}-', clean_filename):
         new_filename = f"{timestamp}-{clean_filename}"
    else:
         new_filename = clean_filename
    
    # New Path
    upload_folder = os.path.dirname(file_path)
    new_path = os.path.join(upload_folder, new_filename)
    
    try:
        if file_path != new_path:
            os.rename(file_path, new_path)
    except Exception as e:
        print(json.dumps({"success": False, "error": f"Rename failed: {e}"}))
        return

    # Apply watermark
    try:
        add_watermark(new_path, "UniPaper Vault")
    except Exception as ex:
        print(f"Failed to add watermark: {ex}")


    # Check for Unknowns and try to be smarter or leave them
    if info['subject'] == 'Unknown' and 'pst' in clean_filename.lower():
        info['subject'] = 'Problem Solving Techniques'
        
    doc = {
        'subject': info['subject'],
        'code': info['code'],
        'course': info['course'],
        'university': info['university'],
        'year': info['year'],
        'sem': info['sem'],
        'type': info['type'],
        'scheme': info['scheme'],
        'filename': new_filename,
        'downloads': 0,
        'createdAt': datetime.now()
    }
    
    result = papers_collection.insert_one(doc)
    
    # Return result
    doc['_id'] = str(result.inserted_id)
    doc['createdAt'] = doc['createdAt'].isoformat()
    
    print(json.dumps({"success": True, "data": doc}, indent=2))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No file provided"}))
        sys.exit(1)
        
    file_path = sys.argv[1]
    save_to_db(file_path)
