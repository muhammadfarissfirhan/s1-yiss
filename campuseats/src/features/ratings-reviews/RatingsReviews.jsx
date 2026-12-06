import { useState, useEffect } from "react";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase.js";
import { useAuth } from "../../hooks/useAuth.js";

function StarRating({ rating, setRating, interactive = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div style={{ display: "inline-flex", gap: "4px", cursor: interactive ? "pointer" : "default" }}>
      {stars.map((star) => (
        <span
          key={star}
          onClick={() => interactive && setRating && setRating(star)}
          style={{
            color: star <= rating ? "#f59e0b" : "#d1d5db",
            fontSize: interactive ? "1.5rem" : "1.2rem",
            userSelect: "none",
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function RatingsReviews({ vendorId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!vendorId) return;

    // Load from Firestore
    try {
      const q = query(
        collection(db, "vendors", vendorId, "reviews"),
        orderBy("createdAt", "desc")
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setReviews(list);
        },
        (_err) => {
          // Fallback to localStorage if Firestore subcollection unreadable
          const saved = localStorage.getItem(`reviews_${vendorId}`);
          if (saved) setReviews(JSON.parse(saved));
        }
      );
      return () => unsubscribe();
    } catch (_e) {
      const saved = localStorage.getItem(`reviews_${vendorId}`);
      if (saved) setReviews(JSON.parse(saved));
    }
  }, [vendorId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setMsg("");

    const newReview = {
      rating,
      comment: comment.trim(),
      authorName: user?.displayName || user?.email || "Anonymous Student",
      authorUid: user?.uid || "guest",
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "vendors", vendorId, "reviews"), {
        ...newReview,
        createdAt: serverTimestamp(),
      });
      setComment("");
      setRating(5);
      setMsg("Thank you for your review!");
    } catch (_err) {
      // Local fallback
      const updated = [newReview, ...reviews];
      setReviews(updated);
      localStorage.setItem(`reviews_${vendorId}`, JSON.stringify(updated));
      setComment("");
      setRating(5);
      setMsg("Review added!");
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : "New";

  return (
    <div style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid #e5e7eb" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
        <h3>Ratings & Reviews</h3>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <StarRating rating={Math.round(avgRating === "New" ? 5 : Number(avgRating))} />
          <span style={{ fontWeight: "bold" }}>{avgRating}</span>
          <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>({reviews.length} reviews)</span>
        </div>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem", padding: "1rem", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>Leave a Review</h4>
          <div style={{ marginBottom: "0.75rem" }}>
            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.875rem" }}>Your Rating:</label>
            <StarRating rating={rating} setRating={setRating} interactive={true} />
          </div>
          <div style={{ marginBottom: "0.75rem" }}>
            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.875rem" }}>Your Review:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the food and service?"
              rows={3}
              required
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #d1d5db" }}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary" style={{ padding: "0.5rem 1rem" }}>
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
          {msg && <p style={{ color: "green", marginTop: "0.5rem", fontSize: "0.875rem" }}>{msg}</p>}
        </form>
      ) : (
        <p className="muted" style={{ marginBottom: "1.5rem" }}>
          Log in to leave a review for this vendor.
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {reviews.length === 0 ? (
          <p className="muted">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((rev, idx) => (
            <div key={rev.id || idx} style={{ padding: "0.75rem", border: "1px solid #f3f4f6", borderRadius: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                <span style={{ fontWeight: "600", fontSize: "0.9rem" }}>{rev.authorName}</span>
                <StarRating rating={rev.rating || 5} />
              </div>
              <p style={{ margin: 0, fontSize: "0.9rem", color: "#374151" }}>{rev.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
