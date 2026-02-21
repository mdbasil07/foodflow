import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { successStories } from '../data/mockData';

const SuccessStories: React.FC = () => {
  const [currentStory, setCurrentStory] = useState(0);

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % successStories.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + successStories.length) % successStories.length);
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            ❤️ Success <span className="text-green-600">Stories</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real stories from our community showing the incredible impact of food sharing.
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="relative">
            {/* Story Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {successStories.map((story, index) => (
                <div
                  key={story.id}
                  className={`bg-gradient-to-br from-green-50 to-orange-50 rounded-2xl p-6 shadow-lg border border-green-100 transition-all duration-500 transform ${
                    index === currentStory 
                      ? 'scale-105 shadow-2xl border-green-300' 
                      : 'hover:scale-102 hover:shadow-xl'
                  }`}
                >
                  <div className="relative mb-4">
                    <img
                      src={story.image}
                      alt={story.title}
                      className="w-full h-48 object-cover rounded-xl"
                    />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-2 rounded-full">
                      <Heart className="w-5 h-5 text-red-500" />
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-800 mb-3">{story.title}</h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{story.description}</p>
                  
                  <div className="bg-white/80 rounded-xl p-3 border border-green-100">
                    <p className="text-green-700 font-semibold text-sm">{story.impact}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation Buttons */}
            <button
              onClick={prevStory}
              className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white shadow-lg rounded-full p-3 hover:bg-green-50 transition-colors border border-green-100"
            >
              <ChevronLeft className="w-6 h-6 text-green-600" />
            </button>
            
            <button
              onClick={nextStory}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white shadow-lg rounded-full p-3 hover:bg-green-50 transition-colors border border-green-100"
            >
              <ChevronRight className="w-6 h-6 text-green-600" />
            </button>
          </div>

          {/* Story Indicators */}
          <div className="flex justify-center mt-8 gap-2">
            {successStories.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStory(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentStory ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SuccessStories;