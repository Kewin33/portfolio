"""
Slideshow ML: clustering and theme probability calculations.
"""

import logging
import numpy as np
from typing import NamedTuple
from sklearn.mixture import GaussianMixture

logger = logging.getLogger(__name__)


class ClusterResult(NamedTuple):
    """Clustering result."""
    cluster_id: int
    pic_ids: list[str]
    mean_embedding: np.ndarray
    weight: float


class ClusterProb(NamedTuple):
    """Cluster-level theme probabilities."""
    cluster_id: int
    theme_probs: dict[str, float]


class PictureProb(NamedTuple):
    """Picture-level theme probabilities."""
    pic_id: str
    theme_probs: dict[str, float]


class ClassProb(NamedTuple):
    """Final classification with probabilities."""
    pic_id: str
    assigned_theme: str
    confidence: float
    all_probs: dict[str, float]


def calc_optimal_clusters(X: np.ndarray, max_clusters: int = 10) -> int:
    """
    Find optimal number of clusters using BIC on a feature matrix X.

    X: shape (n_samples, n_features) — e.g. timestamps as (n,1)
    """
    bic_scores = []

    for n_clusters in range(1, max_clusters + 1):
        try:
            gm = GaussianMixture(n_components=n_clusters, n_init=10, random_state=42)
            gm.fit(X)
            bic_scores.append(gm.bic(X))
        except Exception as e:
            logger.warning(f"Error fitting GMM with {n_clusters} clusters: {e}")
            continue

    if not bic_scores:
        return 1

    optimal_n = int(np.argmin(bic_scores) + 1)
    logger.info(f"Optimal clusters: {optimal_n} (BIC scores: {bic_scores})")
    return optimal_n


def cluster_by_time_and_embedding(
    image_metadata: dict,
    optimal_n: int | None = None
) -> dict[int, ClusterResult]:
    """
    Cluster images by time (timestamps) using GMM, but retain per-cluster
    mean CLIP-embedding for downstream theme scoring.

    image_metadata: {pic_id: ImageMetadata}
    Returns: {cluster_id: ClusterResult}
    """
    if not image_metadata:
        logger.warning("No images to cluster")
        return {}

    pic_ids = list(image_metadata.keys())

    # Build timestamp matrix (n_samples, 1) for temporal clustering
    timestamps = np.array([
        float(image_metadata[pid].timestamp or 0) for pid in pic_ids
    ], dtype=np.float64).reshape(-1, 1)

    # Build embedding matrix for computing cluster mean embeddings
    # Ensure embeddings is a 2D array of shape (n_samples, embedding_dim)
    emb_list = [np.asarray(image_metadata[pid].clip_embedding).ravel() for pid in pic_ids]
    if len(emb_list) == 0:
        embeddings = np.zeros((0, 0), dtype=np.float32)
    else:
        embeddings = np.vstack(emb_list).astype(np.float32)

    # Determine optimal clusters if not provided (use timestamps)
    if optimal_n is None:
        optimal_n = calc_optimal_clusters(timestamps)

    # Fit GMM on timestamps
    logger.info(f"Fitting GMM with {optimal_n} clusters on timestamps for {len(pic_ids)} images")
    gm = GaussianMixture(n_components=optimal_n, n_init=10, random_state=42)
    labels = gm.fit_predict(timestamps)

    # Group by cluster and compute mean embedding per cluster
    results = {}
    for cluster_id in range(optimal_n):
        mask = labels == cluster_id
        cluster_pic_ids = [pic_ids[i] for i in range(len(pic_ids)) if mask[i]]
        cluster_embeddings = embeddings[mask]

        if cluster_embeddings.size == 0:
            mean_emb = np.zeros((embeddings.shape[1],), dtype=np.float32)
        else:
            mean_emb = cluster_embeddings.mean(axis=0).astype(np.float32)

        results[cluster_id] = ClusterResult(
            cluster_id=cluster_id,
            pic_ids=cluster_pic_ids,
            mean_embedding=mean_emb,
            weight=float(mask.sum() / len(pic_ids))
        )

    logger.info(f"Created {len(results)} clusters")
    return results


def calc_cluster_theme_probs(
    clusters: dict[int, ClusterResult],
    clip_themes: dict[str, np.ndarray]
) -> dict[int, ClusterProb]:
    """
    Assign theme probabilities to each cluster using CLIP embeddings.
    
    clusters: {cluster_id: ClusterResult}
    clip_themes: {theme_name: theme_embedding}
    Returns: {cluster_id: ClusterProb}
    """
    results = {}
    
    for cluster_id, cluster in clusters.items():
        theme_scores = {}

        # Ensure cluster mean is a 1D vector
        cluster_vec = np.asarray(cluster.mean_embedding).ravel()

        # Compute cosine similarity between cluster and each theme
        for theme_name, theme_emb in clip_themes.items():
            theme_vec = np.asarray(theme_emb).ravel()
            # If dims mismatch, compute similarity on the min length to avoid crashes
            if cluster_vec.size != theme_vec.size:
                L = min(cluster_vec.size, theme_vec.size)
                if L == 0:
                    similarity = 0.0
                else:
                    similarity = float(
                        np.dot(cluster_vec[:L], theme_vec[:L]) /
                        (np.linalg.norm(cluster_vec[:L]) * np.linalg.norm(theme_vec[:L]) + 1e-8)
                    )
            else:
                similarity = float(
                    np.dot(cluster_vec, theme_vec) /
                    (np.linalg.norm(cluster_vec) * np.linalg.norm(theme_vec) + 1e-8)
                )
            theme_scores[theme_name] = float(similarity)
        
        # Normalize to probabilities using softmax
        scores = np.array(list(theme_scores.values()))
        probs = np.exp(scores - scores.max()) / np.exp(scores - scores.max()).sum()
        
        theme_probs = {
            list(theme_scores.keys())[i]: float(probs[i])
            for i in range(len(theme_scores))
        }
        
        results[cluster_id] = ClusterProb(
            cluster_id=cluster_id,
            theme_probs=theme_probs
        )
    
    return results


def calc_picture_theme_probs(
    image_metadata: dict,
    clip_themes: dict[str, np.ndarray]
) -> dict[str, PictureProb]:
    """
    Assign theme probabilities directly to each picture using CLIP embeddings.
    
    image_metadata: {pic_id: ImageMetadata}
    clip_themes: {theme_name: theme_embedding}
    Returns: {pic_id: PictureProb}
    """
    results = {}
    
    for pic_id, metadata in image_metadata.items():
        theme_scores = {}
        pic_vec = np.asarray(metadata.clip_embedding).ravel()

        for theme_name, theme_emb in clip_themes.items():
            theme_vec = np.asarray(theme_emb).ravel()
            if pic_vec.size != theme_vec.size:
                L = min(pic_vec.size, theme_vec.size)
                if L == 0:
                    similarity = 0.0
                else:
                    similarity = float(
                        np.dot(pic_vec[:L], theme_vec[:L]) /
                        (np.linalg.norm(pic_vec[:L]) * np.linalg.norm(theme_vec[:L]) + 1e-8)
                    )
            else:
                similarity = float(
                    np.dot(pic_vec, theme_vec) /
                    (np.linalg.norm(pic_vec) * np.linalg.norm(theme_vec) + 1e-8)
                )
            theme_scores[theme_name] = float(similarity)
        
        # Softmax normalization
        scores = np.array(list(theme_scores.values()))
        probs = np.exp(scores - scores.max()) / np.exp(scores - scores.max()).sum()
        
        theme_probs = {
            list(theme_scores.keys())[i]: float(probs[i])
            for i in range(len(theme_scores))
        }
        
        results[pic_id] = PictureProb(
            pic_id=pic_id,
            theme_probs=theme_probs
        )
    
    return results


def calc_class_prob(
    pic_id: str,
    cluster_probs: dict[str, float],
    picture_probs: dict[str, float],
    threshold: float = 0.3
) -> ClassProb:
    """
    Assign final theme to image by combining cluster and picture probs.
    
    Formula: p(k|pic) = p(k|cluster) * p(k|pic) normalized by softmax
    If max prob < threshold, assign random theme.
    
    cluster_probs: {theme: prob}
    picture_probs: {theme: prob}
    threshold: confidence threshold (default 30%)
    """
    themes = list(cluster_probs.keys())
    combined_scores = np.array([
        cluster_probs.get(t, 0.1) * picture_probs.get(t, 0.1)
        for t in themes
    ])
    
    # Softmax normalization
    combined_probs = np.exp(combined_scores - combined_scores.max()) / \
                     np.exp(combined_scores - combined_scores.max()).sum()
    
    all_probs = {themes[i]: float(combined_probs[i]) for i in range(len(themes))}
    
    # Get best theme
    best_idx = np.argmax(combined_probs)
    best_theme = themes[best_idx]
    best_prob = float(combined_probs[best_idx])
    
    # If below threshold, pick random
    if best_prob < threshold:
        import random
        best_theme = random.choice(themes)
        logger.debug(f"Pic {pic_id}: prob {best_prob:.1%} < threshold {threshold:.1%}, picking random {best_theme}")
    
    return ClassProb(
        pic_id=pic_id,
        assigned_theme=best_theme,
        confidence=best_prob,
        all_probs=all_probs
    )
