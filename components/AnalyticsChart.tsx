import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

interface AnalyticsChartProps {
  data: Array<{
    date: string
    tickets?: number
    tickets_sold?: number
    revenue: number
  }>
  title?: string
}

export function AnalyticsChart({ data, title = "Tickets Sold Over Time" }: AnalyticsChartProps) {
  const formatDate = (date: string) => {
    return format(new Date(date), 'MMM dd')
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length > 0) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{formatDate(label)}</p>
          {payload[0] && (
            <p className="text-blue-600">Tickets: {payload[0].value}</p>
          )}
          {payload[1] && (
            <p className="text-green-600">Revenue: {payload[1].value} APT</p>
          )}
        </div>
      )
    }
    return null
  }

  // Transform data to ensure consistent structure
  const transformedData = data.map(item => ({
    date: item.date,
    tickets_sold: item.tickets || item.tickets_sold || 0,
    revenue: item.revenue || 0
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={transformedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
              fontSize={12}
            />
            <YAxis fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="tickets_sold" 
              stroke="#3b82f6" 
              strokeWidth={2}
              name="Tickets Sold"
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#10b981" 
              strokeWidth={2}
              name="Revenue (APT)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
