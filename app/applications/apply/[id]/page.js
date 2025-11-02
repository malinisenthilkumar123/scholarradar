"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";

export default function ApplyPage() {
  const [user, setUser] = useState(null);
  const [scholarship, setScholarship] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    // Personal Information
    full_name: "",
    date_of_birth: "",
    gender: "",
    ethnic_minority_group: "",
    nationality: "",
    contact_number: "",
    email_address: "",
    permanent_address: "",
    
    // Academic Information
    current_institution: "",
    grade_year_of_study: "",
    field_of_study: "",
    cumulative_gpa: "",
    
    // Scholarship Information
    scholarship_applying_for: "",
    purpose_of_scholarship: {
      tuition_fees: false,
      living_expenses: false,
      community_initiatives: false,
      others: false,
      others_specify: ""
    },
    // Aadhaar & Documents
    aadhaar_number: "",
    aadhaar_card: null,
    ration_card: null,
    income_certificate: null,
    bank_passbook: null,
    twelfth_marklist: null
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Check for saved form data first, then pre-populate with user data
      const savedFormData = localStorage.getItem(`application_form_${params.id}`);
      if (savedFormData) {
        try {
          const parsedSavedData = JSON.parse(savedFormData);
          setFormData(parsedSavedData);
        } catch (error) {
          console.error('Error parsing saved form data:', error);
          // Fallback to user data if parsing fails
          setFormData(prev => ({
            ...prev,
            full_name: parsedUser.name || "",
            email_address: parsedUser.email || "",
            contact_number: parsedUser.phone_number || ""
          }));
        }
      } else {
        // Pre-populate form with user data
        setFormData(prev => ({
          ...prev,
          full_name: parsedUser.name || "",
          email_address: parsedUser.email || "",
          contact_number: parsedUser.phone_number || ""
        }));
      }
    } else {
      router.push('/login');
      return;
    }

    // Load scholarship data from backend
    loadScholarship();
  }, [params.id, router]);

  const loadScholarship = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/scholarships/${params.id}/`);
      if (response.ok) {
        const data = await response.json();
        setScholarship(data.scholarship);
        // Auto-populate scholarship applying for
        setFormData(prev => ({
          ...prev,
          scholarship_applying_for: data.scholarship.title
        }));
      } else {
        setError("Scholarship not found");
      }
    } catch (error) {
      console.error('Error loading scholarship:', error);
      setError("Failed to load scholarship");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    let newFormData;
    if (name.startsWith('purpose_of_scholarship.')) {
      const field = name.split('.')[1];
      newFormData = {
        ...formData,
        purpose_of_scholarship: {
          ...formData.purpose_of_scholarship,
          [field]: type === 'checkbox' ? checked : value
        }
      };
    } else if (type === 'file') {
      newFormData = {
        ...formData,
        [name]: files && files.length > 0 ? files[0] : null
      };
    } else {
      newFormData = {
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      };
    }
    
    setFormData(newFormData);
    
    // Save form progress to localStorage
    const toSave = { ...newFormData };
    // Do not attempt to store File objects in localStorage
    delete toSave.aadhaar_card; delete toSave.ration_card; delete toSave.income_certificate; delete toSave.bank_passbook; delete toSave.twelfth_marklist;
    localStorage.setItem(`application_form_${params.id}`, JSON.stringify(toSave));
  };


  const validateForm = () => {
    if (!formData.full_name.trim()) {
      setError("Full name is required");
      return false;
    }
    if (!formData.date_of_birth.trim()) {
      setError("Date of birth is required");
      return false;
    }
    if (!formData.gender.trim()) {
      setError("Gender is required");
      return false;
    }
    if (!formData.nationality.trim()) {
      setError("Nationality is required");
      return false;
    }
    if (!formData.contact_number.trim()) {
      setError("Contact number is required");
      return false;
    }
    if (!formData.email_address.trim()) {
      setError("Email address is required");
      return false;
    }
    if (!formData.permanent_address.trim()) {
      setError("Permanent address is required");
      return false;
    }
    if (!formData.current_institution.trim()) {
      setError("Current institution is required");
      return false;
    }
    if (!formData.grade_year_of_study.trim()) {
      setError("Grade/Year of study is required");
      return false;
    }
    if (!formData.field_of_study.trim()) {
      setError("Field of study is required");
      return false;
    }
    if (!formData.cumulative_gpa.trim()) {
      setError("Cumulative GPA is required");
      return false;
    }
    if (!formData.scholarship_applying_for.trim()) {
      setError("Scholarship applying for is required");
      return false;
    }
    if (!formData.aadhaar_number.trim()) {
      setError("Aadhaar number is required");
      return false;
    }
    if (!/^\d{12}$/.test(formData.aadhaar_number.trim())) {
      setError("Aadhaar must be 12 digits");
      return false;
    }
    if (!formData.aadhaar_card || !formData.bank_passbook || !formData.twelfth_marklist) {
      setError("Aadhaar card, bank passbook and 12th marklist are required");
      return false;
    }
    
    // Check if at least one purpose is selected
    const purposes = formData.purpose_of_scholarship;
    if (!purposes.tuition_fees && !purposes.living_expenses && !purposes.community_initiatives && !purposes.others) {
      setError("Please select at least one purpose for the scholarship");
      return false;
    }
    
    // If "others" is selected, require specification
    if (purposes.others && !purposes.others_specify.trim()) {
      setError("Please specify the purpose when selecting 'Others'");
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare application data
      const fd = new FormData();
      fd.append('scholarship_id', scholarship.id);
      fd.append('user_id', user.id);
      fd.append('full_name', formData.full_name);
      fd.append('date_of_birth', formData.date_of_birth);
      fd.append('gender', formData.gender);
      fd.append('ethnic_minority_group', formData.ethnic_minority_group);
      fd.append('nationality', formData.nationality);
      fd.append('contact_number', formData.contact_number);
      fd.append('email_address', formData.email_address);
      fd.append('permanent_address', formData.permanent_address);
      fd.append('current_institution', formData.current_institution);
      fd.append('grade_year_of_study', formData.grade_year_of_study);
      fd.append('field_of_study', formData.field_of_study);
      fd.append('cumulative_gpa', formData.cumulative_gpa);
      fd.append('scholarship_applying_for', formData.scholarship_applying_for);
      fd.append('purpose_of_scholarship.tuition_fees', String(formData.purpose_of_scholarship.tuition_fees));
      fd.append('purpose_of_scholarship.living_expenses', String(formData.purpose_of_scholarship.living_expenses));
      fd.append('purpose_of_scholarship.community_initiatives', String(formData.purpose_of_scholarship.community_initiatives));
      fd.append('purpose_of_scholarship.others', String(formData.purpose_of_scholarship.others));
      fd.append('purpose_of_scholarship.others_specify', formData.purpose_of_scholarship.others_specify);
      fd.append('aadhaar_number', formData.aadhaar_number);
      if (formData.aadhaar_card) fd.append('aadhaar_card', formData.aadhaar_card);
      if (formData.ration_card) fd.append('ration_card', formData.ration_card);
      if (formData.income_certificate) fd.append('income_certificate', formData.income_certificate);
      if (formData.bank_passbook) fd.append('bank_passbook', formData.bank_passbook);
      if (formData.twelfth_marklist) fd.append('twelfth_marklist', formData.twelfth_marklist);

      const response = await fetch('http://localhost:8000/api/submit-application/', {
        method: 'POST',
        body: fd
      });

      const result = await response.json();

      if (response.ok) {
        // Clear saved form data on successful submission
        localStorage.removeItem(`application_form_${params.id}`);
        alert('Application submitted successfully!');
        router.push('/applications');
      } else {
        setError(result.error || 'Failed to submit application. Please try again.');
      }
    } catch (error) {
      setError('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading application form...</span>
        </div>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Scholarship Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/applications')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
          >
            Back to Scholarships
          </button>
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
                onClick={() => router.push('/applications')}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
              >
                Back to Scholarships
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Scholarship Info */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">{scholarship.title}</h1>
              <p className="text-gray-600 mb-2">{scholarship.organization}</p>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>Amount: <span className="font-semibold text-green-600">{scholarship.amount}</span></span>
                <span>Deadline: {new Date(scholarship.deadline).toLocaleDateString()}</span>
                <span>Category: {scholarship.category}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                {scholarship.amount}
              </div>
            </div>
          </div>
          
          <p className="text-gray-700 mb-4">{scholarship.description}</p>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">Requirements:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              {scholarship.requirements.map((req, index) => (
                <li key={index} className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  {req}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Application Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Application Form</h2>
              <p className="text-gray-600 text-sm">Complete all sections to submit your scholarship application</p>
            </div>
          </div>
          
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Form Progress</span>
              <span className="text-sm text-gray-500">
                {Object.values(formData).filter(value => 
                  typeof value === 'string' ? value.trim() !== '' : 
                  typeof value === 'object' && value !== null ? 
                    Object.values(value).some(v => typeof v === 'boolean' ? v : v.trim() !== '') : 
                    value !== null
                ).length} / {Object.keys(formData).length} sections completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${(Object.values(formData).filter(value => 
                    typeof value === 'string' ? value.trim() !== '' : 
                    typeof value === 'object' && value !== null ? 
                      Object.values(value).some(v => typeof v === 'boolean' ? v : v.trim() !== '') : 
                      value !== null
                  ).length / Object.keys(formData).length) * 100}%` 
                }}
              ></div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 hover:border-gray-300"
                    placeholder="Enter your full name"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    disabled={isSubmitting}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ethnic/Minority Group
                  </label>
                  <input
                    type="text"
                    name="ethnic_minority_group"
                    value={formData.ethnic_minority_group}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="e.g., African American, Hispanic, Asian"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nationality *
                  </label>
                  <select
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    disabled={isSubmitting}
                  >
                    <option value="">Select Nationality</option>
                    <option value="American">American</option>
                    <option value="Canadian">Canadian</option>
                    <option value="British">British</option>
                    <option value="Australian">Australian</option>
                    <option value="German">German</option>
                    <option value="French">French</option>
                    <option value="Spanish">Spanish</option>
                    <option value="Italian">Italian</option>
                    <option value="Dutch">Dutch</option>
                    <option value="Swedish">Swedish</option>
                    <option value="Norwegian">Norwegian</option>
                    <option value="Danish">Danish</option>
                    <option value="Finnish">Finnish</option>
                    <option value="Swiss">Swiss</option>
                    <option value="Austrian">Austrian</option>
                    <option value="Belgian">Belgian</option>
                    <option value="Irish">Irish</option>
                    <option value="Portuguese">Portuguese</option>
                    <option value="Greek">Greek</option>
                    <option value="Polish">Polish</option>
                    <option value="Czech">Czech</option>
                    <option value="Hungarian">Hungarian</option>
                    <option value="Romanian">Romanian</option>
                    <option value="Bulgarian">Bulgarian</option>
                    <option value="Croatian">Croatian</option>
                    <option value="Serbian">Serbian</option>
                    <option value="Russian">Russian</option>
                    <option value="Ukrainian">Ukrainian</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Korean">Korean</option>
                    <option value="Indian">Indian</option>
                    <option value="Pakistani">Pakistani</option>
                    <option value="Bangladeshi">Bangladeshi</option>
                    <option value="Sri Lankan">Sri Lankan</option>
                    <option value="Thai">Thai</option>
                    <option value="Vietnamese">Vietnamese</option>
                    <option value="Filipino">Filipino</option>
                    <option value="Indonesian">Indonesian</option>
                    <option value="Malaysian">Malaysian</option>
                    <option value="Singaporean">Singaporean</option>
                    <option value="Brazilian">Brazilian</option>
                    <option value="Argentinian">Argentinian</option>
                    <option value="Chilean">Chilean</option>
                    <option value="Mexican">Mexican</option>
                    <option value="Colombian">Colombian</option>
                    <option value="Peruvian">Peruvian</option>
                    <option value="Venezuelan">Venezuelan</option>
                    <option value="Egyptian">Egyptian</option>
                    <option value="Nigerian">Nigerian</option>
                    <option value="South African">South African</option>
                    <option value="Kenyan">Kenyan</option>
                    <option value="Moroccan">Moroccan</option>
                    <option value="Tunisian">Tunisian</option>
                    <option value="Algerian">Algerian</option>
                    <option value="Ethiopian">Ethiopian</option>
                    <option value="Ghanaian">Ghanaian</option>
                    <option value="Israeli">Israeli</option>
                    <option value="Turkish">Turkish</option>
                    <option value="Iranian">Iranian</option>
                    <option value="Iraqi">Iraqi</option>
                    <option value="Saudi Arabian">Saudi Arabian</option>
                    <option value="Emirati">Emirati</option>
                    <option value="Qatari">Qatari</option>
                    <option value="Kuwaiti">Kuwaiti</option>
                    <option value="Bahraini">Bahraini</option>
                    <option value="Omani">Omani</option>
                    <option value="Jordanian">Jordanian</option>
                    <option value="Lebanese">Lebanese</option>
                    <option value="Syrian">Syrian</option>
                    <option value="Palestinian">Palestinian</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="e.g., +1 (555) 123-4567"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email_address"
                    value={formData.email_address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="your.email@example.com"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Permanent Address *
                  </label>
                  <textarea
                    name="permanent_address"
                    value={formData.permanent_address}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="Enter your permanent address"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Academic Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 flex items-center">
                <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.083 12.083 0 01.665-6.479L12 14z" />
                </svg>
                Academic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Institution *
                  </label>
                  <input
                    type="text"
                    name="current_institution"
                    value={formData.current_institution}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="e.g., University of California"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade/Year of Study *
                  </label>
                  <select
                    name="grade_year_of_study"
                    value={formData.grade_year_of_study}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    disabled={isSubmitting}
                  >
                    <option value="">Select Grade/Year</option>
                    <option value="High School Senior">High School Senior</option>
                    <option value="Freshman">Freshman (1st Year)</option>
                    <option value="Sophomore">Sophomore (2nd Year)</option>
                    <option value="Junior">Junior (3rd Year)</option>
                    <option value="Senior">Senior (4th Year)</option>
                    <option value="5th Year">5th Year</option>
                    <option value="Graduate Student">Graduate Student</option>
                    <option value="Master's Student">Master's Student</option>
                    <option value="PhD Student">PhD Student</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field of Study *
                  </label>
                  <select
                    name="field_of_study"
                    value={formData.field_of_study}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    disabled={isSubmitting}
                  >
                    <option value="">Select Field of Study</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Chemical Engineering">Chemical Engineering</option>
                    <option value="Biomedical Engineering">Biomedical Engineering</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Medicine">Medicine</option>
                    <option value="Nursing">Nursing</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Economics">Economics</option>
                    <option value="Psychology">Psychology</option>
                    <option value="Education">Education</option>
                    <option value="Law">Law</option>
                    <option value="Arts">Arts</option>
                    <option value="Music">Music</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cumulative GPA/Percentage *
                  </label>
                  <input
                    type="text"
                    name="cumulative_gpa"
                    value={formData.cumulative_gpa}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    placeholder="e.g., 3.5 or 85%"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Scholarship Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 flex items-center">
                <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Scholarship Information
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Scholarship Applying For *
                  </label>
                  <input
                    type="text"
                    name="scholarship_applying_for"
                    value={formData.scholarship_applying_for}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 bg-gray-50"
                    disabled={true}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Purpose of Scholarship *
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="purpose_of_scholarship.tuition_fees"
                        checked={formData.purpose_of_scholarship.tuition_fees}
                        onChange={handleInputChange}
                        className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500"
                        disabled={isSubmitting}
                      />
                      <span className="text-gray-700">Tuition Fees</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="purpose_of_scholarship.living_expenses"
                        checked={formData.purpose_of_scholarship.living_expenses}
                        onChange={handleInputChange}
                        className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500"
                        disabled={isSubmitting}
                      />
                      <span className="text-gray-700">Living Expenses</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="purpose_of_scholarship.community_initiatives"
                        checked={formData.purpose_of_scholarship.community_initiatives}
                        onChange={handleInputChange}
                        className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500"
                        disabled={isSubmitting}
                      />
                      <span className="text-gray-700">Community Initiatives</span>
                    </label>
                    
                    <div className="flex items-start space-x-3">
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          name="purpose_of_scholarship.others"
                          checked={formData.purpose_of_scholarship.others}
                          onChange={handleInputChange}
                          className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 mt-1"
                          disabled={isSubmitting}
                        />
                        <span className="text-gray-700">Others (Specify):</span>
                      </label>
                      <input
                        type="text"
                        name="purpose_of_scholarship.others_specify"
                        value={formData.purpose_of_scholarship.others_specify}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                        placeholder="Please specify"
                        disabled={isSubmitting || !formData.purpose_of_scholarship.others}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Aadhaar & Documents */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Identity & Documents
              </h3>
              
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-medium text-blue-800">Document Requirements</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Please upload clear, readable copies of your documents. Accepted formats: PDF, JPG, PNG (Max 10MB each)
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Aadhaar Number */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Number *
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="aadhaar_number"
                      value={formData.aadhaar_number}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
                      placeholder="Enter 12-digit Aadhaar number"
                      disabled={isSubmitting}
                      maxLength={12}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                    </div>
                  </div>
                  {formData.aadhaar_number && formData.aadhaar_number.length !== 12 && (
                    <p className="text-red-500 text-xs mt-1">Aadhaar number must be exactly 12 digits</p>
                  )}
                </div>

                {/* Aadhaar Card */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Card *
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      name="aadhaar_card"
                      accept=".pdf,image/*"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      disabled={isSubmitting}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Bank Passbook */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bank Passbook *
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      name="bank_passbook"
                      accept=".pdf,image/*"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      disabled={isSubmitting}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 12th Marklist */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    12th Marklist *
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      name="twelfth_marklist"
                      accept=".pdf,image/*"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      disabled={isSubmitting}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Ration Card */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ration Card
                    <span className="text-gray-500 text-sm ml-1">(Optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      name="ration_card"
                      accept=".pdf,image/*"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
                      disabled={isSubmitting}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Income Certificate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Income Certificate
                    <span className="text-gray-500 text-sm ml-1">(Optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      name="income_certificate"
                      accept=".pdf,image/*"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
                      disabled={isSubmitting}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Status */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-800 mb-3">Document Upload Status</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${formData.aadhaar_card ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-gray-700">Aadhaar Card</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${formData.bank_passbook ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-gray-700">Bank Passbook</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${formData.twelfth_marklist ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-gray-700">12th Marklist</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${formData.ration_card ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-gray-700">Ration Card</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${formData.income_certificate ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-gray-700">Income Certificate</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            {/* Application Fee Info */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-yellow-800">Application Fee</h4>
                  <p className="text-sm text-yellow-700">
                    Fee: <span className="font-semibold">{scholarship?.application_fee || "Free"}</span>
                    {scholarship?.application_fee && scholarship.application_fee !== "Free" && (
                      <span className="ml-2 text-xs">(Non-refundable)</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-between items-center pt-8 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>All information is secure and encrypted</span>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button 
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to clear the form? All entered data will be lost.')) {
                      const clearedFormData = {
                        // Personal Information
                        full_name: user?.name || "",
                        date_of_birth: "",
                        gender: "",
                        ethnic_minority_group: "",
                        nationality: "",
                        contact_number: user?.phone_number || "",
                        email_address: user?.email || "",
                        permanent_address: "",
                        
                        // Academic Information
                        current_institution: "",
                        grade_year_of_study: "",
                        field_of_study: "",
                        cumulative_gpa: "",
                        
                        // Scholarship Information
                        scholarship_applying_for: scholarship?.title || "",
                        purpose_of_scholarship: {
                          tuition_fees: false,
                          living_expenses: false,
                          community_initiatives: false,
                          others: false,
                          others_specify: ""
                        },
                        // Aadhaar & Documents
                        aadhaar_number: "",
                        aadhaar_card: null,
                        ration_card: null,
                        income_certificate: null,
                        bank_passbook: null,
                        twelfth_marklist: null
                      };
                      setFormData(clearedFormData);
                      localStorage.removeItem(`application_form_${params.id}`);
                    }
                  }}
                  className="px-6 py-3 border-2 border-red-300 text-red-700 font-semibold rounded-xl hover:bg-red-50 transition-colors duration-200"
                >
                  Clear Form
                </button>
                
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


