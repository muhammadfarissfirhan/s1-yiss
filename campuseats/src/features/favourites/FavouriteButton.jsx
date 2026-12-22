import { useState } from "react";
import { addFavourite, removeFavourite } from "./favouritesService";

export default function FavouriteButton({ user, vendor, item, isFav }) {
  const [busy, setBusy] = useState(false);

  async function handleToggle(e) {
    e.stopPropagation();
    e.preventDefault();

    if (!user) {
      alert("Please log in to save favourites.");
      return;
    }
    if (!navigator.onLine) {
      alert("You are offline. Reconnect to update favourites.");
      return;
    }
    if (busy) return;

    setBusy(true);
    try {
      if (isFav) {
        await removeFavourite(user.uid, vendor.id, item.id);
      } else {
        await addFavourite(user.uid, vendor, item);
      }
    } catch (err) {
      console.error("Failed to update favourite:", err);
      alert("Could not update favourite. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-pressed={isFav}
      aria-label={
        isFav
          ? `Remove ${item.name} from favourites`
          : `Save ${item.name} to favourites`
      }
      title={isFav ? "Remove from favourites" : "Save to favourites"}
      style={{
        background: "transparent",
        border: "1px solid #d1d5db",
        borderRadius: "6px",
        padding: "4px 10px",
        cursor: busy ? "wait" : "pointer",
        fontSize: "1rem",
        color: isFav ? "#dc2626" : "#6b7280",
      }}
    >
      {isFav ? "♥" : "♡"}
    </button>
  );
}
