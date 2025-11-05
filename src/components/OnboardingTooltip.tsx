'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useOnboarding, OnboardingStep } from '@/contexts/OnboardingContext'

interface TooltipPosition {
  top: number
  left: number
  arrow: {
    position: 'top' | 'bottom' | 'left' | 'right'
    top?: number
    left?: number
  }
}

interface OnboardingTooltipProps {
  step: OnboardingStep
}

export function OnboardingTooltip({ step }: OnboardingTooltipProps) {
  const {
    nextStep,
    prevStep,
    skipOnboarding,
    currentStep,
    totalSteps,
    currentPage
  } = useOnboarding()

  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const tooltipRef = useRef<HTMLDivElement>(null)

  // Calculate tooltip position based on target element
  useEffect(() => {
    const calculatePosition = () => {
      const targetElement = document.querySelector(step.element)
      
      if (!targetElement || !tooltipRef.current) {
        console.log(`Target element not found: ${step.element}`)
        return
      }

      const targetRect = targetElement.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()
      const windowWidth = window.innerWidth
      const windowHeight = window.innerHeight
      const margin = 16

      let top = 0
      let left = 0
      let arrowPosition: 'top' | 'bottom' | 'left' | 'right' = 'top'
      let arrowTop: number | undefined
      let arrowLeft: number | undefined

      switch (step.placement) {
        case 'top':
          top = targetRect.top - tooltipRect.height - margin
          left = targetRect.left + (targetRect.width - tooltipRect.width) / 2
          arrowPosition = 'bottom'
          arrowLeft = tooltipRect.width / 2 - 10
          break

        case 'bottom':
          top = targetRect.bottom + margin
          left = targetRect.left + (targetRect.width - tooltipRect.width) / 2
          arrowPosition = 'top'
          arrowLeft = tooltipRect.width / 2 - 10
          break

        case 'left':
          top = targetRect.top + (targetRect.height - tooltipRect.height) / 2
          left = targetRect.left - tooltipRect.width - margin
          arrowPosition = 'right'
          arrowTop = tooltipRect.height / 2 - 10
          break

        case 'right':
          top = targetRect.top + (targetRect.height - tooltipRect.height) / 2
          left = targetRect.right + margin
          arrowPosition = 'left'
          arrowTop = tooltipRect.height / 2 - 10
          break
      }

      // Keep tooltip within viewport bounds
      if (left < margin) {
        left = margin
      } else if (left + tooltipRect.width > windowWidth - margin) {
        left = windowWidth - tooltipRect.width - margin
      }

      if (top < margin) {
        top = margin
      } else if (top + tooltipRect.height > windowHeight - margin) {
        top = windowHeight - tooltipRect.height - margin
      }

      setPosition({
        top,
        left,
        arrow: {
          position: arrowPosition,
          top: arrowTop,
          left: arrowLeft
        }
      })

      setIsVisible(true)
    }

    // Wait for element to be available
    const checkElement = () => {
      const targetElement = document.querySelector(step.element)
      if (targetElement) {
        calculatePosition()
      } else {
        // Retry after a short delay
        setTimeout(checkElement, 100)
      }
    }

    // Initial calculation
    setTimeout(checkElement, 100)

    // Recalculate on window resize
    const handleResize = () => {
      calculatePosition()
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [step])

  // Add highlight effect to target element
  useEffect(() => {
    const targetElement = document.querySelector(step.element)
    
    if (targetElement) {
      // Add highlight class
      targetElement.classList.add('onboarding-highlight')
      
      // Add pulsing effect for clickable elements
      if (step.action === 'click') {
        targetElement.classList.add('onboarding-pulse')
      }

      return () => {
        targetElement.classList.remove('onboarding-highlight', 'onboarding-pulse')
      }
    }
  }, [step])

  if (!position || !isVisible) {
    return null
  }

  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === totalSteps - 1

  return (
    <>
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-black/60 z-40" />
      
      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="fixed z-50 bg-white rounded-xl shadow-2xl p-6 max-w-sm w-80 transition-all duration-300"
        style={{
          top: position.top,
          left: position.left,
        }}
      >
        {/* Arrow */}
        <div
          className={`absolute w-0 h-0 ${
            position.arrow.position === 'top'
              ? 'border-l-[10px] border-r-[10px] border-b-[10px] border-l-transparent border-r-transparent border-b-white -top-[10px]'
              : position.arrow.position === 'bottom'
              ? 'border-l-[10px] border-r-[10px] border-t-[10px] border-l-transparent border-r-transparent border-t-white -bottom-[10px]'
              : position.arrow.position === 'left'
              ? 'border-t-[10px] border-b-[10px] border-r-[10px] border-t-transparent border-b-transparent border-r-white -left-[10px]'
              : 'border-t-[10px] border-b-[10px] border-l-[10px] border-t-transparent border-b-transparent border-l-white -right-[10px]'
          }`}
          style={{
            top: position.arrow.top,
            left: position.arrow.left,
          }}
        />

        {/* Progress indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex space-x-1">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index <= currentStep ? 'bg-blue-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-500">
            {currentStep + 1} of {totalSteps}
          </span>
        </div>

        {/* Content */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {step.title}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            {step.content}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {!isFirstStep && (
              <button
                onClick={prevStep}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={skipOnboarding}
              className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors"
            >
              Skip Tour
            </button>
          </div>

          <button
            onClick={nextStep}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isLastStep ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>

      {/* Custom styles for highlighting */}
      <style jsx global>{`
        .onboarding-highlight {
          position: relative;
          z-index: 45;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 0 8px rgba(59, 130, 246, 0.2);
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .onboarding-pulse {
          animation: onboarding-pulse 2s infinite;
        }

        @keyframes onboarding-pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        /* Ensure highlighted elements are above the backdrop */
        .onboarding-highlight::before {
          content: '';
          position: absolute;
          inset: -8px;
          background: transparent;
          z-index: 44;
          border-radius: 12px;
        }
      `}</style>
    </>
  )
}

// Main onboarding wrapper component
export function OnboardingWrapper() {
  const { isOnboardingActive, currentStepData } = useOnboarding()

  if (!isOnboardingActive || !currentStepData) {
    return null
  }

  return <OnboardingTooltip step={currentStepData} />
}
