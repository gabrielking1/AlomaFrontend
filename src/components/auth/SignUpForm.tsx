"use client";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { useCreateUserMutation } from "@/store/api/userAPi";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { Role } from "@/types";
import { customAlphabet } from "nanoid";
import Image from "next/image";

// Create nanoid generator outside component with only uppercase letters and numbers
const generateNanoId = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 12);

export default function SignUpForm() {
  const { user, isInitialized } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Use the userApi mutation
  const [createUser, { isLoading }] = useCreateUserMutation();

  useEffect(() => {
    // Check if auth is initialized
    if (isInitialized) {
      // If no user is logged in, redirect to signin
      if (!user) {
        router.push("/signin");
        return;
      }
      
      // If user is logged in but not Admin or Secretary, deny access
      if (user.role !== Role.Admin && user.role !== Role.Secretary) {
        toast.error("Access denied. Only Admins and Secretaries can register new users.");
        router.push("/");
        return;
      }
    }
  }, [user, isInitialized, router]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    password_confirm: "",
    employee_id: "",
    hire_date: "",
    role: Role.Engineer as Role,
    phone_number: "",
  });

  // Generate employee ID on component mount
  useEffect(() => {
    const newId = `ALM-${generateNanoId()}`;
    setFormData(prev => ({
      ...prev,
      employee_id: newId
    }));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle avatar file selection with better validation
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 1MB)
      if (file.size > 1 * 1024 * 1024) {
        toast.error("File size must be less than 1MB");
        return;
      }

      // Validate file type more specifically
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Please select a valid image file (JPEG, PNG, GIF, or WebP)");
        return;
      }

      setAvatarFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove avatar
  const removeAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Function to regenerate employee ID
  const regenerateEmployeeId = () => {
    const newId = `ALM-${generateNanoId()}`;
    setFormData(prev => ({
      ...prev,
      employee_id: newId
    }));
  };

  // Get user's first initial for fallback avatar
  const getUserInitial = () => {
    if (formData.first_name) {
      return formData.first_name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Enhanced form validation
  const validateForm = () => {
    const errors: string[] = [];

    // Required field validation
    if (!formData.first_name.trim()) errors.push("First name is required");
    if (!formData.last_name.trim()) errors.push("Last name is required");
    if (!formData.email.trim()) errors.push("Email is required");
    if (!formData.password) errors.push("Password is required");
    if (!formData.password_confirm) errors.push("Password confirmation is required");
    if (!formData.employee_id) errors.push("Employee ID is required");
    if (!formData.hire_date) errors.push("Hire date is required");

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.push("Please enter a valid email address");
    }

    // Password match validation
    if (formData.password !== formData.password_confirm) {
      errors.push("Passwords do not match");
    }

    // Basic password strength validation
    if (formData.password && formData.password.length < 8) {
      errors.push("Password must be at least 8 characters long");
    }

    // Phone number validation (if provided)
    if (formData.phone_number) {
      const phoneRegex = /^\+?[\d\s\-\(\)]{10,15}$/;
      if (!phoneRegex.test(formData.phone_number)) {
        errors.push("Please enter a valid phone number");
      }
    }

    // Terms checkbox validation
    if (!isChecked) {
      errors.push("You must agree to Terms and Conditions");
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Double-check permissions before submitting
    if (!user || (user.role !== Role.Admin && user.role !== Role.Secretary)) {
      toast.error("You don't have permission to register users");
      return;
    }

    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      validationErrors.forEach(error => toast.error(error));
      return;
    }

    // Create FormData for file upload
    const submitData = new FormData();
    
    // Append all form fields, ensuring proper data types
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        submitData.append(key, String(value).trim());
      }
    });

    // Append avatar file if exists
    if (avatarFile) {
      submitData.append('avatar', avatarFile);
    }

    // Debug: Log FormData contents (remove in production)
    console.log('FormData contents:');
    for (let [key, value] of submitData.entries()) {
      console.log(key, value);
    }

    try {
      // Use the userApi mutation
      const result = await createUser(submitData).unwrap();
      
      console.log('User created successfully:', result);
      toast.success("Account created successfully!");
      
      // Reset form after successful registration
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        password_confirm: "",
        employee_id: `ALM-${generateNanoId()}`,
        hire_date: "",
        role: Role.Engineer as Role,
        phone_number: "",
      });
      setIsChecked(false);
      removeAvatar();
      
      // Optional: Navigate to user list or dashboard
      router.push("/"); // or wherever you want to redirect
      
    } catch (error: any) {
      console.error('Registration error:', error);
      
      if (error?.data) {
        // Handle validation errors from Django serializer
        if (typeof error.data === "object" && error.data !== null) {
          // Handle field-specific errors
          Object.entries(error.data).forEach(([field, messages]) => {
            const fieldName = field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
            
            if (Array.isArray(messages)) {
              messages.forEach((message: string) => {
                toast.error(`${fieldName}: ${message}`);
              });
            } else if (typeof messages === 'string') {
              toast.error(`${fieldName}: ${messages}`);
            }
          });
        } else if (typeof error.data === "string") {
          toast.error(error.data);
        }
      } else if (error?.status === 413) {
        toast.error("File too large. Please choose a smaller image.");
      } else if (error?.status === 400) {
        toast.error("Invalid data provided. Please check all fields.");
      } else if (error?.status === 403) {
        toast.error("Permission denied. You cannot create users.");
      } else if (error?.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Registration failed. Please try again.");
      }
    }
  };

  // Convert enum to options for the select dropdown, excluding Admin
  const roleOptions = Object.entries(Role)
    .filter(([key, value]) => value !== Role.Admin)
    .map(([key, value]) => ({
      label: key,
      value: value
    }));

  // Show loading state while checking auth
  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render form if user doesn't have permission
  if (!user || (user.role !== Role.Admin && user.role !== Role.Secretary)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-500 mb-4">Only Admins and Secretaries can register new users.</p>
          <Link
            href="/dashboard"
            className="text-brand-500 hover:text-brand-600"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full overflow-y-auto no-scrollbar">
      <div className="w-full max-w-md sm:pt-10 mx-auto mb-5">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="w-4 h-4 mr-1" />
          Back to dashboard
        </Link>
      </div>
      
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Register New User
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter user details to create a new account
            </p>
            <p className="text-xs text-brand-600 dark:text-brand-400 mt-1">
              Logged in as: {user.full_name} ({user.role})
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar Upload Section */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt="Avatar preview"
                      width={96}
                      height={96}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-2xl">
                        {getUserInitial()}
                      </span>
                    </div>
                  )}
                </div>
                
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                  >
                    ×
                  </button>
                )}
              </div>
              
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                  id="avatar-upload"
                />
                <label
                  htmlFor="avatar-upload"
                  className="px-4 py-2 text-xs font-medium text-brand-600 border border-brand-600 rounded-lg hover:bg-brand-50 dark:text-brand-400 dark:border-brand-400 dark:hover:bg-brand-900/20 cursor-pointer transition-colors"
                >
                  {avatarPreview ? 'Change Avatar' : 'Add Avatar'}
                </label>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Optional. Max 5MB. JPEG, PNG, GIF, WebP supported.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <Label>First Name<span className="text-error-500">*</span></Label>
                <Input
                  type="text"
                  name="first_name"
                  placeholder="Enter first name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label>Last Name<span className="text-error-500">*</span></Label>
                <Input
                  type="text"
                  name="last_name"
                  placeholder="Enter last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <Label>Email<span className="text-error-500">*</span></Label>
              <Input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Employee ID and Hire Date */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <Label>Employee ID<span className="text-error-500">*</span></Label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    name="employee_id"
                    defaultValue={formData.employee_id}
         
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={regenerateEmployeeId}
                    disabled={isLoading}
                    className="px-3 py-2 text-xs font-medium text-white bg-brand-500 border border-brand-500 rounded-lg hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Generate New Employee ID"
                  >
                    New
                  </button>
                </div>
              </div>
              <div>
                <Label>Hire Date<span className="text-error-500">*</span></Label>
                <Input
                  type="date"
                  name="hire_date"
                  value={formData.hire_date}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <Label>Role<span className="text-error-500">*</span></Label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg shadow-theme-xs placeholder-gray-500 focus:border-brand-500 focus:ring-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                required
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Phone Number (Optional) */}
            <div>
              <Label>Phone Number</Label>
              <Input
                type="tel"
                name="phone_number"
                placeholder="Enter phone number (optional)"
                value={formData.phone_number}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>

            <div>
              <Label>Password<span className="text-error-500">*</span></Label>
              <div className="relative">
                <Input
                  name="password"
                  placeholder="Enter password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
                <span
                  onClick={() => !isLoading && setShowPassword(!showPassword)}
                  className={`absolute z-30 -translate-y-1/2 right-4 top-1/2 ${!isLoading ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
                >
                  {showPassword ? (
                    <EyeIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  ) : (
                    <EyeCloseIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  )}
                </span>
              </div>
            </div>

            <div>
              <Label>
                Confirm Password<span className="text-error-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  name="password_confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
                <span
                  onClick={() => !isLoading && setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute z-30 -translate-y-1/2 right-4 top-1/2 ${!isLoading ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
                >
                  {showConfirmPassword ? (
                    <EyeIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  ) : (
                    <EyeCloseIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                className="w-5 h-5"
                checked={isChecked}
                onChange={setIsChecked}
                disabled={isLoading}
              />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                I confirm that the user details are accurate and agree to the{" "}
                <span className="text-gray-800 dark:text-white/90">
                  Terms and Conditions
                </span>
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Registering...
                </>
              ) : (
                "Register User"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}