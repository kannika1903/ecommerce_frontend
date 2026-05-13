import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { productVideoApi } from "../../services/api";
import "./ProductVideoPage.css";

export default function ProductVideosPage() {
  const { id } = useParams(); // productId
  const productId = Number(id);

  const [videos, setVideos] = useState([]);
  const [url, setUrl] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadVideos = async () => {
    try {
      const res = await productVideoApi.get(productId);
      setVideos(res || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load videos");
    }
  };

  useEffect(() => {
    loadVideos();
  }, [productId]);

  // ✅ Detect YouTube
  const isYoutube = (videoUrl) => {
    return (
      videoUrl.includes("youtube.com/embed/") ||
      videoUrl.includes("youtube.com/watch") ||
      videoUrl.includes("youtube.com/shorts") ||
      videoUrl.includes("youtu.be/")
    );
  };

  // ✅ Detect uploaded file
  const isUploadedFile = (videoUrl) => {
    return videoUrl.startsWith("/uploads/videos/");
  };

  const handleAddUrl = async (e) => {
    e.preventDefault();

    if (!url.trim()) return alert("Enter video URL");

    try {
      setLoading(true);
      await productVideoApi.addUrl(productId, { url, thumbUrl });
      setUrl("");
      setThumbUrl("");
      await loadVideos();
      alert("Video URL added ✅");
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) return alert("Select a video file");

    try {
      setLoading(true);
      await productVideoApi.uploadFile(productId, file);
      setFile(null);
      await loadVideos();
      alert("Video uploaded ✅");
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm("Delete this video?")) return;

    try {
      await productVideoApi.delete(videoId);
      await loadVideos();
    } catch (err) {
      console.error(err);
      alert("Failed to delete video");
    }
  };

  return (
    <AdminLayout>
      <div className="pv-page">
        <h2>Manage Product Videos</h2>

        {/* ================= Add URL ================= */}
        <form className="pv-card" onSubmit={handleAddUrl}>
          <h3>Add Video by URL</h3>

          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Video URL (YouTube / MP4 / Any)"
          />

          <input
            value={thumbUrl}
            onChange={(e) => setThumbUrl(e.target.value)}
            placeholder="Thumbnail URL (optional)"
          />

          <button disabled={loading} type="submit">
            Add URL
          </button>
        </form>

        {/* ================= Upload File ================= */}
        <form className="pv-card" onSubmit={handleUpload}>
          <h3>Upload Video from PC</h3>

          <input
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          <button disabled={loading} type="submit">
            Upload Video
          </button>
        </form>

        {/* ================= Video List ================= */}
        <div className="pv-list">
          <h3>Existing Videos</h3>

          {videos.length === 0 && <p>No videos added yet.</p>}

          <div className="pv-grid">
            {videos.map((v) => (
              <div key={v.id} className="pv-item">
                {/* Preview */}
                <div className="pv-preview">
                  {isYoutube(v.url) ? (
                    <iframe
                      src={v.url}
                      title="video"
                      frameBorder="0"
                      allowFullScreen
                    />
                  ) : (
                    <video controls>
                      <source
                        src={
                          isUploadedFile(v.url)
                            ? `http://localhost:5000${v.url}`
                            : v.url
                        }
                      />
                    </video>
                  )}
                </div>

                {/* Thumbnail */}
                <div className="pv-thumb">
                  {v.thumbUrl ? (
                    <img src={v.thumbUrl} alt="thumb" />
                  ) : (
                    <div className="pv-no-thumb">No Thumbnail</div>
                  )}
                </div>

                {/* URL */}
                <p className="pv-url">{v.url}</p>

                {/* Delete */}
                <button
                  className="pv-del"
                  onClick={() => handleDelete(v.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
