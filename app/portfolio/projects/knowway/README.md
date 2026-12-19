# KnowWay

**KnowWay** is a chunked reading and active-recall web app built inside `my-portfolio` (`/portfolio/projects/knowway`). It helps you read books, articles, or study notes in focused daily chunks and immediately test your memory with a quiz and summary—without requiring an external AI API.

## Features

- **Document & Text Input** (Yaksha AI–style interface)
  - Upload `.txt` and `.md` files directly in the browser.
  - Optional `.pdf` and `.docx` upload support via the existing Yaksha backend (`/api/yaksha/upload`).
  - Paste any text with an optional title, or try one of the 3 built-in sample books (*Cell Biology*, *ISRO History*, *Habit Science*).
- **Automatic Chunking & Target Days**
  - **Auto Chunks**: Automatically divides text into comfortable reading sections.
  - **Finish in N Days**: Enter the number of days you want to finish reading, and KnowWay splits the text evenly into daily targets.
  - **Live Selection Info**: Shows the active chunk number, paragraph range, word count, and percentage of the total text.
  - **Flexible Adjustment**: Use **Add Extra** and **Remove Extra** inside the reader to expand or shrink the current chunk.
- **Comfortable Reader**
  - Clean, distraction-free warm-paper layout with adjustable font size (`16px`–`28px` via `A-` / `A+`) and generous line spacing.
  - **Auto Scroll** toggle (Play / Pause) with **Slow**, **Medium**, and **Fast** speeds.
  - Top reading progress bar tracks progress through the current chunk.
- **Active-Recall Quiz & Summarization**
  - Clicking **Finish for Today** prompts you to start the **Questionnaire** or **Summarize First**.
  - **Chunk Summary**: Extractive summarization highlights key takeaway sentences and core terms (available both before and after the quiz).
  - **Memory Check Quiz**: Auto-generates fill-in-the-blank / multiple-choice questions directly from the chunk, scores your answers, and shows the source sentence for every question.

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: `lucide-react`
- **Processing**: 100% client-side algorithmic chunking, keyword/sentence-scoring summarization, and quiz generation (no paid AI API required).

## Files

- `app/portfolio/projects/knowway/page.tsx` — Main KnowWay application
- `public/knowway-logo.png` — KnowWay logo
- `app/portfolio/page.tsx` — Portfolio project card linking to `/portfolio/projects/knowway`

## Usage

1. Run the portfolio app (`npm run dev` in `my-portfolio`).
2. Open `/portfolio/projects/knowway`.
3. Upload a document, paste text, or pick a sample book.
4. Choose **Auto Chunks** or **Finish in N Days**, then click **Start Reading**.
5. Adjust chunk size or font/auto-scroll as needed, and click **Finish for Today** when done to summarize or take the quiz.
