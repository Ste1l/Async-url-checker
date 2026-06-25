import { Request, Response, Router } from "express";
import { error } from "node:console";
import { cancelJob, createJob, getAllJobs, getJobById } from "./logic";

const router = Router()

// создание задания
router.post('/jobs', (req: Request, res: Response) => {
    const { urls } = req.body
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
        res.status(400).json({error: 'передайте urls'})
        return
    }

    const job = createJob(urls)
    res.status(201).json({jobId: job.id})
})

// получить список заданий
router.get('/jobs', (req: Request, res: Response) => {
    const jobs = getAllJobs()

    const result = jobs.map(job => ({
        id: job.id,
        createdAt: job.createdAt,
        status: job.status,
        total: job.urls.length,
        success: job.urls.filter(u => u.status === 'success').length,
        error: job.urls.filter(u => u.status === 'error').length
    }))

    res.json(result)
})

// получить детальную инфорамцию
router.get('/jobs/:id', (req: Request, res: Response) => {
    const job = getJobById(req.params.id as string)

    if(!job) {
        res.status(404).json({error: 'задание не найдено'})
        return
    }

    res.json(job)
})

// отменить задание
router.delete('/jobs/:id', (req: Request, res: Response) => {
    const success = cancelJob(req.params.id as string)

    if(!success) {
        res.status(404).json({error: 'задание не найдено или уже завершено'})
        return
    }

    res.json({message:'задание отменено'})
})

export default router