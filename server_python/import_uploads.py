import os
import sys
from recognize_pdf import save_to_db

def main():
    upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
    if not os.path.exists(upload_dir):
        print(f"Upload directory {upload_dir} does not exist.")
        sys.exit(1)
        
    files = [f for f in os.listdir(upload_dir) if f.lower().endswith('.pdf')]
    print(f"Found {len(files)} PDF files in uploads folder.")
    
    for f in files:
        file_path = os.path.join(upload_dir, f)
        print(f"Importing {f}...")
        try:
            save_to_db(file_path)
        except Exception as e:
            print(f"Failed to import {f}: {e}")

if __name__ == "__main__":
    main()
