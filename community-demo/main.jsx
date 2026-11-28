import React from 'react';
import { createRoot } from 'react-dom/client';
import { CommunityDemoPage } from '../src/pages/CommunityDemoPage.jsx';
import '../src/styles/tokens.css';

createRoot(document.getElementById('root')).render(<CommunityDemoPage standalone />);
