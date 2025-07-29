"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface CalendarProps {
  className?: string
}

export function WorkCycleCalendar({ className }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [activeCycle, setActiveCycle] = useState<'cycle1' | 'cycle2'>('cycle1')
  
  // Ensure calendar shows current month on load
  useEffect(() => {
    setCurrentDate(new Date())
  }, [])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showPopup, setShowPopup] = useState(false)
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 })
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [autoDismissTimeout, setAutoDismissTimeout] = useState<NodeJS.Timeout | null>(null)
  const [isMobilePersistent, setIsMobilePersistent] = useState(false)
  
  // Create a stable "today" reference to avoid timezone issues
  const todayReference = new Date()
  const today = new Date(todayReference.getFullYear(), todayReference.getMonth(), todayReference.getDate())
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
  
  // Cycle 1: 2 days takedown -> 2 days off -> 5 days trim -> 1 day off -> 2 days takedown -> repeat
  // Cycle starts July 5th 2025 (Saturday) with takedown
  const cycle1StartDate = new Date(2025, 6, 5) // July 5th 2025
  const cycle1Pattern = [
    { type: 'takedown', days: 2 },
    { type: 'off', days: 2 },
    { type: 'trim', days: 5 },
    { type: 'off', days: 1 },
    { type: 'takedown', days: 2 },
    { type: 'off', days: 2 },
    { type: 'trim', days: 5 },
    { type: 'off', days: 1 }
  ]
  const cycle1TotalDays = cycle1Pattern.reduce((sum, phase) => sum + phase.days, 0) // 20 days total

  // Cycle 2: takedown July 18th (2 days) -> trim Aug 1st (7 days) -> takedown Aug 22nd -> repeat
  // Pattern: 2 days takedown -> 14 days off -> 7 days trim -> 15 days off -> repeat
  const cycle2StartDate = new Date(2025, 6, 19) // July 18th 2025
  const cycle2Pattern = [
    { type: 'takedown', days: 2 },
    { type: 'off', days: 11 },
    { type: 'trim', days: 7 },
    { type: 'off', days: 15 }
  ]
  const cycle2TotalDays = cycle2Pattern.reduce((sum, phase) => sum + phase.days, 0) // 38 days total

  // Get active cycle data
  const cycleStartDate = activeCycle === 'cycle1' ? cycle1StartDate : cycle2StartDate
  const cyclePattern = activeCycle === 'cycle1' ? cycle1Pattern : cycle2Pattern
  const totalCycleDays = activeCycle === 'cycle1' ? cycle1TotalDays : cycle2TotalDays
  
  // Payday calculation: Every other Friday starting July 11th, 2025
  const paydayStartDate = new Date(2025, 6, 11) // July 11th, 2025 (Friday)
  const paydayIntervalDays = 14 // Every 2 weeks
  
  const isPayday = (date: Date) => {
    const diffTime = date.getTime() - paydayStartDate.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays % paydayIntervalDays === 0
  }

  const isToday = (date: Date) => {
    const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    return compareDate.getTime() === today.getTime()
  }
  
  const getWorkType = (date: Date) => {
    const diffTime = date.getTime() - cycleStartDate.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) {
      // For dates before cycle start, calculate backwards
      const daysSinceStart = Math.abs(diffDays)
      const cyclePosition = totalCycleDays - (daysSinceStart % totalCycleDays)
      return getCycleType(cyclePosition === totalCycleDays ? 0 : cyclePosition)
    }
    
    const cyclePosition = diffDays % totalCycleDays
    return getCycleType(cyclePosition)
  }
  
  const getCycleType = (dayInCycle: number) => {
    let currentDay = 0
    for (const phase of cyclePattern) {
      if (dayInCycle < currentDay + phase.days) {
        return phase.type
      }
      currentDay += phase.days
    }
    return 'off'
  }
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    const days = []
    
    // Add days from previous month
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevMonthDate = new Date(year, month, 0 - i) // This goes backwards from the last day of prev month
      days.push({
        day: prevMonthDate.getDate(),
        isCurrentMonth: false,
        isPrevMonth: true,
        date: prevMonthDate
      })
    }
    // Reverse the previous month days to show them in correct order
    const prevMonthDays = days.splice(0, startingDayOfWeek)
    days.unshift(...prevMonthDays.reverse())
    
    // Add days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        day: day,
        isCurrentMonth: true,
        isPrevMonth: false,
        date: new Date(year, month, day)
      })
    }
    
    // Add days from next month to fill remaining cells
    const remainingCells = 42 - days.length
    for (let day = 1; day <= remainingCells; day++) {
      days.push({
        day: day,
        isCurrentMonth: false,
        isPrevMonth: false,
        date: new Date(year, month + 1, day)
      })
    }
    
    return { days, rowsNeeded: 6 }
  }
  
  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const handleDateHover = (date: Date, workType: string, event: React.MouseEvent) => {
    const isPaydayDate = isPayday(date)
    const isTodayDate = isToday(date)
    if (workType === 'off' && !isPaydayDate && !isTodayDate) return // Don't show tooltip for off days unless it's payday or today
    
    // Don't show hover tooltips on mobile when persistent mode is active
    if (isMobilePersistent && window.innerWidth < 640) return
    
    // Clear any existing timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout)
    }
    
    const rect = (event.target as HTMLElement).getBoundingClientRect()
    const isMobile = window.innerWidth < 640
    
    setPopupPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 10 // Always position above for consistency
    })
    
    // Add delay before showing tooltip (shorter on mobile)
    const delay = isMobile ? 100 : 300
    const timeout = setTimeout(() => {
      setSelectedDate(date)
      setShowPopup(true)
    }, delay)
    
    setHoverTimeout(timeout)
  }

  const handleDateClick = (date: Date, workType: string, event: React.MouseEvent) => {
    const isPaydayDate = isPayday(date)
    const isTodayDate = isToday(date)
    if (workType === 'off' && !isPaydayDate && !isTodayDate) return // Don't show tooltip for off days unless it's payday or today
    
    const isMobile = window.innerWidth < 640
    if (!isMobile) return // Only handle clicks on mobile
    
    event.preventDefault()
    event.stopPropagation()
    
    // Clear any existing timeouts
    if (hoverTimeout) {
      clearTimeout(hoverTimeout)
      setHoverTimeout(null)
    }
    if (autoDismissTimeout) {
      clearTimeout(autoDismissTimeout)
      setAutoDismissTimeout(null)
    }
    
    const rect = (event.target as HTMLElement).getBoundingClientRect()
    setPopupPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 15 // Position above the date for better visibility
    })
    
    setSelectedDate(date)
    setShowPopup(true)
    setIsMobilePersistent(true)
    
    // Auto-dismiss after 3 seconds
    const dismissTimeout = setTimeout(() => {
      setShowPopup(false)
      setSelectedDate(null)
      setIsMobilePersistent(false)
    }, 1500)
    
    setAutoDismissTimeout(dismissTimeout)
  }

  const handleDateLeave = () => {
    // Don't hide on mobile when in persistent mode
    if (isMobilePersistent && window.innerWidth < 640) return
    
    // Clear timeout if leaving before tooltip shows
    if (hoverTimeout) {
      clearTimeout(hoverTimeout)
      setHoverTimeout(null)
    }
    
    setShowPopup(false)
    setSelectedDate(null)
  }

  // Hide tooltip on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (showPopup) {
        // Clear all timeouts
        if (hoverTimeout) {
          clearTimeout(hoverTimeout)
          setHoverTimeout(null)
        }
        if (autoDismissTimeout) {
          clearTimeout(autoDismissTimeout)
          setAutoDismissTimeout(null)
        }
        
        setShowPopup(false)
        setSelectedDate(null)
        setIsMobilePersistent(false)
      }
    }

    // Add scroll listeners for window and any scrollable parents
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('touchmove', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('scroll', handleScroll)
      document.removeEventListener('touchmove', handleScroll)
    }
  }, [showPopup, hoverTimeout, autoDismissTimeout])

  const getPopupContent = () => {
    if (!selectedDate) return null
    
    const workType = getWorkType(selectedDate)
    const isPaydayDate = isPayday(selectedDate)
    const isTodayDate = isToday(selectedDate)
    
    let content = ''
    if (workType === 'takedown') {
      content = 'Takedown'
    } else if (workType === 'trim') {
      content = 'Trim'
    }
    
    if (isPaydayDate) {
      content += content ? ' and Payday' : 'Payday'
    }
    
    if (isTodayDate) {
      content += content ? ' (Today)' : 'Today'
    }
    
    return content
  }
  
  const { days } = getDaysInMonth(currentDate)
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()
  
  return (
    <div className={`bg-card text-card-foreground p-6 rounded-xl border border-border shadow-lg ${className}`}>
      {/* Cycle Name Header */}
      <div className="text-center mb-4">
        <h1 
          className={`text-2xl font-bold text-foreground cursor-pointer hover:text-primary transition-all duration-300 hover:scale-105 active:scale-95 ${
            isTransitioning ? 'animate-pulse' : ''
          }`}
          onClick={() => {
            setIsTransitioning(true)
            setTimeout(() => {
              setActiveCycle(prev => prev === 'cycle1' ? 'cycle2' : 'cycle1')
              setIsTransitioning(false)
            }, 150)
          }}
        >
          {activeCycle === 'cycle1' ? 'S' : 'H'}
        </h1>

      </div>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigateMonth("prev")}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h2 className="text-xl font-semibold text-foreground">
          {monthNames[currentMonth]} {currentYear}
        </h2>
        
        <button
          onClick={() => navigateMonth("next")}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      
      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-muted-foreground text-sm font-medium py-2">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar grid */}
      <div 
        className={`grid grid-cols-7 gap-1 min-h-[18rem] transition-all duration-300 ${
          isTransitioning ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
        }`}
        style={{ 
          gridTemplateRows: `repeat(6, minmax(0, 1fr))` // Always 6 rows for consistent height
        }}
      >
        {days.map((dayObj, index) => {
          const workType = getWorkType(dayObj.date)
          const isPaydayDate = isPayday(dayObj.date)
          const isTodayDate = isToday(dayObj.date)
          
          const getWorkTypeStyle = (type: string, isCurrentMonth: boolean) => {
            const opacity = isCurrentMonth ? '' : 'opacity-40'
            const baseStyle = `${opacity} transition-all duration-200`
            
            switch (type) {
              case 'takedown':
                return `${baseStyle} ${isCurrentMonth ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : 'bg-destructive/30 text-destructive-foreground/60 hover:bg-destructive/40'}`
              case 'trim':
                return `${baseStyle} ${isCurrentMonth ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-primary/30 text-primary-foreground/60 hover:bg-primary/40'}`
              case 'off':
              default:
                return `${baseStyle} ${isCurrentMonth ? 'text-foreground hover:bg-accent' : 'text-muted-foreground hover:bg-accent/50'}`
            }
          }
          
          return (
            <div
              key={index}
              className={`
                aspect-square flex items-center justify-center text-sm font-medium rounded-lg transition-colors relative
                ${getWorkTypeStyle(workType, dayObj.isCurrentMonth)}
                ${isPaydayDate ? 'border-2 border-green-700' : ''}
                ${isTodayDate ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
                ${(workType !== 'off' || isPaydayDate || isTodayDate) ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
              `}
              onMouseEnter={(e) => handleDateHover(dayObj.date, workType, e)}
              onMouseLeave={handleDateLeave}
              onClick={(e) => handleDateClick(dayObj.date, workType, e)}
            >
              {dayObj.day}
              {isPaydayDate && (
                <div className={`
                  absolute top-1 right-1 w-3 h-3 flex items-center justify-center
                  ${dayObj.isCurrentMonth ? 'text-black' : 'text-green-500/60'}
                `}>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Tooltip Bubble */}
      {showPopup && selectedDate && (
        <>
          {/* Tooltip bubble */}
          <div 
            className="fixed z-50 bg-card text-card-foreground px-3 py-2 rounded-lg border border-border shadow-lg transform -translate-x-1/2 -translate-y-full"
            style={{
              left: `${popupPosition.x}px`,
              top: `${popupPosition.y}px`,
            }}
          >
            {/* Arrow pointing down */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-border"></div>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-px w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-card"></div>
            
            <div className="text-center whitespace-nowrap">
              <p className="text-sm font-medium">
                {getPopupContent()}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}