import { createContext } from "react";
import { cartHook } from "./cartHook";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const cartValue = cartHook();

    return (
        <CartContext.Provider value={cartValue}>
            {children}
        </CartContext.Provider>
    );
};