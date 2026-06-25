import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import { Job, JobStatus, UrlResult } from './types';


const jobs = new Map<string, Job>()

// создание задания
export function createJob(urls: string[]) {
    const job: Job = {
        id: uuidv4(),
        createdAt: new Date(),
        status: 'pending',
        urls: urls.map(url => ({
            url,
            status: 'pending'
        }))
    }

    jobs.set(job.id, job)

    // обработка в фоне
    processJob(job.id)
    return job
}

// получить все здания
export function getAllJobs(): Job[] {
    return Array.from(jobs.values())
}

// получить задние по id
export function getJobById(id: string): Job | undefined {
    return jobs.get(id)
}

// отменаить задание
export function cancelJob(id:string): boolean {
    const job = jobs.get(id)

    if(!job) return false

    if (job.status === 'completed' || job.status === 'cancelled' || job.status === 'failed') {
        return false
    }

    job.status = 'cancelled'

    job.urls.forEach(urlResult => {
        if (urlResult.status === 'pending') {
            urlResult.status = 'cancelled'
        }
    });

    return true
}

async function checkUrl(urlResult: UrlResult, job: Job): Promise<void> {
    if ((job.status as JobStatus) === 'cancelled') return

    urlResult.status = 'in_progress'
    urlResult.startedAt = new Date()

    const delay = Math.random() * 10000
    await new Promise(resolve => setTimeout(resolve, delay))

    if (job.status === 'cancelled') {
        urlResult.status = 'cancelled'
        return
    }

    try {
        const response = await axios.head(urlResult.url, {
            timeout: 10000,
            validateStatus: () => true
        })
        urlResult.httpStatus = response.status
        urlResult.status = 'success'
    } catch (error: unknown) {
        urlResult.status = 'error'
        if (error instanceof Error) {
            urlResult.error = error.message
        } else {
            urlResult.error = 'unknown error'
        }
    } finally {
        urlResult.finishedAt = new Date()
        if (urlResult.startedAt) {
            urlResult.duration = urlResult.finishedAt.getTime() - urlResult.startedAt.getTime()
        }
    }
}

async function processJob(jobId: string): Promise<void> {
    const job = jobs.get(jobId) as Job
    if (!job) return

    job.status = 'in_progress'
    const max_req= 5 // макс кол-во одноврем. запросов

    for (let i=0; i < job.urls.length; i+=max_req) {
        const currentStatus = job.status as JobStatus
        if (currentStatus === 'cancelled') break
        const chunk = job.urls.slice(i, i+max_req)
        await Promise.all(chunk.map(UrlResult => checkUrl(UrlResult, job))) //параллельный запуск и ожидание завершения
    }

    const currentStatus = job.status as JobStatus
    if (currentStatus !== 'cancelled') {
        const hasErrors = job.urls.some(u => u.status === 'error')
        job.status = hasErrors ? 'failed' : 'completed'
    }

}

