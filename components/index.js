import React from 'react';
import { createRoot } from 'react-dom/client';
import BlogSlider from './BlogSlider';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('featured-slider');
  if (container && window.blogPosts) {
    const root = createRoot(container);
    root.render(<BlogSlider posts={window.blogPosts} />);
  }
});