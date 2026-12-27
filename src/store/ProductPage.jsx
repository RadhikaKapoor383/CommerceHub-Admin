import AddButton from './AddButton';

export default function ProductPage({ product, cart, onAdd }) {
  if (!product) return <p>This product is not available. <a href="#shop">Back to the shop</a></p>;
  return (
    <div className="shop-detail">
      <img src={product.image.replace('w=150', 'w=600')} alt={product.name} />
      <div>
        <h1>{product.name}</h1>
        <p className="h4">${Number(product.price).toFixed(2)}</p>
        <p>{product.description}</p>
        <p>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p>
        <AddButton product={product} cart={cart} onAdd={onAdd} />
      </div>
    </div>
  );
}
