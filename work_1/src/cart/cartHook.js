import { useState, useEffect } from 'react';

export const cartHook = () => {
    const [legoSets, setLegoSets] = useState([]);

    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                setLegoSets(JSON.parse(savedCart));
            } catch (error) {
                console.error('Ошибка загрузки корзины из localStorage:', error);
                localStorage.removeItem('cart');
            }
        }
    }, []);

    useEffect(() => {
        if (legoSets.length > 0) {
            localStorage.setItem('cart', JSON.stringify(legoSets));
        } else {
            localStorage.removeItem('cart');
        }
    }, [legoSets]);

    const summa = () => {
        return legoSets.reduce((total, lego) => {return total + (lego.price * lego.kolichestvo);}, 0);
    };

    const del = (legoId) => {
        const normalizedId = Number(legoId);
        setLegoSets(current => {
            const updated = current.map(lego => {
                        if (Number(lego.id) === normalizedId) {
                            return { ...lego, kolichestvo: lego.kolichestvo - 1 };
                        }
                        return lego;}).filter(lego => lego.kolichestvo > 0);
            return updated;
        });
    };
    
    const add = (product) => {
        const normalizedProductId = Number(product.id);
        setLegoSets(current => {
            const foundProduct = current.find(lego => Number(lego.id) === normalizedProductId);
            if (foundProduct) {
                return current.map(lego => Number(lego.id) === normalizedProductId ? { ...lego, kolichestvo: lego.kolichestvo + 1 } : lego);
            }
            return [...current, { ...product, id: normalizedProductId, kolichestvo: 1 }];
        });
    };

    const clearCart = () => {
        setLegoSets([]);
        localStorage.removeItem('cart');
    };
    
    return {items: legoSets, add, del, summa, clearCart};
};

