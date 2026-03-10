import React from 'react';
import { Link } from 'react-router-dom';
import './navbar.css';

const Navbar = () => {
    return (

        <nav className = "navbar">
            <div className="name">
                <Link to = "/">MyBrand</Link>
            </div>
            <ul className="navLinks">
                <li>
                    <Link to = "/">Home</Link>
                </li>
                <li>
                    <Link to = "/">Projects</Link>
                </li>
                <li>
                    <Link to = "/">About</Link>
                </li>
                <li>
                    <Link to = "/">Contact</Link>
                </li>
            </ul>
        </nav>
    );
};

export default Navbar;