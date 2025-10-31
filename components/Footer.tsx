
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="w-full max-w-5xl mx-auto text-center py-6 text-gray-500 text-sm">
            <div className="mb-2 space-x-4">
                <a href="#/privacy" className="hover:text-white transition-colors">Privacy</a>
                <span>·</span>
                <a href="#/terms" className="hover:text-white transition-colors">Terms</a>
                <span>·</span>
                <a href="#/support" className="hover:text-white transition-colors">Support</a>
            </div>
            <p>HIGHSEND — Fast. Private. Beautiful.</p>
        </footer>
    );
}

export default Footer;
