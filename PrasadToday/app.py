"""
================================================================================
                    PRASAD TODAY - BROADSHEET NEWSPAPER ENGINE
================================================================================
Author: Prasad Jatkar
Description: A Python-powered interactive newspaper CLI.
Users can select genres (Sports, Business, India, International, Movies & TV)
to generate an authentic broadsheet newspaper layout in their terminal or fetch
via the PrasadToday web API.
================================================================================
"""

import sys
import os
import time
from datetime import datetime

GENRE_MAP = {
    "1": ("sports", "🏏 SPORTS & ATHLETICS"),
    "2": ("business", "📈 BUSINESS & ECONOMY"),
    "3": ("india", "🇮🇳 INDIA & NATIONAL DEVELOPMENTS"),
    "4": ("international", "🌐 INTERNATIONALS & GLOBAL AFFAIRS"),
    "5": ("movies_tv", "🎬 MOVIES & TELEVISION"),
}

ARTICLES_DATABASE = {
    "sports": [
        {
            "headline": "India Clinches Thrilling Final in Last-Over Classic as Pace Attack Delivers",
            "subheadline": "Defending 14 runs in the final over, bowling unit produces consecutive yorkers to seal the trophy.",
            "byline": "Vikram Sengupta, Mumbai",
            "body": "Under the floodlights of a roaring stadium, the national team sealed victory with an immaculate reverse swing display, conceding only 4 runs in the final over."
        },
        {
            "headline": "Grand Slam Marathon: Five-Set Epic Sets Up Historic Tennis Final",
            "subheadline": "Four hours and thirty-eight minutes of baseline drama culminate in a fifth-set tie-break finish.",
            "byline": "Elena Rostova, Paris",
            "body": "Both athletes traded 30-shot rallies in an exhausting exhibition of baseline resilience that brought the entire gallery to its feet."
        }
    ],
    "business": [
        {
            "headline": "Markets Hit All-Time Highs as Tech and Semiconductor Inflows Cross $10 Billion",
            "subheadline": "Sensex surges past 84,000 for the seventh consecutive session fueled by clean tech manufacturing.",
            "byline": "Anita Deshmukh, Dalal Street",
            "body": "Institutional buyers poured historic capital into domestic chip foundries and renewable infrastructure, driving benchmark indices to uncharted territory."
        },
        {
            "headline": "Startups Embrace Agentic AI to Automate Enterprise Workflows",
            "subheadline": "Next-generation autonomous agent orchestration slashes software development cycles by sixty percent.",
            "byline": "Rajiv Mehra, Bengaluru",
            "body": "Software founders in India are rapidly adopting multi-agent pipelines to conduct rapid prototyping, verification, and automated customer operations."
        }
    ],
    "india": [
        {
            "headline": "High-Speed Corridors & AI Infrastructure: India Launches Massive Tech-Transit Overhaul",
            "subheadline": "Cabinet approves ₹1.2 trillion multi-modal plan integrating indigenous AI networks with bullet train grids.",
            "byline": "Prasad Jatkar, New Delhi",
            "body": "The landmark modernization mission unites bullet train lines with regional automated logistics and edge compute facilities across western and southern states."
        },
        {
            "headline": "Clean Energy Milestone: Western Solar Parks Cross 40GW Peak Grid Delivery",
            "subheadline": "Photovoltaic and wind farms in Thar Desert set national record for midday renewable power delivery.",
            "byline": "Sunil Rao, Jaipur",
            "body": "Upgraded HVDC lines and localized battery storage systems ensured stable midday feeding without curtailment across seven western states."
        }
    ],
    "international": [
        {
            "headline": "Historic Global Ocean Accord Signed by 140 Nations to Protect High Seas",
            "subheadline": "Treaty establishes enforceable legal frameworks to safeguard marine biodiversity across thirty percent of oceans.",
            "byline": "Marcus Vance, Geneva",
            "body": "Following nearly two decades of diplomatic negotiations, the landmark High Seas Treaty was signed, creating international biological reserves."
        },
        {
            "headline": "James Webb Space Telescope Captures Deepest View of Primordial Galaxies",
            "subheadline": "Observations within 250 million years of the Big Bang reveal mature stars thriving in cosmic dawn.",
            "byline": "Dr. Clara Lindqvist, Baltimore",
            "body": "Astronomers are recalibrating cosmic formation models following the discovery of high-luminosity stellar clusters in the early universe."
        }
    ],
    "movies_tv": [
        {
            "headline": "Sci-Fi Epic Shatters Worldwide Box Office Records in Opening Weekend",
            "subheadline": "Director’s visual triumph draws $340M global haul with sold-out IMAX auditoriums across 65 territories.",
            "byline": "Kavita Nair, Los Angeles & Mumbai",
            "body": "Audiences flooded theaters to experience the three-hour space exploration spectacle, which combined practical miniatures with state-of-the-art acoustic mixing."
        },
        {
            "headline": "Critically Acclaimed Mystery Thriller Renewed for Two Seasons After Viral Finale",
            "subheadline": "Streaming platform secures showrunners following record engagement across four continents.",
            "byline": "David Sterling, London",
            "body": "The detective series finale sparked international buzz, prompting an immediate multi-season greenlight for production in Berlin and Tokyo."
        }
    ]
}

def print_masthead():
    print("=" * 76)
    print("                     * * *  THE PRASAD TODAY  * * *                   ")
    print("                  The Premier Personalized Daily Gazette             ")
    print(f"      {datetime.now().strftime('%A, %B %d, %Y')}  •  Price: ₹5.00  •  Vol. XLIV No. 2026     ")
    print("      Sensex: 84,210.45 (+420)  |  Weather: Pune 28°C  |  Free Digital Edition")
    print("=" * 76)

def print_newspaper(selected_genres):
    print_masthead()
    print("\n[BREAKING TICKER] High-speed rail corridors clear environmental clearance • Global ocean treaty signed • Sensex touches all-time peak.\n")
    print("-" * 76)

    for genre_key in selected_genres:
        genre_name, genre_title = GENRE_MAP[genre_key]
        print(f"\n============================================================================")
        print(f"                          SECTION: {genre_title}                   ")
        print(f"============================================================================")
        
        stories = ARTICLES_DATABASE.get(genre_name, [])
        for idx, story in enumerate(stories, 1):
            print(f"\n[LEAD #{idx}] {story['headline'].upper()}")
            print(f"By {story['byline']}")
            print(f"Summary: {story['subheadline']}")
            print("-" * 76)
            print(f"    {story['body']}")
            print("")
    
    print("=" * 76)
    print("      [END OF EDITION] Published by Prasad Jatkar • PrasadToday Engine     ")
    print("      Web Version: https://prasad-software.vercel.app/portfolio/projects/prasad-today")
    print("=" * 76)

def main():
    print_masthead()
    print("\nSelect your desired Newspaper Genres to compile today's broadsheet:\n")
    for key, (name, label) in GENRE_MAP.items():
        print(f"  [{key}] {label}")
    print("  [A] All Genres (Complete Broadsheet Edition)")
    
    choice = input("\nEnter genre numbers separated by comma (e.g. 1, 3, 5) or 'A' for all: ").strip()
    if not choice:
        choice = "A"

    if choice.upper() == "A":
        selected = list(GENRE_MAP.keys())
    else:
        selected = [c.strip() for c in choice.split(",") if c.strip() in GENRE_MAP]

    if not selected:
        print("Invalid choice. Compiling complete broadsheet with all genres...\n")
        selected = list(GENRE_MAP.keys())

    print("\nFormatting your custom newspaper layout...")
    time.sleep(0.5)
    print_newspaper(selected)

if __name__ == "__main__":
    main()
