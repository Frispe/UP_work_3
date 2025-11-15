import { useContext } from "react";
import { CartContext } from "../cart/CartContext";

function ProductCard({ id, name, price, img, product_discount = 0 }) {
    const { add, del, items } = useContext(CartContext);
    
    const normalizedId = Number(id);
    
    const cartItem = items.find(item => Number(item.id) === normalizedId);
    const quantity = cartItem ? cartItem.kolichestvo : 0;

    const hasDiscount = product_discount > 0;
    const priceWithDiscount = hasDiscount 
        ? Math.round(price * (1 - product_discount / 100)) 
        : price;

    const addToCart = () => {
        add({ 
            id: normalizedId, 
            name, 
            price: priceWithDiscount,
            originalPrice: price,
            img, 
            product_discount 
        });
    };

    const increase = () => {
        add({ 
            id: normalizedId, 
            name, 
            price: priceWithDiscount, 
            originalPrice: price,
            img, 
            product_discount 
        });
    };

    const decrease = () => {
        del(normalizedId);
    };

    return (
        <div className="product-card">
            {hasDiscount && (
                <div className="discount-badge">
                    -{product_discount}%
                </div>
            )}
            <img src={img} className="product-image" alt={name} />
            <h2>{name}</h2>
            <div className='card_info'>
                {hasDiscount ? (
                    <div className="price-with-discount">
                        <p className="original-price">Цена: <span className="strikethrough">{price} ₽</span></p>
                        <p className="discount-price">Цена со скидкой: {Math.round(priceWithDiscount)} ₽</p>
                    </div>
                ) : (
                    <p>Цена: {price} ₽</p>
                )}
                <div className='btn'>
                    {quantity > 0 ? (
                        <div className="quantity-controls">
                            <button className="quantity-btn" onClick={increase}>+</button>
                            <span className="quantity-number">{quantity}</span>
                            <button className="quantity-btn" onClick={decrease}>-</button>
                        </div>
                    ) : (
                        <button className='addBtn' onClick={addToCart}>
                            Добавить в корзину
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductCard;

