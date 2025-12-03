"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import {
  Wrench,
  Laptop,
  Gamepad2,
  Monitor,
  Shield,
  Clock,
  Star,
  CheckCircle,
  ArrowRight,
  Users,
  Award,
  Zap
} from "lucide-react";
import { useCustomerLoginMutation } from "@/store/api/repairApi";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";

const Homepage = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginType, setLoginType] = useState<'customer' | 'staff' | null>(null);
  const [authenticatedCustomerEmail, setAuthenticatedCustomerEmail] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const router = useRouter();

  // Check authentication status
  const { user: staffUser, isInitialized } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Check if customer is logged in via localStorage
    const storedEmail = localStorage.getItem('customerEmail');
    if (storedEmail) {
      setAuthenticatedCustomerEmail(storedEmail);
    }
  }, []);

  // Carousel images and content
  const carouselSlides = [
    {
      image: '/images/carousel/carousel-01.png',
      title: 'Expert Computer Repairs',
      subtitle: 'Professional laptop & desktop repair services',
      description: 'Fast, reliable, and affordable computer repair solutions'
    },
    {
      image: '/images/carousel/carousel-02.png',
      title: 'Premium PC Sales',
      subtitle: 'High-performance computers for work & gaming',
      description: 'Custom-built systems and premium pre-built PCs'
    },
    {
      image: '/images/carousel/carousel-03.png',
      title: 'Gaming Accessories',
      subtitle: 'Complete gaming setup solutions',
      description: 'Monitors, keyboards, mice, and streaming gear'
    },
    {
      image: '/images/carousel/carousel-04.png',
      title: 'Technical Support',
      subtitle: '24/7 expert assistance',
      description: 'Remote support and on-site technical services'
    }
  ];

  // Auto-advance carousel
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(timer);
  }, [carouselSlides.length, isPaused]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
      } else if (event.key === 'ArrowRight') {
        setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [carouselSlides.length]);

  const services = [
    {
      icon: <Wrench className="w-8 h-8" />,
      title: "Device Repair",
      description: "Expert repair services for laptops, desktops, and mobile devices",
      features: ["Screen replacement", "Battery replacement", "Data recovery", "Hardware upgrades"]
    },
    {
      icon: <Laptop className="w-8 h-8" />,
      title: "PC & Laptop Sales",
      description: "Premium computers and laptops for work, gaming, and everyday use",
      features: ["Gaming laptops", "Business workstations", "Custom builds", "Student specials"]
    },
    {
      icon: <Gamepad2 className="w-8 h-8" />,
      title: "Gaming Accessories",
      description: "Complete gaming setup with premium accessories and peripherals",
      features: ["Gaming mice & keyboards", "Monitors & displays", "Headsets & speakers", "Streaming gear"]
    },
    {
      icon: <Monitor className="w-8 h-8" />,
      title: "Computer Accessories",
      description: "Essential accessories for your computing needs",
      features: ["External storage", "Cables & adapters", "Webcams & microphones", "Docking stations"]
    }
  ];

  const stats = [
    { number: "500+", label: "Devices Repaired", icon: <Wrench className="w-6 h-6" /> },
    { number: "98%", label: "Customer Satisfaction", icon: <Star className="w-6 h-6" /> },
    { number: "24/7", label: "Support Available", icon: <Clock className="w-6 h-6" /> },
    { number: "5+", label: "Years Experience", icon: <Award className="w-6 h-6" /> }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Small Business Owner",
      content: "Aloma fixed my laptop in just 2 days! Professional service and great communication throughout.",
      rating: 5
    },
    {
      name: "Mike Chen",
      role: "Gamer",
      content: "Got my gaming PC upgraded here. The performance boost is incredible. Highly recommend!",
      rating: 5
    },
    {
      name: "Emma Davis",
      role: "Student",
      content: "Needed my screen replaced urgently before exams. They did it overnight. Lifesavers!",
      rating: 5
    }
  ];

  const [customerEmail, setCustomerEmail] = useState('');
  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerLogin] = useCustomerLoginMutation();

  const handleLogin = (type: 'customer' | 'staff') => {
    setLoginType(type);
    setShowLoginModal(true);
  };

  const handleStaffLogin = () => {
    router.push('/signin');
  };

  const handleCustomerLogin = async () => {
    if (!customerEmail.trim()) return;

    setCustomerLoading(true);
    try {
      const result = await customerLogin({ email: customerEmail }).unwrap();

      if (result.success) {
        toast.success('Login successful! Redirecting to your dashboard...');
        // Store customer email in localStorage for the dashboard
        localStorage.setItem('customerEmail', customerEmail);
        router.push('/customer');
      } else {
        toast.error(result.error || 'No repairs found for this email address');
      }
    } catch (error: any) {
      console.error('Customer login error:', error);
      toast.error(error?.data?.error || 'Login failed. Please try again.');
    } finally {
      setCustomerLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="relative z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <Wrench className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Aloma
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <ThemeToggleButton />

              {/* Show different buttons based on authentication status */}
              {isInitialized && staffUser ? (
                // Staff/Admin is logged in
                <button
                  onClick={() => router.push('/admin')}
                  className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg shadow-green-500/25"
                >
                  Admin Dashboard
                </button>
              ) : authenticatedCustomerEmail ? (
                // Customer is logged in
                <button
                  onClick={() => router.push('/customer')}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg shadow-blue-500/25"
                >
                  My Dashboard
                </button>
              ) : (
                // No one is logged in - show login buttons
                <>
                  <button
                    onClick={() => handleLogin('customer')}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg shadow-blue-500/25"
                  >
                    Customer Login
                  </button>
                  <button
                    onClick={() => handleLogin('staff')}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200"
                  >
                    Staff Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Carousel Section */}
      <section
        className="relative h-screen flex items-center justify-center overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Carousel Background Images */}
        <div className="absolute inset-0">
          {carouselSlides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-7000"
                style={{
                  backgroundImage: `url(${slide.image})`,
                  transform: index === currentSlide ? 'scale(1)' : 'scale(1.05)'
                }}
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
            </div>
          ))}
        </div>

        {/* Carousel Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            {carouselSlides.map((slide, index) => (
              <div
                key={index}
                className={`transition-all duration-1000 ${
                  index === currentSlide
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-8 absolute inset-0'
                }`}
              >
                <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-white">
                  {slide.title}
                </h2>
                <h3 className="text-xl md:text-2xl lg:text-3xl font-semibold mb-6 text-blue-200">
                  {slide.subtitle}
                </h3>
                <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto leading-relaxed">
                  {slide.description}
                </p>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-2xl shadow-blue-500/25 flex items-center justify-center gap-2">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </button>
              <button className="px-8 py-4 border-2 border-white/30 text-white rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all duration-300 hover:scale-105 backdrop-blur-sm">
                Our Services
              </button>
            </div>
          </div>

          {/* Carousel Navigation */}
          <div className="flex items-center justify-center space-x-6 mb-8">
            {/* Previous Button */}
            <button
              onClick={() => setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length)}
              className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full border border-white/20 text-white transition-all duration-300 hover:scale-110"
              aria-label="Previous slide"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Indicators */}
            <div className="flex space-x-3">
              {carouselSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? 'bg-white scale-125 shadow-lg'
                      : 'bg-white/50 hover:bg-white/75'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % carouselSlides.length)}
              className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full border border-white/20 text-white transition-all duration-300 hover:scale-110"
              aria-label="Next slide"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Stats Overlay */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-center mb-2 text-blue-300">
                  {stat.icon}
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-200">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Our Services
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Comprehensive solutions for all your computing needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <div key={index} className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 hover:-translate-y-2">
                <div className="text-blue-600 dark:text-blue-400 mb-4 group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {service.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                  {service.description}
                </p>
                <ul className="space-y-2">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Why Choose Aloma?
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      Warranty Protection
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      All repairs come with comprehensive warranty coverage for your peace of mind.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      Fast Turnaround
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      Most repairs completed within 24-48 hours with real-time status updates.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      Expert Technicians
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      Certified professionals with years of experience in computer repair and sales.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                <p className="mb-6 opacity-90">
                  Contact us today for a free consultation or bring your device in for assessment.
                </p>
                <button className="px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-gray-50 transition-colors duration-200">
                  Contact Us
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowLoginModal(false)}></div>

            <div className="inline-block w-full max-w-md p-0 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-2xl rounded-2xl border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-2xl">
                <h3 className="text-xl font-bold text-white text-center">
                  {loginType === 'customer' ? 'Customer Portal' : 'Staff Portal'}
                </h3>
              </div>

              <div className="p-8">
                {loginType === 'customer' ? (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        placeholder="Enter your email"
                        disabled={customerLoading}
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Enter the email associated with your repair
                      </p>
                    </div>
                    <button
                      onClick={handleCustomerLogin}
                      disabled={customerLoading || !customerEmail.trim()}
                      className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg shadow-blue-500/25 disabled:shadow-none disabled:cursor-not-allowed"
                    >
                      {customerLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-2"></div>
                          Checking...
                        </>
                      ) : (
                        'Access My Repairs'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center">
                      <Users className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        Staff Access
                      </h4>
                      <p className="text-gray-600 dark:text-gray-300 mb-6">
                        Access the employee management system
                      </p>
                    </div>
                    <button
                      onClick={handleStaffLogin}
                      className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg shadow-green-500/25"
                    >
                      Continue to Staff Portal
                    </button>
                  </div>
                )}

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setShowLoginModal(false)}
                    className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  >
                    Back to Homepage
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">Aloma</span>
              </div>
              <p className="text-gray-300 mb-4 max-w-md">
                Your trusted partner for computer repairs, premium PC sales, and gaming accessories.
                Fast, reliable, and professional service.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-gray-300">
                <li>Device Repair</li>
                <li>PC & Laptop Sales</li>
                <li>Gaming Accessories</li>
                <li>Technical Support</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-300">
                <li>Phone: (555) 123-4567</li>
                <li>Email: info@aloma.com</li>
                <li>Address: 123 Tech Street</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Aloma Repair Services. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;
