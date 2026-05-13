from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import PyPDF2
import docx
from PIL import Image
import pytesseract
import io
import google.generativeai as genai
import math
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Gemini API key - set this as an environment variable for production
GENAI_API_KEY = os.getenv("GENAI_API_KEY", "GEMINI_API_KEY")
if GENAI_API_KEY:
    genai.configure(api_key='GEMINI_API_KEY')


def allowed_file(filename):
    # Guard against empty or None filenames before checking extension
    if not filename:
        return False
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_text_from_pdf(file_path):
    """Extract text from PDF file"""
    try:
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            text = ''
            for page in pdf_reader.pages:
                text += page.extract_text() + '\n'
            return text
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return None

def extract_text_from_docx(file_path):
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(file_path)
        text = '\n'.join([paragraph.text for paragraph in doc.paragraphs])
        return text
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
        return None

def extract_text_from_image(file_path):
    """Extract text from image using OCR"""
    try:
        image = Image.open(file_path)
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print(f"Error extracting image: {e}")
        return None

def extract_text_from_file(file_path, filename):
    """Extract text based on file type"""
    ext = filename.rsplit('.', 1)[1].lower()
    
    if ext == 'pdf':
        return extract_text_from_pdf(file_path)
    elif ext == 'docx':
        return extract_text_from_docx(file_path)
    elif ext == 'txt':
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    elif ext in ['jpg', 'jpeg', 'png']:
        return extract_text_from_image(file_path)
    else:
        return None

def analyze_medical_report(text, filename):
    """Use Gemini to analyze medical report"""
    if not GENAI_API_KEY:
        # Fallback response if API key is not set
        return f"""
        **Medical Report Analysis for {filename}**
        
        This is a placeholder response. To get AI-powered analysis, please:
        1. Set your Gemini API key as an environment variable: GENAI_API_KEY
        2. Install required dependencies: pip install google-generativeai
        
        **Report Summary:**
        The uploaded file contains medical information that requires professional review.
        
        **Key Points:**
        - Please consult with a healthcare professional for accurate interpretation
        - This tool is for informational purposes only
        - Always seek professional medical advice for diagnosis and treatment
        """
    
    try:
        prompt = f"""
        You are a medical assistant AI. Analyze the following medical report and provide:
        1. A clear, easy-to-understand summary of the findings
        2. Key medical terms explained in simple language
        3. Important values or measurements highlighted
        4. Any recommendations or next steps mentioned
        
        Medical Report Content:
        {text[:4000]}  # Limit to avoid token limits
        
        Provide a comprehensive but accessible explanation that helps the patient understand their medical report.
        """
        
        model = genai.GenerativeModel("gemini-2.0-flash")
        response = model.generate_content(prompt)
        
        return response.text if hasattr(response, "text") else "No explanation returned."
    except Exception as e:
        print(f"Error with Gemini API: {e}")
        return f"""
        **Analysis for {filename}**
        
        There was an error processing your report with AI. Here's what we extracted:
        
        {text[:500]}...
        
        Please consult with a healthcare professional for proper interpretation.
        """

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'files' not in request.files:
        return jsonify({'error': 'No files provided'}), 400
    
    files = request.files.getlist('files')
    if not files or files[0].filename == '':
        return jsonify({'error': 'No files selected'}), 400
    
    results = []
    
    for file in files:
        if file and allowed_file(file.filename):
            if len(file.read()) > MAX_FILE_SIZE:
                results.append({
                    'filename': file.filename,
                    'explanation': 'Error: File size exceeds 10MB limit.'
                })
                continue
            
            file.seek(0)  # Reset file pointer
            filename = secure_filename(file.filename)
            file_path = os.path.join(UPLOAD_FOLDER, filename)
            file.save(file_path)
            
            # Extract text from file
            text = extract_text_from_file(file_path, filename)
            
            if text:
                # Analyze with AI
                explanation = analyze_medical_report(text, filename)
                results.append({
                    'filename': filename,
                    'explanation': explanation
                })
            else:
                results.append({
                    'filename': filename,
                    'explanation': 'Error: Could not extract text from this file. Please ensure the file is readable and try again.'
                })
            
            # Clean up uploaded file
            try:
                os.remove(file_path)
            except:
                pass
    
    return jsonify({'results': results})

if __name__ == '__main__':
    print("Starting AI Health Report Analyzer...")
    print("Note: For full AI functionality, set GENAI_API_KEY environment variable")
    app.run(debug=True, port=5000)

