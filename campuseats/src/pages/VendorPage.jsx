import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import { useRecentlyViewed } from "../hooks/useRecentlyViewed.js";
import { useAuth } from "../hooks/useAuth.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import RatingsReviews from "../features/ratings-reviews/RatingsReviews.jsx";
import {
  getFavDocId,
  subscribeFavourites,
} from "../features/favourites/favouritesService.js";

function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const { addItem } = useRecentlyViewed();
  const { user } = useAuth();
  const [favIds, setFavIds] = useState(new Set());

  useEffect(() => {
    if (!user?.uid) {
      setFavIds(new Set());
      return;
    }
    const unsub = subscribeFavourites(user.uid, (favItems) => {
      setFavIds(new Set(favItems.map((f) => f.id)));
    });
    return () => unsub();
  }, [user?.uid]);

  if (loading) return <Loading />;
  if (error)
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );
  if (!vendor)
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    );

  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }));

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>
      <MenuList
        items={items}
        onView={addItem}
        user={user}
        vendor={vendor}
        isFavItem={(itemId) => favIds.has(getFavDocId(vendor.id, itemId))}
      />
      <RatingsReviews vendorId={id} />
    </section>
  );
}

export default VendorPage;
