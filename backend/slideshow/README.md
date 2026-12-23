# Slideshow Maker Tool

Automated slideshow generation from Google Drive photos with AI-powered theme classification and video generation.

## Overview

The Slideshow Maker combines:
- **Data Fetching**: Extract images from Google Drive with CLIP embeddings
- **ML Classification**: Gaussian Mixture Model clustering + CLIP-based theme assignment
- **Video Generation**: Create MP4 videos with theme overlays and music sync

## Architecture

### Backend Services

**`slideshow_data.py`** (Data Processing)
- Fetch images from Google Drive folders
- Extract CLIP embeddings (512-dim vectors)
- Handle timestamps and metadata

**`slideshow_ml.py`** (Machine Learning)
- `calc_optimal_clusters()`: Find optimal cluster count using BIC
- `cluster_by_time_and_embedding()`: GMM clustering on CLIP vectors
- `calc_cluster_theme_probs()`: Assign themes to clusters
- `calc_picture_theme_probs()`: Direct image-to-theme classification
- `calc_class_prob()`: Final theme assignment with confidence threshold

**`slideshow_video.py`** (Video Generation)
- Generate video structure with theme overlays
- Support for background music and BPM syncing
- MP4 output with configurable frame rate

**`routers/slideshow.py`** (API Endpoints)
- `POST /api/chess/slideshow/generate`: Start job
- `GET /api/chess/slideshow/status/{job_id}`: Poll progress
- `GET /api/chess/slideshow/result/{job_id}`: Get final result

### Frontend Components

**`useSlideshowState.ts`** (State Hook)
- Manage form data and job state
- API communication
- Result fetching

**`SlideshowLanding.tsx`** (Input Form)
- Video title input
- Google Drive folder URL
- Theme list builder
- Advanced options (confidence threshold, duration per image)

**`SlideshowLoading.tsx`** (Progress Screen)
- Step-by-step progress visualization
- Overall progress bar
- Animated loading indicator

**`SlideshowOutput.tsx`** (Playback Screen)
- Video player with controls
- Metadata display (duration, image count, themes)
- Download functionality
- Create new button

**`SlideshowMaker.tsx`** (Main Component)
- Screen routing logic
- Job polling with 2-second interval

### Internationalization

Translations available in:
- **German** (`de.json`) - `chess.slideshow.*`
- **English** (`en.json`) - `chess.slideshow.*`

## Usage

### Starting a Job

```bash
curl -X POST http://localhost:8000/api/chess/slideshow/generate \
  -H "Content-Type: application/json" \
  -d {
    "video_title": "KJEM 2024",
    "drive_folder_url": "https://drive.google.com/drive/folders/...",
    "themes": ["Chess", "Music", "Nature"],
    "confidence_threshold": 0.3,
    "duration_per_image": 3.0
  }
```

### Response

```json
{
  "job_id": "a1b2c3d4",
  "status": "pending",
  "progress": {"step": "initializing", "percent": 0}
}
```

### Polling Status

```bash
curl http://localhost:8000/api/chess/slideshow/status/a1b2c3d4
```

### Getting Result

```bash
curl http://localhost:8000/api/chess/slideshow/result/a1b2c3d4
```

## Setup Requirements

### Python Dependencies

```bash
pip install scikit-learn numpy pillow aiohttp moviepy transformers
```

Optional (for production):
- `torch`: For CLIP model loading
- `ffmpeg-python`: For advanced video processing

### Environment Variables

```bash
# Google Drive OAuth
GOOGLE_DRIVE_OAUTH_TOKEN_JSON="{...}"
GOOGLE_DRIVE_OAUTH_TOKEN_PATH="/path/to/oauth_token.json"
GOOGLE_DRIVE_TIMELINE_FOLDER_ID="..."

# CLIP Model (optional, uses HF API by default)
HUGGINGFACE_API_KEY="hf_..."
```

### Frontend Integration

Import main component:

```tsx
import SlideshowMaker from "@/components/chess/slideshow/SlideshowMaker";

export default function SlideshowPage() {
  return <SlideshowMaker />;
}
```

## ML Algorithm

### Step 1: Clustering (BIC-optimized GMM)
- Fits Gaussian Mixture Model to CLIP embeddings
- Selects cluster count that minimizes BIC

### Step 2: Cluster Theme Probabilities
- Computes cosine similarity: cluster_mean_emb • theme_emb
- Normalizes with softmax

### Step 3: Picture Theme Probabilities
- Direct cosine similarity: picture_emb • theme_emb
- Softmax normalization

### Step 4: Final Classification
- Combined probability: P(theme|pic) = P(theme|cluster) × P(theme|pic)
- If max_prob < threshold: assign random theme
- Otherwise: argmax(P)

## Limitations & TODOs

- **CLIP Embeddings**: Currently using mock 512-dim vectors. Integrate real HF API or local model
- **Video Generation**: Using mock implementation. Integrate moviepy or ffmpeg
- **Music Fetching**: Placeholder. Integrate Zenodo/Freepik API
- **BPM Sync**: Not yet implemented
- **Timestamps**: Images without timestamps are currently skipped

## Performance Notes

- **Image Processing**: ~500ms per image (assuming fast CLIP inference)
- **Clustering**: O(n_clusters × n_images) complexity
- **Video Generation**: O(n_images × duration_per_image × fps)
- Max recommended images per folder: 1000

## Future Enhancements

1. Support for image/theme presets
2. Manual theme assignment UI
3. Music library integration
4. Real-time BPM detection and sync
5. Theme-based image transitions
6. Watermark/title overlays
7. Batch processing multiple folders

## File Structure

```
backend/
  services/
    slideshow_data.py       # Data fetching & CLIP embeddings
    slideshow_ml.py         # Clustering & classification
    slideshow_video.py      # Video generation
  routers/
    slideshow.py            # API endpoints
    
frontend/
  src/
    components/chess/slideshow/
      SlideshowMaker.tsx    # Main orchestrator
      SlideshowLanding.tsx  # Input form
      SlideshowLoading.tsx  # Progress screen
      SlideshowOutput.tsx   # Playback screen
    hooks/chess/
      useSlideshowState.ts  # State management
    
  messages/
    de.json                 # German translations
    en.json                 # English translations
```
