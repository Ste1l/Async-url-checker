import { cancelJob, createJob, getJobDetails, getJobs, Job, JobDetails } from "@/api/jobApi";
import { create } from "zustand";

interface JobStore {
    jobs: Job[]
    activeJobId: string | null
    activeJobDetails: JobDetails | null
    isLoading: boolean
    error: string | null

    fetchJobs: () => Promise<void>
    submitJob: (urls: string[]) => Promise<void>
    setActiveJob: (id: string) => void
    fetchJobDetails: (id: string) => Promise<void>
    cancelActiveJob: () => Promise<void>
}

export const useJobStore = create<JobStore>((set, get) => ({
    jobs: [],
    activeJobId: null,
    activeJobDetails: null,
    isLoading: false,
    error: null,

    // загрузка списка заданий
    fetchJobs: async () => {
        try {
            set({ isLoading: true, error: null })
            const jobs = await getJobs()
            set({ jobs })
        } catch {
            set({ error: 'не удалось загрузить задания' })
        } finally {
            set({ isLoading: false })
        }
    },

    // создание задания
    submitJob: async (urls: string[]) => {
        try {
            set({ isLoading: true, error: null })
            const { jobId } = await createJob(urls)

            await get().fetchJobs()
            get().setActiveJob(jobId)
        } catch {
            set({ error: 'не удалось создать задание' })
        } finally {
            set({ isLoading: false })
        }
    },

    // выбрать активное задание
    setActiveJob: (id: string) => {
        set({ activeJobId: id, activeJobDetails: null })
        get().fetchJobDetails(id)
    },

    // загрузить детальную информацию активного задания
    fetchJobDetails: async (id: string) => {
        try {
            const details = await getJobDetails(id)
            // обновление если еще активное здание
            if (get().activeJobId === id) {
                set({ activeJobDetails: details })
            }
        } catch {
            set({ error: 'не удалось загрузить детали задания' })
        }
    },

    // отмена активного задания
    cancelActiveJob: async () => {
        const { activeJobId } = get()
        if (!activeJobId) return

        try {
            await cancelJob(activeJobId)
            await get().fetchJobs()
            await get().fetchJobDetails(activeJobId)
        } catch {
            set({ error: 'не удалось отменить задание' })
        }
    }
}))