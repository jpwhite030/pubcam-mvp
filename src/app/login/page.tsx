'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { RecaptchaVerifier } from 'firebase/auth'
import { auth } from '@/lib/firebase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  
  const [name, setName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [showPhoneAuth, setShowPhoneAuth] = useState(false)
  const [confirmationResult, setConfirmationResult] = useState<any>(null)
  const [selectedCountry, setSelectedCountry] = useState({
    name: 'United States',
    code: '+1',
    flag: '🇺🇸',
    iso: 'US'
  })
  const [countrySearch, setCountrySearch] = useState('')
  const [showCountryDropdown, setShowCountryDropdown] = useState(false)

  const countries = [
    { name: 'United States', code: '+1', flag: '🇺🇸', iso: 'US' },
    { name: 'Canada', code: '+1', flag: '🇨🇦', iso: 'CA' },
    { name: 'United Kingdom', code: '+44', flag: '🇬🇧', iso: 'GB' },
    { name: 'Australia', code: '+61', flag: '🇦🇺', iso: 'AU' },
    { name: 'Germany', code: '+49', flag: '🇩🇪', iso: 'DE' },
    { name: 'France', code: '+33', flag: '🇫🇷', iso: 'FR' },
    { name: 'Italy', code: '+39', flag: '🇮🇹', iso: 'IT' },
    { name: 'Spain', code: '+34', flag: '🇪🇸', iso: 'ES' },
    { name: 'Netherlands', code: '+31', flag: '🇳🇱', iso: 'NL' },
    { name: 'Belgium', code: '+32', flag: '🇧🇪', iso: 'BE' },
    { name: 'Switzerland', code: '+41', flag: '🇨🇭', iso: 'CH' },
    { name: 'Austria', code: '+43', flag: '🇦🇹', iso: 'AT' },
    { name: 'Sweden', code: '+46', flag: '🇸🇪', iso: 'SE' },
    { name: 'Norway', code: '+47', flag: '🇳🇴', iso: 'NO' },
    { name: 'Denmark', code: '+45', flag: '🇩🇰', iso: 'DK' },
    { name: 'Finland', code: '+358', flag: '🇫🇮', iso: 'FI' },
    { name: 'Japan', code: '+81', flag: '🇯🇵', iso: 'JP' },
    { name: 'South Korea', code: '+82', flag: '🇰🇷', iso: 'KR' },
    { name: 'China', code: '+86', flag: '🇨🇳', iso: 'CN' },
    { name: 'India', code: '+91', flag: '🇮🇳', iso: 'IN' },
    { name: 'Brazil', code: '+55', flag: '🇧🇷', iso: 'BR' },
    { name: 'Mexico', code: '+52', flag: '🇲🇽', iso: 'MX' },
    { name: 'Argentina', code: '+54', flag: '🇦🇷', iso: 'AR' },
    { name: 'Russia', code: '+7', flag: '🇷🇺', iso: 'RU' },
    { name: 'South Africa', code: '+27', flag: '🇿🇦', iso: 'ZA' },
    { name: 'Nigeria', code: '+234', flag: '🇳🇬', iso: 'NG' },
    { name: 'Egypt', code: '+20', flag: '🇪🇬', iso: 'EG' },
    { name: 'Turkey', code: '+90', flag: '🇹🇷', iso: 'TR' },
    { name: 'Israel', code: '+972', flag: '🇮🇱', iso: 'IL' },
    { name: 'UAE', code: '+971', flag: '🇦🇪', iso: 'AE' },
    { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦', iso: 'SA' },
    { name: 'Singapore', code: '+65', flag: '🇸🇬', iso: 'SG' },
    { name: 'Malaysia', code: '+60', flag: '🇲🇾', iso: 'MY' },
    { name: 'Thailand', code: '+66', flag: '🇹🇭', iso: 'TH' },
    { name: 'Philippines', code: '+63', flag: '🇵🇭', iso: 'PH' },
    { name: 'Indonesia', code: '+62', flag: '🇮🇩', iso: 'ID' },
    { name: 'Vietnam', code: '+84', flag: '🇻🇳', iso: 'VN' },
    { name: 'New Zealand', code: '+64', flag: '🇳🇿', iso: 'NZ' }
  ]
  const { login, signup, signInWithGoogle, signInWithApple, signInWithPhone } = useAuth()
  const router = useRouter()
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCountryDropdown(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError('Please enter your name')
          return
        }
        await signup(email, password, name)
      } else {
        await login(email, password)
      }
      router.push('/')
    } catch (error: any) {
      setError(error.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    setError('')
    try {
      await signInWithGoogle()
      router.push('/')
    } catch (error: any) {
      console.error('Google sign-in error:', error)
      if (error.code === 'auth/operation-not-allowed') {
        setError('Google sign-in is not properly configured. Please check Firebase Console settings.')
      } else if (error.code === 'auth/popup-closed-by-user') {
        setError('Sign-in was cancelled. Please try again.')
      } else {
        setError(error.message || 'Google sign-in failed')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleAppleSignIn = async () => {
    setIsLoading(true)
    setError('')
    try {
      await signInWithApple()
      router.push('/')
    } catch (error: any) {
      console.error('Apple sign-in error:', error)
      if (error.code === 'auth/operation-not-allowed') {
        setError('Apple sign-in is not properly configured. Please check Firebase Console settings.')
      } else if (error.code === 'auth/popup-closed-by-user') {
        setError('Sign-in was cancelled. Please try again.')
      } else {
        setError(error.message || 'Apple sign-in failed')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhoneSignIn = async () => {
    if (!confirmationResult) {
      // Send SMS - validate phone number format first
      setIsLoading(true)
      setError('')
      
      // Combine country code with phone number
      const cleanPhoneNumber = phoneNumber.replace(/^0+/, '') // Remove leading zeros
      const fullPhoneNumber = selectedCountry.code + cleanPhoneNumber
      
      // Country-specific validation
      const validatePhoneNumber = (phone: string, country: any) => {
        if (phone.length < 7) return false
        
        switch (country.iso) {
          case 'US':
          case 'CA':
            return phone.length === 10 // US/Canada: 10 digits
          case 'GB':
            return phone.length >= 10 && phone.length <= 11 // UK: 10-11 digits
          case 'DE':
          case 'FR':
          case 'IT':
          case 'ES':
            return phone.length >= 9 && phone.length <= 11 // Most EU: 9-11 digits
          case 'AU':
            return phone.length === 9 // Australia: 9 digits
          case 'IN':
            return phone.length === 10 // India: 10 digits
          case 'JP':
            return phone.length >= 10 && phone.length <= 11 // Japan: 10-11 digits
          case 'CN':
            return phone.length === 11 // China: 11 digits
          default:
            return phone.length >= 7 && phone.length <= 15 // General international format
        }
      }
      
      if (!validatePhoneNumber(cleanPhoneNumber, selectedCountry)) {
        setError(`Please enter a valid phone number for ${selectedCountry.name}`)
        setIsLoading(false)
        return
      }
      
      try {
        const recaptcha = new RecaptchaVerifier(auth!, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            console.log('reCAPTCHA solved')
          }
        })
        const result = await signInWithPhone(fullPhoneNumber, recaptcha)
        setConfirmationResult(result)
        setError('Verification code sent to your phone!')
      } catch (error: any) {
        console.error('Phone auth error:', error)
        if (error.code === 'auth/invalid-phone-number') {
          setError('Invalid phone number format. Please include country code (e.g., +1234567890)')
        } else if (error.code === 'auth/too-many-requests') {
          setError('Too many requests. Please try again later.')
        } else if (error.code === 'auth/billing-not-enabled') {
          setError('Phone authentication requires a paid Firebase plan. Please try Google or Apple sign-in instead.')
        } else {
          setError(error.message || 'Failed to send verification code')
        }
      } finally {
        setIsLoading(false)
      }
    } else {
      // Verify code
      setIsLoading(true)
      setError('')
      try {
        await confirmationResult.confirm(verificationCode)
        router.push('/')
      } catch (error: any) {
        console.error('Verification error:', error)
        if (error.code === 'auth/invalid-verification-code') {
          setError('Invalid verification code. Please check and try again.')
        } else {
          setError('Verification failed. Please try again.')
        }
      } finally {
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">PC</span>
          </div>
          <span className="text-2xl font-bold text-white">PubCam</span>
        </Link>
        
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          {isSignUp ? 'Create your account' : 'Sign in to your account'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-300">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="font-medium text-purple-400 hover:text-purple-300"
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-gray-900 py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-700">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900 border border-red-600 text-red-300 px-4 py-3 rounded">
                {error}
              </div>
            )}
            
            {isSignUp && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white">
                  Full Name
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required={isSignUp}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white">
                Password
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
              >
                {isLoading ? 'Please wait...' : (isSignUp ? 'Sign up' : 'Sign in')}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-300">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3">
              {/* Google Sign In */}
              <button
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-600 rounded-md shadow-sm bg-gray-800 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              {/* Apple Sign In */}
              <button
                onClick={handleAppleSignIn}
                disabled={isLoading}
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-600 rounded-md shadow-sm bg-gray-800 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                Continue with Apple
              </button>

              {/* Phone Sign In */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowPhoneAuth(!showPhoneAuth)}
                  type="button"
                  className="w-full inline-flex justify-center py-2 px-4 border border-gray-600 rounded-md shadow-sm bg-gray-800 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Continue with Phone
                </button>

                {showPhoneAuth && (
                  <div className="space-y-3">
                    {!confirmationResult ? (
                      <div>
                        <div className="space-y-3">
                          {/* Country Selector */}
                          <div className="relative" ref={dropdownRef}>
                            <label className="block text-sm font-medium text-white mb-2">
                              Select Country
                            </label>
                            <div className="relative">
                              <button
                                type="button"
                                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                className="w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 text-left flex items-center justify-between"
                              >
                                <span>
                                  {selectedCountry.flag} {selectedCountry.name} ({selectedCountry.code})
                                </span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                              
                              {showCountryDropdown && (
                                <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                  <div className="p-2">
                                    <input
                                      type="text"
                                      placeholder="Search countries..."
                                      value={countrySearch}
                                      onChange={(e) => setCountrySearch(e.target.value)}
                                      className="w-full px-2 py-1 text-sm bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
                                    />
                                  </div>
                                  <div className="max-h-48 overflow-y-auto">
                                    {countries
                                      .filter(country => 
                                        country.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
                                        country.code.includes(countrySearch)
                                      )
                                      .map((country) => (
                                        <button
                                          key={country.iso}
                                          type="button"
                                          onClick={() => {
                                            setSelectedCountry(country)
                                            setShowCountryDropdown(false)
                                            setCountrySearch('')
                                          }}
                                          className="w-full px-3 py-2 text-left text-white hover:bg-gray-700 focus:bg-gray-700 focus:outline-none"
                                        >
                                          {country.flag} {country.name} ({country.code})
                                        </button>
                                      ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Phone Number Input */}
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Phone Number
                            </label>
                            <div className="flex">
                              <div className="flex items-center px-3 py-2 border border-gray-600 border-r-0 rounded-l-md bg-gray-700 text-white">
                                <span className="mr-1">{selectedCountry.flag}</span>
                                <span className="text-sm">{selectedCountry.code}</span>
                              </div>
                              <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => {
                                  // Only allow numbers and remove any non-digit characters except leading zeros
                                  let value = e.target.value.replace(/[^\d]/g, '')
                                  setPhoneNumber(value)
                                }}
                                placeholder="123456789"
                                className="flex-1 px-3 py-2 border border-gray-600 rounded-r-md shadow-sm placeholder-gray-400 bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                              />
                            </div>
                            <p className="mt-1 text-xs text-gray-400">
                              Enter your phone number without the country code
                            </p>
                            <div className="mt-2 p-2 bg-yellow-900/20 border border-yellow-600/30 rounded-md">
                              <p className="text-xs text-yellow-300">
                                ⚠️ Phone authentication requires a paid Firebase plan. Try Google or Apple sign-in for free authentication.
                              </p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={handlePhoneSignIn}
                          disabled={isLoading || !phoneNumber}
                          className="mt-2 w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
                        >
                          Send Verification Code
                        </button>
                      </div>
                    ) : (
                      <div>
                        <input
                          type="text"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value)}
                          placeholder="Enter verification code"
                          className="w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-400 bg-gray-800 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                        <button
                          onClick={handlePhoneSignIn}
                          disabled={isLoading || !verificationCode}
                          className="mt-2 w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
                        >
                          Verify Code
                        </button>
                      </div>
                    )}
                    <div id="recaptcha-container"></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
