import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useCart } from "../../hooks/useCart.js";
import { subscribeFavourites, removeFavourite } from "./favouritesService.js";

export default function FavouritesPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setFavourites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const unsubscribe = subscribeFavourites(
      user.uid,
      (items) => {
        setFavourites(items);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(
          "Could not refresh favourites from server. Showing saved items.",
        );
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.uid]);

  async function handleRemove(fav) {
    if (!isOnline) {
      alert("You are offline. Reconnect to remove favourites.");
      return;
    }
    try {
      await removeFavourite(user.uid, fav.vendorId, fav.itemId);
    } catch (err) {
      console.error("Remove failed:", err);
      alert("Could not remove item.");
    }
  }

  function handleReorder(fav) {
    addToCart({
      id: fav.itemId,
      name: fav.name,
      price: Number(fav.price),
      category: fav.category,
      image: fav.image,
      vendorId: fav.vendorId,
      vendorName: fav.vendorName,
      vendorOwnerUid: fav.vendorOwnerUid || null,
    });
  }

  if (!user) {
    return (
      <div style={{ maxWidth: "720px", margin: "2rem auto", padding: "1rem" }}>
        <h2>My Favourites</h2>
        <p>Please log in to save and view your favourite menu items.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "720px", margin: "2rem auto", padding: "1rem" }}>
      <h2>My Favourites</h2>

      {!isOnline && (
        <div
          style={{
            background: "#fef3c7",
            color: "#92400e",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1rem",
          }}
        >
          You are offline — showing your saved favourites from this device.
        </div>
      )}

      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
      {loading && <p>Loading favourites...</p>}

      {!loading && favourites.length === 0 && (
        <p>
          No favourite items yet. Tap the heart icon on any menu item to save it
          here.
        </p>
      )}

      <div style={{ display: "grid", gap: "0.75rem" }}>
        {favourites.map((fav) => (
          <div
            key={fav.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              padding: "1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div>
              <h3 style={{ margin: 0 }}>{fav.name}</h3>
              <p
                style={{
                  margin: "0.25rem 0",
                  color: "#4b5563",
                  fontSize: "0.9rem",
                }}
              >
                {fav.vendorName} • RM {Number(fav.price).toFixed(2)}
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                onClick={() => handleReorder(fav)}
                style={{
                  background: "#00695c",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "0.5rem 0.75rem",
                  cursor: "pointer",
                }}
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => handleRemove(fav)}
                style={{
                  background: "#fff",
                  color: "#b91c1c",
                  border: "1px solid #fca5a5",
                  borderRadius: "6px",
                  padding: "0.5rem 0.75rem",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
