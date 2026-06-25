'use client'
import { useJobStore } from '@/store/jobStore'
import React, { useEffect, useRef } from 'react'


const urlStatusColors: Record<string, string> = {
    pending: 'text-yellow-400',
    in_progress: 'text-blue-400',
    success: 'text-green-400',
    error: 'text-red-400',
    cancelled: 'text-slate-400',
}

const urlStatusLabels: Record<string, string> = {
    pending: 'Ожидает',
    in_progress: 'Проверяется',
    success: 'Успешно',
    error: 'Ошибка',
    cancelled: 'Отменено',
}

const FINAL_STATUSES = ['completed', 'cancelled', 'failed']

export default function JobDetails() {
    const { activeJobId, activeJobDetails, fetchJobDetails, cancelActiveJob } = useJobStore()
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        // остановка старого polling
        if (intervalRef.current) clearInterval(intervalRef.current)
        if (!activeJobId) return

        // запуск нового polling
        intervalRef.current = setInterval(async () => {
            await fetchJobDetails(activeJobId)

            // остановка при конечном статусе
            if (activeJobDetails && FINAL_STATUSES.includes(activeJobDetails.status)) {
                if (intervalRef.current) clearInterval(intervalRef.current)
            }
        }, 2000)

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [activeJobId])

    if (!activeJobDetails) {
        return (
            <div className='bg-[#13131A] border border-[#1E1E2E] rounded-2xl p-6 flex items-center justify-center h-48'>
                <p className='text-slate-500 text-sm'>Выберите задание из списка</p>
            </div>
        )
    }

    const total = activeJobDetails.urls.length
    const done = activeJobDetails.urls.filter(u =>
        ['success', 'error', 'cancelled'].includes(u.status)
    ).length

    return (
        <div className='bg-[#13131A] border border-[#1E1E2E] rounded-2xl p-6'>
            <div className='flex justify-between items-center mb-4'>
                <div>
                    <h2 className='text-lg font-semibold text-slate-100'>
                        Детали задания
                    </h2>
                    <p className='text-slate-500 text-sm mt-0.5'>
                        {done} из {total} обработано
                    </p>
                </div>

                {!FINAL_STATUSES.includes(activeJobDetails.status) && (
                    <button
                        onClick={cancelActiveJob}
                        className='text-sm text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-400 px-4 py-1.5 rounded-lg transition-colors duration-200'
                    >
                        Отменить
                    </button>
                )}
            </div>

            {/* progress bar */}
            <div className='bg-[#1E1E2E] rounded-full h-1.5 mb-6 overflow-hidden'>
                <div
                    className='h-full bg-gradient-to-r from-violet-600 to-blue-500 rounded-full transition-all duration-500'
                    style={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }}
                />
            </div>

            {/* список url */}
            <div className='flex flex-col gap-2 max-h-96 overflow-y-auto'>
                {activeJobDetails.urls.map((urlResult, i) => (
                    <div
                        key={i}
                        className='bg-[#0A0A0F] border border-[#2D2D3D] rounded-xl p-3'
                    >
                        <div className='flex justify-between items-center gap-2'>
                            <span className='text-slate-300 text-sm truncate flex-1'>
                                {urlResult.url}
                            </span>
                            <span className={`text-xs font-medium shrink-0 ${urlStatusColors[urlResult.status]}`}>
                                {urlStatusLabels[urlResult.status]}
                            </span>
                        </div>

                        <div className='flex gap-4 mt-1.5 text-xs text-slate-500'>
                            {urlResult.httpStatus && (
                                <span>HTTP {urlResult.httpStatus}</span>
                            )}
                            {urlResult.duration && (
                                <span>{urlResult.duration}мс</span>
                            )}
                            {urlResult.error && (
                                <span className='text-red-400 truncate'>{urlResult.error}</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}