"""Video generation for slideshow using moviepy (ffmpeg backend)."""

import inspect
import os
import tempfile
from typing import NamedTuple

import numpy as np
from services.slideshow_music import estimate_bpm


class SlideshowConfig(NamedTuple):
    title: str
    themes: list[str]
    pic_data: dict[str, dict]
    music_path: str | None
    output_path: str
    fps: int = 24
    duration_per_image: float = 3.0
    title_duration: float = 2.0
    resolution: tuple[int, int] = (1280, 720)


def _safe_text_clip(text: str, duration: float, font_size: int = 42):
    try:
        # moviepy v1
        from moviepy.editor import TextClip
    except ModuleNotFoundError:
        # moviepy v2
        from moviepy import TextClip

    try:
        # Try explicit font first.
        return TextClip(
            text=text,
            font_size=font_size,
            color="white",
            font="Arial",
            stroke_color="black",
            stroke_width=2,
            method="label",
            duration=duration,
        )
    except Exception:
        # Fallback to default font if Arial is not available on host.
        return TextClip(
            text=text,
            font_size=font_size,
            color="white",
            stroke_color="black",
            stroke_width=2,
            method="label",
            duration=duration,
        )


def _with_duration(clip, duration: float):
    return clip.set_duration(duration) if hasattr(clip, "set_duration") else clip.with_duration(duration)


def _with_position(clip, position: tuple[str, str]):
    return clip.set_position(position) if hasattr(clip, "set_position") else clip.with_position(position)


def _with_resize(clip, *, height: int | None = None, width: int | None = None):
    if hasattr(clip, "resize"):
        if height is not None:
            return clip.resize(height=height)
        if width is not None:
            return clip.resize(width=width)
        return clip
    if height is not None:
        return clip.resized(height=height)
    if width is not None:
        return clip.resized(width=width)
    return clip


def _with_audio(clip, audio):
    return clip.set_audio(audio) if hasattr(clip, "set_audio") else clip.with_audio(audio)


def _with_subclip(audio, start: float, end: float):
    return audio.subclip(start, end) if hasattr(audio, "subclip") else audio.subclipped(start, end)


def _pick_images_for_theme(pic_data: dict[str, dict], theme: str, used_ids: set[str]) -> list[str]:
    assigned_ids = [pid for pid, item in pic_data.items() if item.get("theme") == theme and pid not in used_ids]
    if assigned_ids:
        assigned_ids.sort(key=lambda pid: float(pic_data[pid].get("confidence", 0.0)), reverse=True)
        max_count = max(5, int(np.sqrt(len(assigned_ids))))
        return assigned_ids[:max_count]

    # Ensure each requested theme appears at least once when possible:
    # fallback to highest p(theme|image) from remaining images.
    candidates = []
    for pid, item in pic_data.items():
        if pid in used_ids:
            continue
        probs = item.get("all_probs") or {}
        candidates.append((pid, float(probs.get(theme, 0.0))))
    candidates.sort(key=lambda x: x[1], reverse=True)
    return [candidates[0][0]] if candidates and candidates[0][1] > 0 else []


def _write_temp_image(path: str, payload: bytes) -> None:
    with open(path, "wb") as file_handle:
        file_handle.write(payload)


async def generate_slideshow(config: SlideshowConfig) -> dict[str, float | int | str | list[str]]:
    try:
        # moviepy v1
        from moviepy.editor import AudioFileClip, ColorClip, CompositeVideoClip, ImageClip, concatenate_videoclips
    except ModuleNotFoundError:
        # moviepy v2
        from moviepy import AudioFileClip, ColorClip, CompositeVideoClip, ImageClip, concatenate_videoclips

    temp_dir = tempfile.mkdtemp(prefix="slideshow_")
    clips = []
    image_count = 0
    slide_duration = config.duration_per_image

    # Keep image timing aligned to music beats when possible.
    if config.music_path and os.path.exists(config.music_path):
        bpm = estimate_bpm(config.music_path)
        if bpm > 0:
            beat_duration = 60.0 / bpm
            slide_duration = max(1.0, min(10.0, round(beat_duration * 2.0, 2)))

    title_bg = _with_duration(ColorClip(size=config.resolution, color=(8, 20, 38)), config.title_duration)
    title = _with_position(_safe_text_clip(config.title, config.title_duration, font_size=48), ("center", "center"))
    clips.append(CompositeVideoClip([title_bg, title], size=config.resolution))

    used_ids: set[str] = set()
    for theme in config.themes:
        selected_ids = _pick_images_for_theme(config.pic_data, theme, used_ids)
        for pic_id in selected_ids:
            entry = config.pic_data[pic_id]
            img_bytes = entry.get("pic_bytes")
            if not img_bytes:
                continue

            img_path = os.path.join(temp_dir, f"{pic_id}.jpg")
            _write_temp_image(img_path, img_bytes)

            base = _with_duration(ImageClip(img_path), slide_duration)
            base = _with_resize(base, height=config.resolution[1])
            if base.w > config.resolution[0]:
                base = _with_resize(base, width=config.resolution[0])
            base = _with_position(base, "center")

            canvas = _with_duration(ColorClip(size=config.resolution, color=(0, 0, 0)), slide_duration)
            theme_label = _safe_text_clip(theme, slide_duration, font_size=34)
            theme_label = _with_position(theme_label, (40, max(0, config.resolution[1] - 90)))
            clip = CompositeVideoClip([canvas, base, theme_label], size=config.resolution)
            clips.append(clip)
            image_count += 1
            used_ids.add(pic_id)

    if len(clips) <= 1:
        raise RuntimeError("No usable images available for video generation")

    final_clip = concatenate_videoclips(clips, method="compose")
    if config.music_path and os.path.exists(config.music_path):
        audio = AudioFileClip(config.music_path)
        if audio.duration >= final_clip.duration:
            audio = _with_subclip(audio, 0, final_clip.duration)
        final_clip = _with_audio(final_clip, audio)

    os.makedirs(os.path.dirname(config.output_path), exist_ok=True)
    write_sig = inspect.signature(final_clip.write_videofile)
    write_kwargs = {
        "fps": config.fps,
        "codec": "libx264",
        "audio_codec": "aac",
        "preset": "medium",
        "threads": 2,
    }
    # moviepy v1 accepts verbose, v2 dropped it.
    if "verbose" in write_sig.parameters:
        write_kwargs["verbose"] = False
    if "logger" in write_sig.parameters:
        write_kwargs["logger"] = None

    final_clip.write_videofile(config.output_path, **write_kwargs)

    duration = float(final_clip.duration)
    frame_count = int(duration * config.fps)

    final_clip.close()
    for clip in clips:
        clip.close()

    return {
        "video_path": config.output_path,
        "duration": duration,
        "frame_count": frame_count,
        "themes_used": config.themes,
        "image_count": image_count,
    }
