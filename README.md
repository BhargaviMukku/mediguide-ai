<<<<<<< HEAD
# AI Health - Medical Report Analyzer

A web application that allows users to upload medical files (PDF, DOCX, TXT, images) and receive AI-powered explanations of their medical reports.

## Features

- 📄 Upload multiple medical file formats (PDF, DOCX, TXT, JPG, PNG)
- 🤖 AI-powered analysis and explanation of medical reports
- 🎨 Modern, responsive user interface
- 🔒 Secure file handling
- ⚡ Real-time analysis feedback

## Setup Instructions

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 2. Install Tesseract OCR (for image text extraction)

**Windows:**
- Download from: https://github.com/UB-Mannheim/tesseract/wiki
- Install and add to PATH

**macOS:**
```bash
brew install tesseract
```

**Linux:**
```bash
sudo apt-get install tesseract-ocr
```

### 3. Set OpenAI API Key (Optional but Recommended)

For AI-powered analysis, set your OpenAI API key:

**Windows (PowerShell):**
```powershell
$env:OPENAI_API_KEY="your-api-key-here"
```

**Windows (CMD):**
```cmd
set OPENAI_API_KEY=your-api-key-here
```

**macOS/Linux:**
```bash
export OPENAI_API_KEY="your-api-key-here"
```

**Note:** The application will work without the API key but will provide placeholder responses. Get your API key from: https://platform.openai.com/api-keys

### 4. Run the Application

```bash
python main.py
```

The application will start on `http://localhost:5000`

## Usage

1. Open your browser and navigate to `http://localhost:5000`
2. Click "Choose Files" or drag and drop medical files
3. Review the selected files
4. Click "Analyze Reports" to get AI-powered explanations
5. Read the detailed analysis of your medical reports

## Supported File Formats

- **PDF** - Medical reports, lab results
- **DOCX** - Word documents
- **TXT** - Plain text files
- **JPG/PNG** - Images with text (uses OCR)

## Important Notes

⚠️ **Medical Disclaimer:** This tool is for informational purposes only and should not replace professional medical advice. Always consult with qualified healthcare professionals for diagnosis and treatment decisions.

## Troubleshooting

- **OCR not working:** Make sure Tesseract is installed and in your system PATH
- **OpenAI errors:** Verify your API key is set correctly and you have available credits
- **File upload errors:** Check file size (max 10MB) and format compatibility

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Flask (Python)
- **AI:** OpenAI GPT-3.5-turbo
- **OCR:** Tesseract
- **File Processing:** PyPDF2, python-docx, Pillow

=======
# mediguide-ai
>>>>>>> b6522af49e1aea671e797c89966e9600fa9fee9e
