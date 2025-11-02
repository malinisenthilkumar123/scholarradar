"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function SavedScholarshipsPage() {
  const [user, setUser] = useState(null);
  const [savedScholarships, setSavedScholarships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      router.push('/login');
      return;
    }

    // Mock data for saved scholarships
    const mockSavedScholarships = [
      {
        id: 1,
        title: "Merit Scholarship for Computer Science",
        organization: "Tech Education Foundation",
        amount: "$10,000",
        deadline: "2024-03-15",
        category: "Computer Science",
        description: "Full scholarship for outstanding students pursuing computer science degrees.",
        requirements: ["3.5+ GPA", "Computer Science major", "Letter of recommendation"],
        saved_date: "2024-01-15"
      },
      {
        id: 3,
        title: "First Generation Student Grant",
        organization: "Higher Education Foundation",
        amount: "$5,000",
        deadline: "2024-05-10",
        category: "General",
        description: "Supporting first-generation college students in their educational journey.",
        requirements: ["First-generation student", "Financial need", "2.8+ GPA"],
        saved_date: "2024-01-20"
      },
      {
        id: 5,
        title: "Engineering Excellence Scholarship",
        organization: "Engineering Society",
        amount: "$15,000",
        deadline: "2024-04-30",
        category: "Engineering",
        description: "Comprehensive scholarship for engineering students with exceptional academic records.",
        requirements: ["Engineering major", "3.8+ GPA", "Research experience", "Leadership activities"],
        saved_date: "2024-01-25"
      },
      {
        id: 6,
        title: "Community Service Award",
        organization: "Community Foundation",
        amount: "$3,000",
        deadline: "2024-06-15",
        category: "Community Service",
        description: "Recognition for students who have made significant contributions to their community.",
        requirements: ["100+ volunteer hours", "Community service record", "Essay", "Letters of recommendation"],
        saved_date: "2024-02-01"
      }
    ];

    setSavedScholarships(mockSavedScholarships);
    setIsLoading(false);
  }, [router]);

  const handleRemoveSaved = (scholarshipId) => {
    setSavedScholarships(prev => 
      prev.filter(scholarship => scholarship.id !== scholarshipId)
    );
  };

  const handleApplyNow = (scholarshipId) => {
    router.push(`/applications/apply/${scholarshipId}`);
  };

  const filteredScholarships = savedScholarships.filter(scholarship => {
    const matchesSearch = scholarship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scholarship.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || scholarship.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["all", "Computer Science", "General", "Engineering", "Community Service"];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading saved scholarships...</span>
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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Saved Scholarships</h1>
          <p className="text-gray-600">Your bookmarked scholarships for easy access</p>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{savedScholarships.length}</div>
              <div className="text-sm text-gray-600">Total Saved</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                ${savedScholarships.reduce((sum, s) => sum + parseInt(s.amount.replace(/[^0-9]/g, '')), 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Value</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {savedScholarships.filter(s => new Date(s.deadline) > new Date()).length}
              </div>
              <div className="text-sm text-gray-600">Still Open</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {savedScholarships.filter(s => new Date(s.deadline) <= new Date()).length}
              </div>
              <div className="text-sm text-gray-600">Expired</div>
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
                placeholder="Search saved scholarships..."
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
          {filteredScholarships.map((scholarship) => {
            const isExpired = new Date(scholarship.deadline) <= new Date();
            const daysUntilDeadline = Math.ceil((new Date(scholarship.deadline) - new Date()) / (1000 * 60 * 60 * 24));
            
            return (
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
                      onClick={() => handleRemoveSaved(scholarship.id)}
                      className="p-2 rounded-full text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      <svg className="w-5 h-5" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {/* Amount and Deadline */}
                  <div className="flex justify-between items-center mb-4">
                    <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                      {scholarship.amount}
                    </div>
                    <div className={`text-sm px-2 py-1 rounded-full ${
                      isExpired 
                        ? 'bg-red-100 text-red-800' 
                        : daysUntilDeadline <= 7 
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-blue-100 text-blue-800'
                    }`}>
                      {isExpired 
                        ? 'Expired' 
                        : daysUntilDeadline <= 7 
                          ? `${daysUntilDeadline} days left`
                          : `${daysUntilDeadline} days left`
                      }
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

                  {/* Saved Date */}
                  <div className="mb-4 text-xs text-gray-500">
                    Saved on {new Date(scholarship.saved_date).toLocaleDateString()}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleApplyNow(scholarship.id)}
                      disabled={isExpired}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors duration-200 ${
                        isExpired
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                      }`}
                    >
                      {isExpired ? 'Expired' : 'Apply Now'}
                    </button>
                    <button
                      onClick={() => router.push(`/applications/apply/${scholarship.id}`)}
                      disabled={isExpired}
                      className={`py-2 px-3 rounded-lg font-medium transition-colors duration-200 ${
                        isExpired
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* No Results */}
        {filteredScholarships.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No saved scholarships found</h3>
            <p className="text-gray-600 mb-6">Start saving scholarships to see them here</p>
            <button
              onClick={() => router.push('/applications')}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
            >
              Browse Scholarships
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

