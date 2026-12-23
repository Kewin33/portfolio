"""Data and CLIP helpers for slideshow generation."""

import io
import logging
import os
from datetime import datetime
from typing import Any, AsyncGenerator, Callable, NamedTuple

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

_clip_model = None
_clip_processor = None


class ImageMetadata(NamedTuple):
    """Image metadata and embedding. Image bytes are NOT stored to save RAM."""

    pic_id: str
    filename: str
    timestamp: int
    clip_embedding: np.ndarray


def _init_clip_model() -> None:
    global _clip_model, _clip_processor
    if _clip_model is not None and _clip_processor is not None:
        return

    from transformers import CLIPModel, CLIPProcessor

    model_name = os.getenv("CLIP_MODEL_NAME", "openai/clip-vit-base-patch32")
    logger.info("Loading CLIP model processor: %s", model_name)
    _clip_processor = CLIPProcessor.from_pretrained(model_name)
    logger.info("Loading CLIP model weights: %s", model_name)
    _clip_model = CLIPModel.from_pretrained(model_name)
    _clip_model.eval()
    logger.info("CLIP model ready: %s", model_name)


def _parse_iso_timestamp(iso_str: str | None) -> int | None:
    if not iso_str:
        return None
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        return int(dt.timestamp())
    except Exception:
        return None


def _normalize(vec: np.ndarray) -> np.ndarray:
    norm = float(np.linalg.norm(vec))
    if norm == 0:
        return vec
    return vec / norm


async def get_clip_image_embedding(image_bytes: bytes) -> np.ndarray:
    """Compute normalized CLIP image embedding."""

    import torch

    _init_clip_model()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    inputs = _clip_processor(images=image, return_tensors="pt")
    with torch.no_grad():
        features = _clip_model.get_image_features(**inputs)
    return _normalize(features[0].cpu().numpy().astype(np.float32))


async def get_clip_text_embedding(text: str) -> np.ndarray:
    """Compute normalized CLIP text embedding."""

    import torch

    _init_clip_model()
    inputs = _clip_processor(text=[text], return_tensors="pt", padding=True)
    with torch.no_grad():
        features = _clip_model.get_text_features(**inputs)
    return _normalize(features[0].cpu().numpy().astype(np.float32))


async def fetch_images_from_drive(
    drive_service: Any,
    folder_id: str,
) -> AsyncGenerator[tuple[str, bytes, str, int | None], None]:
    """Yield image bytes and metadata from a Drive folder (recursive)."""

    drive_service.ensure_service()
    logger.info("Drive traversal start for folder %s", folder_id)

    queue: list[str] = [folder_id]
    seen: set[str] = set()
    total_images = 0

    while queue:
        current_folder_id = queue.pop(0)
        if current_folder_id in seen:
            continue
        seen.add(current_folder_id)
        logger.info("Scanning Drive folder %s", current_folder_id)

        page_token = None
        while True:
            response = drive_service.service.files().list(
                q=f"'{current_folder_id}' in parents and trashed=false",
                spaces="drive",
                fields="nextPageToken,files(id,name,mimeType,createdTime,modifiedTime)",
                pageSize=1000,
                includeItemsFromAllDrives=True,
                supportsAllDrives=True,
                pageToken=page_token,
            ).execute()

            for file in response.get("files", []):
                mime = (file.get("mimeType") or "").lower()
                if mime == "application/vnd.google-apps.folder":
                    queue.append(file["id"])
                    continue

                # Ignore videos and all non-image files by design.
                if not mime.startswith("image/"):
                    continue

                try:
                    file_id = file["id"]
                    filename = file["name"]
                    timestamp = _parse_iso_timestamp(file.get("createdTime") or file.get("modifiedTime"))
                    # do not download bytes here in listing
                    total_images += 1
                    yield file_id, None, filename, timestamp
                except Exception as exc:
                    logger.warning("Skipping file due to read error: %s", exc)

            page_token = response.get("nextPageToken")
            if not page_token:
                break

    logger.info("Found %s images (recursive) in folder %s", total_images, folder_id)


async def process_image_batch(
    drive_service: Any,
    folder_id: str,
    on_progress: Callable[[int, int, str], None] | None = None,
) -> dict[str, ImageMetadata]:
    """Fetch images and compute CLIP embeddings.

    Images without timestamp are dropped as requested.
    """

    logger.info("Starting image batch processing for folder %s", folder_id)

    # Materialize once so we know total upfront and can report real progress.
    logger.info("Collecting image list from Drive before embedding")
    items = [item async for item in fetch_images_from_drive(drive_service, folder_id)]
    total = len(items)
    logger.info("Image batch candidate count: %s", total)

    logger.info("Initializing CLIP model (can take minutes on first run)")
    _init_clip_model()

    results: dict[str, ImageMetadata] = {}
    for index, (file_id, _maybe_bytes, filename, timestamp) in enumerate(items, start=1):
        if on_progress is not None:
            on_progress(index, total, filename)

        if timestamp is None:
            logger.info("Dropping image without timestamp: %s", filename)
            continue

        try:
            logger.info("Downloading bytes just-in-time for embedding %s/%s: %s", index, total, filename)
            media = drive_service.service.files().get_media(fileId=file_id, supportsAllDrives=True)
            file_content = media.execute()
            logger.info("Embedding image %s/%s: %s", index, total, filename)
            embedding = await get_clip_image_embedding(file_content)
            # Immediately drop raw bytes after embedding to keep RAM low
            results[file_id] = ImageMetadata(
                pic_id=file_id,
                filename=filename,
                timestamp=timestamp,
                clip_embedding=embedding,
            )
            del file_content
        except Exception as exc:
            logger.warning("Embedding failed for %s: %s", filename, exc)

    logger.info("Processed %s images with timestamp", len(results))
    return results
