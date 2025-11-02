"use client";
import { useState } from "react";

export default function TestAdmin() {
  const [result, setResult] = useState("");

  const testAdminLogin = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'admin@gmail.com',
          password: 'admin123'
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(`✅ Admin login successful! User: ${JSON.stringify(data.user, null, 2)}`);
        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(data.user));
      } else {
        setResult(`❌ Admin login failed: ${data.error}`);
      }
    } catch (error) {
      setResult(`❌ Network error: ${error.message}`);
    }
  };

  const testScholarshipsAPI = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/scholarships/');
      const data = await response.json();
      
      if (response.ok) {
        setResult(`✅ Scholarships API working! Found ${data.scholarships.length} scholarships`);
      } else {
        setResult(`❌ Scholarships API failed: ${JSON.stringify(data)}`);
      }
    } catch (error) {
      setResult(`❌ Scholarships API error: ${error.message}`);
    }
  };

  const checkLocalStorage = () => {
    const user = localStorage.getItem('user');
    setResult(`LocalStorage user: ${user || 'No user found'}`);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Test Page</h1>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={testAdminLogin}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mr-4"
          >
            Test Admin Login
          </button>
          
          <button
            onClick={testScholarshipsAPI}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 mr-4"
          >
            Test Scholarships API
          </button>
          
          <button
            onClick={checkLocalStorage}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Check LocalStorage
          </button>
        </div>

        {result && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Result:</h3>
            <pre className="whitespace-pre-wrap text-sm">{result}</pre>
          </div>
        )}

        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-2">
            <li>Click "Test Admin Login" to verify admin credentials work</li>
            <li>Click "Test Scholarships API" to verify backend is working</li>
            <li>If both work, go to <a href="/admin_dashboard" className="text-blue-600 underline">Admin Dashboard</a></li>
            <li>Or go to <a href="/login" className="text-blue-600 underline">Login Page</a> and use admin@gmail.com / admin123</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
