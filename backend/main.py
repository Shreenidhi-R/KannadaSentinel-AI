
from pathlib import Path

import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSequenceClassification


# --------------------------------------------------
# 1. FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="KannadaSentinel AI",
    description="Kannada Sentiment Analysis API using IndicBERT",
    version="1.0"
)


# --------------------------------------------------
# 2. CORS Configuration
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 3. Load IndicBERT Model
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "indicbert_sentiment_model"

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Loading IndicBERT model...")
print(f"Using device: {device}")

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model folder not found: {MODEL_PATH}"
    )

tokenizer = AutoTokenizer.from_pretrained(
    str(MODEL_PATH)
)

model = AutoModelForSequenceClassification.from_pretrained(
    str(MODEL_PATH)
)

model.to(device)
model.eval()

labels = ["Negative", "Neutral", "Positive"]

print("IndicBERT model loaded successfully!")


# --------------------------------------------------
# 4. Request Schema
# --------------------------------------------------

class SentimentRequest(BaseModel):
    text: str


# --------------------------------------------------
# 5. Home Endpoint
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "KannadaSentinel AI API is running!",
        "model": "IndicBERT",
        "status": "Ready"
    }


# --------------------------------------------------
# 6. Health Check Endpoint
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": True,
        "device": str(device)
    }


# --------------------------------------------------
# 7. Sentiment Prediction Endpoint
# --------------------------------------------------

@app.post("/predict")
def predict_sentiment(request: SentimentRequest):

    try:
        text = request.text.strip()

        if not text:
            raise HTTPException(
                status_code=400,
                detail="Text cannot be empty."
            )

        # Tokenization
        inputs = tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            padding=True,
            max_length=256
        )

        inputs = {
            key: value.to(device)
            for key, value in inputs.items()
        }

        # Model Prediction
        with torch.no_grad():
            outputs = model(**inputs)

            probabilities = torch.softmax(
                outputs.logits,
                dim=1
            )

        prediction = torch.argmax(
            probabilities,
            dim=1
        ).item()

        confidence = (
            probabilities[0][prediction].item() * 100
        )

        sentiment = labels[prediction]

        return {
            "text": text,
            "sentiment": sentiment,
            "confidence": round(confidence, 2)
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Prediction error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Sentiment prediction failed."
        )


# --------------------------------------------------
# 8. Run Application
# --------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000
    )
