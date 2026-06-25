'use client'
import { useJobStore } from '@/store/jobStore'
import React, { useState } from 'react'

export default function JobForm() {
    const [text, setText] = useState('')
    const { submitJob, isLoading } = useJobStore()

    const handleSubmit = async () => {
        const urls = text
            .split('\n')
            .map(url => url.trim())
            .filter(url => url.length > 0)

        if (urls.length === 0) return

        await submitJob(urls)
        setText('')
    }
    return (
        <div className='bg-[#13131A] border border-[#1E1E2E] rounded-2xl p-6'>
            <h2 className='text-lg font-semibold text-slate-100 mb-4'>Новое задание</h2>
            <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={'https://example.com\nhttps://google.com\nhttps://github.com'}
                className='w-full h-40 bg-[#0A0A0F] border border-[#2D2D3D] rounded-xl p-4 text-slate-300 text-sm resize-none focus:outline-none focus:border-violet-600 transition-colors'
            />
            <button
                onClick={handleSubmit}
                disabled={isLoading || text.trim().length === 0}
                className='mt-4 w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl transition-colors duration-200'
            >
                {isLoading ? 'Запуск...' : 'Запустить проверку'}
            </button>
        </div>
    )
}
