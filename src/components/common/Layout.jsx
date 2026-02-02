import React from 'react';
import { Moon, Sun } from 'lucide-react';
import Sidebar from '../common/Sidebar';
import { useTheme } from '../../contexts/ThemeContext';

const Layout = ({ children, sidebarProps }) => {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="app-container">
            <Sidebar {...sidebarProps} />

            <div className="main-layout">
                <header className="top-header">
                    <button
                        className="theme-toggle"
                        onClick={toggleTheme}
                        title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </header>

                <main className="content-area">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
