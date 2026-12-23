"""API router for slideshow generation."""

import asyncio
import logging
import os
import random
import tempfile
import uuid
from typing import Any

import numpy as np
from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Response
from pydantic import BaseModel, Field

from services.drive_service import DriveService
from services.slideshow_data import get_clip_text_embedding, process_image_batch
from services.slideshow_ml import (
    calc_class_prob,
    calc_cluster_theme_probs,
    calc_optimal_clusters,
    calc_picture_theme_probs,
    cluster_by_time_and_embedding,
)
from services.slideshow_video import SlideshowConfig, generate_slideshow

router = APIRouter(prefix="/chess/slideshow", tags=["chess-slideshow"])
_jobs: dict[str, dict[str, Any]] = {}
logger = logging.getLogger(__name__)


class SlideshowRequest(BaseModel):
    video_title: str = Field(..., min_length=1, max_length=100)
    drive_folder_url: str = Field(...)
    themes: list[str] = Field(..., min_items=1)
    confidence_threshold: float = Field(0.3, ge=0.0, le=1.0)
    duration_per_image: float = Field(3.0, ge=1.0, le=10.0)


class SlideshowStatus(BaseModel):
    job_id: str
    status: str
    progress: dict[str, Any]
    message: str = ""


def _dbg(job_id: str, message: str) -> None:
    line = f"[slideshow][{job_id}] {message}"
    logger.info(line)
    print(line, flush=True)





def _extract_folder_id(url: str) -> str:
    # Accept common Drive folder URL variants.
    if "/folders/" in url:
        folder_id = url.split("/folders/")[1].split("?")[0].split("#")[0].strip()
    elif "id=" in url:
        folder_id = url.split("id=")[1].split("&")[0].strip()
    else:
        folder_id = url.strip()
    if not folder_id:
        raise ValueError("Invalid Drive folder URL")
    return folder_id


def _persist_job_snapshot(drive: DriveService, job_id: str, payload: dict[str, Any]) -> None:
    try:
        drive.write_json_file(f"slideshow_job_{job_id}.json", payload)
    except Exception:
        # Keep request flow alive even if persistence fails.
        pass


async def _build_theme_embeddings(themes: list[str]) -> dict[str, np.ndarray]:
    out: dict[str, np.ndarray] = {}
    for theme in themes:
        out[theme] = np.array(await get_clip_text_embedding(theme), dtype=np.float32)
    return out


def _download_random_music(drive: DriveService, source_folder_id: str | None = None) -> str | None:
    folder_id = (os.getenv("GOOGLE_DRIVE_SLIDESHOW_MUSIC_FOLDER_ID") or "").strip()
    if not folder_id and source_folder_id:
        folder_id = source_folder_id
    if not folder_id:
        _dbg("music", "no music folder configured and no source folder provided")
        return None

    drive.ensure_service()
    queue = [folder_id]
    seen: set[str] = set()
    files: list[dict[str, Any]] = []

    while queue:
        current = queue.pop(0)
        if current in seen:
            continue
        seen.add(current)

        result = drive.service.files().list(
            q=f"'{current}' in parents and trashed=false",
            spaces="drive",
            fields="files(id,name,mimeType)",
            pageSize=1000,
            includeItemsFromAllDrives=True,
            supportsAllDrives=True,
        ).execute()

        for item in result.get("files", []):
            mime = (item.get("mimeType") or "").lower()
            if mime == "application/vnd.google-apps.folder":
                queue.append(item["id"])
                continue
            if mime.startswith("audio/"):
                files.append(item)

    if not files:
        _dbg("music", f"no audio files found in folder tree {folder_id}")
        return None

    selected = random.choice(files)
    content = drive.service.files().get_media(fileId=selected["id"], supportsAllDrives=True).execute()
    suffix = ".mp3"
    name = selected.get("name", "track")
    if "." in name:
        suffix = "." + name.split(".")[-1]

    fd, path = tempfile.mkstemp(prefix="slideshow_music_", suffix=suffix)
    os.close(fd)
    with open(path, "wb") as handle:
        handle.write(content)
    return path


@router.post("/generate", response_model=SlideshowStatus)
async def generate_slideshow_endpoint(request: SlideshowRequest, background_tasks: BackgroundTasks) -> SlideshowStatus:
    try:
        folder_id = _extract_folder_id(request.drive_folder_url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    job_id = str(uuid.uuid4())[:8]
    _jobs[job_id] = {
        "status": "pending",
        "progress": {"step": "queued", "percent": 0},
        "error": None,
        "result": None,
    }
    _dbg(job_id, "job created with step=queued")
    # Run the async pipeline inside a threadpool task so blocking CPU/IO work
    # does not block the main event loop and status polling remains responsive.
    background_tasks.add_task(_run_pipeline_in_thread, job_id, request, folder_id)
    _dbg(job_id, "background task scheduled")
    return SlideshowStatus(job_id=job_id, status="pending", progress={"step": "queued", "percent": 0})


@router.get("/status/{job_id}", response_model=SlideshowStatus)
async def get_status(job_id: str) -> SlideshowStatus:
    job = _jobs.get(job_id)
    if not job:
        logger.warning("[slideshow][%s] status requested but job not found; known jobs=%s", job_id, list(_jobs.keys()))
        raise HTTPException(status_code=404, detail="Job not found")
    _dbg(job_id, f"status requested -> {job['status']} {job['progress']}")
    return SlideshowStatus(
        job_id=job_id,
        status=job["status"],
        progress=job["progress"],
        message=job.get("error") or "",
    )


@router.get("/result/{job_id}")
async def get_result(job_id: str) -> dict[str, Any]:
    job = _jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail=f"Job not completed: {job['status']}")
    return job["result"]


@router.get("/video/{file_id}")
async def get_video_file(file_id: str, download: bool = Query(False)) -> Response:
    """Proxy Drive-hosted slideshow videos through backend to avoid browser CORS issues."""
    drive = DriveService()
    try:
        drive.ensure_service()
    except Exception as exc:
        logger.exception("[slideshow] drive.ensure_service failed for video proxy %s", file_id)
        raise HTTPException(status_code=503, detail=f"Google Drive unavailable: {exc}") from exc

    meta = drive.service.files().get(
        fileId=file_id,
        fields="id,name,mimeType",
        supportsAllDrives=True,
    ).execute()
    filename = meta.get("name") or f"slideshow_{file_id}.mp4"
    mime_type = meta.get("mimeType") or "video/mp4"

    try:
        content = drive.service.files().get_media(fileId=file_id, supportsAllDrives=True).execute()
    except Exception as exc:
        logger.exception("[slideshow] failed to fetch media for file_id=%s", file_id)
        raise HTTPException(status_code=502, detail=f"Failed to fetch file from Drive: {exc}") from exc
    dispo = "attachment" if download else "inline"
    headers = {"Content-Disposition": f'{dispo}; filename="{filename}"'}
    return Response(content=content, media_type=mime_type, headers=headers)


@router.post("/cancel/{job_id}")
async def cancel_job(job_id: str) -> dict[str, Any]:
    job = _jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    # Mark job as cancelled/error so frontend stops polling.
    job["status"] = "error"
    job["progress"] = {"step": "error", "percent": 0}
    job["error"] = "Cancelled by user"
    try:
        drive = DriveService()
        _persist_job_snapshot(drive, job_id, {"status": "error", "error": "Cancelled by user"})
    except Exception:
        pass
    _dbg(job_id, "job cancelled by user")
    return {"job_id": job_id, "status": "cancelled"}


def _run_pipeline_in_thread(job_id: str, request: SlideshowRequest, folder_id: str) -> None:
    asyncio.run(_run_pipeline(job_id, request, folder_id))


async def _run_pipeline(job_id: str, request: SlideshowRequest, folder_id: str) -> None:
    job = _jobs[job_id]
    drive = DriveService()

    # No heartbeat thread: pipeline will update progress explicitly.

    try:
        _dbg(job_id, f"pipeline start folder_id={folder_id} themes={request.themes}")
        job["status"] = "processing"
        job["progress"] = {"step": "fetching_images", "percent": 10}
        _dbg(job_id, "progress -> fetching_images (10%)")
        _persist_job_snapshot(drive, job_id, job)

        def _on_image_progress(current: int, total: int, filename: str) -> None:
            # Keep this stage bounded to 10-29% and show regular updates.
            pct = 10
            if total > 0:
                pct = min(29, 10 + int((current / total) * 19))
            job["progress"] = {
                "step": "fetching_images",
                "percent": pct,
                "current": current,
                "total": total,
                "file": filename,
            }
            _dbg(job_id, f"fetch progress {current}/{total} file={filename} percent={pct}")

        image_metadata = await process_image_batch(drive, folder_id, on_progress=_on_image_progress)
        _dbg(job_id, f"fetched images count={len(image_metadata)}")
        if not image_metadata:
            raise RuntimeError("No timestamped images found in Drive folder")

        job["progress"] = {"step": "clustering", "percent": 30}
        _dbg(job_id, "progress -> clustering (30%)")
        # Use timestamps for temporal clustering (1D features) to avoid
        # passing high-dim arrays into GaussianMixture.
        timestamps = np.array([m.timestamp or 0 for m in image_metadata.values()], dtype=np.float64).reshape(-1, 1)
        optimal_n = calc_optimal_clusters(timestamps)
        _dbg(job_id, f"optimal clusters={optimal_n}")
        clusters = cluster_by_time_and_embedding(image_metadata, optimal_n)
        _dbg(job_id, f"clusters built={len(clusters)}")

        job["progress"] = {"step": "cluster_classification", "percent": 45}
        _dbg(job_id, "progress -> cluster_classification (45%)")
        theme_embeddings = await _build_theme_embeddings(request.themes)
        cluster_probs = calc_cluster_theme_probs(clusters, theme_embeddings)

        job["progress"] = {"step": "picture_classification", "percent": 60}
        _dbg(job_id, "progress -> picture_classification (60%)")
        picture_probs = calc_picture_theme_probs(image_metadata, theme_embeddings)

        job["progress"] = {"step": "final_classification", "percent": 75}
        _dbg(job_id, "progress -> final_classification (75%)")
        pic_data: dict[str, dict[str, Any]] = {}
        for pic_id, metadata in image_metadata.items():
            cluster_id = next((c.cluster_id for c in clusters.values() if pic_id in c.pic_ids), 0)
            c_probs = cluster_probs.get(cluster_id)
            p_probs = picture_probs[pic_id]
            if not c_probs:
                continue
            result = calc_class_prob(pic_id, c_probs.theme_probs, p_probs.theme_probs, request.confidence_threshold)

            # Bytes are loaded lazily here (ImageMetadata intentionally stores no bytes).
            media = drive.service.files().get_media(fileId=pic_id, supportsAllDrives=True)
            pic_bytes = media.execute()
            pic_data[pic_id] = {
                "theme": result.assigned_theme,
                "confidence": result.confidence,
                "all_probs": result.all_probs,
                "cluster_id": cluster_id,
                "timestamp": metadata.timestamp,
                "pic_bytes": pic_bytes,
                "filename": metadata.filename,
            }

        if not pic_data:
            raise RuntimeError("No images survived classification")
        _dbg(job_id, f"classified images used={len(pic_data)}")

        job["progress"] = {"step": "generating_video", "percent": 88}
        _dbg(job_id, "progress -> generating_video (88%)")
        output_dir = os.path.join(os.path.dirname(__file__), "..", "data", "slideshows")
        os.makedirs(output_dir, exist_ok=True)
        output_path = os.path.join(output_dir, f"{job_id}.mp4")

        music_path = _download_random_music(drive, source_folder_id=folder_id)
        video = await generate_slideshow(
            SlideshowConfig(
                title=request.video_title,
                themes=request.themes,
                pic_data=pic_data,
                music_path=music_path,
                output_path=output_path,
                duration_per_image=request.duration_per_image,
            )
        )
        _dbg(job_id, f"video generated duration={video.get('duration')} images={video.get('image_count')}")

        # Verify output file exists and is not trivially small (indicates ffmpeg/write failure)
        if not os.path.exists(output_path):
            raise RuntimeError(f"Video output not found at {output_path}")
        size_bytes = os.path.getsize(output_path)
        _dbg(job_id, f"output file size={size_bytes} bytes")
        if size_bytes < 1024:
            raise RuntimeError(f"Generated video file is too small ({size_bytes} bytes); video generation likely failed")

        with open(output_path, "rb") as handle:
            upload = drive.upload_image(handle.read(), f"slideshow_{job_id}.mp4", mime_type="video/mp4")
        _dbg(job_id, f"uploaded video file_id={upload.get('file_id')}")

        file_id = upload["file_id"]
        proxied_video_path = f"/api/chess/slideshow/video/{file_id}"
        proxied_download_path = f"/api/chess/slideshow/video/{file_id}?download=1"

        result_payload = {
            "job_id": job_id,
            "video_path": proxied_video_path,
            "video_download_path": proxied_download_path,
            "video_view_url": upload["url"],
            "video_file_id": file_id,
            "duration": video.get("duration"),
            "metadata": {
                "title": request.video_title,
                "themes": request.themes,
                "images_processed": len(image_metadata),
                "images_used": video.get("image_count", 0),
                "clusters_created": len(clusters),
                "music_used": bool(music_path),
            },
            # Provide information about images used so frontend can display thumbnails.
            "images": [
                {
                    "id": pid,
                    "filename": pic_data[pid]["filename"],
                    "theme": pic_data[pid]["theme"],
                    "confidence": pic_data[pid]["confidence"],
                    "all_probs": pic_data[pid].get("all_probs", {}),
                    "cluster_id": pic_data[pid].get("cluster_id"),
                    "drive_url": f"https://drive.google.com/uc?export=view&id={pid}",
                }
                for pid in pic_data.keys()
            ],
            # Clustering and probability artifacts for debugging and analysis
            "clusters": {
                str(c.cluster_id): {"pic_ids": c.pic_ids, "weight": c.weight}
                for c in clusters.values()
            },
            "cluster_probs": {
                str(cid): cp.theme_probs for cid, cp in cluster_probs.items()
            },
            "picture_probs": {
                pid: pp.theme_probs for pid, pp in picture_probs.items()
            },
        }

        job["status"] = "completed"
        job["progress"] = {"step": "done", "percent": 100}
        job["result"] = result_payload
        _dbg(job_id, "job completed (100%)")
        _persist_job_snapshot(drive, job_id, {"status": "completed", "result": result_payload})
    except Exception as exc:
        job["status"] = "error"
        job["progress"] = {"step": "error", "percent": 0}
        job["error"] = str(exc)
        logger.exception("[slideshow][%s] pipeline failed", job_id)
        _dbg(job_id, f"job failed error={exc}")
        _persist_job_snapshot(drive, job_id, {"status": "error", "error": str(exc)})
    finally:
        # Pipeline finished; final snapshots already handled above.
        pass
