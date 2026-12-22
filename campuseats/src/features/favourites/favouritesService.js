import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export const getFavDocId = (vendorId, itemId) => `${vendorId}__${itemId}`;

const cacheKey = (uid) => `campuseats_favs_${uid}`;

export function getCachedFavourites(uid) {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(cacheKey(uid));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCachedFavourites(uid, items) {
  if (!uid) return;
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function addFavourite(uid, vendor, item) {
  const favId = getFavDocId(vendor.id, item.id);
  const ref = doc(db, "users", uid, "favourites", favId);

  // Use fallbacks so Firestore never receives undefined values
  await setDoc(
    ref,
    {
      itemId: item.id,
      vendorId: vendor.id,
      vendorName: vendor.name ?? "",
      vendorOwnerUid: vendor.ownerUid ?? "",
      name: item.name ?? "",
      price: Number(item.price ?? 0),
      category: item.category ?? "",
      image: item.image ?? "",
      savedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function removeFavourite(uid, vendorId, itemId) {
  const favId = getFavDocId(vendorId, itemId);
  await deleteDoc(doc(db, "users", uid, "favourites", favId));
}

export function subscribeFavourites(uid, onUpdate, onError) {
  // Show cached items immediately (also covers offline reloads)
  onUpdate(getCachedFavourites(uid));

  const favsRef = collection(db, "users", uid, "favourites");
  return onSnapshot(
    favsRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          // Convert Firestore Timestamp to a number so JSON.stringify works for localStorage
          savedAt: data.savedAt?.toMillis?.() ?? Date.now(),
        };
      });

      // Avoid wiping localStorage if an empty snapshot came only from an cold offline cache
      if (items.length > 0 || !snapshot.metadata.fromCache) {
        saveCachedFavourites(uid, items);
        onUpdate(items);
      }
    },
    (err) => {
      if (onError) onError(err);
    },
  );
}
