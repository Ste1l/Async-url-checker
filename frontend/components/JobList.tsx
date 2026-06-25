'use client'
import { useJobStore } from '@/store/jobStore'
import React, { useEffect } from 'react'

const statusColors: Record<string, string> = {
    pending: 'text-yellow-400',
    in_progress: 'text-blue-400',
    completed: 'text-green-400',
    cancelled: 'text-slate-400',
    failed: 'text-red-400',
}

const statusLabels: Record<string, string> = {
    pending: 'Ожидает',
    in_progress: 'Выполняется',
    completed: 'Завершено',
    cancelled: 'Отменено',
    failed: 'Ошибка',
}

export default function JobList() {
    const { jobs, activeJobId, fetchJobs, setActiveJob } = useJobStore()

    useEffect(() => {
        fetchJobs()
        const interval = setInterval(fetchJobs, 3000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className='bg-[#13131A] border border-[#1E1E2E] rounded-2xl p-6'>
            <h2 className='text-lg font-semibold text-slate-100 mb-4'>
                Задания
            </h2>

            {jobs.length === 0 && (
                <p className='text-slate-500 text-sm text-center py-8'>
                    Заданий пока нет
                </p>
            )}

            <div className='flex flex-col gap-2'>
                {jobs.map(job => (
                    <div
                        key={job.id}
                        onClick={() => setActiveJob(job.id)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${activeJobId === job.id
                                ? 'border-violet-600 bg-violet-600/10'
                                : 'border-[#2D2D3D] hover:border-slate-500'
                            }`}
                    >
                        <div className='flex justify-between items-center mb-1'>
                            <span className='text-slate-400 text-xs font-mono'>
                                {job.id.slice(0, 8)}...
                                {/* {job.id} */}
                            </span>
                            <span className={`text-xs font-medium ${statusColors[job.status]}`}>
                                {statusLabels[job.status]}
                            </span>
                        </div>
                        <div className='flex gap-3 text-xs text-slate-500'>
                            <span>Всего: {job.total}</span>
                            <span className='text-green-400'>✓ {job.success}</span>
                            <span className='text-red-400'>✗ {job.error}</span>
                        </div>
                        <p className='text-slate-600 text-xs mt-1'>
                            {new Date(job.createdAt).toLocaleString('ru-RU')}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    )
}