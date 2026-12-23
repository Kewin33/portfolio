"""
Music fetching and integration for slideshow generation.
"""

import logging
import os
import json
import tempfile
from typing import NamedTuple
import numpy as np

logger = logging.getLogger(__name__)


class MusicTrack(NamedTuple):
    """Music track metadata."""
    path: str
    duration: float
    bpm: float
    title: str
    artist: str


# Free music sources
MUSIC_SOURCES = {
    "royalty_free_bpm": {
        "60-90": [
            {"url": "https://www.bensound.com", "title": "Ambient", "bpm": 80},
        ],
        "90-120": [
            {"url": "https://www.bensound.com", "title": "Sunny", "bpm": 110},
        ],
        "120-160": [
            {"url": "https://www.bensound.com", "title": "Sunny", "bpm": 130},
        ],
    }
}


async def fetch_music_by_theme(theme: str, output_dir: str) -> str | None:
    """
    Fetch free music for theme from local cache or API.
    Returns path to audio file.
    """
    logger.info(f"Fetching music for theme: {theme}")
    
    try:
        # Check local music cache first
        cache_dir = os.path.join(output_dir, "music_cache")
        os.makedirs(cache_dir, exist_ok=True)
        
        cached_file = os.path.join(cache_dir, f"{theme}.mp3")
        if os.path.exists(cached_file):
            logger.info(f"Using cached music: {cached_file}")
            duration = get_audio_duration(cached_file)
            return cached_file
        
        # For now, return None (in production: integrate with Zenodo/Freepik)
        logger.warning(f"No music source configured for theme: {theme}")
        return None
        
    except Exception as e:
        logger.error(f"Error fetching music: {e}")
        return None


def get_audio_duration(audio_path: str) -> float:
    """Get audio duration in seconds using librosa."""
    try:
        import librosa
        y, sr = librosa.load(audio_path, sr=None)
        duration = librosa.get_duration(y=y, sr=sr)
        return float(duration)
    except Exception as e:
        logger.error(f"Error getting audio duration: {e}")
        return 0.0


def estimate_bpm(audio_path: str) -> float:
    """Estimate BPM of audio track."""
    try:
        import librosa
        y, sr = librosa.load(audio_path, sr=None)
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        bpm = librosa.beat.tempo(onset_env=onset_env, sr=sr)[0]
        return float(bpm)
    except Exception as e:
        logger.error(f"Error estimating BPM: {e}")
        return 120.0  # Default fallback


def sync_music_to_images(
    audio_path: str,
    image_count: int,
    image_duration: float = 3.0,
    fade_duration: float = 0.5
) -> dict:
    """
    Calculate music sync parameters for image slideshow.
    
    Returns: {
        start_time: float,
        volume_envelope: list of (time, volume) tuples
    }
    """
    try:
        audio_duration = get_audio_duration(audio_path)
        total_video_duration = image_count * image_duration
        
        bpm = estimate_bpm(audio_path)
        beat_duration = 60.0 / bpm
        
        # Calculate volume envelope for fade in/out per image
        volume_envelope = []
        for i in range(image_count):
            start_time = i * image_duration
            end_time = (i + 1) * image_duration
            
            # Fade in at start
            volume_envelope.append((start_time, 0.0))
            volume_envelope.append((start_time + fade_duration, 1.0))
            
            # Fade out at end
            volume_envelope.append((end_time - fade_duration, 1.0))
            volume_envelope.append((end_time, 0.0))
        
        logger.info(
            f"Music sync: BPM={bpm:.1f}, duration={audio_duration:.1f}s, "
            f"total_video={total_video_duration:.1f}s"
        )
        
        return {
            "start_time": 0.0,
            "duration": min(audio_duration, total_video_duration),
            "volume_envelope": volume_envelope,
            "bpm": bpm,
            "beat_duration": beat_duration,
        }
        
    except Exception as e:
        logger.error(f"Error syncing music: {e}")
        return {
            "start_time": 0.0,
            "duration": image_count * image_duration,
            "volume_envelope": [],
            "bpm": 120.0,
            "beat_duration": 0.5,
        }


async def download_music_from_url(url: str, output_path: str) -> bool:
    """Download music from URL using yt-dlp or requests."""
    try:
        import requests
        response = requests.get(url, stream=True, timeout=30)
        
        if response.status_code == 200:
            with open(output_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
            logger.info(f"Downloaded music to {output_path}")
            return True
        else:
            logger.error(f"Failed to download: HTTP {response.status_code}")
            return False
            
    except Exception as e:
        logger.error(f"Error downloading music: {e}")
        return False
