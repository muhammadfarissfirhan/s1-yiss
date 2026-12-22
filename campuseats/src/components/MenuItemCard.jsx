import FavouriteButton from "../features/favourites/FavouriteButton.jsx";

function MenuItemCard({
  item,
  onAdd,
  onView,
  user = null,
  vendor = null,
  isFav = false,
}) {
  return (
    <div className="card item-card" onClick={() => onView(item)}>
      <div className="thumb">{item.name.charAt(0)}</div>
      <span className="tag">{item.category}</span>
      <h3 className="item-name">{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <button
          type="button"
          className="btn"
          style={{ flex: 1 }}
          disabled={!item.available}
          onClick={() => onAdd(item)}
        >
          {item.available ? "Add to cart" : "Sold out"}
        </button>
        {vendor && (
          <FavouriteButton
            user={user}
            vendor={vendor}
            item={item}
            isFav={isFav}
          />
        )}
      </div>
    </div>
  );
}

export default MenuItemCard;
