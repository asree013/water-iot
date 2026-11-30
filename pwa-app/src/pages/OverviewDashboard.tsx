import React from 'react'
import { ExecutiveOverview } from '@/components/dashboard/ExecutiveOverview'
import { MQTTPipelineSection } from '@/components/dashboard/MQTTPipelineSection'
import { LiveMessageLog } from '@/components/dashboard/LiveMessageLog'
import { RealtimeStatusWidget } from '@/components/dashboard/RealtimeStatusWidget'
import { useRealtimeStream } from '@/hooks/useRealtimeStream'

export const OverviewDashboard: React.FC = () => {
  const {
    isPaused,
    togglePause,
    clearLogs,
    logs,
    metrics,
    publishSparkline,
    receiveSparkline,
    dlqSparkline,
    topicsSparkline
  } = useRealtimeStream()

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto">
      {/* 1. Executive Overview Top Section */}
      <ExecutiveOverview metrics={metrics} />

      {/* 2. Real-Time MQTT Broker Pipeline Section */}
      <MQTTPipelineSection
        metrics={metrics}
        publishSparkline={publishSparkline}
        receiveSparkline={receiveSparkline}
        dlqSparkline={dlqSparkline}
        topicsSparkline={topicsSparkline}
      />

      {/* 3. Split 2-Column Area: Live Message Log & Real-time Status Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8">
          <LiveMessageLog
            logs={logs}
            isPaused={isPaused}
            onTogglePause={togglePause}
            onClear={clearLogs}
          />
        </div>

        <div className="lg:col-span-4">
          <RealtimeStatusWidget metrics={metrics} />
        </div>
      </div>
    </div>
  )
}
