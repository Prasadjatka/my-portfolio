# PrasadToday

A Python project that generates a newspaper‑style interface based on user‑selected genres.

## Features
- Users can choose from the following genres: **Sports**, **Business**, **India**, **International**, **Movies and TV**.
- The app fetches the latest articles for the selected genres using the `newspaper3k` library.
- Displays articles in a simple, terminal‑based newspaper layout.

## Quick Start
```bash
# Navigate to the project directory
cd PrasadToday

# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # on Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

## Usage
When you run `app.py`, you will be prompted to select one or more genres. The program will then download and display the latest headlines for each selected genre.
