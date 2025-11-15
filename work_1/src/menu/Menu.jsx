import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { ThemeContext } from "../ThemeContext";
import { AuthContext } from "../auth/AuthContext";
import "./Menu.css";

function Menu() {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const { isAuthenticated, isAdmin, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    return (
        <nav>
            <div className="nav-container">
                <NavLink to="/" end
                    style={({ isActive }) => ({
                        color: isActive ? "#102E4A" : "#FFF7E6",
                        backgroundColor: isActive ? "#FFF7E6" : "transparent",
                        border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                        borderRadius: "25px",
                        padding: "15px 30px",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease"
                    })}>Главная</NavLink>

                <NavLink to="/catalog"
                    style={({ isActive }) => ({
                        color: isActive ? "#102E4A" : "#FFF7E6",
                        backgroundColor: isActive ? "#FFF7E6" : "transparent",
                        border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                        borderRadius: "25px",
                        padding: "15px 30px",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease"
                    })}>Каталог</NavLink>
                
                <NavLink to="/about"
                    style={({ isActive }) => ({
                        color: isActive ? "#102E4A" : "#FFF7E6",
                        backgroundColor: isActive ? "#FFF7E6" : "transparent",
                        border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                        borderRadius: "25px",
                        padding: "15px 30px",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease"
                    })}>О компании</NavLink>
                
                <NavLink to="/contacts"
                    style={({ isActive }) => ({
                        color: isActive ? "#102E4A" : "#FFF7E6",
                        backgroundColor: isActive ? "#FFF7E6" : "transparent",
                        border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                        borderRadius: "25px",
                        padding: "15px 30px",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease"
                    })}>Контакты</NavLink>

                <NavLink to="/cart"
                    style={({ isActive }) => ({
                        color: isActive ? "#102E4A" : "#FFF7E6",
                        backgroundColor: isActive ? "#FFF7E6" : "transparent",
                        border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                        borderRadius: "25px",
                        padding: "15px 30px",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    })}>Корзина</NavLink>

                {isAdmin && (
                    <NavLink to="/admin"
                        style={({ isActive }) => ({
                            color: isActive ? "#102E4A" : "#FFF7E6",
                            backgroundColor: isActive ? "#FFF7E6" : "transparent",
                            border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                            borderRadius: "25px",
                            padding: "15px 30px",
                            textDecoration: "none",
                            fontWeight: "600",
                            transition: "all 0.3s ease"
                        })}>Админ-панель</NavLink>
                )}
                
                {isAuthenticated ? (
                    <button 
                        className="logout-btn"
                        onClick={handleLogout}
                        style={{
                            color: "#FFF7E6",
                            backgroundColor: "transparent",
                            border: "2px solid #FFF7E6",
                            borderRadius: "25px",
                            padding: "15px 30px",
                            fontWeight: "600",
                            transition: "all 0.3s ease",
                            cursor: "pointer"
                        }}
                    >Выйти
                    </button>
                ) : (
                    <NavLink to="/login"
                        style={({ isActive }) => ({
                            color: isActive ? "#102E4A" : "#FFF7E6",
                            backgroundColor: isActive ? "#FFF7E6" : "transparent",
                            border: isActive ? "2px solid #FFF7E6" : "2px solid transparent",
                            borderRadius: "25px",
                            padding: "15px 30px",
                            textDecoration: "none",
                            fontWeight: "600",
                            transition: "all 0.3s ease"
                        })}>Войти</NavLink>
                )}

                <button className="theme" onClick={toggleTheme}>
                    {theme === 'light' ? 'Темная' : 'Светлая'}
                </button>
            </div>
        </nav>
    );
}

export default Menu;