import MenuItemCard from "./MenuItemCard.jsx";
import { useCart } from "../hooks/useCart.js";

function MenuList({
  items,
  onView,
  user = null,
  vendor = null,
  isFavItem = null,
}) {
  const { addToCart } = useCart();

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>;
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAdd={addToCart}
          onView={onView}
          user={user}
          vendor={vendor}
          isFav={isFavItem ? isFavItem(item.id) : false}
        />
      ))}
    </div>
  );
}

export default MenuList;
