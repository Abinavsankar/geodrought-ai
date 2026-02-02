# GeoDrought-AI Backend (Flask)

## What this backend provides
- `GET /health`
- `POST /predict/location` (map-based prediction)
- `POST /predict/image` (image-based drought detection)

## Setup
```bash
cd backend
python -m venv .venv
# Windows:
.\.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

pip install -r requirements.txt
python app.py
