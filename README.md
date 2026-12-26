# KannadaSentinel AI 🇮🇳
### Kannada Sentiment Analysis Using NLP and IndicBERT

KannadaSentinel AI is an AI-powered web application that analyses Kannada text and classifies its sentiment into three categories: **Positive, Negative, and Neutral**.

The system uses a fine-tuned IndicBERT transformer model with a React and TypeScript frontend and a Python FastAPI backend. It supports individual text analysis, batch file analysis, and prediction history.

---

## 🚀 Features

### 1. Live Sentiment Analyzer
- Analyse individual Kannada text.
- Supports up to 1,000 characters per input.
- Predicts Positive, Negative, or Neutral sentiment.
- Displays prediction confidence.

### 2. Batch Analysis
- Upload CSV, TXT, XLSX, and XLS files.
- Extract and analyse multiple text records.
- View sentiment distribution and prediction results.
- Download analysis results as CSV.
- Supports up to 500 text records per batch.

### 3. Prediction History
- Stores previous Live and Batch predictions.
- Search and filter prediction records.
- View sentiment, confidence, source, and timestamp.
- Delete individual records or clear history.

---

## 🏗️ System Architecture

The application follows a frontend-backend architecture.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C{Select Module}
    C --> D[Live Analyzer]
    C --> E[Batch Analysis]
    C --> F[Prediction History]

    D --> G[FastAPI Backend]
    E --> G

    G --> H[Text Tokenization]
    H --> I[Fine-tuned IndicBERT]
    I --> J[Softmax Classification]
    J --> K[Sentiment and Confidence]
    K --> B

    B --> L[Browser LocalStorage]
    L --> F
```

### Prediction Workflow

1. User enters Kannada text or uploads a dataset.
2. The frontend sends text to the FastAPI backend.
3. The IndicBERT tokenizer converts text into model inputs.
4. The fine-tuned IndicBERT model processes the input.
5. Softmax generates class probabilities.
6. The highest probability determines the predicted sentiment.
7. The backend returns the sentiment and confidence score.
8. The frontend displays and stores the prediction.

---

## 🧠 Machine Learning Model

| Parameter | Details |
|---|---|
| Model | IndicBERT |
| Base Checkpoint | ai4bharat/IndicBERTv2-MLM-only |
| Framework | PyTorch |
| Library | Hugging Face Transformers |
| Optimizer | AdamW |
| Learning Rate | 2e-5 |
| Epochs | 3 |
| Batch Size | 8 |
| Maximum Sequence Length | 256 |
| Loss Function | Weighted Cross Entropy |
| Classes | 3 |

### Dataset Information

The selected dataset contains **1,924 records** collected from six Excel datasets.

| Dataset | Records |
|---|---:|
| Tweets | 994 |
| Earphones | 299 |
| Speaker | 179 |
| Mouse | 174 |
| Laptop | 140 |
| Mobile | 138 |
| **Total** | **1,924** |

### Dataset Distribution

| Sentiment | Records | Percentage |
|---|---:|---:|
| Positive | 1,209 | 62.84% |
| Negative | 587 | 30.51% |
| Neutral | 128 | 6.65% |

### Train, Validation and Test Split

| Split | Records |
|---|---:|
| Training | 1,539 |
| Validation | 192 |
| Testing | 193 |

---

## 📊 Model Performance

The current retrained IndicBERT model achieved the following results on the test dataset.

| Evaluation Metric | Score |
|---|---:|
| Accuracy | **84.46%** |
| Macro Precision | 73% |
| Macro Recall | 73% |
| Macro F1-score | 0.71 |
| Weighted F1-score | 0.86 |

### Class-wise Performance

| Sentiment | Precision | Recall | F1-score |
|---|---:|---:|---:|
| Negative | 1.00 | 0.73 | 0.84 |
| Neutral | 0.28 | 0.54 | 0.37 |
| Positive | 0.90 | 0.93 | 0.92 |

**Observation:** Neutral sentiment classification remains challenging because the dataset contains fewer neutral samples than positive and negative samples.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Python, FastAPI |
| NLP Model | IndicBERT |
| Deep Learning | PyTorch |
| NLP Framework | Hugging Face Transformers |
| Batch Processing | Papa Parse, SheetJS (XLSX) |
| Storage | Browser LocalStorage |
| Version Control | Git, GitHub, Git LFS |

---

## 📁 Project Structure

```text
KannadaSentinel_AI/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── BatchAnalysis.tsx
│   │   │   ├── BatchAnalysis.css
│   │   │   ├── History.tsx
│   │   │   └── History.css
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   └── package.json
│
├── indicbert_sentiment_model/
│   ├── config.json
│   ├── model.safetensors
│   ├── tokenizer.json
│   └── tokenizer_config.json
│
├── .gitignore
├── .gitattributes
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git
- Git LFS

### 1. Clone the Repository

```bash
git clone https://github.com/Shreenidhi-R/KannadaSentinel-AI.git
cd KannadaSentinel-AI
```

### 2. Download the Model from Git LFS

```bash
git lfs install
git lfs pull
```

Ensure that the `model.safetensors` file is downloaded before starting the backend.

### 3. Set Up the Python Backend

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the backend:

```bash
uvicorn backend.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Set Up the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

---

## 🔌 API Information

### Health Check

**GET** `/health`

Checks backend availability and model loading status.

### Sentiment Prediction

**POST** `/predict`

Request:

```json
{
  "text": "ಈ ಉತ್ಪನ್ನ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ"
}
```

Example response:

```json
{
  "text": "ಈ ಉತ್ಪನ್ನ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ",
  "sentiment": "Positive",
  "confidence": 94.41
}
```

The confidence value above is an illustrative example.

---

## 💾 Data Storage

Prediction history is stored using browser LocalStorage.

Storage key:

```text
kannadaSentinelHistory
```

The application does not currently use a separate database server. History is stored locally in the browser.

---

## 🔮 Future Enhancements

- Improve minority-class and Neutral sentiment classification.
- Expand and balance the Kannada dataset.
- Experiment with additional Indic language transformer models.
- Improve model accuracy through hyperparameter tuning.
- Add multilingual support.
- Introduce database-backed prediction history.
- Deploy the application to a cloud platform.

---

## 👩‍💻 Author

**Shreenidhi-R**

KannadaSentinel AI  
Kannada Sentiment Analysis Using NLP and IndicBERT

GitHub: [Shreenidhi-R](https://github.com/Shreenidhi-R)

---

## 📄 License

A license has not yet been selected for this project. Please contact the author before reusing or redistributing the project.

---

**KannadaSentinel AI — Understanding Kannada Sentiment Through AI.**