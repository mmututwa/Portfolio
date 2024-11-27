// components/BlogSlider.jsx
import React, { useState, useEffect, useCallback } from 'react';

const BlogSlider = ({ posts = [], slideDuration = 5000 }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideCount = posts.slice(0, 5).length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (slideCount > 1) {
      const timer = setInterval(nextSlide, slideDuration);
      return () => clearInterval(timer);
    }
  }, [nextSlide, slideDuration, slideCount]);

  if (slideCount === 0) {
    return <div className="text-center text-gray-400">No posts available.</div>;
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto mb-16">
      <div className="overflow-hidden rounded-lg bg-[#112e42] shadow-lg">
        {posts.slice(0, 5).map((post, index) => (
          <div
            key={post._id}
            className={`transition-opacity duration-500 absolute w-full ${
              index === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-2 text-[#20c20e]">
                <a href={`/post/${post._id}`} className="hover:text-[#00abf0] transition-colors">
                  {post.title}
                </a>
              </h3>
              <p className="text-[#00abf0] mb-4">
                {new Date(post.createdAt).toDateString()}
              </p>
              <p className="text-gray-300">
                {post.body.substring(0, 150)}...
              </p>
            </div>
          </div>
        ))}
      </div>
      
      {slideCount > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#081b29]/80 text-white hover:bg-[#00abf0] transition-colors"
          >
            <i className='bx bx-chevron-left'></i>
          </button>
          
          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#081b29]/80 text-white hover:bg-[#00abf0] transition-colors"
          >
            <i className='bx bx-chevron-right'></i>
          </button>
          
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {posts.slice(0, 5).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentSlide ? 'bg-[#00abf0]' : 'bg-gray-400'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default BlogSlider;