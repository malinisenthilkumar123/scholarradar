"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ApplicationsPage() {
  const [user, setUser] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showRecommendations, setShowRecommendations] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      // Load scholarships only - recommendations load on-demand
      loadScholarships();
    } else {
      router.push('/login');
      return;
    }
  }, [router]);

  const loadScholarships = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/scholarships/');
      if (response.ok) {
        const data = await response.json();
        // Add saved property to each scholarship for frontend functionality
        const scholarshipsWithSaved = data.scholarships.map(scholarship => ({
          ...scholarship,
          saved: false // Default to not saved, could be loaded from localStorage
        }));
        setScholarships(scholarshipsWithSaved);
      } else {
        console.error('Failed to load scholarships');
        // Fallback to empty array
        setScholarships([]);
      }
    } catch (error) {
      console.error('Error loading scholarships:', error);
      // Fallback to empty array
      setScholarships([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecommendations = async (userData) => {
    setIsLoadingRecommendations(true);
    try {
      const response = await fetch('http://localhost:8000/api/recommendations/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userData.id }),
      });
      
      if (response.ok) {
        const data = await response.json();
        // Add saved property to each recommendation
        const recommendationsWithSaved = data.recommendations.map(scholarship => ({
          ...scholarship,
          saved: false,
          isRecommended: true
        }));
        setRecommendations(recommendationsWithSaved);
      } else {
        console.error('Failed to load recommendations');
        setRecommendations([]);
      }
    } catch (error) {
      console.error('Error loading recommendations:', error);
      setRecommendations([]);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const handleSaveScholarship = (scholarshipId) => {
    // Update recommendations
    setRecommendations(prev => 
      prev.map(scholarship => 
        scholarship.id === scholarshipId 
          ? { ...scholarship, saved: !scholarship.saved }
          : scholarship
      )
    );
    // Update scholarships
    setScholarships(prev => 
      prev.map(scholarship => 
        scholarship.id === scholarshipId 
          ? { ...scholarship, saved: !scholarship.saved }
          : scholarship
      )
    );
  };

  const handleApplyNow = (scholarshipId) => {
    router.push(`/applications/apply/${scholarshipId}`);
  };

  const filteredScholarships = scholarships.filter(scholarship => {
    const matchesSearch = scholarship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scholarship.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || scholarship.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["all", "Computer Science", "STEM", "General", "International", "Need-Based", "Merit-Based"];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading scholarships...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">
      {/* Navigation */}
      <nav className="w-full bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Image
                src="/globe.svg"
                alt="Scholar Rader Logo"
                width={32}
                height={32}
                className="drop-shadow-sm"
              />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Scholar Rader
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                Welcome, <span className="font-semibold text-purple-600">{user?.name}</span>
              </span>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">🎓 Available Scholarships</h1>
          <p className="text-lg text-gray-600">Discover and apply for scholarships that match your profile with AI-powered recommendations</p>
        </div>

        {/* AI Recommendations Section */}
        {showRecommendations && recommendations.length > 0 && (
          <div className="mb-8">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">AI-Powered Recommendations</h2>
                    <p className="text-white/90">Scholarships matched to your profile by Gemini AI</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowRecommendations(false)}
                  className="text-white hover:text-white/80 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {isLoadingRecommendations ? (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">🤖 AI is analyzing your profile...</p>
                <p className="text-sm text-gray-500 mt-2">Using Google Gemini to find perfect matches</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.slice(0, 3).map((scholarship) => (
                  <div key={scholarship.id} className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-purple-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                    <div className="p-6">
                      {/* Recommended Badge */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          ⭐ RECOMMENDED
                        </span>
                        <button
                          onClick={() => handleSaveScholarship(scholarship.id)}
                          className={`p-2 rounded-full transition-colors duration-200 ${
                            scholarship.saved 
                              ? 'text-red-500 hover:text-red-600' 
                              : 'text-gray-400 hover:text-red-500'
                          }`}
                        >
                          <svg className="w-5 h-5" fill={scholarship.saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                      </div>

                      {/* Header */}
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                          {scholarship.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">{scholarship.organization}</p>
                      </div>

                      {/* Amount and Deadline */}
                      <div className="flex justify-between items-center mb-4">
                        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                          {scholarship.amount}
                        </div>
                        <div className="text-sm text-gray-500">
                          Deadline: {new Date(scholarship.deadline).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Category */}
                      <div className="mb-4">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                          {scholarship.category}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {scholarship.description}
                      </p>

                      {/* Apply Button */}
                      <button
                        onClick={() => handleApplyNow(scholarship.id)}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

                 {/* Toggle Recommendations Button */}
         {!showRecommendations && (
           <button
             onClick={() => {
               setShowRecommendations(true);
               if (recommendations.length === 0 && user) {
                 loadRecommendations(user);
               }
             }}
             className="w-full mb-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 flex items-center justify-center space-x-2"
           >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
             </svg>
             <span>🤖 Get AI-Powered Recommendations</span>
           </button>
         )}

        {/* All Scholarships Section */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">All Scholarships</h2>
              <p className="text-sm text-gray-600">Browse all available opportunities</p>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search scholarships..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 appearance-none"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Scholarships Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScholarships.map((scholarship) => (
            <div key={scholarship.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                      {scholarship.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{scholarship.organization}</p>
                  </div>
                  <button
                    onClick={() => handleSaveScholarship(scholarship.id)}
                    className={`p-2 rounded-full transition-colors duration-200 ${
                      scholarship.saved 
                        ? 'text-red-500 hover:text-red-600' 
                        : 'text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <svg className="w-5 h-5" fill={scholarship.saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>

                {/* Amount and Deadline */}
                <div className="flex justify-between items-center mb-4">
                  <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    {scholarship.amount}
                  </div>
                  <div className="text-sm text-gray-500">
                    Deadline: {new Date(scholarship.deadline).toLocaleDateString()}
                  </div>
                </div>

                {/* Category */}
                <div className="mb-4">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                    {scholarship.category}
                  </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {scholarship.description}
                </p>

                {/* Requirements */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Requirements:</h4>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {scholarship.requirements.slice(0, 3).map((req, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
                        {req}
                      </li>
                    ))}
                    {scholarship.requirements.length > 3 && (
                      <li className="text-blue-600">+{scholarship.requirements.length - 3} more</li>
                    )}
                  </ul>
                </div>

                {/* Apply Button */}
                <button
                  onClick={() => handleApplyNow(scholarship.id)}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                >
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredScholarships.length === 0 && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">🔍 No scholarships found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search criteria or filters</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterCategory('all');
              }}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

