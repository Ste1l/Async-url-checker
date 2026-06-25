import axios from 'axios';


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

const api = axios.create({
    baseURL: API_URL
})

export interface UrlResult {
    url: string
    status: 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled'
    httpStatus?: number
    error?: string
    startedAt?: string
    finishedAt?: string
    duration?: number
}

export interface Job {
    id: string
    createdAt: string
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed'
    total: number
    success: number
    error: number
}

export interface JobDetails {
    id: string
    createdAt: string
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed'
    urls: UrlResult[]
}

export async function createJob(urls: string[]): Promise<{ jobId: string }> {
    const response = await api.post('/jobs', {urls})
    return response.data
}

export async function getJobs(): Promise<Job[]> {
    const response = await api.get('/jobs')
    return response.data
}

export async function getJobDetails(id: string): Promise<JobDetails> {
    const response = await api.get(`/jobs/${id}`)
    return response.data
}

export async function cancelJob(id: string): Promise<void> {
    const response = await api.delete(`/jobs/${id}`)
}