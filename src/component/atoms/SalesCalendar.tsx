  import React, { useState, useEffect } from 'react';
  import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
  import moment from 'moment';
  import 'react-big-calendar/lib/css/react-big-calendar.css';
     import { 
     Box, 
     Typography, 
     Paper, 
    //  Chip, 
     useTheme, 
    //  Button
   } from '@mui/material';
  import { useNavigate } from 'react-router-dom';
  import { getCustomerListForSalesCalender } from '../../redux/apis/sales/salesCalenderApis';
  import LoadingSpinner from './loader/LoadingSpinner';

  const localizer = momentLocalizer(moment);

  interface CustomerData {
    C_Number: number;
    C_Name: string;
    C_CoName: string;
    C_OrderDay: number;
    OrderDayName: string;
  }

  interface CalendarEvent {
    id: number;
    title: string;
    start: Date;
    end: Date;
    customer: CustomerData;
  }

  

  const SalesCalendar: React.FC = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // const [currentMonth, setCurrentMonth] = useState(new Date());

    // Check if a date is in the current month
    const isCurrentMonth = (date: Date): boolean => {
      const currentDate = new Date();
      return date.getMonth() === currentDate.getMonth() && 
             date.getFullYear() === currentDate.getFullYear();
    };

    // Generate events for the current month based on customer order days
    const generateEventsForMonth = (customers: CustomerData[], currentDate: Date): CalendarEvent[] => {
      const events: CalendarEvent[] = [];
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

      customers.forEach((customer) => {
        // For each day in the month, check if it matches the customer's order day
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(currentYear, currentMonth, day);
          const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
          
          // Convert customer's order day (1-7) to match JavaScript's day format (0-6)
          const customerOrderDay = customer.C_OrderDay === 7 ? 0 : customer.C_OrderDay;
          
          if (dayOfWeek === customerOrderDay) {
            const startTime = new Date(currentYear, currentMonth, day, 9, 0); // 9 AM
            const endTime = new Date(currentYear, currentMonth, day, 17, 0); // 5 PM
            
            events.push({
              id: customer.C_Number,
              title: `${customer.C_Name} - ${customer.C_CoName}`,
              start: startTime,
              end: endTime,
              customer: customer
            });
          }
        }
      });

      return events;
    };

    // Get customers for a specific date
    const getCustomersForDate = (date: Date): CustomerData[] => {
      
      return events
        .filter(event => {
          const eventDate = new Date(event.start);
          return eventDate.toDateString() === date.toDateString();
        })
        .map(event => event.customer);
    };

    

      // Handle date click
  const handleDateClick = (date: Date) => {
    // Only allow clicks on current month dates
    if (!isCurrentMonth(date)) {
      console.log('Date not in current month, click ignored');
      return;
    }

    const formattedDate = moment(date).format('YYYY-MM-DD');
    
    // Navigate to SalesStatusView page with the selected date
    navigate('/sales/calender/view', { 
      state: { 
        selectedDate: formattedDate,
        customers: getCustomersForDate(date)
      } 
    });
  };

    useEffect(() => {
      const fetchCalendarData = async () => {
        try {
          setLoading(true);
          setError(null);
          
          const response:any = await getCustomerListForSalesCalender({});
          
          if (response.success && response.data) {
            const currentDate = new Date();
            const generatedEvents = generateEventsForMonth(response.data, currentDate);
            setEvents(generatedEvents);
          } else {
            setError('Failed to fetch calendar data');
          }
        } catch (err) {
          console.error('Error fetching calendar data:', err);
          setError('Error loading calendar data');
        } finally {
          setLoading(false);
        }
      };

      fetchCalendarData();
    }, []);

    const eventStyleGetter = (event: CalendarEvent) => {
      console.log(event);
      return {
        style: {
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          borderRadius: '4px',
          border: 'none',
          padding: '2px 4px',
          fontSize: '12px',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: theme.palette.primary.dark,
          }
        }
      };
    };

    const EventComponent = ({ event }: { event: CalendarEvent }) => (
      <Box>
        <Typography variant="caption" sx={{ 
          fontWeight: 'bold', 
          display: 'block',
          color: 'white',
          fontSize: '11px',
          lineHeight: '1.2'
        }}>
          {event.customer.C_CoName}-{event.customer.C_Name}
        </Typography>
      </Box>
    );

                                                       // Custom day cell component to handle date clicks
     const DayCellComponent = ({ children, value }: any) => {
       const isCurrentMonthDate = isCurrentMonth(value);
       
       const handleDayClick = (e: React.MouseEvent) => {
         e.preventDefault();
         e.stopPropagation();
         
         // Only allow clicks on current month dates
         if (isCurrentMonthDate) {
           handleDateClick(value);
         }
       };
       
       return (
         <Box 
           sx={{ 
             height: '100%', 
             width: '100%',
             position: 'relative',
             cursor: isCurrentMonthDate ? 'pointer' : 'not-allowed',
             opacity: isCurrentMonthDate ? 1 : 0.5,
             '&:hover': {
               backgroundColor: isCurrentMonthDate ? theme.palette.action.hover : 'transparent',
             }
           }}
           onClick={handleDayClick}
         >
           <Box sx={{ 
             position: 'absolute', 
             top: 0, 
             left: 0, 
             right: 0, 
             bottom: 0, 
             zIndex: 0,
             cursor: isCurrentMonthDate ? 'pointer' : 'not-allowed'
           }} />
           <Box sx={{ position: 'relative', zIndex: 1 }}>
             {children}
           </Box>
         </Box>
       );
     };

    if (loading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <LoadingSpinner message="Loading calendar data..." />
        </Box>
      );
    }

    if (error) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Typography color="error">{error}</Typography>
        </Box>
      );
    }

    return (
      <>
                 <Paper 
           elevation={2} 
           sx={{ 
             p: 2, 
             height: '600px',
             backgroundColor: theme.palette.background.paper,
             color: theme.palette.text.primary,
             border: `1px solid ${theme.palette.divider}`
           }}
                       onClick={(e) => {
              // Handle clicks on empty calendar areas
              const target = e.target as HTMLElement;
              
              // Check if clicked on any calendar-related element
              if (target.classList.contains('rbc-day-slot') || 
                  target.classList.contains('rbc-date-cell') ||
                  target.closest('.rbc-day-slot') ||
                  target.closest('.rbc-date-cell')) {
                
                // Find the closest date element
                let dateElement = target.closest('[data-date]');
                if (!dateElement) {
                  // Try to find date from parent elements
                  const daySlot = target.closest('.rbc-day-slot');
                  if (daySlot) {
                    const dateCell = daySlot.querySelector('[data-date]');
                    if (dateCell) {
                      dateElement = dateCell;
                    }
                  }
                }
                
                if (dateElement) {
                  const dateAttr = dateElement.getAttribute('data-date');
                  if (dateAttr) {
                    const date = new Date(dateAttr);
                    // Only allow clicks on current month dates
                    if (isCurrentMonth(date)) {
                      handleDateClick(date);
                    }
                  }
                }
              }
            }}
         >
          <Typography 
            variant="h6" 
            gutterBottom
            sx={{ 
              color: theme.palette.text.primary,
              fontWeight: 600,
              mb: 2
            }}
          >
            Sales Calendar - {moment().format('MMMM YYYY')} (Current Month Only)
          </Typography>
                                   <Calendar
           localizer={localizer}
           events={events}
           startAccessor="start"
           endAccessor="end"
           style={{ 
             height: '500px',
             color: theme.palette.text.primary,
           }}
                       views={['month']}
            defaultView={Views.MONTH}
            components={{
              event: EventComponent,
              dateCellWrapper: DayCellComponent
            }}
            eventPropGetter={eventStyleGetter}
            tooltipAccessor={(event:any) => `${event.customer.C_Name} - ${event.customer.OrderDayName}`}
            selectable={true}
            onSelectSlot={(slotInfo) => {
              if (slotInfo.action === 'select' && isCurrentMonth(slotInfo.start)) {
                handleDateClick(slotInfo.start);
              }
            }}
            onSelectEvent={(event) => {
              if (isCurrentMonth(event.start)) {
                handleDateClick(event.start);
              }
            }}
            onDoubleClickEvent={(event) => {
              if (isCurrentMonth(event.start)) {
                handleDateClick(event.start);
              }
            }}
            onNavigate={(newDate) => {
              // This will be called when navigating between months
              console.log('Navigated to:', newDate);
            }}
           popup={true}
           className="sales-calendar"
           dayPropGetter={() => ({
             style: {
               backgroundColor: theme.palette.background.paper,
             }
           })}
           slotPropGetter={() => ({
             style: {
               backgroundColor: theme.palette.background.paper,
             }
           })}
         />
        </Paper>

        

              <style>{`
          .sales-calendar .rbc-calendar {
            background-color: ${theme.palette.background.paper} !important;
            color: ${theme.palette.text.primary} !important;
          }
          .sales-calendar .rbc-header {
            background-color: ${theme.palette.primary.main} !important;
            color: white !important;
            padding: 8px !important;
            font-weight: 600 !important;
          }
          .sales-calendar .rbc-month-view {
            background-color: ${theme.palette.background.paper} !important;
          }
          .sales-calendar .rbc-month-row {
            border-right: 1px solid ${theme.palette.divider} !important;
          }
          .sales-calendar .rbc-date-cell {
            border-right: 1px solid ${theme.palette.divider} !important;
          }
          .sales-calendar .rbc-date-cell {
            color: ${theme.palette.text.primary} !important;
          }
          .sales-calendar .rbc-off-range-bg {
            background-color: ${theme.palette.action.disabledBackground} !important;
          }
          .sales-calendar .rbc-today {
            background-color: #F6FBFF !important;
            border: 1px solid ${theme.palette.primary.main} !important;
            border-radius: 4px !important;
            box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.1);
          }
          .sales-calendar .rbc-today .rbc-date-cell {
            font-weight: bold !important;
            color: ${theme.palette.primary.main} !important;
          }
          .sales-calendar .rbc-event {
            background-color: ${theme.palette.primary.main} !important;
            color: ${theme.palette.primary.contrastText} !important;
          }
          .sales-calendar .rbc-event:hover {
            background-color: ${theme.palette.primary.dark} !important;
          }
          .sales-calendar .rbc-selected {
            background-color: ${theme.palette.primary.main} !important;
            color: white !important;
          }
          .sales-calendar .rbc-selected * {
            color: white !important;
          }
          .sales-calendar .rbc-day-slot .rbc-event:nth-child(n+3) {
            display: none !important;
          }
                     .sales-calendar .rbc-day-slot .rbc-event:nth-child(2) {
             margin-bottom: 20px !important;
           }
           .sales-calendar .rbc-date-cell {
             cursor: pointer !important;
             pointer-events: auto !important;
           }
           .sales-calendar .rbc-date-cell:hover {
             background-color: ${theme.palette.action.hover} !important;
           }
           .sales-calendar .rbc-day-slot {
             cursor: pointer !important;
             pointer-events: auto !important;
           }
                       .sales-calendar .rbc-day-slot:hover {
              background-color: ${theme.palette.action.hover} !important;
            }
            .sales-calendar .rbc-day-slot {
              cursor: pointer !important;
              pointer-events: auto !important;
              position: relative !important;
            }
            .sales-calendar .rbc-day-slot * {
              pointer-events: auto !important;
            }
            .sales-calendar .rbc-month-row {
              cursor: pointer !important;
            }
            .sales-calendar .rbc-month-row * {
              pointer-events: auto !important;
            }
            .sales-calendar .rbc-off-range {
              opacity: 0.5 !important;
              cursor: not-allowed !important;
            }
            .sales-calendar .rbc-off-range * {
              cursor: not-allowed !important;
            }
            .sales-calendar .rbc-off-range:hover {
              background-color: transparent !important;
            }
        `}</style>
      </>
    );
  };

  export default SalesCalendar; 