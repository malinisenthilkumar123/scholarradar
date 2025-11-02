"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Home() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex flex-col items-center justify-between p-0 font-[family-name:var(--font-geist-sans)]">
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
              {user ? (
                <>
                  <span className="text-gray-700">
                    Welcome, <span className="font-semibold text-purple-600">{user.name}</span>
                    <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                      {user.role}
                    </span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex space-x-3">
                  <a
                    href="/login"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
                  >
                    Login
                  </a>
                  <a
                    href="/register"
                    className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-200"
                  >
                    Register
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Image Background */}
      <header className="w-full flex flex-col items-center justify-center py-20 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/scholar rader image.jpg"
            alt="Scholar Rader Background"
            fill
            className="object-cover"
            style={{ objectPosition: 'center center' }}
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/40 to-purple-500/40"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center text-white">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight drop-shadow-lg">
            Scholar Rader
          </h1>
          <p className="text-lg sm:text-xl font-light max-w-xl text-center mb-6 drop-shadow-lg">
            {user 
              ? `Welcome back, ${user.name}! Ready to discover new opportunities?`
              : "Empowering students to discover and send scholarships with ease. Your gateway to a brighter future."
            }
          </p>
          {!user && (
            <div className="flex gap-6 mt-4">
              <a
                href="/register"
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-full shadow hover:bg-blue-100 transition text-lg"
              >
                Register
              </a>
              <a
                href="/login"
                className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-full shadow hover:bg-purple-100 transition text-lg"
              >
                Login
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Dashboard Section for Logged-in Users */}
      {user && (
        <section className="w-full max-w-6xl mx-auto py-12 px-6">
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="flex items-center mb-6">
              <Image
                src="/globe.svg"
                alt="Scholar Rader"
                width={48}
                height={48}
                className="mr-4"
              />
              <h2 className="text-2xl font-bold text-gray-800">Your Dashboard</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-blue-800">Applications</h3>
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">0</span>
                  </div>
                </div>
                <p className="text-blue-600 text-sm">No applications yet</p>
                <button 
                  onClick={() => router.push('/applications')}
                  className="mt-4 w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Apply Now
                </button>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-purple-800">Applied Scholarships</h3>
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">0</span>
                  </div>
                </div>
                <p className="text-purple-600 text-sm">Track your applications</p>
                <button 
                  onClick={() => router.push('/applied-scholarships')}
                  className="mt-4 w-full py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                >
                  View Applications
                </button>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-green-800">Profile</h3>
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                </div>
                <p className="text-green-600 text-sm">Profile complete</p>
                <button 
                  onClick={() => router.push('/profile')}
                  className="mt-4 w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="w-full max-w-3xl mx-auto py-16 px-6 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-blue-700">About Scholar Rader</h2>
        <p className="text-gray-700 text-base sm:text-lg mb-6">
          Scholar Rader is your trusted platform to find, send, and manage scholarships. Whether you are a student seeking opportunities or an organization offering support, we make the process simple, transparent, and effective.
        </p>
      </section>

      {/* Features Section */}
      <section className="w-full max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 py-8 px-6">
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <Image src="/file.svg" alt="Find Scholarships" width={40} height={40} className="mb-3" />
          <h3 className="font-semibold text-lg mb-2 text-blue-600">Find Scholarships</h3>
          <p className="text-gray-600 text-sm text-center">Browse a curated list of scholarships tailored to your needs and qualifications.</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <Image src="/window.svg" alt="Send Applications" width={40} height={40} className="mb-3" />
          <h3 className="font-semibold text-lg mb-2 text-purple-600">Send Applications</h3>
          <p className="text-gray-600 text-sm text-center">Easily apply to multiple scholarships with our streamlined application process.</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
          <Image src="/globe.svg" alt="Track Progress" width={40} height={40} className="mb-3" />
          <h3 className="font-semibold text-lg mb-2 text-green-600">Track Progress</h3>
          <p className="text-gray-600 text-sm text-center">Monitor your applications and get real-time updates on your scholarship status.</p>
        </div>
      </section>

      {/* Call to Action Section */}
      <section id="apply" className="w-full flex flex-col items-center py-16 bg-gradient-to-r from-purple-400 to-blue-400 text-white">
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to start your journey?</h2>
        <p className="mb-6 text-lg max-w-xl text-center">Sign up now and unlock a world of opportunities. Scholar Rader is here to help you achieve your dreams.</p>
        <div className="flex gap-4">
          {!user ? (
            <>
              <a
                href="/register"
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-full shadow hover:bg-blue-100 transition"
              >
                Register
              </a>
              <a
                href="/login"
                className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-full shadow hover:bg-purple-100 transition"
              >
                Login
              </a>
            </>
          ) : (
            <button 
              onClick={() => router.push('/applications')}
              className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-full shadow hover:bg-purple-100 transition"
            >
              Browse Scholarships
            </button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-6 flex flex-col items-center text-gray-500 text-sm bg-white border-t mt-8">
        <span>© {new Date().getFullYear()} Scholar Rader. All rights reserved.</span>
        <div className="flex gap-4 mt-2">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Contact</a>
        </div>
      </footer>
    </div>
  );
}
