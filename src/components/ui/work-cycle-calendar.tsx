"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, DollarSign } from "lucide-react"

interface CalendarProps {
  className?: string
}

export function WorkCycleCalendar({ className }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 6)) // July 2025
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
  
  // Work cycle: 2 days takedown -> 2 days off -> 5 days trim -> 1 day off -> 2 days takedown -> repeat
  // Cycle starts July 5th 2025 (Saturday) with takedown
  const cycleStartDate = new Date(2025, 6, 5) // July 5th 2025
  const cyclePattern = [
    { type: 'takedown', days: 2 },
    { type: 'off', days: 2 },
    { type: 'trim', days: 5 },
    { type: 'off', days: 1 },
    { type: 'takedown', days: 2 },
    { type: 'off', days: 2 },
    { type: 'trim', days: 5 },
    { type: 'off', days: 1 }
  ]
  const totalCycleDays = cyclePattern.reduce((sum, phase) => sum + phase.days, 0) // 20 days total
  
  // Payday calculation: Every other Friday starting July 11th, 2025
  const paydayStartDate = new Date(2025, 6, 11) // July 11th, 2025 (Friday)
  const paydayIntervalDays = 14 // Every 2 weeks
  
  const isPayday = (date: Date) => {
    const diffTime = date.getTime() - paydayStartDate.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays % paydayIntervalDays === 0
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.getFullYear() === today.getFullYear() &&
           date.getMonth() === today.getMonth() &&
           date.getDate() === today.getDate()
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
  
  const { days } = getDaysInMonth(currentDate)
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()
  
  return (
    <div className={`bg-card text-card-foreground p-6 rounded-xl border border-border shadow-lg ${className}`}>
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
        className="grid grid-cols-7 gap-1 min-h-[18rem]"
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
                aspect-square flex items-center justify-center text-sm font-medium rounded-lg transition-colors cursor-pointer relative
                ${getWorkTypeStyle(workType, dayObj.isCurrentMonth)}
                ${isPaydayDate ? 'border-2 border-green-700' : ''}
                ${isTodayDate ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
              `}
            >
              {dayObj.day}
              {isPaydayDate && (
                <div className={`
                  absolute top-1 right-1 w-3 h-3 flex items-center justify-center
                  ${dayObj.isCurrentMonth ? 'text-black' : 'text-green-500/60'}
                `}>
                  <DollarSign className=" w-3 h-3" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}